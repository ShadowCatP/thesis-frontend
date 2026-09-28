import { Check, Copy } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Button } from '../ui/button';

interface CopyButtonProps extends ComponentProps<typeof Button> {
  value: string;
  timeoutMs?: number;
}

export const CopyButton = ({
  value,
  timeoutMs = 2000,
  size = 'icon',
  className,
  ...props
}: CopyButtonProps) => {
  const [hasCopied, setHasCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;

    try {
      if (!hasCopied) {
        await navigator.clipboard.writeText(value);
        setHasCopied(true);
        setTimeout(() => setHasCopied(false), timeoutMs);
      }
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  return (
    <Button
      type="button"
      size={size}
      className={className}
      onClick={handleCopy}
      aria-label="Copy to clipboard"
      {...props}
    >
      {hasCopied ? (
        <Check className="h-4 w-4 text-green-600" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </Button>
  );
};
