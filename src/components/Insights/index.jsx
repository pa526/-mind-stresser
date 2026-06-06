import React, { useEffect } from 'react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';
import { Sparkles, Trophy, Calendar, AlertTriangle, HelpCircle } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useAIRequest } from '../../hooks/useAIRequest';
import { getWeeklyInsight } from '../../services/claudeService';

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
  if (!payload || !payload.mood) return null;
  const emoji = moodToEmoji[payload.mood];
  return (
    <text x={cx} y={cy + 4} fontSize={14} textAnchor="middle" className="cursor-pointer">
      {emoji}
    </text>
  );
};

export function Insights() {
  const { state } = useWellness();
  const { moodHistory, microWins } = state;

  const todayStr = new Date().toISOString().split('T')[0];

  // AI request for weekly insights
  const { loading, error, data: aiInsight, execute } = useAIRequest(getWeeklyInsight);
  const [cachedInsight, setCachedInsight] = useLocalStorage('mindmate_weekly_insight_cache', {
    date: '',
    data: null,
  });

  // Calculate 7 days list
  const getPast7Days = () => {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const past7Days = getPast7Days();

  // 1. Mood Trend Data
  const trendData = past7Days.map(date => {
    const log = moodHistory.find(h => h.date === date);
    const dateObj = new Date(date);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    return {
      date: dayName,
      fullDate: date,
      value: log ? moodToNumber(log.mood) : null,
      mood: log ? log.mood : null,
      triggers: log ? log.triggers : [],
    };
  });

  // 2. Trigger Frequency (Last 30 days)
  const getTriggerData30Days = () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const logs = moodHistory.filter(h => new Date(h.date) >= thirtyDaysAgo);
    const counts = {};
    
    logs.forEach(log => {
      if (log.triggers) {
        log.triggers.forEach(t => {
          counts[t] = (counts[t] || 0) + 1;
        });
      }
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  };

  const triggerData = getTriggerData30Days();

  // Dynamic Teal to Rose coloring based on frequency count
  const maxCount = Math.max(...triggerData.map(d => d.count), 1);
  const getCellColor = (count) => {
    const ratio = count / maxCount;
    // Interpolate between Teal (45, 212, 191) and Rose (251, 113, 133)
    const r = Math.round(45 + (251 - 45) * ratio);
    const g = Math.round(212 + (113 - 212) * ratio);
    const b = Math.round(191 + (133 - 191) * ratio);
    return `rgb(${r}, ${g}, ${b})`;
  };

  // 3. Weekly Streak Checkmarks
  const streakDays = past7Days.map(date => {
    const checkIn = moodHistory.some(h => h.date === date);
    const dateObj = new Date(date);
    return {
      dayInitial: dateObj.toLocaleDateString('en-US', { weekday: 'narrow' }),
      dateLabel: dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
      completed: checkIn,
    };
  });

  // 4. Trigger Heatmap (Last 35 days)
  const getPast35Days = () => {
    const dates = [];
    for (let i = 34; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };
  const heatmapDays = getPast35Days();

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

  // 5. Automatic Weekly AI Insight call
  useEffect(() => {
    const fetchInsight = async () => {
      // Check cache first
      if (cachedInsight.date === todayStr && cachedInsight.data) {
        return;
      }

      // Check if we have logs to analyze
      const recentLogs = moodHistory.filter(h => {
        const diff = (new Date(todayStr) - new Date(h.date)) / (1000 * 60 * 60 * 24);
        return diff >= 0 && diff <= 7;
      });

      if (recentLogs.length > 0) {
        const result = await execute({ moodEntries: recentLogs });
        if (result.success && result.data) {
          setCachedInsight({
            date: todayStr,
            data: result.data,
          });
        }
      }
    };

    fetchInsight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeInsight = cachedInsight.date === todayStr ? cachedInsight.data : aiInsight;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-12 text-slate-800 dark:text-slate-200">
      
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
        <h1 className="text-3xl font-heading font-extrabold text-slate-800 dark:text-white mb-1">
          Wellness Insights
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Review your emotional trends, identify triggers, and celebrate your wins.
        </p>
      </div>

      <div className="flex flex-col gap-8">
        
        {/* Weekly Streak Calendar & Streak Metrics */}
        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl shadow-slate-100/40 dark:shadow-none">
          <h3 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white mb-4 flex items-center gap-2 select-none">
            <Calendar className="w-5 h-5 text-brand-indigo" />
            Weekly Check-In Tracker
          </h3>
          <div className="grid grid-cols-7 gap-3 text-center">
            {streakDays.map((day, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                  {day.dayInitial}
                </span>
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-heading font-bold text-xs select-none border transition-all duration-300 ${
                    day.completed 
                      ? 'bg-brand-indigo border-brand-indigo text-white shadow-md shadow-brand-indigo/25 scale-105' 
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                  }`}
                  title={day.dateLabel}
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

        {/* AI Weekly Insight Card */}
        {activeInsight && (
          <div className="bg-white dark:bg-slate-900/60 border border-brand-lavender/50 rounded-3xl p-6 shadow-xl relative animate-fade-up">
            <div className="absolute top-5 right-5 text-brand-lavender select-none">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>

            <h3 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white mb-4">
              AI Weekly Overview
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="p-4 rounded-2xl bg-brand-indigo/5 border border-brand-indigo/10">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block mb-1 select-none">Strongest Day</span>
                <span className="text-base font-bold text-brand-indigo dark:text-brand-lavender">{activeInsight.strongestDay}</span>
              </div>
              <div className="p-4 rounded-2xl bg-brand-rose/5 border border-brand-rose/10">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block mb-1 select-none">Main Stressor</span>
                <span className="text-base font-bold text-brand-rose">{activeInsight.hardestTrigger || 'None'}</span>
              </div>
              <div className="p-4 rounded-2xl bg-brand-teal/5 border border-brand-teal/10">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block mb-1 select-none">Actionable Tip</span>
                <span className="text-xs text-slate-600 dark:text-slate-300 font-sans block line-clamp-2">{activeInsight.weeklyTip}</span>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800/80 mb-4" />
            <p className="text-sm font-sans italic text-slate-600 dark:text-slate-300 font-medium">
              "{activeInsight.weekSummary}"
            </p>
          </div>
        )}

        {/* AI Request Failure Fallback for Insight */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-600 dark:text-rose-400 flex items-center justify-between text-sm select-none animate-fade-up">
            <span>Weekly insights failed: {error.userMessage}</span>
            <button 
              onClick={() => execute({ moodEntries: moodHistory.slice(-7) })} 
              className="px-3 py-1 bg-rose-500 text-white rounded-lg text-xs font-semibold hover:bg-rose-600 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Mood Trend Line Chart */}
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div className="mb-4">
              <h3 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white">
                Mood Trend (7 Days)
              </h3>
              <p className="text-xs text-slate-400 select-none">
                1: Sad, 2: Anxious, 3: Overwhelm, 4: Calm, 5: Focus
              </p>
            </div>

            <div className="w-full h-64">
              {moodHistory.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-xs italic">
                  No mood logs in the past 7 days.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis 
                      domain={[1, 5]} 
                      ticks={[1, 2, 3, 4, 5]} 
                      stroke="#94a3b8" 
                      fontSize={11} 
                      tickLine={false} 
                    />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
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
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#4F46E5" 
                      strokeWidth={3} 
                      dot={<CustomDot />} 
                      activeDot={{ r: 6 }} 
                      connectNulls 
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Trigger Frequency Bar Chart */}
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div className="mb-4">
              <h3 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white">
                Stressor Frequency (30 Days)
              </h3>
              <p className="text-xs text-slate-400 select-none">
                Count of logged stress triggers.
              </p>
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
                        if (active && payload && payload.length) {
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

        {/* Trigger Heatmap Grid (Last 35 days) */}
        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="mb-4">
            <h3 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-teal" />
              Emotional Landscape (35 Days)
            </h3>
            <p className="text-xs text-slate-400 select-none">
              A daily heatmap grid charting mood state distributions over the past month.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-7 gap-2 max-w-lg mx-auto w-full">
              {heatmapDays.map((date, idx) => {
                const log = moodHistory.find(h => h.date === date);
                const dayNum = new Date(date).getDate();
                const displayClass = getHeatmapColor(log?.mood);
                
                return (
                  <div 
                    key={idx}
                    className={`aspect-square rounded-lg flex items-center justify-center font-heading font-bold text-[10px] border transition-all duration-200 select-none cursor-help ${displayClass}`}
                    title={log ? `${date}: ${log.mood} (${log.triggers.join(', ') || 'no triggers'})` : `${date}: No entry`}
                  >
                    {dayNum}
                  </div>
                );
              })}
            </div>

            {/* Heatmap Legend */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-[10px] md:text-xs font-semibold text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800" />
                <span>No entry</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded border border-brand-teal/60 bg-brand-teal/40 dark:bg-brand-teal/20" />
                <span>Calm</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded border border-brand-indigo/60 bg-brand-indigo/40 dark:bg-brand-indigo/20" />
                <span>Focused</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded border border-blue-500/60 bg-blue-500/40 dark:bg-blue-500/20" />
                <span>Sad</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded border border-amber-500/60 bg-amber-500/40 dark:bg-amber-500/20" />
                <span>Anxious</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded border border-brand-rose/60 bg-brand-rose/40 dark:bg-brand-rose/20" />
                <span>Overwhelmed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Your Wins Wall */}
        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
          <h3 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white mb-4 flex items-center gap-2 select-none">
            <Trophy className="w-5 h-5 text-amber-500" />
            Your Wins Wall
          </h3>
          
          {microWins.length === 0 ? (
            <div className="p-8 border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl text-center text-slate-400 text-sm italic">
              No wins logged yet. Click the gold star button in the bottom corner of the Home screen to record a small victory!
            </div>
          ) : (
            <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-2">
              {microWins.map((win) => (
                <div 
                  key={win.id} 
                  className="bg-gradient-to-r from-amber-500/5 to-amber-600/10 border border-amber-500/20 p-4 rounded-2xl flex gap-3 items-center shadow-sm hover:border-amber-500/40 transition-colors animate-fade-up"
                >
                  <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center flex-shrink-0 text-amber-500 select-none">
                    ★
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-sans font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                      {win.text}
                    </p>
                    <span className="text-[10px] text-slate-400 select-none">
                      Logged on {new Date(win.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
