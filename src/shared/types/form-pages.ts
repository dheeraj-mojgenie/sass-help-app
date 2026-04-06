export interface ApiFormFieldPosition {
  row_index: number;
  column_index: number;
  column_count?: number;
}

export interface ApiFormField {
  object: 'form_field';
  id: string;
  event_id: string | null;
  page_id: string;
  parent_id: string | null;
  type: string;
  label: string;
  name: string;
  position: ApiFormFieldPosition;
  conditions: unknown;
  properties: unknown;
  validation_rules: unknown;
  created_at: string;
  updated_at: string;
}

export interface ApiFormPage {
  object: 'form_page';
  id: string;
  event_id: string | null;
  version_id: string;
  order: number;
  title: string;
  conditions: unknown;
  actions: unknown;
  fields: ApiFormField[];
  created_at: string;
  updated_at: string;
}
