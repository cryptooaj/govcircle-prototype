const SIZE = 256;

/**
 * Crops a picture to a small square data URL. Drawing it again also drops hidden data such as the place where a
 * photo was taken. Rejects when the file is not a picture.
 */
export async function readAvatar(file: File): Promise<string> {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  canvas
    .getContext('2d')!
    .drawImage(
      picture,
      (picture.width - side) / 2,
      (picture.height - side) / 2,
      side,
      side,
      0,
      0,
      SIZE,
      SIZE,
    );
  picture.close();
  return canvas.toDataURL('image/webp', 0.85);
}
