import { useLogin } from '#/api/auth';
import { TextField } from '#/components/forms/TextField';
import { Button } from '#/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card';
import { redirectIfAuthenticated } from '#/lib/auth';
import { useForm } from '@tanstack/react-form';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const Route = createFileRoute('/auth/login')({
  validateSearch: z.object({
    redirect: z
      .string()
      .refine((v) => v.startsWith('/') && !v.startsWith('//'))
      .optional()
      .catch(undefined),
  }),
  beforeLoad: redirectIfAuthenticated,
  component: RouteComponent,
});

function RouteComponent() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const loginMutation = useLogin();

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onSubmit: ({ formApi }) =>
        formApi.state.submissionAttempts === 0 &&
        formApi.parseValuesWithSchema(loginSchema),
      onChange: ({ formApi }) =>
        formApi.state.submissionAttempts > 0 &&
        formApi.parseValuesWithSchema(loginSchema),
    },
    onSubmit: async ({ value }) => {
      try {
        await loginMutation.mutateAsync(value);
        navigate({ to: redirect ?? '/', replace: true });
      } catch {}
    },
  });

  return (
    <main className="flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Log in</CardTitle>
        </CardHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
          className="flex flex-col gap-4"
        >
          <CardContent className="flex flex-col gap-4">
            <form.Field name="email">
              {(field) => (
                <TextField field={field} type="email" label="Email" />
              )}
            </form.Field>

            <form.Field name="password">
              {(field) => (
                <TextField field={field} type="password" label="Password" />
              )}
            </form.Field>

            {loginMutation.isError && (
              <p
                data-testid="login-invalid-credentials"
                className="text-sm text-red-400"
              >
                {loginMutation.error.message}
              </p>
            )}
          </CardContent>

          <CardFooter className="flex-col gap-4">
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <Button type="submit" disabled={!canSubmit} className="w-full">
                  {isSubmitting ? 'Submitting...' : 'Login'}
                </Button>
              )}
            </form.Subscribe>

            <span>
              Don't have an account?{' '}
              <Link to="/auth/register" className="hover:underline">
                Create one
              </Link>
            </span>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
