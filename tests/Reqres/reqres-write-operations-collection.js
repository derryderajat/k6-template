import http from 'k6/http';
import { check, sleep } from 'k6';
import { PerformanceTestSetup } from '../helper/setup.js';

// Reqres Write Operations Collection
const testSetup = new PerformanceTestSetup()
  .setLoadProfile('load')
  .setBaseUrl('https://reqres.in')
  .addEndpoint('POST', '/api/users')
  .addEndpoint('PUT', '/api/users/2')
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
      "Content-Type": "application/json",
      "x-api-key": "reqres-free-v1"
    }
  });

  check(request1Response, {
    'POST status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'POST response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  // Generated from cURL: PUT https://reqres.in/api/users/2
  const request2Data = {
    "name": "morpheus",
    "job": "zion resident"
};

  const request2Response = http.put('https://reqres.in/api/users/2', 
    JSON.stringify(request2Data), {
      headers: {
      "Content-Type": "application/json"
}
    }
  );

  check(request2Response, {
    'PUT status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'PUT response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  // Random sleep between 1-3 seconds
  sleep(Math.random() * 2 + 1);
}
