import { ReactNode } from 'react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';
import { HelpCircle } from 'lucide-react';

import { cn } from '@/shared/lib/utils';
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/fields/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/fields/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/fields/ui/tooltip';

interface SelectOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

interface FormSelectProps<TFieldValues extends FieldValues> {
  formControl: Control<TFieldValues>;
  formName: FieldPath<TFieldValues>;
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  tooltip?: string | ReactNode;
  description?: string | ReactNode;
  colSpan?: string;
  disabled?: boolean;
  className?: string;
}

export function FormSelect<TFieldValues extends FieldValues>({
  formControl,
  formName,
  label,
  options,
  placeholder = 'Select an option',
  required = false,
  tooltip,
  description,
  colSpan = 'md:col-span-1',
  disabled = false,
  className = '',
}: FormSelectProps<TFieldValues>) {
  return (
    <FormField
      control={formControl}
      name={formName}
      render={({ field }) => {
        return (
          <FormItem className={cn('min-w-0', colSpan, className)}>
            {label && (
              <div className="flex items-start gap-2 min-w-0 w-full">
                <FormLabel className="text-sm font-medium min-w-0 leading-snug">
                  {label} {required && <span className="text-destructive">*</span>}
                </FormLabel>
                {tooltip && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-4 w-4 shrink-0 text-muted-foreground cursor-help mt-0.5" />
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-sm w-fit font-thin text-wrap">
                      {typeof tooltip === 'string' ? <p>{tooltip}</p> : tooltip}
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            )}
            <Select key={field.value} onValueChange={field.onChange} value={field.value ?? ''} disabled={disabled}>
              <FormControl className="w-full max-w-full min-w-0">
                <SelectTrigger className="!h-10 !py-1 w-full max-w-full min-w-0 bg-background border-field-border">
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="max-h-[400px]">
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      {option.icon && <span className="shrink-0 text-lg">{option.icon}</span>}
                      <span>{option.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {description && <FormDescription>{description}</FormDescription>}
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}
