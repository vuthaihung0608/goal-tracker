const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const https = require('https');

const GOALS_FILE = path.join(__dirname, '..', 'data', 'goals.json');
const SETTINGS_FILE = path.join(__dirname, '..', 'data', 'settings.json');

function getWebhookUrl() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const data = fs.readFileSync(SETTINGS_FILE, 'utf8');
      const settings = JSON.parse(data);
      return settings.discordWebhookUrl;
    }
  } catch (e) {
    console.error('Error reading settings.json:', e);
  }
  return null;
}

function sendDiscordMessage(content) {
  const webhookUrl = getWebhookUrl();
  if (!webhookUrl) {
    console.log('Discord webhook URL not configured in settings. Skipping reminder.');
    return;
  }

  const url = new URL(webhookUrl);
  const data = JSON.stringify({ content });
  
  const options = {
    hostname: url.hostname,
    path: url.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    }
  };

  const req = https.request(options, (res) => {
    if (res.statusCode === 204) {
      console.log('Successfully sent Discord reminder.');
    } else {
      console.error(`Failed to send Discord reminder. Status: ${res.statusCode}`);
    }
  });

  req.on('error', (e) => {
    console.error(`Problem sending Discord request: ${e.message}`);
  });

  req.write(data);
  req.end();
}

function checkGoalsAndRemind() {
  console.log(`[${new Date().toISOString()}] Checking goals for reminders...`);
  try {
    if (!fs.existsSync(GOALS_FILE)) return;
    const rawData = fs.readFileSync(GOALS_FILE, 'utf8');
    const goals = JSON.parse(rawData);
    
    if (goals.length === 0) return;

    const todayStr = new Date().toISOString().split('T')[0];
    let incompleteSystems = [];

    for (const goal of goals) {
      const isCompletedToday = !!goal.completionStatuses[todayStr];
      if (!isCompletedToday) {
        incompleteSystems.push(goal.dailySystem);
      }
    }

    if (incompleteSystems.length > 0) {
      const message = `🚨 **Goal Tracker Reminder!** 🚨\nYou have ${incompleteSystems.length} daily system(s) left to complete today to keep your streak alive!\n\nSystems pending:\n${incompleteSystems.map(s => `- ${s}`).join('\n')}\n\nDon't break the chain! 🔥`;
      sendDiscordMessage(message);
    } else {
      console.log('All daily systems completed for today! No reminder needed.');
    }
  } catch (err) {
    console.error('Error checking goals:', err);
  }
}

// Schedule to run every day at 20:00 (8:00 PM) system local time.
cron.schedule('0 20 * * *', () => {
  checkGoalsAndRemind();
});

console.log('Reminder service started. Scheduled to check daily at 8:00 PM.');

if (process.argv.includes('--test')) {
  console.log('Running test reminder immediately...');
  checkGoalsAndRemind();
}
