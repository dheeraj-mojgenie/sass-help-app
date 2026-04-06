import type { FormField } from '../types/types';

export function toSnakeCaseName(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
}

export function getPreviewFieldName(field: FormField): string {
  if (field.name && field.name.trim().length > 0) return field.name.trim();
  const label = (field.label || '').trim();
  const snake = label ? toSnakeCaseName(label) : '';
  return snake || `field_${field.id.replace(/[^a-zA-Z0-9_]/g, '_')}`;
}
