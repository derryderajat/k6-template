// Converter untuk CURL_ARRAY dari curl-commands.js
import { convertCurlToK6 } from '../helper/convertCurl.js';
import { CURL_ARRAY } from './curl-commands.js';

// Convert CURL_ARRAY ke k6 test
convertCurlToK6(CURL_ARRAY, './tests/Reqres/collection.js', {
  loadProfile: 'smoke',    // Pilih profile: smoke, load, stress, spike, volume
  testName: 'JSONPlaceholder API Test',
  sleepDuration: '1-2'     // Sleep 1-2 detik antar request
});

console.log('✅ CURL_ARRAY conversion completed!');