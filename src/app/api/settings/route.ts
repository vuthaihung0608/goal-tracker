import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function GET() {
  try {
    const settings = (await redis.get('settings')) || {};
    return NextResponse.json(settings);
  } catch (error) {
    console.error('Settings GET error:', error);
    return NextResponse.json({});
  }
}

export async function POST(request: Request) {
  try {
    const newSettings = await request.json();
    const currentSettings = (await redis.get<object>('settings')) || {};
    
    const updatedSettings = { ...currentSettings, ...newSettings };
    await redis.set('settings', updatedSettings);
    
    return NextResponse.json(updatedSettings);
  } catch (error) {
    console.error('Settings POST error:', error);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
