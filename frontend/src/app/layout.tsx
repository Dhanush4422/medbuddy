import type { Metadata } from 'next';
import './globals.css';
import ReduxProvider from '@/components/layout/ReduxProvider';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'MedBuddy — Never Miss a Dose',
  description: 'A smart medication reminder for patients and caretakers',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="96x96" href="/favicon/favicon-96x96.png" />
        <link rel="icon" href="/favicon/favicon.ico" />
        <link rel="mask-icon" href="/favicon/favicon.svg" color="#111827" />
        <link rel="manifest" href="/favicon/site.webmanifest" />
        <meta name="theme-color" content="#ffffff" />
      </head>
      <body suppressHydrationWarning>
        <ReduxProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#08111e',
                color: '#fdf9f0',
                border: '1px solid #1e3a5f',
                fontFamily: 'Instrument Sans, sans-serif',
                fontSize: '14px',
                borderRadius: '12px',
              },
              success: { iconTheme: { primary: '#5fa382', secondary: '#08111e' } },
              error: { iconTheme: { primary: '#e55c5c', secondary: '#08111e' } },
              duration: 4000,
            }}
          />
        </ReduxProvider>
      </body>
    </html>
  );
}
