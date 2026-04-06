import type { FormData, FormField, FormPage, FormRow } from '@/shared/types';
import type { ApiFormPage } from '@/shared/types/form-pages';
import type { ButtonPosition } from '@/shared/types/types';

export interface FormSchemaValidationRule {
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  [key: string]: unknown;
}

export interface FormSchemaFieldProperties {
  description?: string;
  placeholder?: string;
  options?: string[];
  validations?: never;
  [key: string]: unknown;
}

export interface FormSchemaFieldDefinition {
  id: string;
  type: string;
  label: string;
  name: string;
  rowIndex: number;
  colIndex: number;
  columnCount: number;
  conditions?: unknown;
  properties: FormSchemaFieldProperties;
  validationRules: FormSchemaValidationRule;
}

export interface FormSchemaPageDefinition {
  id: string;
  title: string;
  order: number;
  description?: string;
  nextButtonText?: string;
  prevButtonText?: string;
  submitButtonText?: string;
  nextButtonPosition?: ButtonPosition;
  prevButtonPosition?: ButtonPosition;
  submitButtonPosition?: ButtonPosition;
  fields: FormSchemaFieldDefinition[];
}

export interface FormSchemaV1 {
  schemaVersion: 1;
  formId: string;
  pages: FormSchemaPageDefinition[];
}

function toSnakeCaseName(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
}

function safeObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  return {};
}

function stripValidationsFromProperties(value: unknown): Record<string, unknown> {
  const properties = safeObject(value);
  const rest = { ...properties };
  delete rest.validations;
  return rest;
}

type OptionLike = { label?: unknown; value?: unknown };

function normalizeChoiceOptionsForPreview(fieldType: unknown, properties: unknown): Record<string, unknown> {
  const props = safeObject(properties);
  if (fieldType !== 'select' && fieldType !== 'radio') return props;

  const options = props.options;
  if (!Array.isArray(options)) return props;

  // If API sends boolean values (true/false) but conditions use labels ("yes"/"no"),
  // normalize option values to label strings so condition evaluation matches.
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'string') return opt;
    if (!opt || typeof opt !== 'object') return opt;
    const o = opt as OptionLike;
    const label = typeof o.label === 'string' ? o.label : undefined;
    if (!label) return opt;
    if (typeof o.value === 'boolean') return { label, value: label };
    return opt;
  });

  let defaultValue = props.defaultValue;
  if (typeof defaultValue === 'boolean') {
    const boolMatch = options.find((opt) => {
      if (!opt || typeof opt !== 'object') return false;
      const o = opt as OptionLike;
      return typeof o.label === 'string' && o.value === defaultValue;
    }) as OptionLike | undefined;
    if (typeof boolMatch?.label === 'string') defaultValue = boolMatch.label;
  }

  return {
    ...props,
    options: normalizedOptions,
    ...(defaultValue !== undefined ? { defaultValue } : {}),
  };
}

