import { useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';
import { Sparkles, Trophy, Calendar } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { computeWeeklyInsight } from '../../utils/localInsights';

const moodToNumber = (mood) => {
  switch (mood) {
    case 'Sad': return 1;
    case 'Anxious': return 2;
    case 'Overwhelmed': return 3;
    case 'Calm': return 4;
    case 'Focused': return 5;
    default: return 0;
  }
};

const moodToEmoji = {
  Sad: '😢',
  Anxious: '😰',
  Overwhelmed: '🤯',
  Calm: '😌',
  Focused: '🎯',
};

const CustomDot = (props) => {
  const { cx, cy, payload } = props;
  if (!payload?.mood) return null;
  return (
    <text x={cx} y={cy + 4} fontSize={14} textAnchor="middle" aria-hidden="true">
      {moodToEmoji[payload.mood]}
    </text>
  );
};

function getPastDays(count) {
  const dates = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

export function Insights() {
  const { state } = useWellness();
  const { moodHistory, microWins } = state;

  const past7Days = useMemo(() => getPastDays(7), []);
  const heatmapDays = useMemo(() => getPastDays(35), []);

  const recentLogs = useMemo(
    () => moodHistory.filter((h) => past7Days.includes(h.date)),
    [moodHistory, past7Days]
  );

  const weeklyInsight = useMemo(() => computeWeeklyInsight(recentLogs), [recentLogs]);

  const trendData = past7Days.map((date) => {
    const log = moodHistory.find((h) => h.date === date);
    const dateObj = new Date(date);
    return {
      date: dateObj.toLocaleDateString('en-US', { weekday: 'short' }),
      fullDate: date,
      value: log ? moodToNumber(log.mood) : null,
      mood: log?.mood ?? null,
      triggers: log?.triggers ?? [],
    };
  });

  const triggerData = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const counts = {};

    moodHistory
      .filter((h) => new Date(h.date) >= thirtyDaysAgo)
      .forEach((log) => {
        (log.triggers || []).forEach((t) => {
          counts[t] = (counts[t] || 0) + 1;
        });
      });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [moodHistory]);

  const maxCount = Math.max(...triggerData.map((d) => d.count), 1);
  const getCellColor = (count) => {
    const ratio = count / maxCount;
    const r = Math.round(45 + (251 - 45) * ratio);
    const g = Math.round(212 + (113 - 212) * ratio);
    const b = Math.round(191 + (133 - 191) * ratio);
    return `rgb(${r}, ${g}, ${b})`;
  };

  const streakDays = past7Days.map((date) => {
    const completed = moodHistory.some((h) => h.date === date);
    const dateObj = new Date(date);
    return {
      dayInitial: dateObj.toLocaleDateString('en-US', { weekday: 'narrow' }),
      dateLabel: dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
      completed,
    };
  });

  const getHeatmapColor = (mood) => {
    switch (mood) {
      case 'Calm': return 'bg-brand-teal/40 border-brand-teal/60 dark:bg-brand-teal/20 text-brand-teal';
      case 'Sad': return 'bg-blue-500/40 border-blue-500/60 dark:bg-blue-500/20 text-blue-500';
      case 'Anxious': return 'bg-amber-500/40 border-amber-500/60 dark:bg-amber-500/20 text-amber-500';
      case 'Overwhelmed': return 'bg-brand-rose/40 border-brand-rose/60 dark:bg-brand-rose/20 text-brand-rose';
      case 'Focused': return 'bg-brand-indigo/40 border-brand-indigo/60 dark:bg-brand-indigo/20 text-brand-indigo';
      default: return 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700/50';
    }
  };

  const chartSummary = trendData
    .filter((d) => d.mood)
    .map((d) => `${d.date}: ${d.mood}`)
    .join(', ') || 'No mood data this week';

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-12 text-slate-800 dark:text-slate-200">

      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
        <h1 className="text-3xl font-heading font-extrabold text-slate-800 dark:text-white mb-1">
          Wellness Insights
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Review your emotional trends, identify triggers, and celebrate your wins.
        </p>
      </div>

      <div className="flex flex-col gap-8">

        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl shadow-slate-100/40 dark:shadow-none">
          <h2 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-brand-indigo" aria-hidden="true" />
            Weekly Check-In Tracker
          </h2>
          <div className="grid grid-cols-7 gap-3 text-center" role="list" aria-label="Weekly check-in status">
            {streakDays.map((day, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1.5" role="listitem">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                  {day.dayInitial}
                </span>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-heading font-bold text-xs border transition-all duration-300 ${
                    day.completed
                      ? 'bg-brand-indigo border-brand-indigo text-white shadow-md shadow-brand-indigo/25 scale-105'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                  }`}
                  aria-label={`${day.dateLabel}: ${day.completed ? 'checked in' : 'not checked in'}`}
                >
                  {day.completed ? '✓' : '•'}
                </div>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 truncate max-w-full">
                  {day.dateLabel}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/60 border border-brand-lavender/50 rounded-3xl p-6 shadow-xl relative animate-fade-up">
          <div className="absolute top-5 right-5 text-brand-lavender" aria-hidden="true">
            <Sparkles className="w-5 h-5" />
          </div>

          <h2 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white mb-4">
            Weekly Overview
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="p-4 rounded-2xl bg-brand-indigo/5 border border-brand-indigo/10">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block mb-1">Strongest Day</span>
              <span className="text-base font-bold text-brand-indigo dark:text-brand-lavender">{weeklyInsight.strongestDay}</span>
            </div>
            <div className="p-4 rounded-2xl bg-brand-rose/5 border border-brand-rose/10">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block mb-1">Main Stressor</span>
              <span className="text-base font-bold text-brand-rose">{weeklyInsight.hardestTrigger}</span>
            </div>
            <div className="p-4 rounded-2xl bg-brand-teal/5 border border-brand-teal/10">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block mb-1">Actionable Tip</span>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-sans block line-clamp-2">{weeklyInsight.weeklyTip}</span>
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-800/80 mb-4" />
          <p className="text-sm font-sans italic text-slate-600 dark:text-slate-300 font-medium">
            &ldquo;{weeklyInsight.weekSummary}&rdquo;
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div className="mb-4">
              <h2 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white">
                Mood Trend (7 Days)
              </h2>
              <p className="text-xs text-slate-400">
                1: Sad, 2: Anxious, 3: Overwhelm, 4: Calm, 5: Focus
              </p>
              <p className="sr-only">{chartSummary}</p>
            </div>

            <div className="w-full h-64" role="img" aria-label={`Mood trend: ${chartSummary}`}>
              {moodHistory.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-xs italic">
                  No mood logs in the past 7 days.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload?.length) {
                          const data = payload[0].payload;
                          if (!data.mood) return null;
                          return (
                            <div className="bg-slate-950/90 dark:bg-slate-900 border border-slate-800 p-3 rounded-xl shadow-xl text-xs text-white">
                              <p className="font-bold mb-1">{data.fullDate}</p>
                              <p className="mb-1">Mood: <span className="font-semibold text-brand-lavender">{data.mood} {moodToEmoji[data.mood]}</span></p>
                              {data.triggers.length > 0 && (
                                <p className="text-slate-400">Triggers: {data.triggers.join(', ')}</p>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Line type="monotone" dataKey="value" stroke="#4F46E5" strokeWidth={3} dot={<CustomDot />} activeDot={{ r: 6 }} connectNulls />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div className="mb-4">
              <h2 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white">
                Stressor Frequency (30 Days)
              </h2>
              <p className="text-xs text-slate-400">Count of logged stress triggers.</p>
            </div>

            <div className="w-full h-64">
              {triggerData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-xs italic">
                  No stress triggers logged in the past 30 days.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={triggerData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.1} />
                    <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={90} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: 'rgba(129, 140, 248, 0.05)' }}
                      content={({ active, payload }) => {
                        if (active && payload?.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-slate-950/90 dark:bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl shadow-xl text-xs text-white">
                              <p className="font-semibold">{data.name}: {data.count} {data.count === 1 ? 'time' : 'times'}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={12}>
                      {triggerData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getCellColor(entry.count)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="mb-4">
            <h2 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-teal" aria-hidden="true" />
              Emotional Landscape (35 Days)
            </h2>
            <p className="text-xs text-slate-400">Daily mood heatmap for the past month.</p>
          </div>

          <div className="grid grid-cols-7 gap-2 max-w-lg mx-auto w-full" role="list" aria-label="35-day mood heatmap">
            {heatmapDays.map((date, idx) => {
              const log = moodHistory.find((h) => h.date === date);
              const dayNum = new Date(date).getDate();
              return (
                <div
                  key={idx}
                  role="listitem"
                  className={`aspect-square rounded-lg flex items-center justify-center font-heading font-bold text-[10px] border transition-all duration-200 ${getHeatmapColor(log?.mood)}`}
                  aria-label={log ? `${date}: ${log.mood}` : `${date}: no entry`}
                >
                  {dayNum}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
          <h2 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" aria-hidden="true" />
            Your Wins Wall
          </h2>

          {microWins.length === 0 ? (
            <div className="p-8 border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl text-center text-slate-400 text-sm italic">
              No wins logged yet. Use the gold star on the Home screen to record a small victory.
            </div>
          ) : (
            <ul className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-2">
              {microWins.map((win) => (
                <li
                  key={win.id}
                  className="bg-gradient-to-r from-amber-500/5 to-amber-600/10 border border-amber-500/20 p-4 rounded-2xl flex gap-3 items-center shadow-sm"
                >
                  <span className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center flex-shrink-0 text-amber-500" aria-hidden="true">★</span>
                  <div className="flex-1">
                    <p className="text-sm font-sans font-medium text-slate-700 dark:text-slate-200 leading-relaxed">{win.text}</p>
                    <span className="text-[10px] text-slate-400">
                      Logged on {new Date(win.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
