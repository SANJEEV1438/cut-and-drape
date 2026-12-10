import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { CROP_HEIGHT, CROP_WIDTH, cropToFourFiveWebp } from '@/lib/images/crop';

test('cropToFourFiveWebp outputs 4:5 (1200x1500) WebP image', async () => {
  const input = await sharp({
    create: {
      width: 2000,
      height: 2000,
      channels: 3,
      background: { r: 74, g: 20, b: 32 },
    },
  })
    .png()
    .toBuffer();

  const output = await cropToFourFiveWebp(input);
  const meta = await sharp(output).metadata();

  assert.equal(meta.format, 'webp');
  assert.equal(meta.width, CROP_WIDTH);
  assert.equal(meta.height, CROP_HEIGHT);
});
