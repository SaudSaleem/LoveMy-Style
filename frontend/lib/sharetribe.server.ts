// Integration SDK
import { createInstance } from 'sharetribe-flex-integration-sdk';

console.log("serverSdk", process.env.INTEGRATION_API_CLIENT_ID);
console.log("serverSdk", process.env.INTEGRATION_API_CLIENT_SECRET);

export const serverSdk = createInstance({
  clientId: process.env.INTEGRATION_API_CLIENT_ID as string,
  clientSecret: process.env.INTEGRATION_API_CLIENT_SECRET as string,
});

