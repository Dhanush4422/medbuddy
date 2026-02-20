'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { signupSchema, type SignupFormValues } from '@/lib/schemas';
import { signupUser } from '@/store/slices/authSlice';
import { useAppDispatch } from '@/hooks/redux';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function SignupPage() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { reminder_time: '20:00' },
  });

  useEffect(() => {
    if (isAuthenticated) router.replace('/dashboard');
  }, [isAuthenticated, router]);

  const onSubmit = async (values: SignupFormValues) => {
    const result = await dispatch(signupUser(values));
    if (signupUser.fulfilled.match(result)) {
      toast.success('Account created! Welcome to MedBuddy 🎉');
      router.push('/dashboard');
    } else {
      toast.error(result.payload as string ?? 'Signup failed');
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm animate-fade-up">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 rounded-xl bg-navy-800 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <span className="font-semibold text-navy-900" style={{ fontFamily: 'var(--font-fraunces)' }}>MedBuddy</span>
        </div>

        <h1 className="text-3xl font-semibold text-navy-900 mb-1" style={{ fontFamily: 'var(--font-fraunces)' }}>
          Create account
        </h1>
        <p className="text-navy-400 text-sm mb-8">Set up your patient + caretaker account</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Password"
            type="password"
            placeholder="At least 6 characters"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Caretaker email"
            type="email"
            placeholder="caretaker@example.com"
            error={errors.caretaker_email?.message}
            hint="They'll receive alerts if a dose is missed"
            {...register('caretaker_email')}
          />
          <Input
            label="Daily reminder time"
            type="time"
            error={errors.reminder_time?.message}
            hint="When should we check for missed doses?"
            {...register('reminder_time')}
          />

          <Button
            type="submit"
            size="lg"
            className="w-full mt-2"
            isLoading={isSubmitting || isLoading}
          >
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-navy-400 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-sage-600 font-medium hover:text-sage-500 transition-colors">
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  );
}
