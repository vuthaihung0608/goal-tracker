'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Goal } from '@/types';
import GoalCard from '@/components/GoalCard';
import { ArrowLeft, ArchiveX } from 'lucide-react';

export default function ArchivedGoals() {
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await fetch('/api/goals');
      if (res.ok) {
        const data = await res.json();
        setGoals(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleToday = async (goalId: string, completed: boolean) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Optimistic update
    setGoals(goals.map(g => {
      if (g.id === goalId) {
        return {
          ...g,
          completionStatuses: {
            ...g.completionStatuses,
            [todayStr]: completed
          }
        };
      }
      return g;
    }));

    try {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;

      const updatedStatuses = { ...goal.completionStatuses, [todayStr]: completed };
      if (!completed) {
        delete updatedStatuses[todayStr];
      }

      await fetch(`/api/goals/${goalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completionStatuses: updatedStatuses })
      });
    } catch (error) {
      console.error(error);
      fetchGoals();
    }
  };

  const handleAddSubtask = async (goalId: string, title: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newSubtask = { id: Date.now().toString(), title, completed: false };
    
    setGoals(goals.map(g => {
      if (g.id === goalId) {
        const todaySubtasks = g.subTasks?.[todayStr] || [];
        return {
          ...g,
          subTasks: {
            ...(g.subTasks || {}),
            [todayStr]: [...todaySubtasks, newSubtask]
          }
        };
      }
      return g;
    }));

    try {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;
      const todaySubtasks = goal.subTasks?.[todayStr] || [];
      const updatedSubtasks = { ...(goal.subTasks || {}), [todayStr]: [...todaySubtasks, newSubtask] };

      await fetch(`/api/goals/${goalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subTasks: updatedSubtasks })
      });
    } catch (error) {
      console.error(error);
      fetchGoals();
    }
  };

  const handleToggleSubtask = async (goalId: string, subtaskId: string, completed: boolean) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    setGoals(goals.map(g => {
      if (g.id === goalId) {
        const todaySubtasks = g.subTasks?.[todayStr] || [];
        return {
          ...g,
          subTasks: {
            ...(g.subTasks || {}),
            [todayStr]: todaySubtasks.map(st => st.id === subtaskId ? { ...st, completed } : st)
          }
        };
      }
      return g;
    }));

    try {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;
      const todaySubtasks = goal.subTasks?.[todayStr] || [];
      const updatedTodaySubtasks = todaySubtasks.map(st => st.id === subtaskId ? { ...st, completed } : st);
      const updatedSubtasks = { ...(goal.subTasks || {}), [todayStr]: updatedTodaySubtasks };

      await fetch(`/api/goals/${goalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subTasks: updatedSubtasks })
      });
    } catch (error) {
      console.error(error);
      fetchGoals();
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (!confirm('Are you sure you want to delete this goal permanently?')) return;
    try {
      await fetch(`/api/goals/${goalId}`, { method: 'DELETE' });
      fetchGoals();
    } catch (error) {
      console.error(error);
    }
  };

  const handleArchiveGoal = async (goalId: string, isArchived: boolean) => {
    try {
      setGoals(goals.map(g => g.id === goalId ? { ...g, isArchived } : g));
      await fetch(`/api/goals/${goalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isArchived })
      });
    } catch (error) {
      console.error(error);
      fetchGoals();
    }
  };

  if (loading) {
    return <div className="layout-container" style={{ textAlign: 'center', marginTop: '4rem' }}>Loading archives...</div>;
  }

  const archivedGoals = goals.filter(g => g.isArchived);

  return (
    <div className="layout-container animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '3rem' }}>
        <button className="btn-secondary" onClick={() => router.push('/')} style={{ padding: '8px 12px', background: 'transparent', border: 'none' }}>
          <ArrowLeft size={20} />
        </button>
        <div style={{ marginLeft: '1rem' }}>
          <h1>Archived Systems</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Your past systems that are no longer active.</p>
        </div>
      </div>

      {archivedGoals.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
            <ArchiveX size={32} color="var(--accent-primary)" />
          </div>
          <h2 style={{ marginBottom: '1rem' }}>No archived systems</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '400px', margin: '0 auto 2rem auto' }}>
            You haven't archived any systems yet.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '2rem' }}>
          {archivedGoals.map((goal) => (
            <GoalCard 
              key={goal.id} 
              goal={goal} 
              onToggleToday={handleToggleToday} 
              onDelete={handleDeleteGoal} 
              onArchive={handleArchiveGoal} 
              onAddSubtask={handleAddSubtask}
              onToggleSubtask={handleToggleSubtask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
