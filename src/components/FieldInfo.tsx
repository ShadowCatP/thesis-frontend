import type { AnyFieldApi } from '@tanstack/react-form';

interface FieldInfoProps {
  field: AnyFieldApi;
}

export const FieldInfo = ({ field }: FieldInfoProps) => {
  const { isValid, isTouched, errors } = field.state.meta;

  return (
    <>
      {!isValid && isTouched && (
        <span>
          {errors.map((error, i) => (
            <span key={i} className="text-sm text-red-400">
              {typeof error === 'string' ? error : error?.message}
            </span>
          ))}
        </span>
      )}
    </>
  );
};
