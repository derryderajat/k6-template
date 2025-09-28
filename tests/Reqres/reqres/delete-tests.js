import http from 'k6/http';
import { check, sleep } from 'k6';
import { PerformanceTestSetup } from '../helper/setup.js';

// DELETE Methods Test
const testSetup = new PerformanceTestSetup()
  .setLoadProfile('load')
  .setBaseUrl('https://reqres.in')
  .addEndpoint('DELETE', '/api/users/2')
;

testSetup.printConfiguration();
export const options = testSetup.getK6Options();

export default function () {
  // Generated from cURL: DELETE https://reqres.in/api/users/2
  const request1Response = http.delete('https://reqres.in/api/users/2', {
      headers: {}
    }
  );

  check(request1Response, {
    'DELETE status is 2xx': (r) => r.status >= 200 && r.status < 300,
    'DELETE response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  // Random sleep between 1-2 seconds
  sleep(Math.random() * 1 + 1);
}
