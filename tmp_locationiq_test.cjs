const fs = require('fs');
const axios = require('axios');
(async () => {
  try {
    const env = fs.readFileSync('.env', 'utf8');
    const keyLine = env.split(/\r?\n/).find((line) => line.startsWith('VITE_LOCATION_ID='));
    const key = keyLine?.split('=')[1]?.trim();
    console.log('LocationIQ key:', key ? 'FOUND' : 'MISSING');
    if (!key) return;
    const url = `https://us1.locationiq.com/v1/autocomplete.php?key=${encodeURIComponent(key)}&q=delhi&limit=2&format=json`;
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Accept: 'application/json',
      },
    });
    console.log('status', res.status);
    console.log('response type', typeof res.data);
    console.log('body', JSON.stringify(res.data, null, 2));
  } catch (e) {
    console.error('errorName', e.name);
    console.error('errorMessage', e.message);
    if (e.response) {
      console.error('status', e.response.status);
      console.error('body', JSON.stringify(e.response.data, null, 2));
    }
  }
})();
