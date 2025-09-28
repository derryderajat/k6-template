// Example file with CURL commands
// This file shows how to define cURL commands that can be converted to k6 tests

// Single cURL command
const CURL = `curl -X POST https://jsonplaceholder.typicode.com/posts \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"title":"Test Post","body":"This is a test post","userId":1}'`;

// Multiple cURL commands (recommended format)
const CURL_ARRAY = [
 `curl -X GET "https://reqres.in/api/users?page=2"`,
 `curl -X GET "https://reqres.in/api/users/2"`,
 `curl -X POST "https://reqres.in/api/users" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "morpheus",
    "job": "leader"
  }'`,
  `curl -X PUT "https://reqres.in/api/users/2" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "morpheus",
    "job": "zion resident"
  }'`,
  `curl -X DELETE "https://reqres.in/api/users/2"`,
];

// Example with authentication
const CURL_WITH_AUTH = [
  `curl -X GET https://api.github.com/user \
   -H "Authorization: token YOUR_TOKEN_HERE" \
   -H "Accept: application/vnd.github.v3+json"`,
   
  `curl -X GET https://api.github.com/user/repos \
   -H "Authorization: token YOUR_TOKEN_HERE" \
   -H "Accept: application/vnd.github.v3+json"`
];

// Complex example with query parameters
const CURL_COMPLEX = [
  `curl -X GET "https://jsonplaceholder.typicode.com/posts?userId=1&_limit=10" \
   -H "Accept: application/json"`,
   
  `curl -X POST https://httpbin.org/post \
   -H "Content-Type: application/json" \
   -H "User-Agent: k6-performance-test/1.0" \
   -H "X-Custom-Header: test-value" \
   -d '{"timestamp":"2025-01-01T00:00:00Z","data":{"test":true,"number":42}}'`
];

export { CURL, CURL_ARRAY, CURL_WITH_AUTH, CURL_COMPLEX };