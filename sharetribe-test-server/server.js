require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const sharetribeSdk = require('sharetribe-flex-sdk');

const app = express();
const cors = require('cors');

// Replace your current app.use(cors...) with this:
app.use(cors({
  // 1. Specify your exact frontend URL (no trailing slash)
  origin: 'http://localhost:3000', 
  
  // 2. This fixes the specific error you are seeing
  credentials: true, 
  
  // 3. Optional: explicitly allow these headers
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));
app.use(cookieParser());
app.use(express.json()); // To parse JSON bodies if you send data via Postman

const PORT = 4000;

app.post('/test-booking', async (req, res) => {
  const clientId = process.env.SHARETRIBE_CLIENT_ID;
  const clientSecret = process.env.SHARETRIBE_CLIENT_SECRET;
console.log('clientId', clientId);
  // 1. Initialize SDK with the official Express store
  const tokenStore = sharetribeSdk.tokenStore.expressCookieStore({
    clientId: clientId,
    req,
    res,
    secure: false // Set to false for local testing (HTTP)
  });
  console.log('tokenStore', tokenStore, tokenStore.getToken());
  const sdk = sharetribeSdk.createInstance({
    clientId: clientId,
    clientSecret: clientSecret, // Essential for Privileged Transitions
    tokenStore: tokenStore,
  });

  try {
    const { listingId, bookingStart, bookingEnd, processAlias, transition } = req.body;

    console.log(`Testing transition for listing: ${listingId}`, bookingStart, bookingEnd, processAlias, transition);

    // 2. The Speculative Transaction call
    const listingIdUuid = new sharetribeSdk.types.UUID(listingId);
    console.log('listingIdUuid', listingIdUuid);
    const response = await sdk.transactions.initiateSpeculative(
      {
        processAlias: processAlias,
        transition: transition,
        params: {
            listingId: listingIdUuid,
          bookingStart: new Date(bookingStart), 
          bookingEnd: new Date(bookingEnd),
        },
      },
      { expand: true }
    );

    console.log('✅ Success! Transaction data received.');
    res.json(response.data);

  } catch (e) {
    // 3. Precise Error Logging
    // console.error('❌ Error Status:', e);
    console.error('❌ Error Data:', JSON.stringify(e.data, null, 2));
    
    res.status(e.status || 500).json({
      error: "Failed",
      details: e.data
    });
  }
});

app.listen(PORT, () => {
  console.log(`Test server running at http://localhost:${PORT}`);
});