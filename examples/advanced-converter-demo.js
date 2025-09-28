// Advanced cURL Converter Examples
import { 
  generateTestsByDomain, 
  generateTestsByMethod, 
  generateSeparateTestFiles, 
  generateCollectionTest,
  AdvancedCurlConverter 
} from '../helper/advancedConverter.js';

// Import cURL commands
import { CURL_ARRAY, CURL_WITH_AUTH, CURL_COMPLEX } from './curl-commands.js';

console.log('🚀 Advanced cURL Converter Demo\n');

// 1. Generate tests by domain (group by website)
console.log('1. Generating tests grouped by domain...');
generateTestsByDomain([...CURL_ARRAY, ...CURL_COMPLEX], {
  outputDir: './tests/by-domain',
  loadProfile: 'smoke'
});

// 2. Generate tests by HTTP method 
console.log('\n2. Generating tests grouped by HTTP method...');
generateTestsByMethod(CURL_ARRAY, {
  outputDir: './tests/by-method',
  loadProfile: 'load',
  domain: 'jsonplaceholder'
});

// 3. Generate separate file for each endpoint
console.log('\n3. Generating separate files for each endpoint...');
generateSeparateTestFiles(CURL_ARRAY.slice(0, 3), {
  outputDir: './tests/separate',
  loadProfile: 'smoke',
  prefix: 'endpoint'
});

// 4. Generate collection (all in one file)
console.log('\n4. Generating collection file...');
generateCollectionTest(CURL_ARRAY, 'JSONPlaceholder API', {
  outputDir: './tests/collections',
  loadProfile: 'load'
});

// 5. Custom grouping
console.log('\n5. Custom grouping example...');
const customGroups = {
  'User Management': CURL_ARRAY.slice(0, 2), // GET requests
  'Content Creation': CURL_ARRAY.slice(2, 4), // POST and PUT
  'Cleanup': CURL_ARRAY.slice(4) // DELETE
};

const converter = new AdvancedCurlConverter();
converter.generateMultipleFiles(customGroups, {
  outputDir: './tests/custom-groups',
  loadProfile: 'stress'
});

console.log('\n✅ All conversions completed!');
console.log('\nGenerated file structure:');
console.log('tests/');
console.log('├── by-domain/           # Grouped by domain');
console.log('├── by-method/           # Grouped by HTTP method');
console.log('├── separate/            # Individual endpoint files');
console.log('├── collections/         # Single collection file');
console.log('└── custom-groups/       # Custom business logic grouping');