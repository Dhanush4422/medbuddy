'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { cn, formatTime } from '@/lib/utils';
import { markMedicationTaken, deleteMedication } from '@/store/slices/medicationsSlice';
import { useAppDispatch } from '@/hooks/redux';
import type { MedicationWithStatus } from '@/types';
import Button from '@/components/ui/Button';

const frequencyLabels: Record<string, string> = {
  daily: 'Daily',
  twice_daily: 'Twice daily',
  weekly: 'Weekly',
};

interface MedicationCardProps {
  medication: MedicationWithStatus;
  index: number;
}

export default function MedicationCard({ medication, index }: MedicationCardProps) {
  const dispatch = useAppDispatch();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isMarking, setIsMarking] = useState(false);

  const handleMarkTaken = async () => {
    if (medication.is_taken) return;
    setIsMarking(true);
    const result = await dispatch(markMedicationTaken(medication.id));
    if (markMedicationTaken.fulfilled.match(result)) {
      toast.success(`${medication.name} marked as taken ✓`);
    } else {
      toast.error(result.payload as string ?? 'Failed to mark');
    }
    setIsMarking(false);
  };

  const handleDelete = async () => {
    if (!confirm(`Remove ${medication.name} from your list?`)) return;
    setIsDeleting(true);
    const result = await dispatch(deleteMedication(medication.id));
    if (deleteMedication.fulfilled.match(result)) {
      toast.success('Medication removed');
    } else {
      toast.error(result.payload as string ?? 'Failed to delete');
    }
    setIsDeleting(false);
  };

  const staggerClass = `stagger-${Math.min(index + 1, 5)}`;

  return (
    <div
      className={cn(
        'bg-white border rounded-2xl p-5 shadow-card transition-all duration-300 animate-fade-up opacity-0',
        staggerClass,
        medication.is_taken
          ? 'border-sage-400/30 bg-sage-400/5'
          : 'border-cream-200 hover:shadow-card-hover hover:border-cream-300',
        'is-taken' // for CSS check-path animation trigger
      )}
      style={{ animationFillMode: 'forwards' }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        {/* Icon + Info */}
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors',
              medication.is_taken ? 'bg-sage-500' : 'bg-cream-200'
            )}
          >
            {medication.is_taken ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <polyline className="check-path" points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8a7558" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            )}
          </div>

          <div>
            <h3
              className={cn(
                'font-semibold text-sm leading-tight',
                medication.is_taken ? 'text-navy-400 line-through' : 'text-navy-900'
              )}
            >
              {medication.name}
            </h3>
            <p className="text-navy-400 text-xs mt-0.5">{medication.dosage}</p>
          </div>
        </div>

        {/* Delete */}
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="text-navy-300 hover:text-coral-500 p-1 rounded-lg hover:bg-coral-400/10 transition-all flex-shrink-0"
          aria-label={`Remove ${medication.name}`}
          title="Remove"
        >
          {isDeleting ? (
            <span className="w-4 h-4 border border-coral-400 border-t-transparent rounded-full animate-spin inline-block" />
          ) : (
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M11 1.75V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zm-4.5 0v1.25h3V1.75a.25.25 0 00-.25-.25h-2.5a.25.25 0 00-.25.25zM4.496 6.675l.66 6.6a.25.25 0 00.249.225h5.19a.25.25 0 00.249-.225l.66-6.6a.75.75 0 011.492.149l-.66 6.6A1.748 1.748 0 0110.595 15h-5.19a1.75 1.75 0 01-1.741-1.575l-.66-6.6a.75.75 0 111.492-.15z" />
            </svg>
          )}
        </button>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <span className="badge bg-cream-200 text-navy-500">
          <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 0a8 8 0 110 16A8 8 0 018 0zm.5 4.75a.75.75 0 00-1.5 0v4c0 .414.336.75.75.75h2.5a.75.75 0 000-1.5h-1.75V4.75z" />
          </svg>
          {formatTime(medication.time_of_day)}
        </span>
        <span className="badge bg-cream-200 text-navy-500">
          {frequencyLabels[medication.frequency] ?? medication.frequency}
        </span>
        {medication.is_taken && medication.taken_time && (
          <span className="badge bg-sage-400/15 text-sage-600">
            ✓ Taken at {medication.taken_time.slice(0, 5)}
          </span>
        )}
      </div>

      {/* Action */}
      {medication.is_taken ? (
        <div className="w-full py-2.5 text-center text-sm font-medium text-sage-600 bg-sage-400/10 rounded-xl border border-sage-400/20">
          Dose completed for today
        </div>
      ) : (
        <Button
          onClick={handleMarkTaken}
          isLoading={isMarking}
          className="w-full bg-navy-800 hover:bg-navy-700 text-cream-100"
          size="md"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="13.5 4.5 6.5 11.5 2.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Mark as Taken
        </Button>
      )}
    </div>
  );
}
