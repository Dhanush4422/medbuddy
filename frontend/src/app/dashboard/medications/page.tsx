'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { fetchAllMedications, deleteMedication } from '@/store/slices/medicationsSlice';
import AddMedicationForm from '@/components/medications/AddMedicationForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatTime } from '@/lib/utils';
import toast from 'react-hot-toast';

const frequencyLabels: Record<string, string> = {
  daily: 'Daily',
  twice_daily: 'Twice daily',
  weekly: 'Weekly',
};

export default function MedicationsPage() {
  const dispatch = useAppDispatch();
  const { allList, isLoading, isActionLoading } = useAppSelector((s) => s.medications);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchAllMedications());
  }, [dispatch]);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove ${name} from your list?`)) return;
    const result = await dispatch(deleteMedication(id));
    if (deleteMedication.fulfilled.match(result)) {
      toast.success('Medication removed');
    } else {
      toast.error('Failed to remove medication');
    }
  };

  return (
    <>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Medication">
        <AddMedicationForm onSuccess={() => setIsModalOpen(false)} />
      </Modal>

      <div className="space-y-6">
        <div className="flex items-center justify-between animate-fade-up" style={{ animationFillMode: 'forwards' }}>
          <div>
            <h1 className="text-3xl font-semibold text-navy-900" style={{ fontFamily: 'var(--font-fraunces)' }}>
              Medications
            </h1>
            <p className="text-navy-400 text-sm mt-1">Manage your full medication list</p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M7.75 2a.75.75 0 01.75.75V7h4.25a.75.75 0 010 1.5H8.5v4.25a.75.75 0 01-1.5 0V8.5H2.75a.75.75 0 010-1.5H7V2.75A.75.75 0 017.75 2z" />
            </svg>
            Add
          </Button>
        </div>

        <div
          className="bg-white border border-cream-200 rounded-2xl shadow-card overflow-hidden animate-fade-up stagger-1 opacity-0"
          style={{ animationFillMode: 'forwards' }}
        >
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}
            </div>
          ) : allList.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-navy-400 font-medium">No medications added yet</p>
              <p className="text-navy-300 text-sm mt-1">Add medications to start tracking</p>
              <Button className="mt-4" size="sm" onClick={() => setIsModalOpen(true)}>
                Add your first
              </Button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-cream-200 bg-cream-50">
                  <th className="text-left text-xs font-semibold text-navy-400 uppercase tracking-wider px-6 py-3.5">
                    Medication
                  </th>
                  <th className="text-left text-xs font-semibold text-navy-400 uppercase tracking-wider px-6 py-3.5">
                    Dosage
                  </th>
                  <th className="text-left text-xs font-semibold text-navy-400 uppercase tracking-wider px-6 py-3.5 hidden sm:table-cell">
                    Frequency
                  </th>
                  <th className="text-left text-xs font-semibold text-navy-400 uppercase tracking-wider px-6 py-3.5 hidden md:table-cell">
                    Time
                  </th>
                  <th className="px-6 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {allList.map((med, i) => (
                  <tr
                    key={med.id}
                    className={`hover:bg-cream-50 transition-colors animate-slide-right opacity-0 stagger-${Math.min(i + 1, 5)}`}
                    style={{ animationFillMode: 'forwards' }}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-cream-200 flex items-center justify-center flex-shrink-0">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8a7558" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                          </svg>
                        </div>
                        <span className="font-medium text-navy-900 text-sm">{med.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-navy-500 text-sm">{med.dosage}</td>
                    <td className="px-6 py-4 text-navy-500 text-sm hidden sm:table-cell">
                      {frequencyLabels[med.frequency] ?? med.frequency}
                    </td>
                    <td className="px-6 py-4 text-navy-500 text-sm hidden md:table-cell">
                      {formatTime(med.time_of_day)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(med.id, med.name)}
                        disabled={isActionLoading}
                        className="text-navy-300 hover:text-coral-500 p-1.5 rounded-lg hover:bg-coral-400/10 transition-all disabled:opacity-40"
                        aria-label={`Remove ${med.name}`}
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M11 1.75V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zm-4.5 0v1.25h3V1.75a.25.25 0 00-.25-.25h-2.5a.25.25 0 00-.25.25zM4.496 6.675l.66 6.6a.25.25 0 00.249.225h5.19a.25.25 0 00.249-.225l.66-6.6a.75.75 0 011.492.149l-.66 6.6A1.748 1.748 0 0110.595 15h-5.19a1.75 1.75 0 01-1.741-1.575l-.66-6.6a.75.75 0 111.492-.15z" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
