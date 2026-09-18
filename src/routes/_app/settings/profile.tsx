import { useCurrentUser } from '#/api/auth';
import { useUpdateUser } from '#/api/users';
import { TextField } from '#/components/TextField';
import { Button } from '#/components/ui/button';
import { getErrorMessage } from '#/lib/errors';
import { useForm } from '@tanstack/react-form';
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

const profileSchema = z.object({
  username: z
    .string()
    .regex(
      /^[a-zA-Z0-9_]+$/,
      'Username can only contain letters, number and underscores',
    ),
});

export const Route = createFileRoute('/_app/settings/profile')({
  component: RouteComponent,
});

function RouteComponent() {
  const { data: user, isPending, isError } = useCurrentUser();
  const updateUser = useUpdateUser();

  const form = useForm({
    defaultValues: {
      username: user?.username ?? '',
    },
    validators: {
      onSubmit: profileSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        await updateUser.mutateAsync(value);
      } catch (err) {
        formApi.setErrorMap({
          onSubmit: {
            form: getErrorMessage(err, 'Failed to update profile'),
            fields: {},
          },
        });
      }
    },
  });

  if (isPending) return <p>Loading...</p>;
  if (isError) return <p>An error occurred</p>;

  return (
    <main className="flex min-h-screen p-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="flex w-full max-w-xl flex-col gap-4"
      >
        <div>
          <form.Field name="username">
            {(field) => (
              <TextField field={field} type="text" label="Username" />
            )}
          </form.Field>
        </div>

        <form.Subscribe selector={(state) => state.errorMap}>
          {(errorMap) =>
            errorMap.onSubmit ? (
              <p className="text-sm text-red-600">
                {String(errorMap.onSubmit)}
              </p>
            ) : null
          }
        </form.Subscribe>

        <form.Subscribe
          selector={(state) => [
            state.isSubmitting,
            state.isDefaultValue,
            state.isValid,
          ]}
        >
          {([isSubmitting, isDefaultValue, isValid]) => (
            <Button
              type="submit"
              disabled={isSubmitting || isDefaultValue || !isValid}
            >
              {isSubmitting ? 'Submitting...' : 'Update'}
            </Button>
          )}
        </form.Subscribe>
      </form>
    </main>
  );
}
