// Load Profiles Configuration - Similar to Postman Performance Testing
export const loadProfiles = {
  // Basic load testing profiles
  smoke: {
    name: "Smoke Test",
    description: "Minimal load to verify system works",
    vus: 1,
    testDuration: "30s", // 30 seconds
    stages: [
      { duration: "30s", target: 1 }
    ],
    // thresholds: {
    //   http_req_duration: ['p(95)<2000'], // 95% under 2s
    //   http_req_failed: ['rate<0.01'],    // <1% errors
    // }
  },

  load: {
    name: "Load Test",
    description: "Normal expected load",
    vus: 10,
    testDuration: "30s", // 5 minutes
    stages: [
      { duration: "1m", target: 10 },  // Ramp up
      { duration: "3m", target: 10 },  // Stay
      { duration: "1m", target: 0 }    // Ramp down
    ],
    thresholds: {
      http_req_duration: ['p(95)<1500'],
      http_req_failed: ['rate<0.05'],
      http_reqs: ['rate>5'],
    }
  },

  stress: {
    name: "Stress Test", 
    description: "High load to find breaking point",
    vus: 50,
    testDuration: "10m", // 10 minutes
    stages: [
      { duration: "2m", target: 20 },   // Ramp up to 20
      { duration: "2m", target: 20 },   // Stay at 20
      { duration: "2m", target: 50 },   // Ramp up to 50
      { duration: "2m", target: 50 },   // Stay at 50
      { duration: "2m", target: 0 }     // Ramp down
    ],
    thresholds: {
      http_req_duration: ['p(95)<3000'],
      http_req_failed: ['rate<0.1'],
      http_reqs: ['rate>10'],
    }
  },

  spike: {
    name: "Spike Test",
    description: "Sudden load increase",
    vus: 100,
    testDuration: "5m", // 5 minutes
    stages: [
      { duration: "1m", target: 10 },   // Normal load
      { duration: "30s", target: 100 }, // Sudden spike
      { duration: "1m", target: 100 },  // Maintain spike
      { duration: "30s", target: 10 },  // Back to normal
      { duration: "2m", target: 10 }    // Maintain normal
    ],
    thresholds: {
      http_req_duration: ['p(90)<5000'],
      http_req_failed: ['rate<0.15'],
    }
  },

  volume: {
    name: "Volume Test",
    description: "Large amount of data processing",
    vus: 100,
    testDuration: "30m", // 30 minutes
    stages: [
      { duration: "5m", target: 100 },
      { duration: "20m", target: 100 },
      { duration: "5m", target: 0 }
    ],
    thresholds: {
      http_req_duration: ['p(95)<2000'],
      http_req_failed: ['rate<0.05'],
      http_reqs: ['rate>50'],
    }
  },

  // Custom profile template
  custom: {
    name: "Custom Test",
    description: "Customizable load profile",
    vus: 20,
    testDuration: "3m",
    stages: [
      { duration: "1m", target: 20 },
      { duration: "1m", target: 20 },
      { duration: "1m", target: 0 }
    ],
    thresholds: {
      http_req_duration: ['p(95)<2000'],
      http_req_failed: ['rate<0.05'],
    }
  }
};

// Helper function to get profile by name
export function getLoadProfile(profileName) {
  const profile = loadProfiles[profileName.toLowerCase()];
  if (!profile) {
    throw new Error(`Load profile '${profileName}' not found. Available: ${Object.keys(loadProfiles).join(', ')}`);
  }
  return profile;
}

// Helper function to create custom profile
export function createCustomProfile(name, vus, testDurationMs, description = '') {
  const testDuration = `${Math.floor(testDurationMs / 1000)}s`;
  const rampUpDuration = `${Math.floor(testDurationMs / 1000 / 5)}s`; // 20% for ramp up
  const steadyDuration = `${Math.floor(testDurationMs / 1000 * 0.6)}s`; // 60% steady
  const rampDownDuration = `${Math.floor(testDurationMs / 1000 / 5)}s`; // 20% ramp down
  
  return {
    name: name,
    description: description || `Custom test with ${vus} VUs for ${testDuration}`,
    vus: vus,
    testDuration: testDuration,
    stages: [
      { duration: rampUpDuration, target: vus },
      { duration: steadyDuration, target: vus },
      { duration: rampDownDuration, target: 0 }
    ],
    thresholds: {
      http_req_duration: ['p(95)<2000'],
      http_req_failed: ['rate<0.05'],
    }
  };
}