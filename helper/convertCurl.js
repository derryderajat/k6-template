import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { dirname } from 'path';

// cURL to k6 Converter
export class CurlToK6Converter {
  constructor() {
    this.requests = [];
  }

  // Parse cURL command and convert to k6 format
  parseCurl(curlCommand) {
    // Remove 'curl' from the beginning and clean up
    let curl = curlCommand.replace(/^curl\s*/, '').trim();
    
    // Extract URL
    const urlMatch = curl.match(/(['"])(https?:\/\/[^'"]*)\1|https?:\/\/[^\s]*/);
    let url = '';
    if (urlMatch) {
      url = urlMatch[2] || urlMatch[0];
      curl = curl.replace(urlMatch[0], '').trim();
    }

    // Extract method
    let method = 'GET';
    const methodMatch = curl.match(/-X\s+(['"]?)([A-Z]+)\1/i);
    if (methodMatch) {
      method = methodMatch[2].toUpperCase();
      curl = curl.replace(methodMatch[0], '').trim();
    }

    // Extract headers
    const headers = {};
    const headerMatches = curl.matchAll(/-H\s+(['"])(.*?)\1/g);
    for (const match of headerMatches) {
      const header = match[2];
      const [key, ...valueParts] = header.split(':');
      if (key && valueParts.length > 0) {
        headers[key.trim()] = valueParts.join(':').trim();
      }
    }

    // Extract data/body
    let body = null;
    const dataMatch = curl.match(/(?:--data(?:-raw)?|-d)\s+(['"`])(.*?)\1/s);
    if (dataMatch) {
      body = dataMatch[2].replace(/\\n/g, '').replace(/\\t/g, '').trim();
      // Try to parse as JSON to validate
      try {
        JSON.parse(body);
      } catch (e) {
        // If not valid JSON, keep as string
      }
    }

    return {
      url,
      method,
      headers,
      body,
      originalCurl: curlCommand
    };
  }

  // Convert parsed cURL to k6 test function
  curlToK6Function(parsedCurl, functionName = 'testRequest') {
    const { url, method, headers, body } = parsedCurl;
    
    let k6Code = `  // Generated from cURL: ${method} ${url}\n`;
    
    // Handle JSON body properly
    if (body) {
      let parsedBody;
      try {
        parsedBody = JSON.parse(body);
        k6Code += `  const ${functionName}Data = ${JSON.stringify(parsedBody, null, 4)};\n\n`;
      } catch (e) {
        k6Code += `  const ${functionName}Data = \`${body}\`;\n\n`;
      }
    }
    
    k6Code += `  const ${functionName}Response = `;

    if (method === 'GET') {
      k6Code += `http.get('${url}'`;
      if (Object.keys(headers).length > 0) {
        k6Code += `, {\n      headers: ${JSON.stringify(headers, null, 6)}\n    }`;
      }
      k6Code += `);\n\n`;
    } else {
      k6Code += `http.${method.toLowerCase()}('${url}'`;
      if (body) {
        k6Code += `, \n    JSON.stringify(${functionName}Data)`;
      }
      k6Code += `, {\n      headers: ${JSON.stringify(headers, null, 6)}\n    }`;
      k6Code += `\n  );\n\n`;
    }

    // Add basic checks
    k6Code += `  check(${functionName}Response, {\n`;
    k6Code += `    '${method} status is 2xx': (r) => r.status >= 200 && r.status < 300,\n`;
    k6Code += `    '${method} response time < 2000ms': (r) => r.timings.duration < 2000,\n`;
    k6Code += `  });\n\n`;

    return k6Code;
  }

  // Generate complete k6 test file
  generateK6Test(curlCommands, options = {}) {
    const {
      loadProfile = 'load',
      baseUrlOverride = null,
      testName = 'Generated cURL Test',
      addSleep = true,
      sleepDuration = '1-3'
    } = options;

    let testCode = `import http from 'k6/http';\n`;
    testCode += `import { check, sleep } from 'k6';\n`;
    testCode += `import { PerformanceTestSetup } from '../helper/setup.js';\n\n`;

    // Parse all cURL commands
    const parsedCurls = curlCommands.map((curl, index) => ({
      ...this.parseCurl(curl),
      functionName: `request${index + 1}`
    }));

    // Determine base URL
    let baseUrl = baseUrlOverride;
    if (!baseUrl && parsedCurls.length > 0) {
      const firstUrl = new URL(parsedCurls[0].url);
      baseUrl = `${firstUrl.protocol}//${firstUrl.host}`;
    }

    // Setup configuration
    testCode += `// ${testName}\n`;
    testCode += `const testSetup = new PerformanceTestSetup()\n`;
    testCode += `  .setLoadProfile('${loadProfile}')\n`;
    if (baseUrl) {
      testCode += `  .setBaseUrl('${baseUrl}')\n`;
    }

    // Add endpoints to setup
    parsedCurls.forEach(parsed => {
      const urlPath = new URL(parsed.url).pathname + new URL(parsed.url).search;
      testCode += `  .addEndpoint('${parsed.method}', '${urlPath}')\n`;
    });

    testCode += `;\n\n`;
    testCode += `testSetup.printConfiguration();\n`;
    testCode += `export const options = testSetup.getK6Options();\n\n`;

    // Main test function
    testCode += `export default function () {\n`;

    // Add each request
    parsedCurls.forEach(parsed => {
      testCode += this.curlToK6Function(parsed, parsed.functionName);
    });

    // Add sleep if requested
    if (addSleep) {
      const [min, max] = sleepDuration.split('-').map(Number);
      if (max) {
        testCode += `  // Random sleep between ${min}-${max} seconds\n`;
        testCode += `  sleep(Math.random() * ${max - min} + ${min});\n`;
      } else {
        testCode += `  sleep(${min || 1});\n`;
      }
    }

    testCode += `}\n`;

    return testCode;
  }

  // Save test to file
  saveTestToFile(testCode, filePath) {
    try {
      // Create directory if it doesn't exist
      const dir = dirname(filePath);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
        console.log(`✓ Created directory: ${dir}`);
      }

      // Write file
      writeFileSync(filePath, testCode, 'utf8');
      console.log(`✓ Generated k6 test file: ${filePath}`);
      return true;
    } catch (error) {
      console.error(`✗ Error saving file: ${error.message}`);
      return false;
    }
  }

  // Convert from cURL array (from file constant)
  convertFromConstant(curlArray, outputPath, options = {}) {
    const testCode = this.generateK6Test(curlArray, options);
    return this.saveTestToFile(testCode, outputPath);
  }

  // Convert from single cURL command
  convertSingleCurl(curlCommand, outputPath, options = {}) {
    return this.convertFromConstant([curlCommand], outputPath, options);
  }
}

// Export utility functions for easy use
export function convertCurlToK6(curlCommands, outputPath, options = {}) {
  const converter = new CurlToK6Converter();
  const curlArray = Array.isArray(curlCommands) ? curlCommands : [curlCommands];
  return converter.convertFromConstant(curlArray, outputPath, options);
}

// Example usage in file:
/*
const CURL = [
  `curl -X POST https://jsonplaceholder.typicode.com/posts \\
   -H "Content-Type: application/json" \\
   -d '{"title":"foo","body":"bar","userId":1}'`,
   
  `curl -X GET https://jsonplaceholder.typicode.com/posts/1 \\
   -H "Accept: application/json"`
];

convertCurlToK6(CURL, './tests/generated-from-curl.js', {
  loadProfile: 'load',
  testName: 'API Test from cURL',
  sleepDuration: '1-2'
});
*/