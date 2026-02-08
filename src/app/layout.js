import './globals.css';
import Navbar from '@/components/Navbar';
import { cookies } from 'next/headers';

export const metadata = {
  title: 'Swim Tracker',
  description: 'Track swim performance, training, and fitness',
};

export default function RootLayout({ children }) {
  const cookieStore = cookies();
  const isLoggedIn = cookieStore.has('auth-token');

  return (
    <html lang="en">
      <body className="min-h-screen">
        {isLoggedIn && <Navbar />}
        <main className={isLoggedIn ? 'max-w-7xl mx-auto px-4 py-6' : ''}>
          {children}
        </main>
      </body>
    </html>
  );
}
