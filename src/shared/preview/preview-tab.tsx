import { Button } from '@/shared/fields/ui/button';
import { FieldValues, UseFormReturn } from 'react-hook-form';
import { FormData, FormField, FormPage, FormRow } from '../types/types';
import { cn } from '@/shared/lib/utils';
import { PreviewFieldRenderer } from './preview-field-renderer';
import { getPreviewFieldName } from '../lib/form-field';
import { useWatch } from 'react-hook-form';
import { applyPreviewErrors, validatePreviewFormData } from './preview-validation';
import { getConditionEffects } from './conditions-evaluator';

interface PreviewTabProps {
  formName: string;
  formDescription: string;
  isMultiPage: boolean;
  formData: FormData;
  previewForm: UseFormReturn<FieldValues>;
  submitButtonText: string;
  nextButtonText: string;
  prevButtonText: string;
  embeddedInCanvas?: boolean;
}

export function PreviewTab({
  formName,
  formDescription,
  isMultiPage,
  formData,
  previewForm,
  submitButtonText,
  nextButtonText,
  prevButtonText,
  embeddedInCanvas = false,
}: PreviewTabProps) {
  const getButtonLabel = (value?: string) => {
    if (typeof value !== 'string') return undefined;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  };

  const getMinColumnWidthClass = (columns: number) =>
    (
      ({
        1: 'min-w-full',
        2: 'min-w-[220px]',
        3: 'min-w-[200px]',
        4: 'min-w-[180px]',
      }) as Record<number, string>
    )[columns] || 'min-w-[180px]';

  const watchedValues = useWatch({
    control: previewForm.control,
  });

  const values = watchedValues || {};

  return (
    <div className="mt-0 w-full flex flex-col relative">
      <div className="overflow-y-auto">
        <div className={cn('mx-auto space-y-6', embeddedInCanvas && 'space-y-7')}>
          {formData.pages.map((page: FormPage, pageIdx: number) => (
            <div
              key={page.id}
              className={cn(
                embeddedInCanvas
                  ? 'rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-[0_3px_16px_rgba(15,23,42,0.04)] md:px-6 md:py-5'
                  : 'rounded-lg border border-field-border/50 bg-card shadow-sm',
              )}
            >
              <div>
                <div className={cn('p-2.5 px-6', embeddedInCanvas ? 'border-b border-slate-100 px-0 pb-3 pt-0' : 'border-b border-field-border/50')}>
                  <h4 className={cn('font-semibold text-slate-700', embeddedInCanvas ? 'text-sm' : 'text-xs')}>
                    {isMultiPage ? page.title || `Page ${pageIdx + 1}` : formName || 'Form Preview'}
                  </h4>
                  {isMultiPage && page.description && (
                    <p className={cn('text-muted-foreground', embeddedInCanvas ? 'text-sm' : 'text-xs')}>{page.description}</p>
                  )}
                  {!isMultiPage && formDescription && (
                    <p className={cn('text-muted-foreground', embeddedInCanvas ? 'text-sm' : 'text-xs')}>{formDescription}</p>
                  )}
                </div>
                <div className={cn('space-y-4', embeddedInCanvas ? 'px-0 py-4' : 'px-6 py-4')}>
                  {page.rows.map((row: FormRow) => (
                    <div key={row.id} className="group transition-all flex items-start gap-3">
                      <div className={cn('flex-1 flex flex-wrap', embeddedInCanvas ? 'gap-5' : 'gap-4')}>
                        {Array.from({ length: row.columns }).map((_, colIndex) => {
                          const colFields = (row.fields || []).filter((f: FormField) => f.colIndex === colIndex) as FormField[];

                          return (
                            <div key={colIndex} className={cn('flex-1', getMinColumnWidthClass(row.columns))}>
                              <div className="space-y-4">
                                {colFields.map((field) => {
                                  const effects = getConditionEffects((field as FormField).conditions, values as Record<string, unknown>);
                                  if (!effects.visible) return null;

                                  return (
                                    <div key={field.id}>
                                      <PreviewFieldRenderer
                                        field={field}
                                        previewForm={previewForm}
                                        requiredOverride={effects.requiredOverride}
                                        disabled={effects.readOnly}
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  className={cn(
                    'flex items-center justify-between',
                    embeddedInCanvas ? 'mt-5 border-t border-slate-100 px-0 pb-0 pt-4' : 'border-t border-field-border/50 p-2 px-6',
                  )}
                >
                  {isMultiPage && pageIdx > 0 ? (
                    <Button variant="outline" type="button">
                      {getButtonLabel(page.prevButtonText) || getButtonLabel(prevButtonText) || 'Previous'}
                    </Button>
                  ) : (
                    <div />
                  )}

                  <Button
                    type="button"
                    onClick={() => {
                      const values = previewForm.getValues() || {};
                      const errors = validatePreviewFormData(formData, values, getPreviewFieldName);
                      applyPreviewErrors(previewForm, errors);
                    }}
                  >
                    {isMultiPage && pageIdx < formData.pages.length - 1
                      ? getButtonLabel(page.nextButtonText) || getButtonLabel(nextButtonText) || 'Next'
                      : getButtonLabel(page.nextButtonText) || getButtonLabel(page.submitButtonText) || getButtonLabel(submitButtonText) || 'Submit'}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
