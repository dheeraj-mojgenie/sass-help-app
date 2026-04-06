export type FieldType = 'text' | 'textarea' | 'number' | 'email' | 'tel' | 'url' | 'select' | 'checkbox' | 'radio' | 'date' | 'file';

export type ButtonPosition = 'left' | 'right';
export type FormFieldOption = {
  label: string;
  value: string | boolean;
};

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  name?: string;
  colIndex: number;
  conditions?: unknown;
  properties: {
    description?: string;
    placeholder?: string;
    defaultValue?: string | boolean;
    validations?: {
      required?: boolean;
      [key: string]: unknown;
    };
    options?: Array<string | FormFieldOption>;
  };
}

export interface FormRow {
  id: string;
  columns: number;
  fields: FormField[];
}

export interface FormPage {
  id: string;
  title: string;
  description?: string;
  nextButtonText?: string;
  prevButtonText?: string;
  submitButtonText?: string;
  nextButtonPosition?: ButtonPosition;
  prevButtonPosition?: ButtonPosition;
  submitButtonPosition?: ButtonPosition;
  rows: FormRow[];
}

export interface FormData {
  id: string;
  pages: FormPage[];
}

export interface SavedForm {
  id: string;
  name: string;
  description: string;
  isMultiPage: boolean;
  submitButtonText?: string;
  nextButtonText?: string;
  prevButtonText?: string;
  formData: FormData;
  status: 'draft' | 'published' | 'active' | 'published_and_active';
  version: number;
  published_active_version?: number | null;
  creator_name: string;
  versions?: {
    version: number;
    name: string;
    description: string;
    isMultiPage: boolean;
    submitButtonText?: string;
    nextButtonText?: string;
    prevButtonText?: string;
    formData: FormData;
    updatedAt: string;
  }[];
  createdAt: string;
  updatedAt: string;
}