function normalizeValidationRulesFromApi(_fieldType: string | undefined, value: unknown): Record<string, unknown> {
  const raw = safeObject(value);

  // New API shape: { required, type, regex, options }
  const options = safeObject(raw.options);
  const hasStructuredOptions = raw.type != null && raw.options != null && typeof raw.options === 'object';

  if (hasStructuredOptions) {
    const normalized: Record<string, unknown> = {
      required: raw.required === true,
    };
    if (raw.regex != null && typeof raw.regex === 'string' && raw.regex.length > 0) normalized.pattern = raw.regex;

    const min = options.min;
    const max = options.max;
    const apiType = typeof raw.type === 'string' ? raw.type : 'string';

    if (apiType === 'number' || apiType === 'integer') {
      if (min !== undefined && min !== null) normalized.min = typeof min === 'number' ? min : Number(min);
      if (max !== undefined && max !== null) normalized.max = typeof max === 'number' ? max : Number(max);
    } else {
      if (min !== undefined && min !== null) normalized.minLength = typeof min === 'number' ? min : Number(min);
      if (max !== undefined && max !== null) normalized.maxLength = typeof max === 'number' ? max : Number(max);
    }

    const afterEqual = options.after_or_equal ?? options.after_or_equals;
    const beforeEqual = options.before_or_equal ?? options.before_or_equals;
    if (afterEqual != null && typeof afterEqual === 'string') normalized.minDate = afterEqual;
    if (beforeEqual != null && typeof beforeEqual === 'string') normalized.maxDate = beforeEqual;

    const maxItems = options.max_items;
    const maxSizeKb = options.max_size_kb;
    const mimes = options.mimes ?? options.mimetypes;
    if (maxItems != null && Number.isFinite(Number(maxItems))) normalized.maxFiles = Number(maxItems);
    if (maxSizeKb != null && Number.isFinite(Number(maxSizeKb))) normalized.maxFileSize = Number(maxSizeKb) / 1024;
    if (Array.isArray(mimes)) normalized.allowedFileTypes = mimes;

    const exact = options.exact;
    if (exact != null && Number.isFinite(Number(exact))) normalized.exactLength = Number(exact);

    const startsWithArr = options.starts_with;
    const endsWithArr = options.ends_with;
    if (Array.isArray(startsWithArr)) normalized.startsWith = startsWithArr;
    if (Array.isArray(endsWithArr)) normalized.endsWith = endsWithArr;

    if (options.lowercase === true) normalized.lowercase = true;
    if (options.uppercase === true) normalized.uppercase = true;

    const digitsVal = options.digits;
    const digitsBetweenVal = options.digits_between;
    if (digitsVal != null && Number.isFinite(Number(digitsVal))) normalized.digits = Number(digitsVal);
    if (Array.isArray(digitsBetweenVal) && digitsBetweenVal.length === 2) normalized.digitsBetween = digitsBetweenVal;

    const dateFormatVal = options.date_format;
    if (dateFormatVal != null && typeof dateFormatVal === 'string') normalized.dateFormat = dateFormatVal;

    if (options.accepted === true) normalized.accepted = true;
    if (options.declined === true) normalized.declined = true;

    return normalized;
  }

  const normalized: Record<string, unknown> = { ...raw };

  const maxFiles = raw.maxFiles ?? raw.max_files;
  const maxFileSize = raw.maxFileSize ?? raw.max_fileSize ?? raw.max_file_size;
  const allowedFileTypes = raw.allowedFileTypes ?? raw.allowed_file_types;

  if (maxFiles !== undefined) normalized.maxFiles = maxFiles;
  if (maxFileSize !== undefined) normalized.maxFileSize = maxFileSize;
  if (allowedFileTypes !== undefined) normalized.allowedFileTypes = allowedFileTypes;

  delete normalized.max_files;
  delete normalized.max_fileSize;
  delete normalized.max_file_size;
  delete normalized.allowed_file_types;
  delete normalized.options;

  return normalized;
}

function normalizeActionButtonConfig(value: unknown): Record<string, unknown> {
  if (Array.isArray(value)) {
    const first = value[0];
    return safeObject(first);
  }
  return safeObject(value);
}

type SerializedActionName = 'previous' | 'next' | 'submit';

interface SerializedActionConfig {
  action: SerializedActionName;
  label?: string;
  position?: ButtonPosition;
  order?: number;
}

function normalizeActionName(value: unknown): SerializedActionName | null {
  if (typeof value !== 'string') return null;
  if (value === 'previous' || value === 'next' || value === 'submit') return value;
  return null;
}

function normalizeActionPosition(value: unknown): ButtonPosition | undefined {
  if (value === 'left' || value === 'right') return value;
  return undefined;
}

