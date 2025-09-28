import http from 'k6/http';
import { check, sleep } from 'k6';
import { PerformanceTestSetup } from '../helper/setup.js';

// POST Methods Test
const testSetup = new PerformanceTestSetup()
  .setLoadProfile('load')
  .setBaseUrl('https://reqres.in')
  .addEndpoint('POST', '/api/users')
;

testSetup.printConfiguration();
export const options = testSetup.getK6Options();

export default function () {
  // Generated from cURL: POST https://reqres.in/api/users
  const request1Data = {
    "name": "morpheus",
    "job": "leader"
};

  const request1Response = http.post('https://reqres.in/api/users', 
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

  // Random sleep between 1-2 seconds
  sleep(Math.random() * 1 + 1);
}
