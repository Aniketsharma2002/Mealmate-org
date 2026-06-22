const fs = require('fs');
const axios = require('axios');
(async () => {
  try {
    const env = fs.readFileSync('.env', 'utf8');
    const keyLine = env.split(/\r?\n/).find((line) => line.startsWith('VITE_CHAT_ID='));
    const key = keyLine?.split('=')[1]?.trim();
    console.log('chat key found:', !!key);
    if (!key) return;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${encodeURIComponent(key)}`;
    const body = {
      contents: [{ parts: [{ text: 'Hello from test' }] }],
    };
    const res = await axios.post(url, body, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });
    console.log('status', res.status);
    console.log('data', JSON.stringify(res.data, null, 2));
  } catch (e) {
    console.error('errorName', e.name);
    console.error('errorMessage', e.message);
    if (e.response) {
      console.error('status', e.response.status);
      const data = e.response.data;
      console.error('body', typeof data === 'object' ? JSON.stringify(data, null, 2) : data);
    }
  }
})();
