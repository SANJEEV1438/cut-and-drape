import { cropToFourFiveWebp } from '@/lib/images/crop';

export interface ProcessedImageVariants {
  largeWebp: Buffer;
  thumbnailWebp: Buffer;
}

export async function generateDesignVariants(input: Buffer): Promise<ProcessedImageVariants> {
  const [largeWebp, thumbnailWebp] = await Promise.all([
    cropToFourFiveWebp(input, { width: 1200, height: 1500, quality: 86 }),
    cropToFourFiveWebp(input, { width: 480, height: 600, quality: 80 }),
  ]);

  return { largeWebp, thumbnailWebp };
}
