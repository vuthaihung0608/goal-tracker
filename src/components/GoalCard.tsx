import { useState } from 'react';
import { Goal } from '@/types';
import { calculateProgress, calculateStreak } from '@/utils/dates';
import { Flame, History, Edit, Archive, Trash, Plus, ChevronRight, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Props {
  goal: Goal;
  onToggleToday: (goalId: string, completed: boolean) => void;
  onDelete?: (goalId: string) => void;
  onArchive?: (goalId: string, isArchived: boolean) => void;
  onAddSubtask?: (goalId: string, title: string) => void;
  onToggleSubtask?: (goalId: string, subtaskId: string, completed: boolean) => void;
}

export default function GoalCard({ goal, onToggleToday, onDelete, onArchive, onAddSubtask, onToggleSubtask }: Props) {
  const router = useRouter();
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const { percentage } = calculateProgress(goal.deadlineDays, goal.completionStatuses);
  const streak = calculateStreak(goal.completionStatuses);
  
  const todayStr = new Date().toISOString().split('T')[0];
  const isCompletedToday = !!goal.completionStatuses[todayStr];
  const daysDone = Object.keys(goal.completionStatuses).filter(date => goal.completionStatuses[date]).length;
  const daysLeft = Math.max(0, goal.deadlineDays - daysDone);
  const todaySubtasks = goal.subTasks?.[todayStr] || [];

  const handleSubtaskSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newSubtaskTitle.trim() && onAddSubtask) {
      onAddSubtask(goal.id, newSubtaskTitle.trim());
      setNewSubtaskTitle('');
      setIsAddingSubtask(false);
    } else if (e.key === 'Escape') {
      setIsAddingSubtask(false);
      setNewSubtaskTitle('');
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      <div className="goal-card-header">
        <h3 className="goal-outcome">{goal.outcome}</h3>
        <div className="streak-badge">
          <Flame size={18} color="var(--text-secondary)" /> {streak}
        </div>
      </div>

      <div className="daily-system-label">
        DAILY SYSTEM
      </div>
      <div className="daily-system-text">
        {goal.dailySystem}
      </div>

      <button 
        className={`big-toggle-btn ${isCompletedToday ? 'completed' : ''}`}
        onClick={() => onToggleToday(goal.id, !isCompletedToday)}
      >
        <div className="circle-icon"></div>
        Mark Today Complete
      </button>

      <div className="progress-section">
        <div className="progress-header">
          <span>Progress</span>
          <span>{percentage}%</span>
        </div>
        <div className="progress-bar-bg">
          <div className="progress-bar-fill" style={{ width: `${percentage}%` }}></div>
        </div>
        <div className="progress-footer">
          <span>{daysDone} / {goal.deadlineDays} days done</span>
          <span>{daysLeft} days left</span>
        </div>
      </div>

      {todaySubtasks.length > 0 && (
        <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {todaySubtasks.map(st => (
            <div 
              key={st.id} 
              style={{ 
                display: 'flex', alignItems: 'center', gap: '0.5rem', 
                background: 'rgba(255,255,255,0.03)', padding: '0.5rem 1rem', 
                borderRadius: '8px', border: '1px solid var(--border-glass)',
                cursor: 'pointer',
                opacity: st.completed ? 0.5 : 1
              }}
              onClick={() => onToggleSubtask && onToggleSubtask(goal.id, st.id, !st.completed)}
            >
              <div style={{
                width: '18px', height: '18px', borderRadius: '4px',
                border: `1px solid ${st.completed ? 'var(--accent-success)' : 'var(--text-muted)'}`,
                background: st.completed ? 'var(--accent-success)' : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0
              }}>
                {st.completed && <Check size={12} color="#000" />}
              </div>
              <span style={{ textDecoration: st.completed ? 'line-through' : 'none', fontSize: '0.9rem' }}>
                {st.title}
              </span>
            </div>
          ))}
        </div>
      )}

      {isAddingSubtask ? (
        <input 
          type="text" 
          value={newSubtaskTitle}
          onChange={(e) => setNewSubtaskTitle(e.target.value)}
          onKeyDown={handleSubtaskSubmit}
          onBlur={() => {
            setIsAddingSubtask(false);
            setNewSubtaskTitle('');
          }}
          autoFocus
          className="input-field"
          style={{ marginBottom: '1rem', padding: '0.5rem 1rem', fontSize: '0.9rem' }}
          placeholder="Type sub-task and press Enter..."
        />
      ) : (
        <button className="subtask-btn" onClick={() => setIsAddingSubtask(true)}>
          <Plus size={16} /> Add sub-task for today
        </button>
      )}

      <div className="goal-card-footer">
        <div className="footer-actions">
          <button className="footer-action-btn" onClick={() => router.push(`/goals/${goal.id}/history`)}>
            <History size={16} /> History
          </button>
          <button className="footer-action-btn" onClick={() => router.push(`/edit/${goal.id}`)}>
            <Edit size={16} /> Edit
          </button>
          <button className="footer-action-btn" onClick={() => onArchive && onArchive(goal.id, !goal.isArchived)}>
            <Archive size={16} /> {goal.isArchived ? 'Unarchive' : 'Archive'}
          </button>
        </div>
        
        <button className="footer-delete-btn" onClick={() => onDelete && onDelete(goal.id)}>
          <Trash size={16} /> <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
