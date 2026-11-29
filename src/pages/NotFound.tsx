import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { Logo } from '@/components/Logo';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <Logo className="h-12 w-auto" />
      <div className="mt-10">
        <Flame className="h-12 w-12 text-incendo-500 mx-auto" />
      </div>
      <h1 className="mt-6 text-3xl font-bold text-ink-950">Page not found</h1>
      <p className="mt-2 text-sm text-ink-800">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  );
}
