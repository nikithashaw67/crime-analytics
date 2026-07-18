const express = require('express');
const catalystApp = require('./index');

const app = express();
const PORT = process.env.PORT || 5000;

// Mount the catalyst app logic directly
app.use('/', catalystApp);

app.listen(PORT, () => {
  console.log(`[Local Server] KSP Crime Analytics mock API running on http://localhost:${PORT}`);
});
