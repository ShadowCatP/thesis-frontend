import { useRegister } from '#/api/auth';
import { TextField } from '#/components/forms/TextField';
import { Button } from '#/components/ui/button';
import { redirectIfAuthenticated } from '#/lib/auth';
import { useForm } from '@tanstack/react-form';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';

const registerSchema = z.object({
  username: z
    .string()
    .regex(
      /^[a-zA-Z0-9_]+$/,
      'Username can only contain letters, number and underscores',
    ),
  email: z.email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const Route = createFileRoute('/auth/register')({
  beforeLoad: redirectIfAuthenticated,
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const registerMutation = useRegister();

  const form = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
    validators: {
      onSubmit: ({ formApi }) =>
        formApi.state.submissionAttempts === 0 &&
        formApi.parseValuesWithSchema(registerSchema),
      onChange: ({ formApi }) =>
        formApi.state.submissionAttempts > 0 &&
        formApi.parseValuesWithSchema(registerSchema),
    },
    onSubmit: async ({ value }) => {
      try {
        await registerMutation.mutateAsync(value);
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
          <form.Field name="username">
            {(field) => (
              <TextField field={field} type="text" label="Username" />
            )}
          </form.Field>
        </div>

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

        {registerMutation.isError && (
          <p className="text-sm text-red-400">
            {registerMutation.error.message}
          </p>
        )}

        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={!canSubmit}
              className="cursor-pointer border-2 border-black disabled:cursor-default disabled:bg-gray-600 disabled:text-white"
            >
              {isSubmitting ? 'Submitting...' : 'Register'}
            </Button>
          )}
        </form.Subscribe>

        <span>
          <p>
            Already have an account? <Link to="/auth/login">Login</Link>
          </p>
        </span>
      </form>
    </main>
  );
}
