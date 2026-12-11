// Downscales a camera photo to a JPEG so it fits the 2 MB upload limit.
export async function resizeImage(file: File, maxEdge = 1280, quality = 0.72): Promise<Blob> {
  const bitmap = await createImageBitmap(file);

  // close() frees the decoded image right away; a camera photo is tens of MB
  // of memory, which matters on a low-end phone taking several in a row.
  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);

    if (typeof OffscreenCanvas !== "undefined") {
      const canvas = new OffscreenCanvas(w, h);

      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);

      return await canvas.convertToBlob({ type: "image/jpeg", quality });
    }
    const canvas = document.createElement("canvas");

    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);

    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("resize failed"))), "image/jpeg", quality)
    );
  } finally {
    bitmap.close();
  }
}
