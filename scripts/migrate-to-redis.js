const fs = require('fs');
const path = require('path');

// Helper to load env variables from .env.local or .env
function loadEnv() {
  const envPaths = [
    path.join(__dirname, '..', '.env.local'),
    path.join(__dirname, '..', '.env')
  ];
  
  for (const envPath of envPaths) {
    if (fs.existsSync(envPath)) {
      console.log(`Loading environment from ${path.basename(envPath)}`);
      const lines = fs.readFileSync(envPath, 'utf8').split('\n');
      for (const line of lines) {
        const match = line.match(/^\s*([^#\s=]+)\s*=\s*(.*)\s*$/);
        if (match) {
          const key = match[1];
          let val = match[2].trim();
          // Remove quotes if any
          if (val.startsWith('"') && val.endsWith('"')) {
            val = val.substring(1, val.length - 1);
          } else if (val.startsWith("'") && val.endsWith("'")) {
            val = val.substring(1, val.length - 1);
          }
          process.env[key] = val;
        }
      }
    }
  }
}

loadEnv();

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!url || !token) {
  console.error('Error: UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN is missing in environment variables.');
  console.log('Please ensure you have them in your .env.local file:');
  console.log('UPSTASH_REDIS_REST_URL=your_url');
  console.log('UPSTASH_REDIS_REST_TOKEN=your_token');
  process.exit(1);
}

async function uploadToRedis(key, data) {
  console.log(`Uploading ${key}...`);
  const response = await fetch(`${url}/set/${key}`, {
    headers: {
      Authorization: `Bearer ${token}`
    },
    method: 'POST',
    body: JSON.stringify(data)
  });
  
  const result = await response.json();
  if (result.error) {
    throw new Error(`Upstash error: ${result.error}`);
  }
  console.log(`Successfully uploaded ${key}`);
}

async function run() {
  try {
    const goalsPath = path.join(__dirname, '..', 'data', 'goals.json');
    const settingsPath = path.join(__dirname, '..', 'data', 'settings.json');
    
    if (fs.existsSync(goalsPath)) {
      const goalsData = fs.readFileSync(goalsPath, 'utf8');
      const parsedGoals = JSON.parse(goalsData);
      await uploadToRedis('goals', parsedGoals);
    } else {
      console.log('goals.json not found, skipping goals migration.');
    }
    
    if (fs.existsSync(settingsPath)) {
      const settingsData = fs.readFileSync(settingsPath, 'utf8');
      const parsedSettings = JSON.parse(settingsData);
      await uploadToRedis('settings', parsedSettings);
    } else {
      console.log('settings.json not found, skipping settings migration.');
    }
    
    console.log('🎉 Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

run();
