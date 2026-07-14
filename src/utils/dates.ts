import { subDays } from 'date-fns';

export function calculateProgress(deadlineDays: number, completionStatuses: Record<string, boolean>) {
  const totalDaysChecked = Object.values(completionStatuses).filter(v => v).length;
  const percentage = Math.min(100, Math.round((totalDaysChecked / deadlineDays) * 100));
  return {
    totalDaysChecked,
    percentage
  };
}

export function calculateStreak(completionStatuses: Record<string, boolean>) {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const yesterday = subDays(today, 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  if (!completionStatuses[todayStr] && !completionStatuses[yesterdayStr]) {
    return 0;
  }
  
  let streak = 0;
  let currentDate = completionStatuses[todayStr] ? today : yesterday;
  
  while (true) {
    const dateStr = currentDate.toISOString().split('T')[0];
    if (completionStatuses[dateStr]) {
      streak++;
      currentDate = subDays(currentDate, 1);
    } else {
      break;
    }
  }
  return streak;
}
