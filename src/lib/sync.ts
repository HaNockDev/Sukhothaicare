import { apiConfigured } from "./api";
import { getProfile, isReviewer } from "./authProfile";
import { pushPendingHouseholds } from "./db";
import { deleteSettledPhotoRows, swapUploadedRefs, uploadNewPhotos } from "./photos";

export interface SyncAllResult {
  /** Households the server accepted, across all passes. */
  pushed: number;
  /** Photos uploaded, across all passes. */
  uploaded: number;
  /** Photo uploads that failed in the last pass (still outstanding). */
  failed: number;
  /** The last pass's push error or step failure, for the manual sync button. */
  error?: string;
}

// A caller that joins a running sync gets one more pass, so anything it saved
// is pushed before its promise resolves. The cap stops a record that keeps
// changing from looping forever.
const MAX_PASSES = 3;

let running: Promise<SyncAllResult> | null = null;
let rerun = false;

/**
 * The one way to send local data to the server. Single flight: concurrent
 * callers share the running promise. Never rejects. Each pass runs, in order:
 * swap stale local photo refs, push households, upload photos, push again if
 * an upload swapped in a server id, then delete photo rows nothing needs.
 */
export function syncAll(): Promise<SyncAllResult> {
  if (running) {
    rerun = true;

    return running;
  }
  running = drain();

  return running;
}

async function drain(): Promise<SyncAllResult> {
  const total: SyncAllResult = { pushed: 0, uploaded: 0, failed: 0 };
  let lastError: string | undefined;

  try {
    for (let pass = 1; ; pass++) {
      rerun = false;
      const r = await runPass();

      total.pushed += r.pushed;
      total.uploaded += r.uploaded;
      total.failed = r.failed;
      lastError = r.error;
      // No await between this check and clearing `running` below, so a caller
      // either sets `rerun` in time for another pass or starts a new run.
      if (!rerun || pass >= MAX_PASSES) break;
    }
  } catch (e) {
    // eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
    console.error("sync failed", e);
  } finally {
    running = null;
    rerun = false;
  }

  return lastError ? { ...total, error: lastError } : total;
}

async function step<T>(name: string, fn: () => Promise<T>, errors: string[]): Promise<T | undefined> {
  try {
    return await fn();
  } catch (e) {
    // eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
    console.error(`sync step "${name}" failed`, e);
    errors.push(e instanceof Error ? e.message : String(e));

    return undefined;
  }
}

async function runPass(): Promise<SyncAllResult> {
  const result: SyncAllResult = { pushed: 0, uploaded: 0, failed: 0 };

  // Reviewers never push: /sync is surveyor-only and their decisions go
  // through the PATCH endpoints.
  if (!navigator.onLine || !apiConfigured || isReviewer(getProfile())) return result;

  const errors: string[] = [];

  await step("swap uploaded refs", swapUploadedRefs, errors);
  const push = await step("push", pushPendingHouseholds, errors);
  const photos = await step("upload photos", uploadNewPhotos, errors);
  const repush = photos && photos.swapped > 0 ? await step("push again", pushPendingHouseholds, errors) : undefined;

  await step("delete settled photo rows", deleteSettledPhotoRows, errors);

  result.pushed = (push?.synced ?? 0) + (repush?.synced ?? 0);
  result.uploaded = photos?.uploaded ?? 0;
  result.failed = photos?.failed ?? 0;
  const error = repush?.error ?? push?.error ?? errors[0];

  if (error) result.error = error;

  return result;
}