function getNormalizedActionsList(value: unknown): SerializedActionConfig[] {
  const actionsContainer = safeObject(value);
  const nestedActions = safeObject(actionsContainer.data).actions;
  const candidateArray = Array.isArray(value) ? value : Array.isArray(nestedActions) ? nestedActions : null;

  if (candidateArray) {
    return candidateArray
      .map((entry) => safeObject(entry))
      .map((entry) => {
        const action = normalizeActionName(entry.action);
        if (!action) return null;
        return {
          action,
          label: typeof entry.label === 'string' ? entry.label : undefined,
          position: normalizeActionPosition(entry.position),
          order: Number.isFinite(Number(entry.order)) ? Number(entry.order) : undefined,
        } as SerializedActionConfig;
      })
      .filter((entry): entry is SerializedActionConfig => entry !== null)
      .sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER));
  }

  // Backward compatibility for legacy keyed action format.
  const previousButton = normalizeActionButtonConfig(actionsContainer.previous_button);
  const nextButton = normalizeActionButtonConfig(actionsContainer.next_button);
  const submitButton = normalizeActionButtonConfig(actionsContainer.submit_button);
  const legacyActions: SerializedActionConfig[] = [];

  if (Object.keys(previousButton).length > 0) {
    legacyActions.push({
      action: 'previous',
      label: typeof previousButton.label === 'string' ? previousButton.label : undefined,
      position: normalizeActionPosition(previousButton.position),
      order: 1,
    });
  }
  if (Object.keys(nextButton).length > 0) {
    legacyActions.push({
      action: 'next',
      label: typeof nextButton.label === 'string' ? nextButton.label : undefined,
      position: normalizeActionPosition(nextButton.position),
      order: legacyActions.length + 1,
    });
  }
  if (Object.keys(submitButton).length > 0) {
    legacyActions.push({
      action: 'submit',
      label: typeof submitButton.label === 'string' ? submitButton.label : undefined,
      position: normalizeActionPosition(submitButton.position),
      order: legacyActions.length + 1,
    });
  }

  return legacyActions;
}

export function mapFormSchemaV1ToBuilderFormData(schema: FormSchemaV1): FormData {
  const pages: FormPage[] = [...schema.pages]
    .sort((a, b) => a.order - b.order)
    .map((page, pageIdx) => {
      const fieldsByRow: Record<number, FormField[]> = {};
      const rowColumns: Record<number, number> = {};
      let maxRow = -1;

      page.fields.forEach((field) => {
        const rowIndex = Number.isFinite(field.rowIndex) ? Math.max(0, Math.trunc(field.rowIndex)) : 0;
        const colIndex = Number.isFinite(field.colIndex) ? Math.max(0, Math.trunc(field.colIndex)) : 0;
        const columnCount = Number.isFinite(field.columnCount) ? Math.max(1, Math.trunc(field.columnCount)) : 1;

        maxRow = Math.max(maxRow, rowIndex);
        rowColumns[rowIndex] = Math.max(rowColumns[rowIndex] || 1, columnCount);
        if (!fieldsByRow[rowIndex]) fieldsByRow[rowIndex] = [];

        const existingProps = safeObject(field.properties);
        fieldsByRow[rowIndex].push({
          id: field.id,
          type: field.type as FormField['type'],
          label: field.label,
          name: field.name,
          colIndex,
          conditions: field.conditions,
          properties: {
            ...existingProps,
            validations: {
              ...safeObject(field.validationRules),
            },
          },
        });
      });

      const rows: FormRow[] = [];
      for (let i = 0; i <= maxRow; i++) {
        const rowFields = (fieldsByRow[i] || []).sort((a, b) => a.colIndex - b.colIndex);
        const maxCol = rowFields.reduce((max, field) => Math.max(max, field.colIndex), 0);
        rows.push({
          id: `${page.id}-row-${i}`,
          columns: rowColumns[i] || Math.max(1, maxCol + 1),
          fields: rowFields,
        });
      }

      return {
        id: page.id || `${schema.formId}-page-${pageIdx}`,
        title: page.title || `Page ${pageIdx + 1}`,
        description: page.description,
        nextButtonText: page.nextButtonText,
        prevButtonText: page.prevButtonText,
        submitButtonText: page.submitButtonText,
        nextButtonPosition: page.nextButtonPosition,
        prevButtonPosition: page.prevButtonPosition,
        submitButtonPosition: page.submitButtonPosition,
        rows,
      };
    });

  return {
    id: schema.formId,
    pages:
      pages.length > 0
        ? pages
        : [
          {
            id: `${schema.formId}-page-0`,
            title: 'Page 1',
            rows: [],
          },
        ],
  };
}

