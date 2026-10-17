import { getCategoriesOptions } from '#/api/categories';
import { getMyStreamOptions, useUpdateStream } from '#/api/streams';
import { ModeratorsSection } from '#/components/forms/ModeratorsSection';
import { TextField } from '#/components/forms/TextField';
import { Button } from '#/components/ui/button';
import { Label } from '#/components/ui/label';
import { getErrorMessage } from '#/lib/utils';
import { useForm } from '@tanstack/react-form';
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

const streamSchema = z.object({
  title: z.string().max(100, 'Title is too long'),
  categoryId: z.string().nullable(),
  isAgeRestricted: z.boolean(),
});

export const Route = createFileRoute('/_app/settings/stream')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(getMyStreamOptions()),
      queryClient.ensureQueryData(getCategoriesOptions()),
    ]),
  component: RouteComponent,
});

function RouteComponent() {
  const myStream = Route.useLoaderData()[0];
  const categories = Route.useLoaderData()[1];
  const updateStream = useUpdateStream();

  const form = useForm({
    defaultValues: {
      title: myStream.title ?? '',
      categoryId: myStream.categoryId ?? null,
      isAgeRestricted: myStream.isAgeRestricted,
    },
    validators: { onSubmit: streamSchema },
    onSubmit: async ({ value, formApi }) => {
      try {
        await updateStream.mutateAsync({
          id: myStream.id,
          data: {
            title: value.title,
            categoryId: value.categoryId || null,
            isAgeRestricted: value.isAgeRestricted,
          },
        });
      } catch (err) {
        formApi.setErrorMap({
          onSubmit: {
            form: getErrorMessage(err, 'Failed to update stream'),
            fields: {},
          },
        });
      }
    },
  });

  return (
    <div className="flex max-w-xl flex-col gap-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="flex flex-col gap-4"
      >
        <form.Field name="title">
          {(field) => <TextField field={field} type="text" label="Title" />}
        </form.Field>

        <form.Field name="categoryId">
          {(field) => (
            <div className="flex flex-col gap-1">
              <Label htmlFor={field.name}>Category</Label>
              <select
                id={field.name}
                value={field.state.value ?? ''}
                onChange={(e) => field.handleChange(e.target.value)}
                className="border-input h-9 rounded-md border bg-transparent px-2 text-sm"
              >
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </form.Field>

        <form.Field name="isAgeRestricted">
          {(field) => (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={field.state.value}
                onChange={(e) => field.handleChange(e.target.checked)}
              />
              Age-restricted stream
            </label>
          )}
        </form.Field>

        <form.Subscribe selector={(state) => [state.isSubmitting]}>
          {([isSubmitting]) => (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <ModeratorsSection streamId={myStream.id} />
    </div>
  );
}
