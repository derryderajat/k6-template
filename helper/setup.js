import { loadProfiles, getLoadProfile, createCustomProfile } from './loadProfiles.js';

// Performance Test Configuration Setup
export class PerformanceTestSetup {
  constructor() {
    this.currentProfile = null;
    this.baseUrl = 'https://httpbin.org';
    this.endpoints = [];
  }

  // Set load profile (similar to Postman's load profile selection)
  setLoadProfile(profileName) {
    this.currentProfile = getLoadProfile(profileName);
    console.log(`✓ Selected load profile: ${this.currentProfile.name}`);
    console.log(`  Description: ${this.currentProfile.description}`);
    console.log(`  VUs: ${this.currentProfile.vus}`);
    console.log(`  Duration: ${this.currentProfile.testDuration}`);
    return this;
  }

  // Create custom load profile
  setCustomLoadProfile(name, vus, testDurationMs, description) {
    this.currentProfile = createCustomProfile(name, vus, testDurationMs, description);
    console.log(`✓ Created custom load profile: ${this.currentProfile.name}`);
    return this;
  }

  // Set base URL for testing
  setBaseUrl(url) {
    this.baseUrl = url;
    console.log(`✓ Base URL set to: ${this.baseUrl}`);
    return this;
  }

  // Add endpoint to test
  addEndpoint(method, path, options = {}) {
    this.endpoints.push({
      method: method.toLowerCase(),
      path: path,
      options: options
    });
    console.log(`✓ Added endpoint: ${method.toUpperCase()} ${path}`);
    return this;
  }

  // Get k6 options configuration
  getK6Options() {
    if (!this.currentProfile) {
      throw new Error('Load profile not set. Use setLoadProfile() or setCustomLoadProfile() first.');
    }

    return {
      stages: this.currentProfile.stages,
      thresholds: this.currentProfile.thresholds
    };
  }

  // Get test summary
  getTestSummary() {
    if (!this.currentProfile) {
      return 'No load profile configured';
    }

    return {
      profile: this.currentProfile.name,
      description: this.currentProfile.description,
      vus: this.currentProfile.vus,
      duration: this.currentProfile.testDuration,
      stages: this.currentProfile.stages.length,
      endpoints: this.endpoints.length,
      baseUrl: this.baseUrl
    };
  }

  // Print test configuration
  printConfiguration() {
    const summary = this.getTestSummary();
    console.log('\n=== Performance Test Configuration ===');
    console.log(`Profile: ${summary.profile}`);
    console.log(`Description: ${summary.description}`);
    console.log(`Virtual Users: ${summary.vus}`);
    console.log(`Test Duration: ${summary.duration}`);
    console.log(`Stages: ${summary.stages}`);
    console.log(`Base URL: ${summary.baseUrl}`);
    console.log(`Endpoints: ${summary.endpoints}`);
    console.log('=====================================\n');
  }
}

