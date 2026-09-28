// src/components/AvatarField.tsx
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar';
import { Input } from '#/components/ui/input';
import { getUsernameFallbackText } from '#/lib/utils';
import type { AnyFieldApi } from '@tanstack/react-form';
import { useEffect, useRef, useState } from 'react';

type AvatarFieldProps = {
  field: AnyFieldApi;
  username: string;
  currentAvatarUrl: string | null;
};

export function AvatarField({
  field,
  username,
  currentAvatarUrl,
}: AvatarFieldProps) {
  const file: File | undefined = field.state.value;
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const error = field.state.meta.errors[0];

  return (
    <div className="flex items-center gap-4">
      <Avatar className="h-16 w-16">
        <AvatarImage src={previewUrl ?? currentAvatarUrl ?? undefined} />
        <AvatarFallback>{getUsernameFallbackText(username)}</AvatarFallback>
      </Avatar>

      <div className="flex flex-col gap-1">
        <Input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.files?.[0])}
        />
        {error && <p className="text-sm text-red-600">{String(error)}</p>}
      </div>
    </div>
  );
}
