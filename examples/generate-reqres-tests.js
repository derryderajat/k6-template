// Generate berbagai macam file dari CURL_ARRAY yang sudah ada
import { generateTestsByMethod, generateCollectionTest } from '../helper/advancedConverter.js';
import { CURL_ARRAY } from './curl-commands.js';

console.log('🔧 Generating multiple test files from CURL_ARRAY...\n');

// 1. Generate collection file (semua dalam 1 file) 
console.log('1. Generating Reqres Collection...');
generateCollectionTest(CURL_ARRAY, 'Reqres API', {
  outputDir: './tests',
  loadProfile: 'smoke'
});

// 2. Generate by HTTP method (GET, POST, PUT, DELETE terpisah)
console.log('\n2. Generating by HTTP methods...');
generateTestsByMethod(CURL_ARRAY, {
  outputDir: './tests/reqres',
  loadProfile: 'load',
  domain: 'reqres'
});

// 3. Generate specific scenarios
console.log('\n3. Generating specific test scenarios...');

// User read operations
const readOperations = CURL_ARRAY.filter(curl => curl.includes('GET'));
generateCollectionTest(readOperations, 'Reqres Read Operations', {
  outputDir: './tests/reqres',
  loadProfile: 'smoke'
});

// User write operations  
const writeOperations = CURL_ARRAY.filter(curl => 
  curl.includes('POST') || curl.includes('PUT') || curl.includes('DELETE')
);
generateCollectionTest(writeOperations, 'Reqres Write Operations', {
  outputDir: './tests/reqres',
  loadProfile: 'load'
});

console.log('\n✅ Generated multiple test files:');
console.log('├── tests/reqres-api-collection.js       # All endpoints');
console.log('├── tests/reqres/get-tests.js            # GET methods only');  
console.log('├── tests/reqres/post-tests.js           # POST methods only');
console.log('├── tests/reqres/put-tests.js            # PUT methods only');
console.log('├── tests/reqres/delete-tests.js         # DELETE methods only');
console.log('├── tests/reqres/reqres-read-operations-collection.js   # Read ops');
console.log('└── tests/reqres/reqres-write-operations-collection.js  # Write ops');

console.log('\n🚀 Run tests with:');
console.log('k6 run tests/reqres-api-collection.js');
console.log('k6 run tests/reqres/get-tests.js');
console.log('k6 run tests/reqres/post-tests.js');