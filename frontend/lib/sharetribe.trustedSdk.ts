
// @ts-ignore
import { createInstance, tokenStore } from 'sharetribe-flex-sdk';

const clientId = process.env.NEXT_PUBLIC_SHARETRIBE_CLIENT_ID as string;
const clientSecret = process.env.SHARETRIBE_CLIENT_SECRET as string;

const getUserToken = async (cookiesStore: any) => {
  const token = cookiesStore.get(`st-${clientId}-token`);
  // @ts-ignore
  return token ? JSON.parse(token.value) : null;
};

const memoryStore = (token: any) => {
  const store = tokenStore.memoryStore();
  store.setToken(token);
  return store;
};

const getTrustedSdk = async (cookiesStore: any) => {
  const userToken = getUserToken(cookiesStore);
  if (!userToken) {
    throw Object.assign(new Error('Missing user token'), { status: 401 });
  }
  const sdk = createInstance({
    clientId,
    // @ts-ignore
    clientSecret,
    tokenStore: memoryStore(userToken),
  });

  const exchangeRes: any = await sdk.exchangeToken();
  const trustedToken = exchangeRes.data;

  return createInstance({
    clientId,
    tokenStore: memoryStore(trustedToken),
  });
};

export default getTrustedSdk;