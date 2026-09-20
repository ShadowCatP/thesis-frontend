import type { ErrorComponentProps } from '@tanstack/react-router';
import { Button } from '../ui/button';

export const DefaultError = ({ error, reset }: ErrorComponentProps) => {
  const message = error instanceof Error ? error.message : 'Unknown error';

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <section className="w-full max-w-xl border border-black p-6">
        <h1 className="text-xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-sm text-red-600">{message}</p>
        <Button
          type="button"
          onClick={reset}
          className="mt-4 border border-black px-3 py-2"
        >
          Try again
        </Button>
      </section>
    </main>
  );
};
