export function fileToCompressedDataUrl(file: File, maxDimension: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read image file."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Unable to decode image file."));
      image.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));
        const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
        const context = canvas.getContext("2d"); if (!context) return reject(new Error("Image processing is unavailable."));
        context.drawImage(image, 0, 0, width, height);
        const pixels = context.getImageData(0, 0, width, height).data;
        let hasTransparency = false;
        for (let index = 3; index < pixels.length; index += 4) { if (pixels[index] < 255) { hasTransparency = true; break; } }
        const dataUrl = canvas.toDataURL(hasTransparency ? "image/png" : "image/jpeg", hasTransparency ? undefined : 0.8);
        if (dataUrl.length > 500 * 1024) return reject(new Error("Image too large or storage full — try a smaller image."));
        resolve(dataUrl);
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
