import { useLogin } from '#/api/auth';
import { TextField } from '#/components/forms/TextField';
import { Button } from '#/components/ui/button';
import { redirectIfAuthenticated } from '#/lib/auth';
import { useForm } from '@tanstack/react-form';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const Route = createFileRoute('/auth/login')({
  beforeLoad: redirectIfAuthenticated,
  component: RouteComponent,
});

function RouteComponent() {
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
        navigate({ to: '/' });
      } catch {}
    },
  });

  return (
    <main className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="flex w-full max-w-sm flex-col gap-4 border-2 border-black p-6"
      >
        <div>
          <form.Field name="email">
            {(field) => <TextField field={field} type="email" label="Email" />}
          </form.Field>
        </div>

        <div>
          <form.Field name="password">
            {(field) => (
              <TextField field={field} type="password" label="Password" />
            )}
          </form.Field>
        </div>

        {loginMutation.isError && (
          <p className="text-sm text-red-400">{loginMutation.error.message}</p>
        )}

        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={!canSubmit}
              className="cursor-pointer border-2 border-black disabled:bg-gray-600 disabled:text-white"
            >
              {isSubmitting ? 'Submitting...' : 'Login'}
            </Button>
          )}
        </form.Subscribe>

        <span>
          <p>
            Don't have an account? <Link to="/auth/register">Create one</Link>
          </p>
        </span>
      </form>
    </main>
  );
}
