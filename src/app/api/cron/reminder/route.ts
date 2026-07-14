import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { Goal } from '@/types';

interface Settings {
  discordWebhookUrl?: string;
}

async function handleReminder(request: Request) {
  try {
    // 1. Verify cron authorization secret
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    
    // In production, we require CRON_SECRET to be configured and matching
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // 2. Fetch data from Upstash Redis
    const goals = await redis.get<Goal[]>('goals') || [];
    const settings = await redis.get<Settings>('settings') || {};
    
    if (!settings.discordWebhookUrl) {
      return NextResponse.json({ message: 'Discord webhook not configured. Skipping reminder.' }, { status: 200 });
    }
    
    if (goals.length === 0) {
      return NextResponse.json({ message: 'No goals configured. Skipping reminder.' }, { status: 200 });
    }
    
    // 3. Check goal completion status for today
    const todayStr = new Date().toISOString().split('T')[0];
    const incompleteSystems: string[] = [];
    
    for (const goal of goals) {
      const isCompletedToday = !!goal.completionStatuses?.[todayStr];
      if (!isCompletedToday) {
        incompleteSystems.push(goal.dailySystem);
      }
    }
    
    // 4. Send reminder if there are incomplete systems
    if (incompleteSystems.length > 0) {
      const message = `🚨 **Goal Tracker Reminder!** 🚨\nYou have ${incompleteSystems.length} daily system(s) left to complete today to keep your streak alive!\n\nSystems pending:\n${incompleteSystems.map(s => `- ${s}`).join('\n')}\n\nDon't break the chain! 🔥`;
      
      const res = await fetch(settings.discordWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: message })
      });
      
      if (!res.ok) {
        throw new Error(`Discord API responded with status ${res.status}`);
      }
      
      return NextResponse.json({ success: true, message: `Reminder sent for ${incompleteSystems.length} system(s)` });
    }
    
    return NextResponse.json({ success: true, message: 'All daily systems completed for today! No reminder needed.' });
  } catch (error: any) {
    console.error('Cron reminder error:', error);
    return NextResponse.json({ error: error?.message || 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return handleReminder(request);
}

export async function POST(request: Request) {
  return handleReminder(request);
}
