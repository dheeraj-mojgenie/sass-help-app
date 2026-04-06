import React from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';
import { Controller, useWatch } from 'react-hook-form';

import { FormInput } from '@/shared/fields/FormInput';
import { FormTextarea } from '@/shared/fields/FormTextarea';
import { FormSelect } from '@/shared/fields/FormSelect';
import { FormCheckbox } from '@/shared/fields/FormCheckbox';
import { FormRadioButton } from '@/shared/fields/FormRadioButton';
import { FormDatePicker } from '@/shared/fields/FormDatePicker';
import { FormPhoneInput } from '@/shared/fields/FormPhoneInput';
import { Button } from '@/shared/fields/ui/button';
import { cn } from '@/shared/lib/utils';
import type { FormField } from '../types';
import { getPreviewFieldName } from '@/shared/lib/form-field';

type ChoiceOption = { label: string; value: string | boolean };

function normalizeChoiceOptions(value: unknown): ChoiceOption[] {
  if (!Array.isArray(value)) return [];
  const out: ChoiceOption[] = [];
  value.forEach((opt) => {
    if (typeof opt === 'string') {
      out.push({ label: opt, value: opt });
      return;
    }
    if (opt && typeof opt === 'object') {
      const rawLabel = (opt as { label?: unknown }).label;
      const rawValue = (opt as { value?: unknown }).value;
      const label =
        typeof rawLabel === 'string' ? rawLabel : typeof rawValue === 'string' ? rawValue : typeof rawValue === 'boolean' ? String(rawValue) : '';
      if (!label) return;
      const value = typeof rawValue === 'string' || typeof rawValue === 'boolean' ? rawValue : label;
      out.push({ label, value });
    }
  });
  return out;
}

function resolveDefaultChoice(options: ChoiceOption[], defaultValue: unknown): string | undefined {
  if (defaultValue == null) return undefined;
  const exact = options.find((opt) => opt.value === defaultValue);
  if (exact) return String(exact.value);
  const byString = options.find((opt) => String(opt.value) === String(defaultValue));
  return byString ? String(byString.value) : undefined;
}

function coerceToBooleanLoose(v: unknown): boolean | null {
  if (v === true) return true;
  if (v === false) return false;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    if (s === 'true' || s === 'yes' || s === 'y' || s === '1' || s === 'on') {
      return true;
    }
    if (s === 'false' || s === 'no' || s === 'n' || s === '0' || s === 'off') {
      return false;
    }
  }
  if (typeof v === 'number') {
    if (v === 1) return true;
    if (v === 0) return false;
  }
  return null;
}

