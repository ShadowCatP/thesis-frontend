import type { AnyFieldApi } from '@tanstack/react-form';
import { FieldInfo } from './FieldInfo';
import type { HTMLInputTypeAttribute } from 'react';

interface TextFieldProps {
  field: AnyFieldApi;
  label?: string;
  type?: HTMLInputTypeAttribute;
}

export const TextField = ({ field, label, type = 'text' }: TextFieldProps) => {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={field.name}
          className="text-sm font-medium text-gray-700"
        >
          {label}
        </label>
      )}

      <input
        id={field.name}
        name={field.name}
        type={type}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        className="rounded-md border-2 px-2 py-1 text-sm text-gray-900 transition-colors focus:ring-2 focus:outline-none"
      />

      <FieldInfo field={field} />
    </div>
  );
};
