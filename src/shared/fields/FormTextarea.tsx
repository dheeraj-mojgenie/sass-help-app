import { TextareaHTMLAttributes, ReactNode } from 'react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';
import { HelpCircle } from 'lucide-react';

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/fields/ui/form';
import { Textarea } from '@/shared/fields/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/fields/ui/tooltip';

interface FormTextareaProps<TFieldValues extends FieldValues> extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'form'
> {
  formControl: Control<TFieldValues>;
  formName: FieldPath<TFieldValues>;
  label: string;
  placeholder?: string;
  required?: boolean;
  tooltip?: string | ReactNode;
  description?: string | ReactNode;
  colSpan?: string;
  textareaClassName?: string;
}

export function FormTextarea<TFieldValues extends FieldValues>({
  formControl,
  formName,
  label,
  placeholder,
  required = false,
  tooltip,
  description,
  colSpan = 'md:col-span-1',
  textareaClassName = '',
  className = '',
  ...textareaProps
}: FormTextareaProps<TFieldValues>) {
  return (
    <FormField
      control={formControl}
      name={formName}
      render={({ field }) => (
        <FormItem className={`${colSpan} ${className}`}>
          <div className="flex items-center gap-2">
            <FormLabel className="text-sm font-medium whitespace-nowrap">
              {label} {required && <span className="text-destructive">*</span>}
            </FormLabel>
            {tooltip && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-sm w-fit font-thin text-wrap">
                  {typeof tooltip === 'string' ? <p>{tooltip}</p> : tooltip}
                </TooltipContent>
              </Tooltip>
            )}
          </div>
          <FormControl>
            <Textarea
              placeholder={placeholder}
              className={`min-h-[80px] bg-background border-field-border resize-none ${textareaClassName}`}
              {...field}
              {...textareaProps}
              value={field.value ?? ''}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
