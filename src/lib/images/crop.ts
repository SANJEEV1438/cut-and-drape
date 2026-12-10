import sharp from 'sharp';

export const CROP_WIDTH = 1200;
export const CROP_HEIGHT = 1500; // 4:5 aspect ratio

export async function cropToFourFiveWebp(
  input: Buffer,
  options: { width?: number; height?: number; quality?: number } = {}
): Promise<Buffer> {
  const width = options.width ?? CROP_WIDTH;
  const height = options.height ?? CROP_HEIGHT;
  const quality = options.quality ?? 86;

  return sharp(input)
    .rotate()
    .resize(width, height, { fit: 'cover', position: 'centre' })
    .webp({ quality })
    .toBuffer();
}

export async function convertOriginalToWebp(input: Buffer, quality = 88): Promise<Buffer> {
  return sharp(input).rotate().webp({ quality }).toBuffer();
}
