import { useUserColors } from '#/api/users';
import { Check } from 'lucide-react';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  username: string;
}

export const ColorPicker = ({
  value,
  onChange,
  username,
}: ColorPickerProps) => {
  const { data: colors } = useUserColors();

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium">Name color</label>
      <div className="flex flex-wrap gap-2">
        {colors?.map((color) => {
          const isSelected = color === value;
          return (
            <button
              key={color}
              type="button"
              onClick={() => onChange(color)}
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ backgroundColor: color }}
              aria-label={`Select color ${color}`}
              aria-pressed={isSelected}
            >
              {isSelected && (
                <Check className="h-4 w-4 text-white" strokeWidth={3} />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-1 flex flex-col gap-1">
        <p className="text-muted-foreground text-xs">
          Your message will look like this:
        </p>
        <div className="rounded border px-2 py-1.5 text-sm">
          <strong style={{ color: value }}>{username}</strong>
          <span>: Hey everyone, glad to be here!</span>
        </div>
      </div>
    </div>
  );
};
