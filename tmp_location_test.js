const axios = require('axios');
(async () => {
  try {
    const res = await axios.get('https://www.swiggy.com/dapi/misc/place-autocomplete?input=delhi');
    console.log('status', res.status);
    console.log('headers', res.headers['content-type']);
    console.log('dataKeys', Object.keys(res.data));
    console.log('dataType', typeof res.data.data, Array.isArray(res.data.data));
    console.log('first2', JSON.stringify((res.data.data || []).slice(0, 2), null, 2));
  } catch (e) {
    console.error('errorName', e.name);
    console.error('errorMessage', e.message);
    if (e.response) {
      console.error('status', e.response.status);
      console.error('body', JSON.stringify(e.response.data, null, 2));
    }
  }
})();
