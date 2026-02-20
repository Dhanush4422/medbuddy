'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { useAuth } from '@/hooks/useAuth';
import { fetchTodayMedications } from '@/store/slices/medicationsSlice';
import MedicationCard from '@/components/medications/MedicationCard';
import ProgressRing from '@/components/medications/ProgressRing';
import AddMedicationForm from '@/components/medications/AddMedicationForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { MedicationCardSkeleton } from '@/components/ui/Skeleton';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { todayList, isLoading } = useAppSelector((s) => s.medications);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const today = format(new Date(), 'EEEE, MMMM d');
  const taken = todayList.filter((m) => m.is_taken).length;
  const total = todayList.length;
  const remaining = total - taken;

  useEffect(() => {
    dispatch(fetchTodayMedications());
  }, [dispatch]);

  const allDone = total > 0 && taken === total;

  return (
    <>
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Medication"
      >
        <AddMedicationForm onSuccess={() => setIsModalOpen(false)} />
      </Modal>

      <div className="space-y-8">
        {/* Hero header */}
        <div className="animate-fade-up" style={{ animationFillMode: 'forwards' }}>
          <p className="text-sage-600 text-sm font-medium mb-1">{today}</p>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold text-navy-900" style={{ fontFamily: 'var(--font-fraunces)' }}>
                {allDone
                  ? "All done for today 🎉"
                  : `Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}`}
              </h1>
              <p className="text-navy-400 text-sm mt-1">
                {user?.caretaker_email
                  ? `Caretaker: ${user.caretaker_email}`
                  : 'No caretaker set — add one in account settings'}
              </p>
            </div>
            <Button onClick={() => setIsModalOpen(true)} size="md">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M7.75 2a.75.75 0 01.75.75V7h4.25a.75.75 0 010 1.5H8.5v4.25a.75.75 0 01-1.5 0V8.5H2.75a.75.75 0 010-1.5H7V2.75A.75.75 0 017.75 2z" />
              </svg>
              Add Medication
            </Button>
          </div>
        </div>

        {/* Summary card */}
        {total > 0 && (
          <div
            className="bg-white border border-cream-200 rounded-2xl p-6 shadow-card flex flex-col sm:flex-row items-center gap-6 animate-fade-up stagger-1 opacity-0"
            style={{ animationFillMode: 'forwards' }}
          >
            <ProgressRing taken={taken} total={total} size={88} />
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-xl font-semibold text-navy-900" style={{ fontFamily: 'var(--font-fraunces)' }}>
                {allDone ? 'Perfect day!' : `${remaining} dose${remaining !== 1 ? 's' : ''} remaining`}
              </h2>
              <p className="text-navy-400 text-sm mt-1">
                {taken} of {total} medications taken today
              </p>
            </div>
            <div className="flex gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-sage-600" style={{ fontFamily: 'var(--font-fraunces)' }}>{taken}</p>
                <p className="text-xs text-navy-400 mt-0.5">Taken</p>
              </div>
              <div className="w-px bg-cream-200" />
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-500" style={{ fontFamily: 'var(--font-fraunces)' }}>{remaining}</p>
                <p className="text-xs text-navy-400 mt-0.5">Pending</p>
              </div>
            </div>
          </div>
        )}

        {/* Medication grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-navy-700">
              Today's Medications
              {total > 0 && (
                <span className="ml-2 text-xs font-normal text-navy-400 bg-cream-200 px-2 py-0.5 rounded-full">
                  {total}
                </span>
              )}
            </h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => <MedicationCardSkeleton key={i} />)}
            </div>
          ) : todayList.length === 0 ? (
            <div
              className="bg-white border border-cream-200 rounded-2xl p-12 text-center shadow-card animate-fade-up opacity-0"
              style={{ animationFillMode: 'forwards' }}
            >
              <div className="w-14 h-14 bg-cream-200 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-float">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8a7558" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <h3 className="font-semibold text-navy-700 mb-1" style={{ fontFamily: 'var(--font-fraunces)' }}>
                No medications yet
              </h3>
              <p className="text-navy-400 text-sm mb-5">Add your first medication to start tracking</p>
              <Button onClick={() => setIsModalOpen(true)} size="sm">
                Add your first medication
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {todayList.map((med, i) => (
                <MedicationCard key={med.id} medication={med} index={i} />
              ))}
            </div>
          )}
        </div>

        {/* Caretaker notice */}
        {user?.caretaker_email && (
          <div
            className="bg-amber-400/10 border border-amber-400/30 rounded-2xl p-4 flex items-center gap-3 animate-fade-up opacity-0 stagger-5"
            style={{ animationFillMode: 'forwards' }}
          >
            <div className="w-8 h-8 rounded-lg bg-amber-400/20 flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="#e8932a">
                <path d="M8.22 1.754a.25.25 0 00-.44 0L1.698 13.132a.25.25 0 00.22.368h12.164a.25.25 0 00.22-.368L8.22 1.754zm-1.763-.707c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0114.082 15H1.918a1.75 1.75 0 01-1.543-2.575L6.457 1.047zM9 11a1 1 0 11-2 0 1 1 0 012 0zm-.25-5.25a.75.75 0 00-1.5 0v2.5a.75.75 0 001.5 0v-2.5z" />
              </svg>
            </div>
            <p className="text-sm text-navy-600">
              <span className="font-medium">{user.caretaker_email}</span> will be notified automatically if you miss a dose by your reminder time ({user.reminder_time?.slice(0, 5)}).
            </p>
          </div>
        )}
      </div>
    </>
  );
}