export function mapApiFormPagesToFormSchemaV1(formId: string, pages: ApiFormPage[]): FormSchemaV1 {
  const sortedPages = [...pages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return {
    schemaVersion: 1,
    formId,
    pages: sortedPages.map((page, pageIdx) => {
      const fields = Array.isArray(page.fields) ? page.fields : [];
      const isSinglePage = sortedPages.length === 1;
      const isLastPage = pageIdx === sortedPages.length - 1;
      const actionsList = getNormalizedActionsList((page as ApiFormPage & { actions?: unknown }).actions);
      const previousButton = actionsList.find((action) => action.action === 'previous');
      const nextButton = actionsList.find((action) => action.action === 'next');
      const submitButton = actionsList.find((action) => action.action === 'submit');
      const nextOrSubmitButton = isSinglePage || isLastPage ? submitButton : nextButton;
      const nextOrSubmitLabel = typeof nextOrSubmitButton?.label === 'string' ? nextOrSubmitButton.label : undefined;
      const nextOrSubmitPosition =
        nextOrSubmitButton?.position === 'left' || nextOrSubmitButton?.position === 'right'
          ? (nextOrSubmitButton.position as ButtonPosition)
          : undefined;
      const prevLabel = typeof previousButton?.label === 'string' ? previousButton.label : undefined;
      const prevPosition =
        previousButton?.position === 'left' || previousButton?.position === 'right' ? (previousButton.position as ButtonPosition) : undefined;
      const submitLabel = typeof submitButton?.label === 'string' ? submitButton.label : undefined;
      const submitPosition =
        submitButton?.position === 'left' || submitButton?.position === 'right' ? (submitButton.position as ButtonPosition) : undefined;
      const layout = Array.isArray((page as ApiFormPage & { page_layout?: unknown[] }).page_layout)
        ? (
          page as ApiFormPage & {
            page_layout?: Array<{ row_index?: number; column_count?: number }>;
          }
        ).page_layout || []
        : [];
      const layoutColumnsByRow: Record<number, number> = {};
      layout.forEach((layoutRow) => {
        const rowIndex = Number(layoutRow?.row_index);
        const columnCount = Number(layoutRow?.column_count);
        if (!Number.isFinite(rowIndex) || rowIndex < 0) return;
        if (!Number.isFinite(columnCount) || columnCount <= 0) return;
        layoutColumnsByRow[rowIndex] = Math.max(1, Math.trunc(columnCount));
      });

      return {
        id: page.id || `${formId}-page-${pageIdx}`,
        title: page.title || `Page ${pageIdx + 1}`,
        order: page.order ?? pageIdx,
        description: (page as ApiFormPage & { description?: string }).description,
        nextButtonText: nextOrSubmitLabel,
        prevButtonText: prevLabel,
        submitButtonText: submitLabel,
        nextButtonPosition: nextOrSubmitPosition,
        prevButtonPosition: prevPosition,
        submitButtonPosition: submitPosition,
        fields: fields.map((field) => {
          const rowIndex = Number(field.position?.row_index ?? 0);
          const colIndex = Number(field.position?.column_index ?? 0);
          const apiColumnCount = Number(field.position?.column_count);
          const layoutColumnCount = layoutColumnsByRow[rowIndex];
          return {
            id: field.id,
            type: field.type,
            label: field.label,
            name: field.name || toSnakeCaseName(field.label) || 'field',
            rowIndex: Number.isFinite(rowIndex) ? Math.max(0, Math.trunc(rowIndex)) : 0,
            colIndex: Number.isFinite(colIndex) ? Math.max(0, Math.trunc(colIndex)) : 0,
            columnCount: Number.isFinite(apiColumnCount) && apiColumnCount > 0 ? Math.max(1, Math.trunc(apiColumnCount)) : layoutColumnCount || 1,
            conditions: (field as unknown as { conditions?: unknown })?.conditions,
            properties: {
              ...stripValidationsFromProperties(normalizeChoiceOptionsForPreview(field.type, field.properties)),
            },
            validationRules: {
              ...normalizeValidationRulesFromApi(field.type, field.validation_rules),
            },
          };
        }),
      };
    }),
  };
}

export const mapSchemaV1ToBuilderForm = mapFormSchemaV1ToBuilderFormData;
export const mapApiPagesToSchemaV1 = mapApiFormPagesToFormSchemaV1;
