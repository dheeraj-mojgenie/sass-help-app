import { ReactNode } from 'react';
import { HelpCircle } from 'lucide-react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/fields/ui/form';
import { Checkbox } from '@/shared/fields/ui/checkbox';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/fields/ui/tooltip';
import { useIsMobile, cn } from '@/shared/lib/utils';

interface FormCheckboxProps<TFieldValues extends FieldValues> {
  formControl: Control<TFieldValues>;
  formName: FieldPath<TFieldValues>;
  label: string;
  tooltip?: string | ReactNode;
  description?: string | ReactNode;
  colSpan?: string;
  title?: string;
  titleHide?: boolean;
  disabled?: boolean;
  className?: string;
}

export function FormCheckbox<TFieldValues extends FieldValues>({
  formControl,
  formName,
  label,
  tooltip,
  description,
  colSpan = 'md:col-span-1',
  title = '',
  titleHide = false,
  disabled = false,
  className = '',
}: FormCheckboxProps<TFieldValues>) {
  const isMobile = useIsMobile();
  return (
    <FormField
      control={formControl}
      name={formName}
      render={({ field }) => (
        <FormItem className={cn('min-w-0', colSpan, className)}>
          {!titleHide && !isMobile && (
            <div className="flex items-center gap-2">
              <FormLabel className="text-sm font-medium h-5">{title}</FormLabel>
            </div>
          )}
          <div className="flex min-w-0 w-full items-center gap-2 rounded-md bg-background py-0.5">
            <FormControl className="shrink-0">
              <Checkbox
                disabled={disabled}
                checked={field.value}
                onCheckedChange={field.onChange}
                className="h-5 w-5 border border-field-border"
              />
            </FormControl>
            <div
              className={cn(
                'min-w-0 flex items-center gap-2',
                disabled && 'cursor-not-allowed opacity-70',
              )}
            >
              <FormLabel className={cn('min-w-0 cursor-pointer text-sm font-medium leading-snug')}>
                {label}
              </FormLabel>
              {tooltip && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-4 w-4 shrink-0 cursor-help text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent side="right" className="max-w-sm w-fit font-thin text-wrap">
                    {typeof tooltip === 'string' ? <p>{tooltip}</p> : tooltip}
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
