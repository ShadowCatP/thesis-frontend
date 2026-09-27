import { useUpdateStream } from '#/api/streams';
import type { PublicStream } from '#/api/streams';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

import { TextField } from '../forms/TextField';
import { Button } from '../ui/button';
import { useCategories } from '#/api/categories';
import { CategoryPicker } from './CategoryPicker';
import { Label } from '../ui/label';

const updateStreamSchema = z.object({
  title: z.string().max(100, 'Title is too long'),
  categoryId: z.string().nullable(),
});

interface EditStreamDialogProps {
  stream: PublicStream;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditStreamDialog = ({
  stream,
  open,
  onOpenChange,
}: EditStreamDialogProps) => {
  const updateStream = useUpdateStream();
  const { data: categories } = useCategories();

  const form = useForm({
    defaultValues: {
      title: stream.title ?? '',
      categoryId: stream.category?.id ?? null,
    },
    validators: {
      onSubmit: updateStreamSchema,
    },
    onSubmit: async ({ value }) => {
      await updateStream.mutateAsync(
        {
          id: stream.id,
          data: {
            ...value,
            title: value.title.trim() || null,
          },
        },
        {
          onSuccess: () => onOpenChange(false),
        },
      );
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) form.reset();
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit stream</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="flex flex-col gap-4"
        >
          <form.Field name="title">
            {(field) => <TextField field={field} type="text" label="Title" />}
          </form.Field>

          <form.Field name="categoryId">
            {(field) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor={field.name}>Category</Label>
                <CategoryPicker
                  value={
                    categories?.find((c) => c.id === field.state.value) ?? null
                  }
                  onChange={(category) =>
                    field.handleChange(category?.id ?? null)
                  }
                />
              </div>
            )}
          </form.Field>

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <form.Subscribe selector={(state) => [state.isSubmitting]}>
              {([isSubmitting]) => (
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
