import { InputHTMLAttributes, ReactNode } from 'react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';
import { HelpCircle } from 'lucide-react';

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/fields/ui/form';
import { Input } from '@/shared/fields/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/fields/ui/tooltip';
import { cn } from '@/shared/lib/utils';

interface FormInputProps<TFieldValues extends FieldValues> extends Omit<InputHTMLAttributes<HTMLInputElement>, 'form'> {
  formControl: Control<TFieldValues>;
  formName: FieldPath<TFieldValues>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  tooltip?: string | ReactNode;
  description?: string | ReactNode;
  colSpan?: string;
  optional?: boolean;
  inputClassName?: string;
}

export function FormInput<TFieldValues extends FieldValues>({
  formControl,
  formName,
  label,
  placeholder,
  required = false,
  tooltip,
  description,
  colSpan = 'md:col-span-1',
  inputClassName = '',
  className = '',
  type = 'text',
  min,
  max,
  hideMessage = false,
  suppressErrorStyles = false,
  optional = false,
  ...inputProps
}: FormInputProps<TFieldValues> & {
  hideMessage?: boolean;
  suppressErrorStyles?: boolean;
}) {
  return (
    <FormField
      control={formControl}
      name={formName}
      render={({ field }) => (
        <FormItem className={cn('min-w-0', colSpan, className)}>
          {label && (
            <div className="flex items-start gap-2 min-w-0 w-full">
              <FormLabel className={cn('text-sm font-medium min-w-0 leading-snug', suppressErrorStyles && 'data-[error=true]:text-foreground')}>
                {label} {required && <span className="text-destructive">*</span>}
                {optional && <span className="text-muted-foreground"> (optional)</span>}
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
          <FormControl>
            <Input
              type={type}
              min={min}
              max={max}
              placeholder={placeholder}
              className={cn(
                'h-10 bg-background border-field-border',
                suppressErrorStyles && 'aria-invalid:border-field-border aria-invalid:ring-0',
                inputClassName,
              )}
              {...field}
              {...inputProps}
              value={field.value ?? ''}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          {!hideMessage && <FormMessage />}
        </FormItem>
      )}
    />
  );
}
