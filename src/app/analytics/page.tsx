'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Goal } from '@/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { subDays, format, isAfter, isSameDay } from 'date-fns';

const COLORS = [
  '#6366f1', // Indigo
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Violet
  '#0ea5e9', // Sky
  '#ec4899', // Pink
];

export default function Analytics() {
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleGoals, setVisibleGoals] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/goals')
      .then(res => res.json())
      .then(data => {
        setGoals(data);
        const initialVisibility: Record<string, boolean> = {};
        data.forEach((g: Goal) => initialVisibility[g.id] = true);
        setVisibleGoals(initialVisibility);
        setLoading(false);
      });
  }, []);

  const toggleGoal = (id: string) => {
    setVisibleGoals(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const chartData = useMemo(() => {
    if (goals.length === 0) return [];

    const data = [];
    const today = new Date();
    
    // Only include goals that are visible in the legend
    const activeVisibleGoals = goals.filter(g => visibleGoals[g.id]);

    // Look back 14 days
    for (let i = 13; i >= 0; i--) {
      const date = subDays(today, i);
      const dateStr = date.toISOString().split('T')[0];
      
      let activeOnDate = 0;
      let completedOnDate = 0;

      activeVisibleGoals.forEach(g => {
        const startDate = new Date(g.startDate);
        if (isSameDay(date, startDate) || isAfter(date, startDate)) {
          activeOnDate++;
          if (g.completionStatuses[dateStr]) {
            completedOnDate++;
          }
        }
      });

      const percentage = activeOnDate > 0 
        ? Math.round((completedOnDate / activeOnDate) * 100) 
        : 0;

      data.push({
        name: format(date, 'MMM dd'),
        percentage
      });
    }
    return data;
  }, [goals, visibleGoals]);

  if (loading) {
    return <div className="layout-container" style={{ textAlign: 'center', marginTop: '4rem' }}>Loading analytics...</div>;
  }

  return (
    <div className="layout-container animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        <button className="btn-secondary" onClick={() => router.push('/')} style={{ padding: '8px 12px', background: 'transparent', border: 'none' }}>
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ marginLeft: '1rem' }}>Momentum Analytics</h1>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>Daily Completion (Last 14 Days)</h2>
        
        {goals.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No data available yet. Build a system first!</p>
        ) : (
          <>
            <div style={{ height: '400px', width: '100%', marginBottom: '2rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" />
                  <YAxis stroke="var(--text-secondary)" tickFormatter={(val) => `${val}%`} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', borderRadius: '8px' }}
                    labelStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                    formatter={(value: any) => [`${value}%`, 'Completion Rate']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="percentage" 
                    stroke="var(--accent-primary)" 
                    strokeWidth={3}
                    activeDot={{ r: 8, fill: 'var(--accent-success)' }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem' }}>
              {goals.map((goal, index) => {
                const color = COLORS[index % COLORS.length];
                const isVisible = visibleGoals[goal.id];
                return (
                  <button 
                    key={goal.id}
                    onClick={() => toggleGoal(goal.id)}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '8px', 
                      padding: '8px 12px', 
                      borderRadius: 'var(--radius-md)', 
                      background: isVisible ? 'rgba(255,255,255,0.05)' : 'transparent',
                      border: `1px solid ${isVisible ? color : 'var(--border-glass)'}`,
                      opacity: isVisible ? 1 : 0.5,
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: color }} />
                    <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>{goal.outcome}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
