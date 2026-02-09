import './globals.css';
import Navbar from '@/components/Navbar';
import { cookies } from 'next/headers';

export const metadata = {
  title: 'Swim Tracker — Performance & Fitness',
  description: 'Track swim performance, training, and fitness goals',
};

export default function RootLayout({ children }) {
  const cookieStore = cookies();
  const isLoggedIn = cookieStore.has('auth-token');

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
        {isLoggedIn && <Navbar />}
        <main className={isLoggedIn ? 'max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-in' : ''}>
          {children}
        </main>
      </body>
    </html>
  );
}
