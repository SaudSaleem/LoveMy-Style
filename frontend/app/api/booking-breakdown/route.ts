// @ts-ignore
import getTrustedSdk from '@/lib/sharetribe.trustedSdk';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const cookieStore = await cookies();
  try {
    const body = await request.json();
    const sdkTrusted = await getTrustedSdk(cookieStore);
    const sdkResponse = await sdkTrusted.transactions.initiateSpeculative(
      body,
      { expand: true }
    );

    return NextResponse.json(sdkResponse.data);
  } catch (e: any) {
    // console.error('DEBUG SHARING:', JSON.stringify(e, null, 2));
    const error = e.data.errors[0];
    console.error("CONFLICT REASON:", error.code); 
    console.error("FULL ERROR DETAILS:", e.data.errors);
    return NextResponse.json(
      { error: e || 'Forbidden' },
      { status: e?.status || 403 }
    );
  }
}