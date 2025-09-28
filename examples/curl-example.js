// Contoh penggunaan convertCurl dari file dengan constant
import { convertCurlToK6 } from '../helper/convertCurl.js';

// 1. Definisikan cURL commands dalam array
const CURL = [
  `curl -X POST https://jsonplaceholder.typicode.com/posts \
   -H "Content-Type: application/json" \
   -H "Authorization: Bearer your-token" \
   -d '{"title":"Test Post","body":"Test body content","userId":1}'`,
   
  `curl -X GET https://jsonplaceholder.typicode.com/posts/1 \
   -H "Accept: application/json"`,

  `curl -X PUT https://jsonplaceholder.typicode.com/posts/1 \
   -H "Content-Type: application/json" \
   -d '{"id":1,"title":"Updated Post","body":"Updated content","userId":1}'`,

  `curl -X DELETE https://jsonplaceholder.typicode.com/posts/1`
];

// 2. Convert ke k6 test file
convertCurlToK6(CURL, './tests/generated-api-test.js', {
  loadProfile: 'load',        // smoke, load, stress, spike, volume
  testName: 'API CRUD Test from cURL',
  addSleep: true,
  sleepDuration: '1-3'       // Random sleep 1-3 seconds
});

console.log('✅ Conversion completed! Check ./tests/generated-api-test.js');