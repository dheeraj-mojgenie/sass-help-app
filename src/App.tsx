import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { buildSavedFormFromApiPages } from '@/shared/lib/form-pages-hydration-from-api';
import { FormPreviewScreen } from '@/shared/preview/form-preview-screen';
import { FALLBACK_API_FORM } from '@/shared/lib/fallback-api-form';
import { Button } from '@/shared/fields/ui/button';
import { AlertCircle, Code2, Eye } from 'lucide-react';

type ViewMode = 'edit' | 'preview';

type ViewState =
  | { type: 'loading' }
  | { type: 'error'; message: string }
  | {
    type: 'ready';
    title: string;
    description: string;
    isMultiPage: boolean;
    submitButtonText: string;
    nextButtonText: string;
    prevButtonText: string;
    formData: any;
  };

export function App() {
  const previewForm = useForm();
  const [mode, setMode] = useState<ViewMode>('edit');
  const [jsonInput, setJsonInput] = useState(JSON.stringify(FALLBACK_API_FORM, null, 2));
  const [state, setState] = useState<ViewState>({ type: 'loading' });

  const handlePreview = async () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setState({ type: 'loading' });

      // Handle nested data property if present (API response format)
      const apiForm = parsed.data || parsed;
      const formId = apiForm.form_id || parsed.form_id || 'preview-form';

      const { savedForm } = await buildSavedFormFromApiPages({
        formId,
        apiForm,
      });

      setState({
        type: 'ready',
        title: savedForm.name,
        description: savedForm.description,
        isMultiPage: savedForm.isMultiPage,
        submitButtonText: savedForm.submitButtonText ?? 'Submit',
        nextButtonText: savedForm.nextButtonText ?? 'Next',
        prevButtonText: savedForm.prevButtonText ?? 'Previous',
        formData: savedForm.formData,
      });

      previewForm.reset({});
      setMode('preview');
    } catch (err) {
      setState({
        type: 'error',
        message: err instanceof Error ? err.message : 'Invalid JSON format'
      });
      setMode('edit');
    }
  };

  useEffect(() => {
    handlePreview().then(() => setMode('edit'));
  }, []);

  if (mode === 'preview' && state.type === 'ready') {
    return (
      <FormPreviewScreen
        title={state.title || 'Form Preview'}
        onBack={() => setMode('edit')}
        previewForm={previewForm}
        formName={state.title}
        formDescription={state.description}
        isMultiPage={state.isMultiPage}
        formData={state.formData}
        submitButtonText={state.submitButtonText}
        nextButtonText={state.nextButtonText}
        prevButtonText={state.prevButtonText}
      />
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-[#fafafa] overflow-hidden flex-col">
      {/* Premium Header */}
      <header className="w-full bg-white border-b border-slate-200/60 sticky top-0 z-50 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between font-sans">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-none">Form Schema Editor</h1>
              <p className="text-[11px] text-slate-500 uppercase tracking-[0.15em] font-bold mt-1.5 opacity-70">Step 1: Paste Your JSON Structure</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={handlePreview}
              className="h-10 px-8 bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_4px_12px_rgba(79,70,229,0.25)] transition-all hover:scale-[1.02] active:scale-95 font-bold rounded-xl gap-2 mr-2"
            >
              <Eye className="w-4.5 h-4.5" />
              Preview Form
            </Button>
          </div>
        </div>
      </header>

      {/* Editor Content */}
      <main className="flex-1 flex flex-col items-center justify-start p-6 md:p-10 overflow-auto scroll-smooth">
        <div className="w-full max-w-[1200px] flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="relative rounded-3xl overflow-hidden shadow-[0_32px_64px_-12px_rgba(0,0,0,0.08)] border border-slate-200 bg-white group ring-4 ring-slate-100/50">
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full min-h-[700px] p-10 font-mono text-[15px] leading-relaxed resize-none focus:outline-none text-slate-700 bg-white selection:bg-indigo-100 selection:text-indigo-900 scrollbar-thin scrollbar-thumb-slate-200"
              spellCheck={false}
              placeholder="Paste your form JSON here..."
            />
            <div className="absolute top-4 right-4 px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-[10px] font-bold text-slate-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
              JSON Edit Mode
            </div>
          </div>

          {state.type === 'error' && (
            <div className="p-6 bg-red-50/80 backdrop-blur-md border border-red-100/50 rounded-[2rem] animate-in zoom-in-95 duration-500 shadow-xl shadow-red-100/20">
              <div className="flex items-start gap-4 max-w-2xl mx-auto py-2">
                <div className="p-3 bg-red-100 rounded-2xl shrink-0">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-red-900 uppercase tracking-widest leading-none">Parsing Failure</h3>
                  <p className="text-xs text-red-700/80 mt-2.5 leading-relaxed font-semibold">{state.message}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Subtle decorative background element */}
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-[80vw] h-[40vh] bg-gradient-to-t from-indigo-50/30 to-transparent -z-10 pointer-events-none rounded-full blur-3xl opacity-50" />
      </main>
    </div>
  );
}
