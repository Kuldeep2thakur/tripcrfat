import { NextResponse } from 'next/server';
import { generateSignature } from '@/lib/cloudinary-server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawParams = body?.paramsToSign || {};

    // Allowlist safe upload parameters to prevent signing arbitrary Cloudinary API requests
    const allowedKeys = ['folder', 'eager', 'source', 'upload_preset'];
    const safeParams: Record<string, string | number> = {};
    for (const key of allowedKeys) {
      if (rawParams[key] !== undefined && (typeof rawParams[key] === 'string' || typeof rawParams[key] === 'number')) {
        safeParams[key] = rawParams[key];
      }
    }

    const { signature, timestamp } = await generateSignature(safeParams);

    return NextResponse.json({ signature, timestamp });
  } catch (error) {
    console.error('Error generating signature:', error);
    return NextResponse.json(
      { error: 'Failed to generate signature' },
      { status: 500 }
    );
  }
}