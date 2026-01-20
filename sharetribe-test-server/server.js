require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const sharetribeSdk = require('sharetribe-flex-sdk');
const cors = require('cors');

const app = express();

// 1. Setup CORS for your Next.js frontend
app.use(cors({
  origin: 'http://localhost:3000', 
  credentials: true, 
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

app.use(cookieParser());
app.use(express.json());

const PORT = 4000;

const { SHARETRIBE_CLIENT_ID: clientId, SHARETRIBE_CLIENT_SECRET: clientSecret } = process.env;

// Read the user token from the request cookie
const getUserToken = req => {
  const cookieTokenStore = sharetribeSdk.tokenStore.expressCookieStore({
    clientId: clientId,
    req,
    secure: false,
  });
  return cookieTokenStore.getToken();
};


const memoryStore = token => {
  const store = sharetribeSdk.tokenStore.memoryStore();
  store.setToken(token);
  return store;
};

const getTrustedSdk = req => {
  const userToken = getUserToken(req);
  console.log("User token:", userToken);
  // Initiate an SDK instance for token exchange
  const sdk = sharetribeSdk.createInstance({
    clientId: clientId,
    clientSecret: clientSecret,
    tokenStore: memoryStore(userToken),
  });

  // Perform a token exchange
  return sdk.exchangeToken().then(response => {
    // Setup a trusted sdk with the token we got from the exchange:
    const trustedToken = response.data;

    return sharetribeSdk.createInstance({

      // We don't need CLIENT_SECRET here anymore
      clientId: clientId,

      // Important! Do not use a cookieTokenStore here but a memoryStore
      // instead so that we don't leak the token back to browser client.
      tokenStore: memoryStore(trustedToken),
    });
  });
};
app.post('/test-booking', async (req, res) => {


  // A. Initialize the "Client-Side" SDK (Reads your browser cookie)
  // const sdk = sharetribeSdk.createInstance({
  //   clientId,
  //   clientSecret, // Necessary for the exchange call
  //   tokenStore: sharetribeSdk.tokenStore.expressCookieStore({
  //     clientId,
  //     req,
  //     res,
  //     secure: false // Keep false for localhost HTTP
  //   }),
  // });


  try {
    const { listingId, bookingStart, bookingEnd, processAlias, transition } = req.body;
    console.log(`--- Starting Privileged Transition for Listing: ${listingId} ---`);

    // B. STEP 4 & 5: Manual Token Exchange
    // We exchange the user access token from the cookie for a "Trusted" token
    console.log("Exchanging user token for Trusted status...");
    getTrustedSdk(req).then( async(sdkTrusted) => {
      // console.log("Created Trusted instance...", sdkTrusted);


      const response = await sdkTrusted.transactions.initiateSpeculative(
        {
          processAlias: processAlias,
          transition: transition,
          params: {
            listingId: new sharetribeSdk.types.UUID(listingId),
            bookingStart: new Date(bookingStart), 
            bookingEnd: new Date(bookingEnd),
            lineItems: [
              {
                code: 'line-item/night',
                unitPrice: {
                  _sdkType: 'Money',
                  amount: 5000,
                  currency: 'EUR',
                },
                quantity: 1,
                includeFor: ['customer', 'provider'],
              },
              {
                code: 'line-item/provider-commission',
                unitPrice: {
                  _sdkType: 'Money',
                  amount: 5000,
                  currency: 'EUR',
                },
                percentage: -13,
                includeFor: ['provider'],
              },
            ],
          },
        },
        { expand: true }
      );
  
      // console.log('✅ Success! Privileged transaction completed.', response.data);
      res.json(response.data);



    });
    // const exchangeRes = await sdk.exchangeToken();

    // C. Create a "Trusted Instance"
    // This instance uses memoryStore with the new trusted token superpowers
    // const sdkTrusted = sharetribeSdk.createInstance({
    //   clientId,
    //   tokenStore: sharetribeSdk.tokenStore.memoryStore(exchangeRes.data),
    // });

    // D. STEP 6: Execute the Privileged Transition
    

  } catch (e) {
    // Detailed error logging to catch "transition-not-allowed" or other process issues
    // console.error('❌ SDK Error Data:', e.data);
    
    res.status(e.status || 500).json({
      error: "Transaction Failed",
      details: e.data
    });
  }
});

app.listen(PORT, () => {
  //console.log(`🚀 Trusted Test Server running at http://localhost:${PORT}`);
});