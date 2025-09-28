# K6 Performance Testing Template

Template project untuk performance testing menggunakan k6 dengan Node.js, mirip dengan Postman's performance testing features.

## 📁 Struktur Project

```
k6-template/
├── helper/
│   ├── setup.js              # Performance test setup class
│   ├── loadProfiles.js        # Load profile configurations
│   ├── convertCurl.js         # Basic cURL to k6 converter
│   └── advancedConverter.js   # Advanced multi-file converter
├── tests/
│   ├── smoke-test.js          # Smoke test example
│   ├── performance-test.js    # Load test example
│   ├── stress-test.js         # Stress test example
│   ├── custom-performance-test.js # Custom test example
│   └── */                     # Generated test folders
├── examples/
│   ├── curl-commands.js       # cURL examples
│   ├── simple-curl.js         # Simple converter example
│   └── convert-curl-array.js  # Array converter example
├── scripts/
│   ├── run-test.sh           # Test runner script
│   └── curl-to-k6.js         # Terminal cURL converter
└── package.json
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Tests
```bash
# Smoke test (1 VU, 30s)
npm run test:smoke

# Load test (10 VUs, 30s)  
npm run test:load

# Stress test (50 VUs, 10m)
npm run test:stress

# Custom test
npm run test:custom
```

### 3. Convert cURL to k6
```bash
# From cURL command
node scripts/curl-to-k6.js "curl -X GET https://api.example.com/users" tests/api-test.js

# From examples file
npm run curl:example
```

## 🎯 Load Profiles (Mirip Postman)

| Profile | VUs | Duration | Description | Use Case |
|---------|-----|----------|-------------|----------|
| `smoke` | 1 | 30s | Basic functionality check | CI/CD validation |
| `load` | 10 | 30s | Normal expected load | Production simulation |
| `stress` | 50 | 10m | High load testing | Breaking point analysis |
| `spike` | 100 | 5m | Sudden traffic increase | Traffic spike handling |
| `volume` | 100 | 30m | Large data processing | Long-running tests |

### Custom Load Profile
```javascript
import { PerformanceTestSetup } from './helper/setup.js';

const testSetup = new PerformanceTestSetup()
  .setLoadProfile('load')  // atau 'smoke', 'stress', 'spike', 'volume'
  .setBaseUrl('https://your-api.com')
  .addEndpoint('GET', '/api/users');

export const options = testSetup.getK6Options();
```

## 🔄 cURL to k6 Converter

### Features
- Convert single atau multiple cURL commands ke k6 tests
- Support semua HTTP methods (GET, POST, PUT, DELETE, PATCH)
- Automatic JSON body parsing dan formatting
- Header extraction dan conversion
- Load profile integration
- Multiple output formats (single file, separate files, by domain/method)

### Basic Usage

#### Dari File dengan CURL Constants
```javascript
// Di examples/my-curls.js
const CURL_ARRAY = [
  `curl -X GET https://api.example.com/users`,
  `curl -X POST https://api.example.com/users -H "Content-Type: application/json" -d '{"name":"John"}'`
];

// Convert ke k6 test
import { convertCurlToK6 } from '../helper/convertCurl.js';
convertCurlToK6(CURL_ARRAY, './tests/api-test.js', {
  loadProfile: 'load',
  testName: 'API Test Suite'
});
```

#### Dari Terminal
```bash
# Single cURL command
node scripts/curl-to-k6.js "curl -X GET https://api.example.com/users" tests/users-test.js

# Dari file examples
node scripts/curl-to-k6.js --file examples/curl-commands.js tests/generated-test.js --load-profile smoke

# Dengan options
node scripts/curl-to-k6.js "curl ..." tests/test.js --test-name "My Test" --sleep 2
```

### Advanced Converter (Multiple Files)
```javascript
import { generateTestsByDomain, generateCollectionTest } from './helper/advancedConverter.js';

// Generate berdasarkan domain (separate folders)
generateTestsByDomain(curlArray, { 
  outputDir: './tests/',
  loadProfile: 'load' 
});

