// @ts-ignore
import { createInstance, tokenStore } from 'sharetribe-flex-sdk';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const clientId = process.env.NEXT_PUBLIC_SHARETRIBE_CLIENT_ID as string;
  const clientSecret = process.env.SHARETRIBE_SDK_CLIENT_SECRET as string; 

  const isDev = process.env.NODE_ENV === 'development';

  const customTokenStore = {
    getToken: () => {
      const token = cookieStore.get(`st-token-${clientId}`);
      return token ? JSON.parse(token.value) : null;
    },
    setToken: (token: any) => {
      // Step 5: Save the new Trusted Token returned by the Auth API
      cookieStore.set(`st-token-${clientId}`, JSON.stringify(token), {
        secure: false, // Set to FALSE on localhost so cookies actually work
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      });
    },
    removeToken: () => cookieStore.delete(`st-token-${clientId}`)
  };

  const sdk = createInstance({
    clientId: clientId,
    // @ts-ignore
    clientSecret: clientSecret, // Enables the Step 4/5 token exchange
    tokenStore: customTokenStore,
  });

  try {
    const body = await request.json();

    // Step 6: This call now uses the 'Trusted Token'
    const sdkResponse = await sdk.transactions.initiateSpeculative(
      {
        processAlias: body.processAlias,
        transition: body.transition,
        params: {
          listingId: body.listingId,
          bookingStart: body.bookingStart,
          bookingEnd: body.bookingEnd,
        },
      },
      { expand: true }
    );

    return NextResponse.json(sdkResponse.data);
  } catch (e: any) {
    // If you still get a 403, this log will tell you exactly why
    console.error('DEBUG SHARING:', e);
    
    return NextResponse.json(
      { error: e || 'Forbidden' }, 
      { status: 403 }
    );
  }
}