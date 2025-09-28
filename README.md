## 📊 HTML Reporting

### Generate HTML Reports from k6 Results

```bash
# Run test and generate JSON output
k6 run --out json=results.json tests/performance-test.js

# Convert JSON to HTML using k6-reporter
npm install -g k6-reporter
k6-reporter results.json

# Or use built-in summary
k6 run --summary-export=summary.json tests/performance-test.js
```

### Package Scripts for HTML Reports

```bash
# Generate HTML report
npm run test:html

# Generate detailed report with trends
npm run test:report

# Generate dashboard
npm run test:dashboard
```

### HTML Report Features
- Interactive charts and graphs
- Response time trends
- Error rate analysis
- Throughput metrics
- Detailed request/response logs
- Performance thresholds visualization

### Custom HTML Template
Create custom HTML templates in `reports/template.html` to match your branding and reporting needs.

## 🔄 cURL to k6 Converter

### Features
- Convert single or multiple cURL commands to k6 tests
- Support for all HTTP methods (GET, POST, PUT, DELETE, PATCH)
- Automatic JSON body parsing and formatting
- Header extraction and conversion
- Load profile integration
- Custom test naming and configuration

### Usage Examples

#### From File with CURL Constants
```javascript
// In examples/my-curls.js
const CURL_ARRAY = [
  `curl -X GET https://api.example.com/users`,
  `curl -X POST https://api.example.com/users -H "Content-Type: application/json" -d '{"name":"John"}'`
];

// Convert to k6 test
import { convertCurlToK6 } from '../helper/convertCurl.js';
convertCurlToK6(CURL_ARRAY, './tests/api-test.js', {
  loadProfile: 'load',
  testName: 'API Test Suite'
});
```

#### From Terminal
```bash
# Single cURL command
node scripts/curl-to-k6.js "curl -X GET https://api.example.com/users" tests/users-test.js

# From file
node scripts/curl-to-k6.js --file examples/curl-commands.js tests/generated-test.js --load-profile stress

# With options
node scripts/curl-to-k6.js "curl -X POST ..." tests/post-test.js --test-name "Custom Test" --sleep 2
```

#### Advanced Converter Options
```javascript
const options = {
  loadProfile: 'stress',           // smoke, load, stress, spike, volume
  testName: 'Custom API Test',     // Test name in comments
  baseUrl: 'https://api.com',      // Override base URL
  sleepDuration: '1-3',            // Sleep between requests
  addSleep: true,                  // Enable/disable sleep
  separateFiles: true,             // Generate separate files per endpoint
  outputDir: './tests/api/'        // Output directory
};
```

## 🎯 Load Profile Customization

### Built-in Load Profiles

| Profile | VUs | Duration | Description | Use Case |
|---------|-----|----------|-------------|----------|
| `smoke` | 1 | 30s | Basic functionality check | CI/CD validation |
| `load` | 10 | 30s | Normal expected load | Production simulation |
| `stress` | 50 | 10m | High load testing | Breaking point analysis |
| `spike` | 100 | 5m | Sudden traffic increase | Traffic spike handling |
| `volume` | 100 | 30m | Large data processing | Long-running tests |

### Custom Load Profile Creation

```javascript
// Method 1: Using createCustomProfile
const customProfile = createCustomProfile(
  'MyTest',     // name
  25,           // VUs
  300000,       // duration in ms (5 minutes)
  'Custom load test for API endpoints'
);

// Method 2: Direct definition
const myProfile = {
  name: "Custom Profile",
  vus: 15,
  stages: [
    { duration: "2m", target: 15 },
    { duration: "5m", target: 15 },
    { duration: "1m", target: 0 }
  ],
  thresholds: {
    http_req_duration: ['p(95)<2500'],
    http_req_failed: ['rate<0.05'],
    http_reqs: ['rate>10']
  }
};
```

### Threshold Configuration

```javascript
thresholds: {
  // Response time thresholds
  http_req_duration: [
    'p(90)<1000',    // 90% under 1s
    'p(95)<1500',    // 95% under 1.5s
    'p(99)<2000'     // 99% under 2s
  ],
  
  // Error rate thresholds
  http_req_failed: ['rate<0.05'],     // Less than 5% errors
  
  // Request rate thresholds
  http_reqs: ['rate>20'],             // More than 20 RPS
  
  // Custom metric thresholds
  login_duration: ['avg<200'],        // Custom metric
  data_received: ['rate>1000000']     // Data transfer rate
}
```

## 🚀 Advanced Usage

### Environment Configuration
```bash
# Set environment variables
export BASE_URL=https://staging.api.com
export API_TOKEN=your_token_here
export TEST_DATA_SIZE=1000

# Run with environment
k6 run -e BASE_URL=$BASE_URL -e API_TOKEN=$API_TOKEN tests/api-test.js
```

### Data-Driven Testing
```javascript
// Using CSV data
import { SharedArray } from 'k6/data';
import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';

const csvData = new SharedArray('users', function () {
  return papaparse.parse(open('./data/users.csv'), { header: true }).data;
});

export default function () {
  const user = csvData[Math.floor(Math.random() * csvData.length)];
  // Use user data in requests
}
```

### Custom Checks and Metrics
```javascript
import { check } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

// Custom metrics
const loginErrors = new Counter('login_errors');
const loginSuccessRate = new Rate('login_success');
const loginDuration = new Trend('login_duration');

export default function () {
  const response = http.post('/login', payload);
  
  // Custom checks
  const loginSuccess = check(response, {
    'login successful': (r) => r.status === 200,
    'response contains token': (r) => r.json('token') !== null
  });
  
  // Update custom metrics
  loginSuccessRate.add(loginSuccess);
  if (!loginSuccess) loginErrors.add(1);
  loginDuration.add(response.timings.duration);
}
```

### Debugging and Development
```javascript
// Add console logging
console.log(`VU: ${__VU}, Iteration: ${__ITER}`);
console.log('Response:', response.body);

// Add response validation
if (response.status !== 200) {
  console.error(`Request failed: ${response.status} ${response.body}`);
}

// Use k6 debug mode
// k6 run --http-debug tests/debug-test.js
```

### CI/CD Integration
```yaml
# GitHub Actions example
- name: Run k6 Performance Test
  run: |
    k6 run --out json=results.json tests/performance-test.js
    
- name: Upload Results
  uses: actions/upload-artifact@v2
  with:
    name: k6-results
    path: results.json
```