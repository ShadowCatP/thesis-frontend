import type { AnyFieldApi } from '@tanstack/react-form';
import type { HTMLInputTypeAttribute } from 'react';
import { getErrorMessage } from '#/lib/utils';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface TextFieldProps {
  field: AnyFieldApi;
  label?: string;
  type?: HTMLInputTypeAttribute;
}

export const TextField = ({ field, label, type = 'text' }: TextFieldProps) => {
  const errorMessage = getErrorMessage(field.state.meta.errors[0]);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={field.name}>{label}</Label>
      <Input
        id={field.name}
        type={type}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
      />
      {errorMessage && (
        <p data-testid={`${field.name}-error`} className="text-sm text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
