import type { FormData, SavedForm } from '@/shared/types';
import type { ApiFormPage } from '@/shared/types/form-pages';

import { hydrateBuilderFormDataFromPages } from './form-pages-hydrator';

type ApiFormVersionStatus = 'draft' | 'published' | 'active' | 'published_and_active';

export type ApiFormVersionLike = {
  id?: string;
  version_id?: string;
  version_number: number;
  status: ApiFormVersionStatus;
  pages?: ApiFormPage[];
  updated_at?: string;
  published_at?: string;
};

export type ApiFormPagesResponseLike = {
  form_id?: string;
  title?: string;
  description?: string;
  page_mode?: 'single' | 'multiple';
  pages?: ApiFormPage[];
  versions?: ApiFormVersionLike[];
  version_id?: string;
  current_version_id?: string;
  status?: ApiFormVersionStatus;
  version?: number;
  submit_button_text?: string;
  next_button_text?: string;
  prev_button_text?: string;
  created_at?: string;
  updated_at?: string;
  published_active_version?: number;
  creator_name?: string;
};

export async function buildSavedFormFromApiPages(params: {
  formId: string;
  apiForm: ApiFormPagesResponseLike;
}): Promise<{ savedForm: SavedForm; currentVersionId: string | null }> {
  const { formId, apiForm } = params;

  const currentVersionId = apiForm?.version_id || apiForm?.current_version_id || null;
  const apiVersions = apiForm?.versions ?? [];
  const currentVersionData = apiVersions.find((version) => version.version_id === currentVersionId);
  const publishedActiveVersionData = apiVersions.find((version) => version.status === 'published_and_active' || version.status === 'active');
  const displayVersionData = publishedActiveVersionData || currentVersionData;

  const versions = await Promise.all(
    apiVersions.map(async (version) => {
      const hydrated: FormData = await hydrateBuilderFormDataFromPages(formId, version.pages ?? []);
      return {
        version: version.version_number,
        name: apiForm?.title ?? '',
        description: apiForm?.description ?? '',
        isMultiPage: apiForm?.page_mode === 'multiple',
        submitButtonText: apiForm?.submit_button_text ?? 'Submit',
        nextButtonText: apiForm?.next_button_text ?? 'Next',
        prevButtonText: apiForm?.prev_button_text ?? 'Previous',
        formData: hydrated,
        updatedAt: version.updated_at || version.published_at || apiForm?.updated_at || apiForm?.created_at || new Date().toISOString(),
      };
    }),
  );

  const pages = displayVersionData?.pages ?? apiForm?.pages ?? [];
  const hydratedFormData = await hydrateBuilderFormDataFromPages(formId, pages);

  const savedForm: SavedForm = {
    id: apiForm?.form_id || formId,
    name: apiForm?.title ?? '',
    description: apiForm?.description ?? '',
    isMultiPage: apiForm?.page_mode === 'multiple',
    status: displayVersionData?.status || currentVersionData?.status || 'draft',
    formData: hydratedFormData,
    createdAt: apiForm?.created_at || apiForm?.updated_at || new Date().toISOString(),
    updatedAt: apiForm?.updated_at || apiForm?.created_at || new Date().toISOString(),
    version: displayVersionData?.version_number ?? currentVersionData?.version_number ?? 0,
    published_active_version: apiForm?.published_active_version,
    creator_name: apiForm?.creator_name || 'System',
    versions,
  };

  return { savedForm, currentVersionId };
}
