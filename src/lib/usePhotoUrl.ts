import { useEffect, useState } from "react";

import { fetchPhotoBlob } from "./api";
import { getLocalPhoto } from "./photos";

// Object URL for a photo: a local IndexedDB blob, or an authenticated server
// image. Legacy `blob:` ids died with their page, so they give null.
export function usePhotoUrl(assetId: string, householdUuid: string): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let revoked = false;
    let objectUrl: string | null = null;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset the preview when the asset changes; behaviour kept as is
    setUrl(null);
    if (assetId.startsWith("blob:")) return;
    const load = assetId.startsWith("local:") ? getLocalPhoto(assetId) : fetchPhotoBlob(householdUuid, assetId);

    load.then((blob) => {
      if (!blob || revoked) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });

    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [assetId, householdUuid]);

  return url;
}
