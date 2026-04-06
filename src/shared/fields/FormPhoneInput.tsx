import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { UseFormReturn, Controller, FieldValues, Path } from 'react-hook-form';
import { HelpCircle } from 'lucide-react';
import IntlTelInput from 'intl-tel-input/reactWithUtils';
import { IntlTelInputRef } from 'intl-tel-input/react';
import 'intl-tel-input/styles';

import { FormLabel, FormMessage } from '@/shared/fields/ui/form';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/fields/ui/tooltip';
import { cn } from '@/shared/lib/utils';

interface FormIntlTelInputProps<TFieldValues extends FieldValues = FieldValues> {
  form: UseFormReturn<TFieldValues>;
  name: Path<TFieldValues>;
  label?: string;
  placeholder?: string;
  required?: boolean;
  tooltip?: string;
  className?: string;
  hideMessage?: boolean;
  suppressErrorStyles?: boolean;
  disabled?: boolean;
  initialCountry?: string;
  maxLength?: number;
  minLength?: number;
  dropdownPlacement?: 'top' | 'bottom';
}

export function FormPhoneInput<TFieldValues extends FieldValues = FieldValues>({
  form,
  name,
  label,
  placeholder,
  required,
  tooltip,
  className,
  hideMessage = false,
  suppressErrorStyles = false,
  disabled = false,
  initialCountry = 'in',
  maxLength,
  minLength,
  dropdownPlacement = 'bottom',
}: FormIntlTelInputProps<TFieldValues>) {
  const error = form.formState.errors[name];
  const itiRef = useRef<IntlTelInputRef>(null);

  useEffect(() => {
    if (itiRef.current && initialCountry) {
      // intl-tel-input expects ISO 3166-1 alpha-2 union; runtime accepts dynamic strings
      itiRef.current.getInstance()?.setCountry(initialCountry as never);
    }
  }, [initialCountry]);

  return (
    <div className={cn('space-y-2', className)} data-form-phone-input data-dropdown-placement={dropdownPlacement}>
      <div className="flex items-center gap-2">
        <FormLabel className={cn('text-sm font-medium whitespace-nowrap', error && !suppressErrorStyles ? 'text-destructive' : '')}>
          {label} {required && <span className="text-destructive">*</span>}
        </FormLabel>
        {tooltip && (
          <Tooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-sm w-fit font-thin text-wrap">
              <p>{tooltip}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      <Controller
        control={form.control}
        name={name}
        render={({ field: { onChange, value, ref } }) => (
          <div className="relative">
            <IntlTelInput
              ref={(node) => {
                itiRef.current = node;
                if (typeof ref === 'function') {
                  ref(node?.getInput() || null);
                } else if (ref && 'current' in ref) {
                  (ref as MutableRefObject<HTMLInputElement | null>).current = node?.getInput() ?? null;
                }
              }}
              initialValue={value}
              onChangeNumber={(number) => {
                const clean = number.replace(/[^0-9+\-() ]/g, '');
                onChange(clean);
                if (clean !== number && itiRef.current) {
                  itiRef.current.getInstance()?.setNumber(clean);
                }
              }}
              initOptions={{
                initialCountry: initialCountry as never,
                separateDialCode: true,
              }}
              onChangeCountry={(countryIso2: string) => {
                (form as UseFormReturn<FieldValues & { countryCode?: string }>).setValue('countryCode', countryIso2);
              }}
              inputProps={{
                maxLength: maxLength,
                minLength: minLength,
                placeholder: placeholder,
                'aria-invalid': !!(error && !suppressErrorStyles),
                className: cn(
                  'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-10 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                  'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
                  'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
                  'border-field-border bg-background',
                ),
                disabled: disabled,
              }}
            />
          </div>
        )}
      />

      {error && !hideMessage && <FormMessage>{error.message as string}</FormMessage>}

      <style>{`
                .iti {
                    width: 100%;
                }
                .iti__dropdown-content {
                    z-index: 50; /* Ensure it's above other elements */
                    background-color: #ffffff;
                    color: #000000;
                    border: 1px solid hsl(var(--border));
                    border-radius: calc(var(--radius) - 2px);
                    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
                }
                [data-form-phone-input][data-dropdown-placement="top"] .iti__dropdown-content {
                    top: auto !important;
                    bottom: 100% !important;
                    margin-bottom: 0.25rem;
                }
            `}</style>
    </div>
  );
}
