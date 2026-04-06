import { ReactNode } from 'react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';
import { HelpCircle } from 'lucide-react';

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/fields/ui/form';
import { RadioGroup, RadioGroupItem } from '@/shared/fields/ui/radio-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/fields/ui/tooltip';
import { cn } from '@/shared/lib/utils';

export interface RadioOption {
  value: string;
  label: string;
  tooltip?: string | ReactNode;
  disabled?: boolean;
}

interface FormRadioButtonProps<TFieldValues extends FieldValues> {
  formControl: Control<TFieldValues>;
  formName: FieldPath<TFieldValues>;
  label: string;
  options: RadioOption[];
  required?: boolean;
  tooltip?: string | ReactNode;
  description?: string | ReactNode;
  colSpan?: string;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  className?: string;
}

export function FormRadioButton<TFieldValues extends FieldValues>({
  formControl,
  formName,
  label,
  options,
  required = false,
  tooltip,
  description,
  colSpan = 'md:col-span-1',
  orientation = 'horizontal',
  disabled = false,
  className = '',
}: FormRadioButtonProps<TFieldValues>) {
  return (
    <FormField
      control={formControl}
      name={formName}
      render={({ field }) => (
        <FormItem className={cn(colSpan, className)}>
          <div className="flex items-start gap-2 min-w-0">
            <FormLabel className="inline-flex min-w-0 items-start gap-1 text-sm leading-snug font-semibold text-foreground">
              <span className="wrap-break-word">{label}</span>
              {required && <span className="text-destructive shrink-0 leading-none">*</span>}
            </FormLabel>
            {tooltip && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="h-4 w-4 shrink-0 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-sm w-fit font-thin text-wrap">
                  {typeof tooltip === 'string' ? <p>{tooltip}</p> : tooltip}
                </TooltipContent>
              </Tooltip>
            )}
          </div>
          <FormControl>
            <RadioGroup
              onValueChange={field.onChange}
              value={field.value}
              key={field.value}
              className={cn(
                'flex flex-wrap',
                orientation === 'vertical' && 'flex-col gap-1',
                orientation === 'horizontal' && 'gap-x-8 gap-y-3 sm:gap-x-12',
              )}
              disabled={disabled}
            >
              {options.map((option) => (
                <FormItem
                  key={option.value}
                  className={cn('flex items-center space-x-3 space-y-0', option.disabled && 'opacity-95 cursor-not-allowed')}
                >
                  <FormControl>
                    <RadioGroupItem
                      value={option.value}
                      disabled={option.disabled}
                      className="h-[1.3rem] w-[1.3rem] border border-field-border text-primary focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    />
                  </FormControl>
                  <FormLabel
                    className={cn(
                      'text-sm font-normal text-foreground leading-relaxed flex items-center gap-2 whitespace-nowrap',
                      option.disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                    )}
                  >
                    {option.label}
                    {option.tooltip && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-3.5 w-3.5 text-muted-foreground/70 hover:text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent side="right" className="max-w-xs font-normal">
                          {typeof option.tooltip === 'string' ? <p>{option.tooltip}</p> : option.tooltip}
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </FormLabel>
                </FormItem>
              ))}
            </RadioGroup>
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
