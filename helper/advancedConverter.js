import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { dirname, join, basename } from 'path';
import { CurlToK6Converter } from './convertCurl.js';

// Advanced cURL to k6 Converter with multiple file support
export class AdvancedCurlConverter {
  constructor() {
    this.converter = new CurlToK6Converter();
    this.baseOutputDir = './tests';
  }

  // Generate multiple test files from grouped cURL commands
  generateMultipleFiles(curlGroups, options = {}) {
    const {
      outputDir = this.baseOutputDir,
      loadProfile = 'smoke',
      createFolders = true
    } = options;

    const results = [];

    Object.entries(curlGroups).forEach(([groupName, curlCommands]) => {
      try {
        // Extract domain to create folder structure
        const firstCurl = Array.isArray(curlCommands) ? curlCommands[0] : curlCommands;
        const parsed = this.converter.parseCurl(firstCurl);
        const domain = new URL(parsed.url).hostname.replace(/\./g, '-');
        
        // Create output path
        const folderName = groupName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        const outputPath = join(outputDir, folderName, `${domain}-test.js`);
        
        // Generate test content
        const testContent = this.converter.generateK6Test(
          Array.isArray(curlCommands) ? curlCommands : [curlCommands],
          {
            loadProfile,
            testName: `${groupName} API Test`,
            sleepDuration: '1-2'
          }
        );

        // Save file
        if (createFolders) {
          const dir = dirname(outputPath);
          if (!existsSync(dir)) {
            mkdirSync(dir, { recursive: true });
          }
        }

        writeFileSync(outputPath, testContent, 'utf8');
        
        results.push({
          group: groupName,
          file: outputPath,
          success: true,
          commandCount: Array.isArray(curlCommands) ? curlCommands.length : 1
        });

        console.log(`✅ Generated: ${outputPath} (${Array.isArray(curlCommands) ? curlCommands.length : 1} commands)`);
      } catch (error) {
        results.push({
          group: groupName,
          success: false,
          error: error.message
        });
        console.error(`❌ Failed to generate ${groupName}: ${error.message}`);
      }
    });

    return results;
  }

  // Generate separate files for each endpoint
  generateSeparateFiles(curlCommands, options = {}) {
    const {
      outputDir = this.baseOutputDir,
      loadProfile = 'smoke',
      prefix = 'test'
    } = options;

    const results = [];

    curlCommands.forEach((curl, index) => {
      try {
        const parsed = this.converter.parseCurl(curl);
        const domain = new URL(parsed.url).hostname;
        const path = new URL(parsed.url).pathname.replace(/[^a-z0-9]/gi, '-');
        const method = parsed.method.toLowerCase();
        
        const fileName = `${prefix}-${method}${path}.js`;
        const folderName = domain.replace(/\./g, '-');
        const outputPath = join(outputDir, folderName, fileName);
        
        const testContent = this.converter.generateK6Test([curl], {
          loadProfile,
          testName: `${method.toUpperCase()} ${parsed.url}`,
          sleepDuration: '1'
        });

        // Create directory and save file
        const dir = dirname(outputPath);
        if (!existsSync(dir)) {
          mkdirSync(dir, { recursive: true });
        }

        writeFileSync(outputPath, testContent, 'utf8');
        
        results.push({
          method: method.toUpperCase(),
          url: parsed.url,
          file: outputPath,
          success: true
        });

        console.log(`✅ Generated: ${outputPath}`);
      } catch (error) {
        results.push({
          index,
          success: false,
          error: error.message
        });
        console.error(`❌ Failed to generate file for command ${index}: ${error.message}`);
      }
    });

    return results;
  }

  // Generate by HTTP method groups
  generateByHttpMethod(curlCommands, options = {}) {
    const {
      outputDir = this.baseOutputDir,
      loadProfile = 'smoke',
      domain = 'api'
    } = options;

    // Group by HTTP method
    const methodGroups = {};
    
    curlCommands.forEach(curl => {
      const parsed = this.converter.parseCurl(curl);
      const method = parsed.method.toUpperCase();
      
      if (!methodGroups[method]) {
        methodGroups[method] = [];
      }
      methodGroups[method].push(curl);
    });

    // Generate file for each method
    const results = [];
    
    Object.entries(methodGroups).forEach(([method, curls]) => {
      try {
        const fileName = `${method.toLowerCase()}-tests.js`;
        const outputPath = join(outputDir, domain, fileName);
        
        const testContent = this.converter.generateK6Test(curls, {
          loadProfile,
          testName: `${method} Methods Test`,
          sleepDuration: '1-2'
        });

        // Create directory and save file
        const dir = dirname(outputPath);
        if (!existsSync(dir)) {
          mkdirSync(dir, { recursive: true });
        }

        writeFileSync(outputPath, testContent, 'utf8');
        
        results.push({
          method,
          file: outputPath,
          commandCount: curls.length,
          success: true
        });

        console.log(`✅ Generated ${method}: ${outputPath} (${curls.length} commands)`);
      } catch (error) {
        results.push({
          method,
          success: false,
          error: error.message
        });
        console.error(`❌ Failed to generate ${method} tests: ${error.message}`);
      }
    });

    return results;
  }

  // Generate collection file (all commands in one file)
  generateCollection(curlCommands, collectionName, options = {}) {
    const {
      outputDir = this.baseOutputDir,
      loadProfile = 'load'
    } = options;

    try {
      const fileName = `${collectionName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-collection.js`;
      const outputPath = join(outputDir, fileName);
      
      const testContent = this.converter.generateK6Test(curlCommands, {
        loadProfile,
        testName: `${collectionName} Collection`,
        sleepDuration: '1-3'
      });

      // Create directory and save file
      const dir = dirname(outputPath);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }

      writeFileSync(outputPath, testContent, 'utf8');
      
      console.log(`✅ Generated collection: ${outputPath} (${curlCommands.length} commands)`);
      
      return {
        collection: collectionName,
        file: outputPath,
        commandCount: curlCommands.length,
        success: true
      };
    } catch (error) {
      console.error(`❌ Failed to generate collection: ${error.message}`);
      return {
        collection: collectionName,
        success: false,
        error: error.message
      };
    }
  }
}

// Utility functions for easy use
export function generateTestsByDomain(curlCommands, options = {}) {
  const converter = new AdvancedCurlConverter();
  
  // Group by domain
  const domainGroups = {};
  
  curlCommands.forEach(curl => {
    const parsed = converter.converter.parseCurl(curl);
    const domain = new URL(parsed.url).hostname;
    
    if (!domainGroups[domain]) {
      domainGroups[domain] = [];
    }
    domainGroups[domain].push(curl);
  });

  return converter.generateMultipleFiles(domainGroups, options);
}

export function generateTestsByMethod(curlCommands, options = {}) {
  const converter = new AdvancedCurlConverter();
  return converter.generateByHttpMethod(curlCommands, options);
}

export function generateSeparateTestFiles(curlCommands, options = {}) {
  const converter = new AdvancedCurlConverter();
  return converter.generateSeparateFiles(curlCommands, options);
}

export function generateCollectionTest(curlCommands, collectionName, options = {}) {
  const converter = new AdvancedCurlConverter();
  return converter.generateCollection(curlCommands, collectionName, options);
}