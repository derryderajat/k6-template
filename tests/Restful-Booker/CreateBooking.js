import http from 'k6/http';
import { check, sleep } from 'k6';
import { PerformanceTestSetup } from '../../helper/setup.js';

// Simple POST Test
const testSetup = new PerformanceTestSetup()
  .setLoadProfile('load')
  .setBaseUrl('https://restful-booker.herokuapp.com')
  .addEndpoint('POST', '/booking')
;

testSetup.printConfiguration();
export const options = {
  ...testSetup.getK6Options(),
  // Override threshold untuk debugging
  testDuration: '30s',
  thresholds: {
    http_req_duration: [], // Very tolerant
    http_req_failed: [],     // Allow 100% failure for debugging
  }
};
// export const options = testSetup.getK6Options();

export default function () {
  // Generated from cURL: POST https://restful-booker.herokuapp.com/booking
  const request1Data = {
    "firstname": "Jim",
    "lastname": "Brown",
    "totalprice": 111,
    "depositpaid": true,
    "bookingdates": {
        "checkin": "2018-01-01",
        "checkout": "2019-01-01"
    },
    "additionalneeds": "Breakfast"
};

  const request1Response = http.post('https://restful-booker.herokuapp.com/booking', 
    JSON.stringify(request1Data), {
      headers: {
      "Content-Type": "application/json"
}
    }
  );

  check(request1Response, {
    'POST status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'POST response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  sleep(2);
}
