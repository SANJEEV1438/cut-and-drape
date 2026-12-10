import { NextResponse } from 'next/server';
import { convertOriginalToWebp } from '@/lib/images/crop';
import { generateDesignVariants } from '@/lib/images/thumbnails';
import { assertAdminApi } from '@/lib/supabase/session';

export async function POST(request: Request) {
  const auth = await assertAdminApi();
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: auth.status }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const [{ largeWebp, thumbnailWebp }, originalWebp] = await Promise.all([
      generateDesignVariants(inputBuffer),
      convertOriginalToWebp(inputBuffer),
    ]);

    return NextResponse.json({
      croppedDataUrl: `data:image/webp;base64,${largeWebp.toString('base64')}`,
      thumbnailDataUrl: `data:image/webp;base64,${thumbnailWebp.toString('base64')}`,
      originalDataUrl: `data:image/webp;base64,${originalWebp.toString('base64')}`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Image processing failed' },
      { status: 500 }
    );
  }
}
