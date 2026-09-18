import type { AnyFieldApi } from '@tanstack/react-form';
import type { HTMLInputTypeAttribute } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface TextFieldProps {
  field: AnyFieldApi;
  label?: string;
  type?: HTMLInputTypeAttribute;
}

export const TextField = ({ field, label, type = 'text' }: TextFieldProps) => {
  const error = field.state.meta.errors[0];

  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={field.name}>{label}</Label>
      <Input
        id={field.name}
        type={type}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
};