export function PreviewFieldRenderer({
  field,
  previewForm,
  requiredOverride,
  disabled,
}: {
  field: FormField;
  previewForm: UseFormReturn<FieldValues>;
  requiredOverride?: boolean;
  disabled?: boolean;
}) {
  const required = requiredOverride !== undefined ? requiredOverride : !!field.properties?.validations?.required;
  const label = field.label || 'Untitled field';
  const placeholder = field.properties?.placeholder || '';
  const description = field.properties?.description || '';
  const name = getPreviewFieldName(field) as string;
  const choiceOptions = normalizeChoiceOptions(field.properties?.options);
  const defaultChoice = resolveDefaultChoice(choiceOptions, field.properties?.defaultValue);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const liveValue = useWatch({
    control: previewForm.control,
    name,
  });

  React.useEffect(() => {
    if (!defaultChoice) return;
    if (field.type !== 'select' && field.type !== 'radio') return;

    const current = previewForm.getValues(name);
    if (current == null || current === '') {
      previewForm.setValue(name, defaultChoice, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: false,
      });
    }
  }, [defaultChoice, field.type, name, previewForm]);

  React.useEffect(() => {
    if (field.type !== 'checkbox') return;

    const defaultBool = coerceToBooleanLoose(field.properties?.defaultValue);
    if (defaultBool == null) return;

    const current = previewForm.getValues(name);
    if (current == null || current === '') {
      previewForm.setValue(name, defaultBool, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: false,
      });
    }
  }, [field.type, field.properties?.defaultValue, name, previewForm]);

  switch (field.type) {
    case 'textarea':
      return (
        <FormTextarea
          formControl={previewForm.control}
          formName={name}
          label={label}
          placeholder={placeholder}
          required={required}
          description={description}
          className="w-full"
          disabled={disabled}
        />
      );
    case 'number':
      return (
        <FormInput
          formControl={previewForm.control}
          formName={name}
          label={label}
          placeholder={placeholder}
          required={required}
          description={description}
          type="number"
          className="w-full"
          disabled={disabled}
        />
      );
    case 'email':
      return (
        <FormInput
          formControl={previewForm.control}
          formName={name}
          label={label}
          placeholder={placeholder}
          required={required}
          description={description}
          type="email"
          className="w-full"
          disabled={disabled}
        />
      );
    case 'url':
      return (
        <FormInput
          formControl={previewForm.control}
          formName={name}
          label={label}
          placeholder={placeholder || 'https://'}
          required={required}
          description={description}
          type="url"
          className="w-full"
          disabled={disabled}
        />
      );
    case 'tel':
      return (
        <FormPhoneInput
          form={previewForm}
          name={name}
          label={label}
          placeholder={placeholder}
          required={required}
          className="w-full"
          disabled={disabled}
        />
      );
    case 'select': {
      return (
        <FormSelect
          formControl={previewForm.control}
          formName={name}
          label={label}
          placeholder={placeholder || 'Select an option'}
          required={required}
          options={choiceOptions.map((opt) => ({
            value: String(opt.value),
            label: opt.label,
          }))}
          className="w-full"
          disabled={disabled}
        />
      );
    }
    case 'radio':
      return (
        <FormRadioButton
          formControl={previewForm.control}
          formName={name}
          label={label}
          required={required}
          options={choiceOptions.map((opt) => ({
            value: String(opt.value),
            label: opt.label,
          }))}
          className="w-full"
          disabled={disabled}
        />
      );
    case 'checkbox': {
      const trueOpt = choiceOptions.find((o) => o.value === true);
      const falseOpt = choiceOptions.find((o) => o.value === false);
      const checkedLabel = trueOpt?.label || 'Yes';
      const uncheckedLabel = falseOpt?.label || 'No';

      const checked = coerceToBooleanLoose(liveValue) === true;
      const computedLabel = `${label}: ${checked ? checkedLabel : uncheckedLabel}`;

      return <FormCheckbox formControl={previewForm.control} formName={name} label={computedLabel} className="w-full" disabled={disabled} />;
    }
    case 'date':
      return (
        <FormDatePicker
          formControl={previewForm.control}
          formName={name}
          label={label}
          placeholder={placeholder || 'Pick a date'}
          className="w-full"
          disabled={disabled}
        />
      );
    case 'file':
      return (
        <div className="space-y-1">
          <div className="text-sm font-medium">
            {label} {required ? <span className="text-destructive">*</span> : null}
          </div>

          <Controller
            control={previewForm.control}
            name={name}
            render={({ field: { onChange, value }, fieldState }) => (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  disabled={disabled}
                  onChange={(e) => {
                    const list = e.currentTarget.files;
                    onChange(list ? Array.from(list) : []);
                    e.currentTarget.value = '';
                  }}
                  className="hidden"
                  aria-invalid={!!fieldState.error}
                />

                <div
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-md border bg-background px-3 py-2',
                    'min-h-10',
                    fieldState.error ? 'border-destructive' : 'border-field-border',
                    disabled && 'opacity-60',
                  )}
                >
                  <div className="min-w-0 flex-1">
                    {Array.isArray(value) && value.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {value.slice(0, 2).map((f: File, idx: number) => (
                          <span
                            key={`${f.name}-${f.size}-${idx}`}
                            className="max-w-full truncate rounded bg-muted px-2 py-0.5 text-xs text-foreground/80"
                            title={f.name}
                          >
                            {f.name}
                          </span>
                        ))}
                        {value.length > 2 ? <span className="text-xs text-muted-foreground">+{value.length - 2} more</span> : null}
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">No file selected</span>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    className="shrink-0"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose files
                  </Button>
                </div>
                {fieldState.error?.message ? <p className="text-destructive text-sm wrap-break-word">{fieldState.error.message}</p> : null}
              </>
            )}
          />

          {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
        </div>
      );
    case 'text':
    default:
      return (
        <FormInput
          formControl={previewForm.control}
          formName={name}
          label={label}
          placeholder={placeholder}
          required={required}
          description={description}
          type="text"
          className="w-full"
          disabled={disabled}
        />
      );
  }
}
