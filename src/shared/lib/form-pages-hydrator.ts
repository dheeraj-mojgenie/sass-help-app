import type { FormData } from '@/shared/types';
import type { ApiFormPage } from '@/shared/types/form-pages';

export async function hydrateBuilderFormDataFromPages(formId: string, pages: ApiFormPage[]): Promise<FormData> {
  // Lazy-load heavy schema mapping so it can be code-split by Vite.
  const { mapApiFormPagesToFormSchemaV1, mapFormSchemaV1ToBuilderFormData } = await import('./form-schema-v1');
  const schema = mapApiFormPagesToFormSchemaV1(formId, pages);
  return mapFormSchemaV1ToBuilderFormData(schema);
}
