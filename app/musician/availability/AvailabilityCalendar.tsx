'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export function AvailabilityCalendar({ musicianId, initialBlockedDates }: {
  musicianId: string;
  initialBlockedDates: string[];
}) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [blocked, setBlocked] = useState<Set<string>>(new Set(initialBlockedDates));
  const [loading, setLoading] = useState<string | null>(null);

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthName = new Date(year, month).toLocaleString('en-US', { month: 'long', year: 'numeric' });

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  async function toggleDate(dateStr: string) {
    setLoading(dateStr);
    const supabase = createClient();
    const isBlocked = blocked.has(dateStr);
    if (isBlocked) {
      await supabase.from('availability').delete()
        .eq('musician_id', musicianId)
        .gte('starts_at', `${dateStr}T00:00:00`)
        .lte('ends_at', `${dateStr}T23:59:59`);
      setBlocked(prev => { const s = new Set(prev); s.delete(dateStr); return s; });
    } else {
      await supabase.from('availability').insert({
        musician_id: musicianId,
        starts_at: `${dateStr}T00:00:00`,
        ends_at: `${dateStr}T23:59:59`,
        is_blocked: true,
      });
      setBlocked(prev => new Set(prev).add(dateStr));
    }
    setLoading(null);
  }

  const todayStr = today.toISOString().split('T')[0];

  return (
    <div className="bg-bg-surface border border-border-default rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={prevMonth} className="text-text-muted hover:text-text-primary p-2 rounded-lg hover:bg-bg-elevated transition-colors">‹</button>
        <h2 className="text-text-primary font-semibold text-lg">{monthName}</h2>
        <button onClick={nextMonth} className="text-text-muted hover:text-text-primary p-2 rounded-lg hover:bg-bg-elevated transition-colors">›</button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-2">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
          <div key={d} className="text-center text-text-muted text-xs font-medium py-2">{d}</div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isBlocked = blocked.has(dateStr);
          const isToday = dateStr === todayStr;
          const isPast = dateStr < todayStr;
          return (
            <button
              key={day}
              onClick={() => !isPast && toggleDate(dateStr)}
              disabled={isPast || loading === dateStr}
              className={`aspect-square rounded-lg text-sm font-medium transition-colors flex items-center justify-center ${
                isPast ? 'text-text-muted/30 cursor-not-allowed' :
                isBlocked ? 'bg-status-error/20 text-status-error border border-status-error/40 hover:bg-status-error/30' :
                isToday ? 'border border-brand-primary text-brand-primary hover:bg-brand-primary/10' :
                'text-text-primary hover:bg-bg-elevated'
              } ${loading === dateStr ? 'opacity-50' : ''}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-5 mt-6 pt-4 border-t border-border-default">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-status-error/40" />
          <span className="text-text-muted text-xs">Blocked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded border border-brand-primary" />
          <span className="text-text-muted text-xs">Today</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-bg-elevated" />
          <span className="text-text-muted text-xs">Available</span>
        </div>
      </div>
    </div>
  );
}
