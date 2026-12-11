// A photo taken offline, kept as a Blob until it can be uploaded. `uploaded`
// is 0/1 (booleans are not valid IndexedDB keys); `failed` marks a permanent
// rejection (404, 409 PHOTO_LIMIT, 413, 415) that must not be retried.
export interface PhotoRow {
	id: string;
	householdUuid: string;
	blob: Blob;
	uploaded: 0 | 1;
	serverAssetId?: string;
	failed?: boolean;
}
