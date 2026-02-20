'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { useAppDispatch } from '@/hooks/redux';
import { setCredentials } from '@/store/slices/authSlice';
import apiClient from '@/lib/api-client';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import type { User } from '@/types';

const settingsSchema = z.object({
  caretaker_email: z
    .string()
    .email('Enter a valid caretaker email')
    .optional()
    .or(z.literal('')),
  reminder_time: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'Invalid time format'),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const { user, token } = useAuth();
  const dispatch = useAppDispatch();
  const [isSaved, setIsSaved] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      caretaker_email: user?.caretaker_email ?? '',
      reminder_time: user?.reminder_time?.slice(0, 5) ?? '20:00',
    },
  });

  const onSubmit = async (values: SettingsFormValues) => {
    try {
      const { data } = await apiClient.patch<User>('/auth/settings', {
        caretaker_email: values.caretaker_email || null,
        reminder_time: values.reminder_time,
      });

      // Update Redux store with new user data
      if (token) {
        dispatch(setCredentials({ token, user: data }));
      }

      setIsSaved(true);
      toast.success('Settings saved!');
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save settings');
    }
  };

  return (
    <div className="space-y-6 max-w-lg">
      <div className="animate-fade-up" style={{ animationFillMode: 'forwards' }}>
        <h1
          className="text-3xl font-semibold text-navy-900"
          style={{ fontFamily: 'var(--font-fraunces)' }}
        >
          Settings
        </h1>
        <p className="text-navy-400 text-sm mt-1">
          Manage your caretaker and reminder preferences
        </p>
      </div>

      {/* Account Info */}
      <div
        className="bg-white border border-cream-200 rounded-2xl p-6 shadow-card animate-fade-up stagger-1 opacity-0"
        style={{ animationFillMode: 'forwards' }}
      >
        <h2
          className="text-base font-semibold text-navy-800 mb-4"
          style={{ fontFamily: 'var(--font-fraunces)' }}
        >
          Account
        </h2>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sage-500/20 border border-sage-500/30 flex items-center justify-center">
            <span className="text-sage-600 font-bold text-sm">
              {user?.email?.[0]?.toUpperCase() ?? '?'}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-navy-900">{user?.email}</p>
            <p className="text-xs text-navy-400">
              Member since{' '}
              {user?.created_at
                ? new Date(user.created_at).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })
                : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Caretaker + Reminder Settings */}
      <div
        className="bg-white border border-cream-200 rounded-2xl p-6 shadow-card animate-fade-up stagger-2 opacity-0"
        style={{ animationFillMode: 'forwards' }}
      >
        <h2
          className="text-base font-semibold text-navy-800 mb-1"
          style={{ fontFamily: 'var(--font-fraunces)' }}
        >
          Notifications
        </h2>
        <p className="text-sm text-navy-400 mb-5">
          Your caretaker will be emailed automatically if you miss a dose
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Caretaker email"
            type="email"
            placeholder="caretaker@example.com"
            hint="Leave blank if you don't have a caretaker"
            error={errors.caretaker_email?.message}
            {...register('caretaker_email')}
          />

          <Input
            label="Daily reminder time"
            type="time"
            hint="Alerts will be sent after this time if medications aren't marked taken"
            error={errors.reminder_time?.message}
            {...register('reminder_time')}
          />

          <Button
            type="submit"
            isLoading={isSubmitting}
            className={isSaved ? 'bg-sage-500 hover:bg-sage-500' : ''}
          >
            {isSaved ? (
              <>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="13.5 4.5 6.5 11.5 2.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Saved!
              </>
            ) : (
              'Save Settings'
            )}
          </Button>
        </form>
      </div>

      {/* Info box */}
      <div
        className="bg-amber-400/10 border border-amber-400/30 rounded-2xl p-4 flex items-start gap-3 animate-fade-up stagger-3 opacity-0"
        style={{ animationFillMode: 'forwards' }}
      >
        <div className="w-6 h-6 rounded-lg bg-amber-400/20 flex items-center justify-center flex-shrink-0 mt-0.5">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="#e8932a">
            <path d="M8.22 1.754a.25.25 0 00-.44 0L1.698 13.132a.25.25 0 00.22.368h12.164a.25.25 0 00.22-.368L8.22 1.754zm-1.763-.707c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0114.082 15H1.918a1.75 1.75 0 01-1.543-2.575L6.457 1.047zM9 11a1 1 0 11-2 0 1 1 0 012 0zm-.25-5.25a.75.75 0 00-1.5 0v2.5a.75.75 0 001.5 0v-2.5z" />
          </svg>
        </div>
        <p className="text-sm text-navy-600">
          <strong>How alerts work:</strong> The system checks every minute. If your reminder time has passed and you haven't marked all medications as taken, your caretaker gets one email alert per day.
        </p>
      </div>
    </div>
  );
}
