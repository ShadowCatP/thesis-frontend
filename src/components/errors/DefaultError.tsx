import type { ErrorComponentProps } from '@tanstack/react-router';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';

export const DefaultError = ({ error, reset }: ErrorComponentProps) => {
  const message = error instanceof Error ? error.message : 'Unknown error';

  return (
    <main className="flex min-h-[calc(100svh-var(--header-height))] items-center justify-center p-8">
      <Card>
        <CardContent className="flex w-md flex-col items-center gap-4 p-6">
          <h1 className="text-xl font-bold">Something went wrong</h1>
          <p className="text-sm">{message}</p>
          <Button type="button" onClick={reset}>
            Try again
          </Button>
        </CardContent>
      </Card>
    </main>
  );
};
