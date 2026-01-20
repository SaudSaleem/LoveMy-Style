import { createInstance } from 'sharetribe-flex-sdk';

export const clientSdk = createInstance({
  clientId: process.env.NEXT_PUBLIC_SHARETRIBE_CLIENT_ID as string,
  // @ts-ignore
  clientSecret: process.env.SHARETRIBE_CLIENT_SECRET as string,
});
