import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

interface Settings {
  discordWebhookUrl?: string;
}

export async function POST() {
  try {
    const settings = (await redis.get<Settings>('settings')) || {};
    
    if (!settings.discordWebhookUrl) {
      return NextResponse.json({ error: 'Discord webhook URL not configured' }, { status: 400 });
    }

    const res = await fetch(settings.discordWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: '✅ Goal Tracker: Discord Webhook Integration Test Successful!' })
    });

    if (res.ok) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: `Discord API responded with status ${res.status}` }, { status: 500 });
    }
  } catch (error) {
    console.error('Test webhook error:', error);
    return NextResponse.json({ error: 'Failed to send test message' }, { status: 500 });
  }
}
