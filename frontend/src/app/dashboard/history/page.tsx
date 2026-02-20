'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { fetchLogs } from '@/store/slices/logsSlice';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { LogStatus } from '@/types';

const statusConfig: Record<LogStatus, { label: string; className: string }> = {
  taken: { label: 'Taken', className: 'bg-sage-400/15 text-sage-600' },
  missed: { label: 'Missed', className: 'bg-coral-400/15 text-coral-500' },
  skipped: { label: 'Skipped', className: 'bg-amber-400/15 text-amber-500' },
};

export default function HistoryPage() {
  const dispatch = useAppDispatch();
  const { history, isLoading } = useAppSelector((s) => s.logs);

  useEffect(() => {
    dispatch(fetchLogs());
  }, [dispatch]);

  // Group by date
  const grouped = history.reduce<Record<string, typeof history>>((acc, log) => {
    const date = log.taken_date;
    if (!acc[date]) acc[date] = [];
    acc[date]?.push(log);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="animate-fade-up" style={{ animationFillMode: 'forwards' }}>
        <h1 className="text-3xl font-semibold text-navy-900" style={{ fontFamily: 'var(--font-fraunces)' }}>
          History
        </h1>
        <p className="text-navy-400 text-sm mt-1">Last 30 days of medication logs</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : history.length === 0 ? (
        <div
          className="bg-white border border-cream-200 rounded-2xl p-12 text-center shadow-card animate-fade-up opacity-0 stagger-1"
          style={{ animationFillMode: 'forwards' }}
        >
          <p className="text-navy-400 font-medium">No history yet</p>
          <p className="text-navy-300 text-sm mt-1">Mark medications as taken to see your log here</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([date, logs], groupIdx) => (
              <div
                key={date}
                className={cn('animate-fade-up opacity-0', `stagger-${Math.min(groupIdx + 1, 5)}`)}
                style={{ animationFillMode: 'forwards' }}
              >
                <h3 className="text-sm font-medium text-navy-500 mb-2 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage-500 inline-block" />
                  {formatDate(date)}
                </h3>
                <div className="bg-white border border-cream-200 rounded-2xl shadow-card overflow-hidden">
                  <table className="w-full">
                    <tbody className="divide-y divide-cream-100">
                      {logs.map((log) => (
                        <tr key={log.id} className="hover:bg-cream-50 transition-colors">
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-navy-900 text-sm">{log.name}</p>
                            <p className="text-navy-400 text-xs">{log.dosage}</p>
                          </td>
                          <td className="px-5 py-3.5 hidden sm:table-cell text-navy-400 text-xs">
                            {log.taken_time ? `at ${log.taken_time.slice(0, 5)}` : '—'}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <span className={cn('badge', statusConfig[log.status]?.className ?? '')}>
                              {statusConfig[log.status]?.label ?? log.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
