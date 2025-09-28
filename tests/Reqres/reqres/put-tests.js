import http from 'k6/http';
import { check, sleep } from 'k6';
import { PerformanceTestSetup } from '../helper/setup.js';

// PUT Methods Test
const testSetup = new PerformanceTestSetup()
  .setLoadProfile('load')
  .setBaseUrl('https://reqres.in')
  .addEndpoint('PUT', '/api/users/2')
;

testSetup.printConfiguration();
export const options = testSetup.getK6Options();

export default function () {
  // Generated from cURL: PUT https://reqres.in/api/users/2
  const request1Data = {
    "name": "morpheus",
    "job": "zion resident"
};

  const request1Response = http.put('https://reqres.in/api/users/2', 
    JSON.stringify(request1Data), {
      headers: {
      "Content-Type": "application/json"
}
    }
  );

  check(request1Response, {
    'PUT status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'PUT response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  // Random sleep between 1-2 seconds
  sleep(Math.random() * 1 + 1);
}
