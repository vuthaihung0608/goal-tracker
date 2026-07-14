import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { Goal } from '@/types';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const updatedData = await request.json();
    const goals: Goal[] = (await redis.get<Goal[]>('goals')) || [];
    
    const index = goals.findIndex(g => g.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
    }
    
    goals[index] = { ...goals[index], ...updatedData };
    await redis.set('goals', goals);
    
    return NextResponse.json(goals[index]);
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    let goals: Goal[] = (await redis.get<Goal[]>('goals')) || [];
    
    goals = goals.filter(g => g.id !== id);
    await redis.set('goals', goals);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete goal' }, { status: 500 });
  }
}
