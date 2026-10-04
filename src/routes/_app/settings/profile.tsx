import { getCurrentUserOptions } from '#/api/auth';
import { useUpdateUser } from '#/api/users';
import { AvatarField } from '#/components/user/AvatarField';
import { ColorPicker } from '#/components/forms/ColorPicker';
import { Button } from '#/components/ui/button';
import { getErrorMessage } from '#/lib/utils';
import { useForm } from '@tanstack/react-form';
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { TextField } from '#/components/forms/TextField';
import { useQuery } from '@tanstack/react-query';

const profileSchema = z.object({
  username: z
    .string()
    .regex(
      /^[a-zA-Z0-9_]+$/,
      'Username can only contain letters, number and underscores',
    ),
  avatar: z
    .file()
    .max(5 * 1024 * 1024, 'Max size is 5MB')
    .mime(['image/jpeg', 'image/png', 'image/webp'], 'Invalid file format')
    .or(z.undefined()),
  color: z.string(),
});

export const Route = createFileRoute('/_app/settings/profile')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(getCurrentUserOptions()),
  component: RouteComponent,
});

function RouteComponent() {
  const { data: user } = useQuery(getCurrentUserOptions());
  if (!user) return null;
  const updateUser = useUpdateUser();

  const form = useForm({
    defaultValues: {
      username: user.username,
      avatar: undefined as File | undefined,
      color: user.color,
    },
    validators: {
      onSubmit: profileSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        await updateUser.mutateAsync(value);
        formApi.reset({ ...value, avatar: undefined });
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

  return (
    <main className="flex">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="flex w-full max-w-xl flex-col gap-4"
      >
        <form.Field
          name="avatar"
          validators={{ onChange: profileSchema.shape.avatar }}
        >
          {(field) => (
            <AvatarField
              field={field}
              username={user.username}
              currentAvatarUrl={user.avatarUrl}
              color={user.color}
            />
          )}
        </form.Field>

        <div>
          <form.Field name="username">
            {(field) => (
              <TextField field={field} type="text" label="Username" />
            )}
          </form.Field>
        </div>

        <form.Field name="color">
          {(colorField) => (
            <form.Subscribe selector={(state) => state.values.username}>
              {(username) => (
                <ColorPicker
                  value={colorField.state.value}
                  onChange={(color) => colorField.handleChange(color)}
                  username={username || user.username}
                />
              )}
            </form.Subscribe>
          )}
        </form.Field>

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
