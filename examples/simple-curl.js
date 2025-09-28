// Simple example with single API endpoint
// Contoh simple - satu cURL command
import { convertCurlToK6 } from '../helper/convertCurl.js';

// Single cURL command
const singleCurl = `curl -X POST \
  https://restful-booker.herokuapp.com/booking \
  -H 'Content-Type: application/json' \
  -d '{
    "firstname" : "Jim",
    "lastname" : "Brown",
    "totalprice" : 111,
    "depositpaid" : true,
    "bookingdates" : {
        "checkin" : "2018-01-01",
        "checkout" : "2019-01-01"
    },
    "additionalneeds" : "Breakfast"
}'`;

// Convert single cURL
convertCurlToK6(singleCurl, './tests/Restful-Booker/CreateBooking.js', {
  loadProfile: 'smoke',
  testName: 'Simple POST Test',
  sleepDuration: '2'
});

console.log('✅ Simple conversion done!');