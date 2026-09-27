import type { StreamCategory } from '#/api/categories';
import { useCategories } from '#/api/categories';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Button } from '../ui/button';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../ui/command';
import { cn } from 'cn';

interface CategoryPickerProps {
  value: StreamCategory | null;
  onChange: (category: StreamCategory | null) => void;
}

export const CategoryPicker = ({ value, onChange }: CategoryPickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { data: categories, isPending } = useCategories();

  return (
    <div className="flex gap-2">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={isOpen}
              className="flex-1 justify-between font-normal"
            />
          }
        >
          {value ? value.name : 'Select a category...'}
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </PopoverTrigger>
        <PopoverContent className="w-(--anchor-width) p-0">
          <Command>
            <CommandInput placeholder="Search categories..." />
            <CommandList>
              {isPending ? (
                <CommandEmpty>Loading categories...</CommandEmpty>
              ) : (
                <>
                  <CommandEmpty>No category found.</CommandEmpty>
                  <CommandGroup>
                    {categories?.map((category) => (
                      <CommandItem
                        key={category.id}
                        value={`${category.name} ${category.slug}`}
                        onSelect={() => {
                          onChange(category);
                          setIsOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            'mr-2 size-4',
                            value?.id === category.id
                              ? 'opacity-100'
                              : 'opacity-0',
                          )}
                        />
                        <span>{category.name}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {value && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Clear category"
          onClick={() => onChange(null)}
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
};
