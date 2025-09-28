import http from 'k6/http';
import { check, sleep } from 'k6';
import { PerformanceTestSetup } from '../helper/setup.js';

// Reqres API Collection
const testSetup = new PerformanceTestSetup()
  .setLoadProfile('smoke')
  .setBaseUrl('https://reqres.in')
  .addEndpoint('GET', '/api/users?page=2')
  .addEndpoint('GET', '/api/users/2')
  .addEndpoint('POST', '/api/users')
  .addEndpoint('PUT', '/api/users/2')
;

testSetup.printConfiguration();
export const options = testSetup.getK6Options();

export default function () {
  // Generated from cURL: GET https://reqres.in/api/users?page=2
  const request1Response = http.get('https://reqres.in/api/users?page=2');

  check(request1Response, {
    'GET status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'GET response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  // Generated from cURL: GET https://reqres.in/api/users/2
  const request2Response = http.get('https://reqres.in/api/users/2');

  check(request2Response, {
    'GET status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'GET response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  // Generated from cURL: POST https://reqres.in/api/users
  const request3Data = {
    "name": "morpheus",
    "job": "leader"
};

  const request3Response = http.post('https://reqres.in/api/users', 
    JSON.stringify(request3Data), {
      headers: {
      "Content-Type": "application/json",
      "x-api-key": "reqres-free-v1"
}
    }
  );

  check(request3Response, {
    'POST status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'POST response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  // Generated from cURL: PUT https://reqres.in/api/users/2
  const request4Data = {
    "name": "morpheus",
    "job": "zion resident"
};

  const request4Response = http.put('https://reqres.in/api/users/2', 
    JSON.stringify(request4Data), {
      headers: {
      "Content-Type": "application/json"
}
    }
  );

  check(request4Response, {
    'PUT status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'PUT response time < 2000ms': (r) => r.timings.duration < 2000,
  });



  // Random sleep between 1-3 seconds
  sleep(Math.random() * 2 + 1);
}
