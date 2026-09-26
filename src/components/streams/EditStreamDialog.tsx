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

import { TextField } from '../TextField';
import { Button } from '../ui/button';

const updateStreamSchema = z.object({
  title: z
    .string()
    .min(1, 'Title cannot be empty')
    .max(100, 'Title is too long'),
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

  const form = useForm({
    defaultValues: {
      title: stream.title ?? '',
    },
    validators: {
      onSubmit: updateStreamSchema,
    },
    onSubmit: async ({ value }) => {
      await updateStream.mutateAsync(
        { id: stream.id, data: value },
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
