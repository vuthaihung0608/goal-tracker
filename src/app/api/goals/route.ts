import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { Goal } from '@/types';

export async function GET() {
  try {
    const goals: Goal[] = (await redis.get<Goal[]>('goals')) || [];
    return NextResponse.json(goals);
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ error: 'Failed to read goals' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newGoalData = await request.json();
    const goals: Goal[] = (await redis.get<Goal[]>('goals')) || [];
    
    const newGoal: Goal = {
      id: crypto.randomUUID(),
      outcome: newGoalData.outcome,
      deadlineDays: newGoalData.deadlineDays,
      startDate: newGoalData.startDate,
      dailySystem: newGoalData.dailySystem,
      completionStatuses: {},
      subTasks: {}
    };
    
    goals.push(newGoal);
    await redis.set('goals', goals);
    
    return NextResponse.json(newGoal, { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 });
  }
}
