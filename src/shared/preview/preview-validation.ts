import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import type { FormData, FormField } from '../types/types';
import { getConditionEffects } from './conditions-evaluator';

export type PreviewValidationError = {
  name: string;
  message: string;
};

const isEmpty = (v: unknown) => v == null || (typeof v === 'string' && v.trim().length === 0);

const normalizeOptionValues = (options: unknown): string[] => {
  if (!Array.isArray(options)) return [];
  const out: string[] = [];
  options.forEach((opt) => {
    if (typeof opt === 'string') {
      out.push(opt);
      return;
    }
    if (opt && typeof opt === 'object') {
      const value = (opt as { value?: unknown }).value;
      const label = (opt as { label?: unknown }).label;
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        out.push(String(value));
        return;
      }
      if (typeof label === 'string' && label.trim().length > 0) {
        out.push(label);
      }
    }
  });
  return out;
};

type ValidationBag = Record<string, unknown>;

function getValidationValue(v: ValidationBag, camel: string, snake: string): unknown {
  if (camel in v) return v[camel];
  if (snake in v) return v[snake];
  return undefined;
}

type FileLike = { size?: unknown; type?: unknown };

export function validatePreviewFormData(
  formData: FormData,
  values: Record<string, unknown>,
  getFieldName: (field: FormField) => string,
): PreviewValidationError[] {
  const errors: PreviewValidationError[] = [];

  const addError = (name: string, message: string) => {
    errors.push({ name, message });
  };

  for (const page of formData.pages || []) {
    for (const row of page.rows || []) {
      for (const field of row.fields || []) {
        const name = getFieldName(field);
        const rawVal = values[name];
        const v: ValidationBag = field.properties?.validations ?? {};
        const effects = getConditionEffects(field.conditions, values as Record<string, unknown>);
        if (!effects.visible) continue;
        const required = effects.requiredOverride !== undefined ? effects.requiredOverride : v.required === true;

        const normalizedString = typeof rawVal === 'string' ? rawVal.trim() : '';
        const getDigitsOnly = (input: string) => input.replace(/\D+/g, '');

        if (required && field.type !== 'checkbox') {
          if (isEmpty(rawVal)) {
            addError(name, 'This field is required.');
            continue;
          }
        }

        if (required && field.type === 'checkbox') {
          if (rawVal !== true) addError(name, 'This field is required.');
          continue;
        }

        if (typeof rawVal === 'string') {
          const minLength = Number(getValidationValue(v, 'minLength', 'min_length'));
          const maxLength = Number(getValidationValue(v, 'maxLength', 'max_length'));
          const exactLength = Number(getValidationValue(v, 'exactLength', 'exact_length'));

          if (Number.isFinite(exactLength) && rawVal.length !== exactLength) {
            addError(name, `Must be exactly ${exactLength} characters.`);
            continue;
          }
          if (Number.isFinite(minLength) && rawVal.length < minLength) {
            addError(name, `Must be at least ${minLength} characters.`);
            continue;
          }
          if (Number.isFinite(maxLength) && rawVal.length > maxLength) {
            addError(name, `Must be at most ${maxLength} characters.`);
            continue;
          }

          const pattern = v.pattern;
          if (typeof pattern === 'string' && pattern.trim().length > 0) {
            try {
              const re = new RegExp(pattern);
              if (!re.test(rawVal)) addError(name, 'Invalid format.');
            } catch {
              // If regex invalid, skip preview validation.
            }
          }

          const startsWith = getValidationValue(v, 'startsWith', 'starts_with');
          if (Array.isArray(startsWith) && startsWith.length > 0) {
            const ok = startsWith.some((p) => typeof p === 'string' && normalizedString.startsWith(p));
            if (!ok) {
              addError(name, `Must start with: ${startsWith.join(', ')}.`);
              continue;
            }
          }

          const endsWith = getValidationValue(v, 'endsWith', 'ends_with');
          if (Array.isArray(endsWith) && endsWith.length > 0) {
            const ok = endsWith.some((s) => typeof s === 'string' && normalizedString.endsWith(s));
            if (!ok) {
              addError(name, `Must end with: ${endsWith.join(', ')}.`);
              continue;
            }
          }

          if (v.lowercase === true && normalizedString.length > 0) {
            if (normalizedString !== normalizedString.toLowerCase()) {
              addError(name, 'Must be lowercase.');
              continue;
            }
          }

          if (v.uppercase === true && normalizedString.length > 0) {
            if (normalizedString !== normalizedString.toUpperCase()) {
              addError(name, 'Must be uppercase.');
              continue;
            }
          }
        }

        if (field.type === 'number' && !isEmpty(rawVal)) {
          const n = typeof rawVal === 'number' ? rawVal : Number(rawVal);
          if (!Number.isFinite(n)) {
            addError(name, 'Must be a valid number.');
            continue;
          }
          const min = v.min;
          const max = v.max;
          if (min != null && Number.isFinite(Number(min)) && n < Number(min)) {
            addError(name, `Must be at least ${min}.`);
            continue;
          }
          if (max != null && Number.isFinite(Number(max)) && n > Number(max)) {
            addError(name, `Must be at most ${max}.`);
            continue;
          }

          const digits = v.digits;
          if (digits != null && Number.isFinite(Number(digits))) {
            const d = getDigitsOnly(String(rawVal));
            if (d.length !== Number(digits)) {
              addError(name, `Must have exactly ${digits} digits.`);
              continue;
            }
          }

          const digitsBetween = getValidationValue(v, 'digitsBetween', 'digits_between');
          if (Array.isArray(digitsBetween) && digitsBetween.length === 2) {
            const a = Number(digitsBetween[0]);
            const b = Number(digitsBetween[1]);
            const d = getDigitsOnly(String(rawVal));
            if (Number.isFinite(a) && Number.isFinite(b)) {
              if (d.length < a || d.length > b) {
                addError(name, `Must have between ${a} and ${b} digits.`);
                continue;
              }
            }
          }
        }

        if (field.type === 'tel' && typeof rawVal === 'string' && !isEmpty(rawVal)) {
          const minLength = Number(getValidationValue(v, 'minLength', 'min_length'));
          const maxLength = Number(getValidationValue(v, 'maxLength', 'max_length'));
          const exactLength = Number(getValidationValue(v, 'exactLength', 'exact_length'));
          const digitsOnly = getDigitsOnly(rawVal);

          if (Number.isFinite(exactLength) && digitsOnly.length !== exactLength) {
            addError(name, `Must be exactly ${exactLength} digits.`);
            continue;
          }
          if (Number.isFinite(minLength) && digitsOnly.length < minLength) {
            addError(name, `Must be at least ${minLength} digits.`);
            continue;
          }
          if (Number.isFinite(maxLength) && digitsOnly.length > maxLength) {
            addError(name, `Must be at most ${maxLength} digits.`);
            continue;
          }
        }

        if (field.type === 'date' && typeof rawVal === 'string' && !isEmpty(rawVal)) {
          const minDate = getValidationValue(v, 'minDate', 'min_date');
          const maxDate = getValidationValue(v, 'maxDate', 'max_date');
          const d = new Date(rawVal);
          if (Number.isNaN(d.getTime())) {
            addError(name, 'Must be a valid date.');
            continue;
          }
          if (typeof minDate === 'string' && minDate.trim()) {
            const minD = new Date(minDate);
            if (!Number.isNaN(minD.getTime()) && d < minD) {
              addError(name, `Date must be on/after ${minDate}.`);
              continue;
            }
          }
          if (typeof maxDate === 'string' && maxDate.trim()) {
            const maxD = new Date(maxDate);
            if (!Number.isNaN(maxD.getTime()) && d > maxD) {
              addError(name, `Date must be on/before ${maxDate}.`);
              continue;
            }
          }
        }

        if ((field.type === 'select' || field.type === 'radio') && !isEmpty(rawVal)) {
          const options = normalizeOptionValues(field.properties?.options);
          if (options.length > 0 && typeof rawVal === 'string') {
            if (!options.includes(rawVal)) {
              addError(name, 'Please select a valid option.');
              continue;
            }
          }
        }

        if (field.type === 'checkbox' && !isEmpty(rawVal)) {
          if (v.accepted === true && rawVal !== true) {
            addError(name, 'Must be accepted.');
            continue;
          }
          if (v.declined === true && rawVal === true) {
            addError(name, 'Must be declined.');
            continue;
          }
        }

        if (field.type === 'file') {
          const files: FileLike[] = Array.isArray(rawVal) ? (rawVal as FileLike[]) : [];
          if (required && files.length === 0) {
            addError(name, 'This field is required.');
            continue;
          }
          const maxFiles = getValidationValue(v, 'maxFiles', 'max_files');
          if (maxFiles != null && Number.isFinite(Number(maxFiles))) {
            if (files.length > Number(maxFiles)) {
              addError(name, `Select up to ${maxFiles} file(s).`);
              continue;
            }
          }
          const maxFileSizeMb = getValidationValue(v, 'maxFileSize', 'max_file_size');
          if (maxFileSizeMb != null && Number.isFinite(Number(maxFileSizeMb))) {
            const limitBytes = Number(maxFileSizeMb) * 1024 * 1024;
            const tooBig = files.find((f) => f && typeof f.size === 'number' && f.size > limitBytes);
            if (tooBig) {
              addError(name, `Each file must be ≤ ${maxFileSizeMb} MB.`);
              continue;
            }
          }
          const allowed = getValidationValue(v, 'allowedFileTypes', 'allowed_file_types');
          if (Array.isArray(allowed) && allowed.length > 0) {
            const bad = files.find(
              (f) => f && typeof f.type === 'string' && f.type.length > 0 && !allowed.includes(f.type) && !allowed.includes('image/*'),
            );
            if (bad) {
              addError(name, 'File type is not allowed.');
              continue;
            }
          }
        }
      }
    }
  }

  return errors;
}

export function applyPreviewErrors(previewForm: UseFormReturn<FieldValues>, errors: PreviewValidationError[]) {
  previewForm.clearErrors();
  for (const e of errors) {
    previewForm.setError(e.name as Path<FieldValues>, {
      type: 'manual',
      message: e.message,
    });
  }
}
