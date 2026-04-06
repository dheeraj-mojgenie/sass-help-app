// import { ArrowLeft } from 'lucide-react';
// import { FieldValues, UseFormReturn, useWatch } from 'react-hook-form';

// import { Form } from '@/shared/fields/ui/form';
// import { Button } from '@/shared/fields/ui/button';
// import { FormData, FormField, FormPage, FormRow } from '../types/types';
// import { cn } from '@/shared/fields/utils/utils';
// import { PreviewFieldRenderer, getPreviewFieldName, applyPreviewErrors, validatePreviewFormData, getConditionEffects } from '@/shared/preview/form-logic';

// interface FormPreviewScreenProps {
//   title: string;
//   onBack: () => void;
//   previewForm: UseFormReturn<FieldValues>;
//   formName: string;
//   formDescription: string;
//   isMultiPage: boolean;
//   formData: FormData;
//   submitButtonText: string;
//   nextButtonText: string;
//   prevButtonText: string;
// }

// export function FormPreviewScreen({
//   title,
//   onBack,
//   previewForm,
//   formName,
//   formDescription,
//   isMultiPage,
//   formData,
//   submitButtonText,
//   nextButtonText,
//   prevButtonText,
// }: FormPreviewScreenProps) {
//   const getButtonLabel = (value?: string) => {
//     if (typeof value !== 'string') return undefined;
//     const trimmed = value.trim();
//     return trimmed.length > 0 ? trimmed : undefined;
//   };

//   const getMinColumnWidthClass = (columns: number) =>
//     (
//       ({
//         1: 'min-w-full',
//         2: 'min-w-[220px]',
//         3: 'min-w-[200px]',
//         4: 'min-w-[180px]',
//       }) as Record<number, string>
//     )[columns] || 'min-w-[180px]';

//   const watchedValues = useWatch({
//     control: previewForm.control,
//   });

//   const values = watchedValues || {};

//   return (
//     <div className="h-screen bg-[#f2f2f2] flex flex-col overflow-hidden">
//       <header className="shrink-0 border-b border-slate-200/80 bg-white/92 backdrop-blur-md">
//         <div className="w-full px-2 py-3 md:px-4 md:py-4">
//           <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
//             <Button
//               type="button"
//               variant="outline"
//               size="sm"
//               onClick={onBack}
//               className="h-8 rounded-md border-slate-300 bg-white px-3 text-slate-700 shadow-sm hover:bg-slate-50"
//             >
//               <ArrowLeft className="mr-1.5 h-4 w-4" />
//               Back
//             </Button>
//             <div className="min-w-0 text-center">
//               <p className="text-[11px] uppercase tracking-[0.14em] text-slate-500">Form preview</p>
//               <h1 className="truncate text-base font-semibold text-slate-900 md:text-[19px]">
//                 {title}
//               </h1>
//             </div>
//             <div />
//           </div>
//         </div>
//       </header>

//       <main className="relative flex-1 overflow-auto px-4 pb-10 pt-6 md:px-8 md:pb-12 md:pt-8">
//         <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#f2f2f2_0%,#f6f6f6_36%,#f2f2f2_100%)]" />
//         <div className="pointer-events-none absolute inset-y-0 left-0 w-[14vw] bg-[radial-gradient(circle_at_left,rgba(0,0,0,0.06),transparent_55%)] opacity-40" />
//         <div className="pointer-events-none absolute inset-y-0 right-0 w-[14vw] bg-[radial-gradient(circle_at_right,rgba(0,0,0,0.06),transparent_55%)] opacity-40" />

//         <Form {...previewForm}>
//           <form
//             onSubmit={(e) => e.preventDefault()}
//             className="relative z-10 mx-auto flex min-h-full w-full max-w-7xl items-start justify-center"
//           >
//             <div className="mt-2 w-full max-w-[820px] bg-white rounded-2xl border border-slate-200 shadow-xl p-8 space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
//               <div className="space-y-6">
//                 {formData.pages.map((page: FormPage, pageIdx: number) => (
//                   <div key={page.id} className="space-y-8">
//                     <div className="border-b border-slate-100 pb-6">
//                       <h4 className="text-xl font-bold text-slate-800 tracking-tight">
//                         {isMultiPage ? page.title || `Page ${pageIdx + 1}` : formName || 'Form Preview'}
//                       </h4>
//                       {(isMultiPage ? page.description : formDescription) && (
//                         <p className="text-sm text-slate-500 mt-2 font-medium">
//                           {isMultiPage ? page.description : formDescription}
//                         </p>
//                       )}
//                     </div>

//                     <div className="space-y-8">
//                       {page.rows.map((row: FormRow) => (
//                         <div key={row.id} className="flex flex-wrap gap-6 items-start">
//                           {Array.from({ length: row.columns }).map((_, colIndex) => {
//                             const colFields = (row.fields || []).filter((f: FormField) => f.colIndex === colIndex);
//                             return (
//                               <div key={colIndex} className={cn('flex-1 space-y-6', getMinColumnWidthClass(row.columns))}>
//                                 {colFields.map((field) => {
//                                   const effects = getConditionEffects(field.conditions, values as Record<string, unknown>);
//                                   if (!effects.visible) return null;
//                                   return (
//                                     <div key={field.id} className="animate-in fade-in zoom-in-95 duration-500">
//                                       <PreviewFieldRenderer
//                                         field={field}
//                                         previewForm={previewForm}
//                                         requiredOverride={effects.requiredOverride}
//                                         disabled={effects.readOnly}
//                                       />
//                                     </div>
//                                   );
//                                 })}
//                               </div>
//                             );
//                           })}
//                         </div>
//                       ))}
//                     </div>

//                     <div className="flex items-center justify-between pt-8 border-t border-slate-100 mt-10">
//                       {isMultiPage && pageIdx > 0 ? (
//                         <Button
//                           variant="outline"
//                           type="button"
//                           className="h-11 px-6 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all active:scale-95"
//                         >
//                           {getButtonLabel(page.prevButtonText) || getButtonLabel(prevButtonText) || 'Previous'}
//                         </Button>
//                       ) : <div />}

//                       <Button
//                         type="button"
//                         className="h-11 px-10 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all transform hover:scale-[1.02] active:scale-95"
//                         onClick={() => {
//                           const values = previewForm.getValues();
//                           const errors = validatePreviewFormData(formData, values, getPreviewFieldName);
//                           applyPreviewErrors(previewForm, errors);
//                         }}
//                       >
//                         {isMultiPage && pageIdx < formData.pages.length - 1
//                           ? getButtonLabel(page.nextButtonText) || getButtonLabel(nextButtonText) || 'Next'
//                           : getButtonLabel(page.nextButtonText) || getButtonLabel(page.submitButtonText) || getButtonLabel(submitButtonText) || 'Submit'}
//                       </Button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </form>
//         </Form>
//       </main>
//     </div>
//   );
// }