// Generate collection file (semua dalam 1 file)
generateCollectionTest(curlArray, 'API Collection', {
  loadProfile: 'stress'
});
```

## ⚙️ Konfigurasi & Customization

### Custom Load Profile Creation

#### Method 1: Custom Profile dengan MS Duration
```javascript
import { setupCustomTest } from './helper/setup.js';

const testSetup = setupCustomTest(
  25,        // VUs (Virtual Users)
  180000,    // Duration dalam milliseconds (3 menit)
  'https://your-api.com'
);
```

#### Method 2: Direct Profile Definition
```javascript
import { PerformanceTestSetup } from './helper/setup.js';

const testSetup = new PerformanceTestSetup()
  .setCustomLoadProfile('MyTest', 15, 300000, 'Custom load test')
  .setBaseUrl('https://api.example.com')
  .addEndpoint('GET', '/users')
  .addEndpoint('POST', '/users');
```

### Override Options di Test File
```javascript
export const options = {
  ...testSetup.getK6Options(),
  // Override durasi
  duration: '30s',
  vus: 5,
  // Override thresholds
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.1']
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
  http_reqs: ['rate>10'],             // More than 10 RPS
}
```

### Environment Variables
```bash
# Set environment variables
export BASE_URL=https://staging.api.com
export API_TOKEN=your_token_here

# Run dengan environment
k6 run -e BASE_URL=$BASE_URL tests/api-test.js
```

## � Reporting & Analysis

### Generate JSON Output
```bash
# Run test dengan JSON output
k6 run --out json=results.json tests/performance-test.js

# Export summary
k6 run --summary-export=summary.json tests/performance-test.js
```

### HTML Reports (Manual)
```bash
# Install k6-html-reporter (jika tersedia)
npm install -g k6-html-reporter

# Generate HTML report
k6-html-reporter results.json --output reports/
```

### Custom Checks & Metrics
```javascript
import { check } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

// Custom metrics
const apiErrors = new Counter('api_errors');
const apiSuccessRate = new Rate('api_success');
const apiDuration = new Trend('api_duration');

export default function () {
  const response = http.get('https://api.example.com/users');
  
  // Custom checks
  const success = check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500
  });
  
  // Update custom metrics
  apiSuccessRate.add(success);
  if (!success) apiErrors.add(1);
  apiDuration.add(response.timings.duration);
}
```

## 🛠 Development & Debugging

### Debug Mode
```bash
# HTTP debug (lihat request/response detail)
k6 run --http-debug tests/debug-test.js

# Console logging dalam test
console.log(`VU: ${__VU}, Iteration: ${__ITER}`);
console.log('Response:', response.body);
```

### Data-Driven Testing
```javascript
import { SharedArray } from 'k6/data';

// Load CSV data
const testData = new SharedArray('users', function () {
  return JSON.parse(open('./data/users.json'));
});

export default function () {
  const user = testData[Math.floor(Math.random() * testData.length)];
  // Use user data in request
}
```

## 🚀 Production Tips

### CI/CD Integration
```yaml
# GitHub Actions example
- name: Run k6 Performance Test
  run: |
    k6 run --quiet --out json=results.json tests/smoke-test.js
    
- name: Check Results
  run: |
    if grep -q '"error"' results.json; then
      echo "Performance test failed"
      exit 1
    fi
```

### Best Practices
- Gunakan `smoke` profile untuk CI/CD validation
- Gunakan `load` profile untuk regular performance testing
- Gunakan `stress` profile untuk capacity planning
- Always set reasonable thresholds
- Monitor response times dan error rates
- Use environment variables untuk different environments

## 📚 Resources

- [k6 Documentation](https://k6.io/docs/)
- [k6 Test Types](https://k6.io/docs/test-types/introduction/)
- [k6 Thresholds](https://k6.io/docs/using-k6/thresholds/)
- [k6 Metrics](https://k6.io/docs/using-k6/metrics/)