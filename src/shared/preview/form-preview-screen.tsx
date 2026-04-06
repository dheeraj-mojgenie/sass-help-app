import { ArrowLeft } from 'lucide-react';
import { FieldValues, UseFormReturn } from 'react-hook-form';

import { Form } from '@/shared/fields/ui/form';
import { Button } from '@/shared/fields/ui/button';
import { PreviewTab } from './preview-tab';
import { FormData } from '../types/types';

interface FormPreviewScreenProps {
  title: string;
  onBack: () => void;
  previewForm: UseFormReturn<FieldValues>;
  formName: string;
  formDescription: string;
  isMultiPage: boolean;
  formData: FormData;
  submitButtonText: string;
  nextButtonText: string;
  prevButtonText: string;
}

export function FormPreviewScreen({
  title,
  onBack,
  previewForm,
  formName,
  formDescription,
  isMultiPage,
  formData,
  submitButtonText,
  nextButtonText,
  prevButtonText,
}: FormPreviewScreenProps) {
  return (
    <div className="h-screen bg-[#f2f2f2] flex flex-col overflow-hidden">
      <header className="shrink-0 border-b border-slate-200/80 bg-white/92 backdrop-blur-md">
        <div className="w-full px-2 py-3 md:px-4 md:py-4">
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onBack}
              className="h-8 rounded-md border-slate-300 bg-white px-3 text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Back
            </Button>
            <div className="min-w-0 text-center">
              <p className="text-[11px] uppercase tracking-[0.14em] text-slate-500">Form preview</p>
              <h1 className="truncate text-base font-semibold text-slate-900 md:text-[19px]">
                {title}
              </h1>
            </div>
            <div />
          </div>
        </div>
      </header>

      <main className="relative flex-1 overflow-auto px-4 pb-10 pt-6 md:px-8 md:pb-12 md:pt-8">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#f2f2f2_0%,#f6f6f6_36%,#f2f2f2_100%)]" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-[14vw] bg-[radial-gradient(circle_at_left,rgba(0,0,0,0.06),transparent_55%)] opacity-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[14vw] bg-[radial-gradient(circle_at_right,rgba(0,0,0,0.06),transparent_55%)] opacity-40" />
        <Form {...previewForm}>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="relative z-10 mx-auto flex min-h-full w-full max-w-7xl items-start justify-center"
          >
            <div className="mt-2 w-full max-w-[820px]">
              <PreviewTab
                formName={formName}
                formDescription={formDescription}
                isMultiPage={isMultiPage}
                formData={formData}
                previewForm={previewForm}
                submitButtonText={submitButtonText}
                nextButtonText={nextButtonText}
                prevButtonText={prevButtonText}
              />
            </div>
          </form>
        </Form>
      </main>
    </div>
  );
}
