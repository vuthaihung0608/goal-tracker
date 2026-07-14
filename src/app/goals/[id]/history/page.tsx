'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Flame, RefreshCcw } from 'lucide-react';
import { Goal } from '@/types';
import { calculateProgress, calculateStreak } from '@/utils/dates';
import { addDays, format, getDay, isBefore, isSameDay, startOfDay } from 'date-fns';

interface Props {
  params: Promise<{ id: string }>;
}

export default function HistoryPage({ params }: Props) {
  const router = useRouter();
  const { id } = use(params);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/goals`)
      .then(res => res.json())
      .then((data: Goal[]) => {
        const found = data.find(g => g.id === id);
        setGoal(found || null);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <div className="layout-container" style={{ textAlign: 'center', marginTop: '4rem' }}>Loading history...</div>;
  }

  if (!goal) {
    return <div className="layout-container" style={{ textAlign: 'center', marginTop: '4rem' }}>Goal not found</div>;
  }

  const { percentage } = calculateProgress(goal.deadlineDays, goal.completionStatuses);
  const streak = calculateStreak(goal.completionStatuses);
  
  const todayDate = startOfDay(new Date());
  const startDate = startOfDay(new Date(goal.startDate));
  const daysDone = Object.keys(goal.completionStatuses).filter(date => goal.completionStatuses[date]).length;
  
  let completed = 0;
  let missed = 0;
  let remaining = 0;

  const allDays = [];
  
  for (let i = 0; i < goal.deadlineDays; i++) {
    const date = addDays(startDate, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const isCompleted = !!goal.completionStatuses[dateStr];
    
    let status: 'completed' | 'missed' | 'today' | 'upcoming' = 'upcoming';
    
    if (isCompleted) {
      status = 'completed';
      completed++;
    } else if (isSameDay(date, todayDate)) {
      status = 'today';
      remaining++;
    } else if (isBefore(date, todayDate)) {
      status = 'missed';
      missed++;
    } else {
      status = 'upcoming';
      remaining++;
    }

    allDays.push({
      dayNumber: i + 1,
      date,
      status
    });
  }

  const startDayOfWeek = getDay(startDate);
  const emptyCellsBefore = Array.from({ length: startDayOfWeek }).map((_, i) => i);

  return (
    <div className="layout-container animate-fade-in" style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', gap: '1rem' }}>
        <button className="btn-secondary" onClick={() => router.push('/')} style={{ padding: '8px 12px', background: 'transparent', border: 'none' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>GOAL</div>
          <h1 style={{ fontSize: '1.2rem', margin: 0 }}>{goal.outcome}</h1>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-secondary)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '1rem' }}>
          <RefreshCcw size={16} /> DAILY SYSTEM
        </div>
        
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '2rem' }}>
          {goal.dailySystem}
        </h2>

        <div className="progress-section" style={{ marginBottom: '1rem' }}>
          <div className="progress-header">
            <span>Progress</span>
            <span style={{ fontWeight: 'bold' }}>{percentage}%</span>
          </div>
          <div className="progress-bar-bg" style={{ height: '12px' }}>
            <div className="progress-bar-fill" style={{ width: `${percentage}%`, background: 'var(--accent-gradient)' }}></div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={16} color="var(--accent-danger)" /> <span style={{ color: 'white', fontWeight: 600 }}>{streak}</span> day streak
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: 'white', fontWeight: 600 }}>{goal.deadlineDays - daysDone}</span> days remaining
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Completion History</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2rem' }}>Every day from start to deadline.</p>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '3rem' }}>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', padding: '1.5rem', textAlign: 'center', border: '1px solid var(--border-glass)' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-success)', marginBottom: '0.5rem' }}>{completed}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>COMPLETED</div>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', padding: '1.5rem', textAlign: 'center', border: '1px solid var(--border-glass)' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-danger)', marginBottom: '0.5rem' }}>{missed}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>MISSED</div>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', padding: '1.5rem', textAlign: 'center', border: '1px solid var(--border-glass)' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>{remaining}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>REMAINING</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
            <div key={i} style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>{day}</div>
          ))}
          
          {emptyCellsBefore.map((_, i) => (
            <div key={`empty-${i}`} />
          ))}

          {allDays.map((day) => {
            let bg = 'transparent';
            let border = 'none';
            let color = 'var(--text-secondary)';

            if (day.status === 'completed') {
              bg = 'var(--accent-success)';
              color = 'white';
            } else if (day.status === 'missed') {
              bg = 'rgba(239, 68, 68, 0.1)';
              color = 'var(--accent-danger)';
            } else if (day.status === 'today') {
              border = '2px solid var(--accent-primary)';
              color = 'white';
            }

            return (
              <div 
                key={day.dayNumber} 
                style={{ 
                  aspectRatio: '1/1',
                  background: bg,
                  border: border,
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: color
                }}
              >
                {day.dayNumber}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-glass)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: 'var(--accent-success)' }} /> Completed
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.1)' }} /> Missed
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '4px', border: '2px solid var(--accent-primary)' }} /> Today
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: 'transparent' }} /> Upcoming
          </div>
        </div>

      </div>
    </div>
  );
}
