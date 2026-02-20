'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { loginSchema, type LoginFormValues } from '@/lib/schemas';
import { loginUser } from '@/store/slices/authSlice';
import { useAppDispatch } from '@/hooks/redux';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isAuthenticated) router.replace('/dashboard');
  }, [isAuthenticated, router]);

  const onSubmit = async (values: LoginFormValues) => {
    const result = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Welcome back!');
      router.push('/dashboard');
    } else {
      toast.error(result.payload as string ?? 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy-800 flex-col justify-between p-12 relative overflow-hidden">
        {/* Pattern */}
        <div className="absolute inset-0 opacity-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full border border-white"
              style={{
                width: `${(i + 1) * 120}px`,
                height: `${(i + 1) * 120}px`,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            />
          ))}
        </div>

        <div className="relative">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-9 h-9 rounded-xl bg-sage-500 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <span className="text-cream-100 font-semibold text-lg" style={{ fontFamily: 'var(--font-fraunces)' }}>MedBuddy</span>
          </div>
        </div>

        <div className="relative">
          <blockquote className="text-cream-200 text-3xl font-light leading-snug mb-6" style={{ fontFamily: 'var(--font-fraunces)' }}>
            "Your health,<br />
            <em>remembered.</em>"
          </blockquote>
          <p className="text-navy-300 text-sm">
            Helping patients and caretakers stay in sync,<br />every single day.
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-4">
          {[
            { n: '94%', label: 'Adherence rate' },
            { n: '2k+', label: 'Active users' },
            { n: '0', label: 'Missed alerts' },
          ].map((stat) => (
            <div key={stat.n} className="bg-navy-700/50 rounded-xl p-4 border border-navy-600/40">
              <p className="text-cream-100 text-xl font-bold" style={{ fontFamily: 'var(--font-fraunces)' }}>{stat.n}</p>
              <p className="text-navy-300 text-xs mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 rounded-xl bg-navy-800 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <span className="font-semibold text-navy-900" style={{ fontFamily: 'var(--font-fraunces)' }}>MedBuddy</span>
          </div>

          <div className="animate-fade-up">
            <h1 className="text-3xl font-semibold text-navy-900 mb-1" style={{ fontFamily: 'var(--font-fraunces)' }}>
              Welcome back
            </h1>
            <p className="text-navy-400 text-sm mb-8">Sign in to your account to continue</p>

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
                placeholder="••••••••"
                autoComplete="current-password"
                error={errors.password?.message}
                {...register('password')}
              />

              <Button
                type="submit"
                size="lg"
                className="w-full mt-2"
                isLoading={isSubmitting || isLoading}
              >
                Sign In
              </Button>
            </form>

            <p className="text-center text-sm text-navy-400 mt-6">
              No account yet?{' '}
              <Link href="/signup" className="text-sage-600 font-medium hover:text-sage-500 transition-colors">
                Create one →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
