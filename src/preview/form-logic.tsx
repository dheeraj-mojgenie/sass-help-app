// import { useRef, useEffect } from 'react';
// import { Controller, useWatch, type FieldValues, type Path, type UseFormReturn } from 'react-hook-form';
// import type { FormData, SavedForm, FormField, FormPage, FormRow } from '@/shared/types';
// import type { ApiFormPage } from '@/shared/types/form-pages';

// import { FormInput } from '@/shared/fields/FormInput';
// import { FormTextarea } from '@/shared/fields/FormTextarea';
// import { FormSelect } from '@/shared/fields/FormSelect';
// import { FormCheckbox } from '@/shared/fields/FormCheckbox';
// import { FormRadioButton } from '@/shared/fields/FormRadioButton';
// import { FormDatePicker } from '@/shared/fields/FormDatePicker';
// import { FormPhoneInput } from '@/shared/fields/FormPhoneInput';
// import { Button } from '@/shared/fields/ui/button';
// import { cn } from '@/shared/fields/utils/utils';

// // --- Types ---
// export type ConditionLogic = 'and' | 'or';
// export type ConditionOperator = 'equals' | 'not_equals' | 'strict_equals' | 'strict_not_equals' | 'in' | 'not_in' | 'greater_than' | 'greater_or_equal' | 'less_than' | 'less_or_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'filled' | 'empty' | 'null' | 'not_null' | 'true' | 'false' | 'regex' | 'not_regex';
// export type ConditionAction = 'hide' | 'show' | 'read_only' | 'require' | 'optional';
// export type ConditionRule = { field: string; operator: ConditionOperator; value?: unknown } | { logic: ConditionLogic; rules: ConditionRule[] };
// export type FieldConditions = { action: ConditionAction; logic: ConditionLogic; rules: ConditionRule[] };
// export type ConditionEffects = { visible: boolean; readOnly: boolean; requiredOverride?: boolean };

// // --- Helpers ---
// const safeObj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : {});
// const coerceStr = (v: unknown) => (v == null ? '' : String(v));
// const coerceNum = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() ? (!isNaN(Number(v)) ? Number(v) : null) : null);
// const coerceBool = (v: unknown) => v === true || v === 'true' || v === 'yes' || v === '1' || v === 'on' ? true : v === false || v === 'false' || v === 'no' || v === '0' || v === 'off' ? false : null;
// const pad2 = (n: number) => String(n).padStart(2, '0');
// const toIsoDate = (v: unknown) => {
//     if (v instanceof Date && !isNaN(v.getTime())) return `${v.getFullYear()}-${pad2(v.getMonth() + 1)}-${pad2(v.getDate())}`;
//     const s = coerceStr(v).trim(), m = s.match(/^(\d{4})-(\d{2})-(\d{2})/) || s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
//     return m ? (m[3]?.length === 4 ? `${m[3]}-${pad2(+m[2])}-${pad2(+m[1])}` : `${m[1]}-${m[2]}-${m[3]}`) : null;
// };
// const valsEq = (a: unknown, b: unknown) => {
//     if (b == null) return a == null;
//     if (typeof b === 'boolean') return coerceBool(a) === b;
//     if (typeof b === 'number') return coerceNum(a) === b;
//     if (typeof b === 'string') {
//         const db = toIsoDate(b), da = toIsoDate(a);
//         if (db && da) return da === db;
//         const bb = coerceBool(b), ba = coerceBool(a);
//         if (bb !== null && ba !== null) return ba === bb;
//     }
//     return a == null ? false : coerceStr(a) === coerceStr(b);
// };
// const normList = (v: unknown) => Array.isArray(v) ? v : (v == null ? [] : coerceStr(v).split(/[,\\n]/).map(s => s.trim()).filter(Boolean));

// // --- Field Naming ---
// export const toSnakeCaseName = (s: string) => s.trim().toLowerCase().replace(/['"]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 64);
// export const getPreviewFieldName = (f: FormField) => f.name?.trim() || (f.label?.trim() ? toSnakeCaseName(f.label.trim()) : `field_${f.id.replace(/\W/g, '_')}`);

// // --- Evaluator ---
// const evalLeaf = (rule: any, values: Record<string, unknown>) => {
//     const a = values[rule.field], op = rule.operator, b = rule.value, sA = coerceStr(a), sB = coerceStr(b), nA = coerceNum(a), nB = coerceNum(b), dA = toIsoDate(a), dB = toIsoDate(b);
//     switch (op) {
//         case 'equals': return valsEq(a, b);
//         case 'not_equals': return !valsEq(a, b);
//         case 'strict_equals': return a === b;
//         case 'strict_not_equals': return a !== b;
//         case 'in': return normList(b).some(x => valsEq(a, x));
//         case 'not_in': return !normList(b).some(x => valsEq(a, x));
//         case 'greater_than': return dA && dB ? dA > dB : (nA != null && nB != null ? nA > nB : false);
//         case 'greater_or_equal': return dA && dB ? dA >= dB : (nA != null && nB != null ? nA >= nB : false);
//         case 'less_than': return dA && dB ? dA < dB : (nA != null && nB != null ? nA < nB : false);
//         case 'less_or_equal': return dA && dB ? dA <= dB : (nA != null && nB != null ? nA <= nB : false);
//         case 'contains': return sA && sB ? sA.includes(sB) : false;
//         case 'not_contains': return sA && sB ? !sA.includes(sB) : true;
//         case 'starts_with': return sA && sB ? sA.startsWith(sB) : false;
//         case 'ends_with': return sA && sB ? sA.endsWith(sB) : false;
//         case 'filled': return a != null && sA.trim().length > 0;
//         case 'empty': return a == null || sA.trim().length === 0;
//         case 'null': return a == null || sA.toLowerCase() === 'null';
//         case 'not_null': return a != null && sA.toLowerCase() !== 'null';
//         case 'true': return coerceBool(a) === true;
//         case 'false': return coerceBool(a) === false;
//         case 'regex': try { return !!sB && new RegExp(sB).test(sA); } catch { return false; }
//         case 'not_regex': try { return !sB || !new RegExp(sB).test(sA); } catch { return true; }
//         default: return false;
//     }
// };
// const evalGroup = (rules: ConditionRule[], logic: ConditionLogic, vals: Record<string, unknown>): boolean => logic === 'or' ? rules.some(r => 'rules' in r ? evalGroup(r.rules, r.logic, vals) : evalLeaf(r, vals)) : rules.every(r => 'rules' in r ? evalGroup(r.rules, r.logic, vals) : evalLeaf(r, vals));
// export const getConditionEffects = (cond: any, vals: Record<string, unknown>): ConditionEffects => {
//     if (!cond || typeof cond !== 'object' || Array.isArray(cond)) return { visible: true, readOnly: false };
//     const matches = evalGroup(cond.rules || [], cond.logic || 'and', vals), act = cond.action;
//     return {
//         visible: act === 'hide' ? !matches : act === 'show' ? matches : true,
//         readOnly: act === 'read_only' ? matches : false,
//         requiredOverride: act === 'require' ? (matches ? true : undefined) : act === 'optional' ? (matches ? false : undefined) : undefined
//     };
// };
// export const shouldRenderFieldBasedOnConditions = (c: any, v: any) => getConditionEffects(c, v).visible;

// // --- Renderer ---
// export function PreviewFieldRenderer({ field, previewForm, requiredOverride, disabled }: { field: FormField; previewForm: UseFormReturn<FieldValues>; requiredOverride?: boolean; disabled?: boolean; }) {
//     const name = getPreviewFieldName(field) as string, required = requiredOverride ?? !!field.properties?.validations?.required, label = field.label || 'Untitled', placeholder = field.properties?.placeholder || '', description = field.properties?.description || '';
//     const normOptsLocal = (o: any): string[] => Array.isArray(o) ? o.map((x: any) => typeof x === 'string' ? x : String(x?.value || x?.label || '')).filter(Boolean) : [];
//     const opts = normOptsLocal(field.properties?.options).map(o => ({ label: o, value: o })), def = field.properties?.defaultValue, fileRef = useRef<HTMLInputElement>(null), val = useWatch({ control: previewForm.control, name });

//     useEffect(() => {
//         if ((field.type === 'select' || field.type === 'radio') && def != null) {
//             const cur = previewForm.getValues(name); if (!cur) previewForm.setValue(name, String(def));
//         }
//         if (field.type === 'checkbox' && def != null) {
//             const cur = previewForm.getValues(name); if (cur === '' || cur == null) previewForm.setValue(name, !!coerceBool(def));
//         }
//     }, [field.type, def, name, previewForm]);

//     const props = { formControl: previewForm.control, formName: name, label, placeholder, required, description, disabled, className: 'w-full' };
//     switch (field.type) {
//         case 'textarea': return <FormTextarea {...props} />;
//         case 'number': return <FormInput {...props} type="number" />;
//         case 'email': return <FormInput {...props} type="email" />;
//         case 'url': return <FormInput {...props} type="url" placeholder={placeholder || 'https://'} />;
//         case 'tel': return <FormPhoneInput form={previewForm} name={name} label={label} required={required} disabled={disabled} className="w-full" />;
//         case 'select': return <FormSelect {...props} options={opts} placeholder={placeholder || 'Select...'} />;
//         case 'radio': return <FormRadioButton {...props} options={opts} />;
//         case 'checkbox':
//             const chkVal = !!coerceBool(val), trueL = normOptsLocal(field.properties?.options).find(o => coerceBool(o) === true) || 'Yes';
//             return <FormCheckbox {...props} label={`${label}: ${chkVal ? trueL : 'No'}`} />;
//         case 'date': return <FormDatePicker {...props} placeholder={placeholder || 'Pick date'} />;
//         case 'file': return (
//             <div className="space-y-1">
//                 <div className="text-sm font-medium">{label} {required && <span className="text-destructive">*</span>}</div>
//                 <Controller control={previewForm.control} name={name} render={({ field: { onChange, value }, fieldState }) => (
//                     <><input ref={fileRef} type="file" multiple disabled={disabled} className="hidden" onChange={e => { onChange(Array.from(e.target.files || [])); e.target.value = ''; }} />
//                         <div className={cn('flex items-center justify-between gap-3 rounded-md border px-3 py-2 min-h-10 border-field-border', fieldState.error && 'border-destructive', disabled && 'opacity-60')}>
//                             <div className="truncate text-sm">{Array.isArray(value) && value.length ? value.map((f: any) => f.name).join(', ') : 'No file selected'}</div>
//                             <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => fileRef.current?.click()}>Choose</Button>
//                         </div>
//                         {fieldState.error?.message && <p className="text-destructive text-sm">{fieldState.error.message}</p>}
//                     </>
//                 )} />
//                 {description && <p className="text-xs text-muted-foreground">{description}</p>}
//             </div>
//         );
//         default: return <FormInput {...props} type="text" />;
//     }
// }

// // --- Schema Mapping ---
// const normRules = (_: any, raw: any) => {
//     const v = safeObj(raw), opt = safeObj(v.options);
//     if (v.type && v.options && typeof v.options === 'object') {
//         const res: any = { required: v.required === true }; if (v.regex) res.pattern = v.regex; const isNum = v.type === 'number' || v.type === 'integer';
//         if (opt.min != null) res[isNum ? 'min' : 'minLength'] = Number(opt.min); if (opt.max != null) res[isNum ? 'max' : 'maxLength'] = Number(opt.max);
//         const aE = opt.after_or_equal || opt.after_or_equals, bE = opt.before_or_equal || opt.before_or_equals; if (aE) res.minDate = aE; if (bE) res.maxDate = bE;
//         if (opt.max_items) res.maxFiles = +opt.max_items; if (opt.max_size_kb) res.maxFileSize = +opt.max_size_kb / 1024;
//         if (opt.mimes || opt.mimetypes) res.allowedFileTypes = opt.mimes || opt.mimetypes; if (opt.exact) res.exactLength = +opt.exact;
//         if (opt.starts_with) res.startsWith = opt.starts_with; if (opt.ends_with) res.endsWith = opt.ends_with;
//         if (opt.lowercase) res.lowercase = true; if (opt.uppercase) res.uppercase = true; if (opt.digits) res.digits = +opt.digits;
//         if (opt.digits_between) res.digitsBetween = opt.digits_between; if (opt.date_format) res.dateFormat = opt.date_format;
//         if (opt.accepted) res.accepted = true; if (opt.declined) res.declined = true; return res;
//     }
//     const res: any = { ...v, maxFiles: v.maxFiles || v.max_files, maxFileSize: v.maxFileSize || v.max_fileSize || v.max_file_size, allowedFileTypes: v.allowedFileTypes || v.allowed_file_types };
//     ['max_files', 'max_fileSize', 'max_file_size', 'allowed_file_types', 'options'].forEach(k => delete res[k]); return res;
// };
// const normOptions = (type: any, p: any) => {
//     const props = safeObj(p); if ((type !== 'select' && type !== 'radio') || !Array.isArray(props.options)) return props;
//     const opts = props.options.map((o: any) => typeof o === 'object' && typeof o?.value === 'boolean' ? { label: o.label, value: String(o.label) } : o);
//     let def = props.defaultValue; if (typeof def === 'boolean') { const match = props.options.find((o: any) => typeof o === 'object' && o.value === def); if (match?.label) def = match.label; }
//     return { ...props, options: opts, defaultValue: def };
// };
// const getActions = (v: any) => {
//     const c = safeObj(v), nest = safeObj(c.data).actions, arr = Array.isArray(v) ? v : (Array.isArray(nest) ? nest : null);
//     if (arr) return arr.map(e => safeObj(e)).filter(e => ['previous', 'next', 'submit'].includes(e.action as string)).map(e => ({ action: e.action as any, label: e.label as string, position: e.position as any, order: +(e.order as any) || 0 })).sort((a, b) => a.order - b.order);
//     const res: any[] = [];['previous', 'next', 'submit'].forEach((a, i) => { const b = safeObj(c[`${a}_button`]); if (Object.keys(b).length) res.push({ action: a, label: b.label, position: b.position, order: i + 1 }); }); return res;
// };
// export function mapFormSchemaV1ToBuilderFormData(schema: any): FormData {
//     const pages: FormPage[] = [...schema.pages].sort((a, b) => a.order - b.order).map((p, idx) => {
//         const rowMap: any = {}, colMap: any = {}; let maxR = -1;
//         p.fields.forEach((f: any) => { const r = Math.max(0, ~~f.rowIndex), c = Math.max(0, ~~f.colIndex); maxR = Math.max(maxR, r); colMap[r] = Math.max(colMap[r] || 1, ~~f.columnCount || 1); (rowMap[r] = rowMap[r] || []).push({ id: f.id, type: f.type, label: f.label, name: f.name, colIndex: c, conditions: f.conditions, properties: { ...safeObj(f.properties), validations: safeObj(f.validationRules) } }); });
//         const rows: FormRow[] = Array.from({ length: maxR + 1 }, (_, i) => ({ id: `${p.id}-r-${i}`, columns: colMap[i] || 1, fields: (rowMap[i] || []).sort((a: any, b: any) => a.colIndex - b.colIndex) }));
//         return { id: p.id || `${schema.formId}-p-${idx}`, title: p.title || `Page ${idx + 1}`, description: p.description, nextButtonText: p.nextButtonText, prevButtonText: p.prevButtonText, submitButtonText: p.submitButtonText, nextButtonPosition: p.nextButtonPosition, prevButtonPosition: p.prevButtonPosition, submitButtonPosition: p.submitButtonPosition, rows };
//     });
//     return { id: schema.formId, pages: pages.length ? pages : [{ id: 'p0', title: 'Page 1', rows: [] }] };
// }
// export function mapApiFormPagesToFormSchemaV1(formId: string, pages: ApiFormPage[]): any {
//     const sorted = [...pages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
//     return {
//         schemaVersion: 1, formId, pages: sorted.map((p, idx) => {
//             const acts = getActions((p as any).actions), isLast = idx === sorted.length - 1;
//             const sub = acts.find(a => a.action === 'submit'), nxt = acts.find(a => a.action === 'next'), prv = acts.find(a => a.action === 'previous');
//             const lay: any = {}; (Array.isArray((p as any).page_layout) ? (p as any).page_layout : []).forEach((l: any) => { if (l.row_index >= 0) lay[l.row_index] = Math.max(1, ~~l.column_count); });
//             return {
//                 id: p.id || `${formId}-p-${idx}`, title: p.title || `Page ${idx + 1}`, order: p.order ?? idx, description: (p as any).description,
//                 nextButtonText: (sorted.length === 1 || isLast ? sub : nxt)?.label, prevButtonText: prv?.label, submitButtonText: sub?.label,
//                 nextButtonPosition: (sorted.length === 1 || isLast ? sub : nxt)?.position, prevButtonPosition: prv?.position, submitButtonPosition: sub?.position,
//                 fields: (p.fields || []).map(f => {
//                     const r = ~~(f.position?.row_index || 0), c = ~~(f.position?.column_index || 0);
//                     return { id: f.id, type: f.type, label: f.label, name: f.name || toSnakeCaseName(f.label) || 'field', rowIndex: Math.max(0, r), colIndex: Math.max(0, c), columnCount: (~~(f.position?.column_count ?? 0) || lay[r] || 1) as number, conditions: (f as any).conditions, properties: { ...safeObj(normOptions(f.type, f.properties)) }, validationRules: normRules(f.type, f.validation_rules) };
//                 })
//             };
//         })
//     };
// }
// export const hydrateBuilderFormDataFromPages = async (id: string, p: any) => mapFormSchemaV1ToBuilderFormData(mapApiFormPagesToFormSchemaV1(id, p));

// export async function buildSavedFormFromApiPages({ formId, apiForm }: { formId: string, apiForm: any }) {
//     const curId = apiForm?.version_id || apiForm?.current_version_id || null, vArr = apiForm?.versions ?? [];
//     const curV = vArr.find((v: any) => v.version_id === curId), pubV = vArr.find((v: any) => v.status === 'published_and_active' || v.status === 'active'), disp = pubV || curV;
//     const versions = await Promise.all(vArr.map(async (v: any) => ({
//         version: v.version_number, name: apiForm?.title || '', description: apiForm?.description || '', isMultiPage: apiForm?.page_mode === 'multiple',
//         submitButtonText: apiForm?.submit_button_text || 'Submit', nextButtonText: apiForm?.next_button_text || 'Next', prevButtonText: apiForm?.prev_button_text || 'Previous',
//         formData: await hydrateBuilderFormDataFromPages(formId, v.pages || []), updatedAt: v.updated_at || v.published_at || apiForm?.updated_at || apiForm?.created_at || new Date().toISOString()
//     })));
//     const hydrated = await hydrateBuilderFormDataFromPages(formId, disp?.pages || apiForm?.pages || []);
//     return {
//         currentVersionId: curId,
//         savedForm: {
//             id: apiForm?.form_id || formId, name: apiForm?.title || '', description: apiForm?.description || '', isMultiPage: apiForm?.page_mode === 'multiple',
//             status: disp?.status || curV?.status || 'draft', formData: hydrated, createdAt: apiForm?.created_at || apiForm?.updated_at || new Date().toISOString(),
//             updatedAt: apiForm?.updated_at || apiForm?.created_at || new Date().toISOString(), version: disp?.version_number || curV?.version_number || 0,
//             published_active_version: apiForm?.published_active_version, creator_name: apiForm?.creator_name || 'System', versions
//         } as SavedForm
//     };
// }

// // --- Validation ---
// export type PreviewValidationError = { name: string; message: string; };
// const isBlank = (v: any) => v == null || (typeof v === 'string' && !v.trim());
// const normOpts = (o: any): string[] => Array.isArray(o) ? o.map((x: any) => typeof x === 'string' ? x : String(x?.value || x?.label || '')).filter(Boolean) : [];
// const getV = (v: any, c: string, s: string) => v[c] !== undefined ? v[c] : v[s];
// export function validatePreviewFormData(formData: FormData, vals: Record<string, unknown>, getFieldName: (f: FormField) => string): PreviewValidationError[] {
//     const errs: PreviewValidationError[] = [];
//     (formData.pages || []).forEach(p => (p.rows || []).forEach(r => r.fields.forEach(f => {
//         const name = getFieldName(f), val = vals[name], v = safeObj(f.properties?.validations), eff = getConditionEffects(f.conditions, vals);
//         if (!eff.visible) return;
//         const req = eff.requiredOverride ?? v.required === true, sV = coerceStr(val).trim(), digs = (s: string) => s.replace(/\D/g, '');
//         if (req && (f.type === 'checkbox' ? val !== true : isBlank(val))) return errs.push({ name, message: 'This field is required.' });
//         if (isBlank(val)) return;
//         if (typeof val === 'string') {
//             const minL = +getV(v, 'minLength', 'min_length'), maxL = +getV(v, 'maxLength', 'max_length'), exL = +getV(v, 'exactLength', 'exact_length');
//             if (isFinite(exL) && val.length !== exL) errs.push({ name, message: `Must be exactly ${exL} characters.` });
//             else if (isFinite(minL) && val.length < minL) errs.push({ name, message: `Must be at least ${minL} characters.` });
//             else if (isFinite(maxL) && val.length > maxL) errs.push({ name, message: `Must be at most ${maxL} characters.` });
//             if (v.pattern && typeof v.pattern === 'string') try { if (!new RegExp(v.pattern).test(val)) errs.push({ name, message: 'Invalid format.' }); } catch { }
//             const sw = getV(v, 'startsWith', 'starts_with'), ew = getV(v, 'endsWith', 'ends_with');
//             if (Array.isArray(sw) && !sw.some((p: string) => sV.startsWith(p))) errs.push({ name, message: `Must start with: ${sw.join(', ')}.` });
//             if (Array.isArray(ew) && !ew.some((s: string) => s.endsWith(s))) errs.push({ name, message: `Must end with: ${ew.join(', ')}.` });
//             if (v.lowercase && sV !== sV.toLowerCase()) errs.push({ name, message: 'Must be lowercase.' });
//             if (v.uppercase && sV !== sV.toUpperCase()) errs.push({ name, message: 'Must be uppercase.' });
//         }
//         if (f.type === 'number') {
//             const n = +(val as any); if (!isFinite(n)) return errs.push({ name, message: 'Must be a valid number.' });
//             if (v.min != null && n < +v.min) errs.push({ name, message: `Must be at least ${v.min}.` }); if (v.max != null && n > +v.max) errs.push({ name, message: `Must be at most ${v.max}.` });
//             const d = +(v.digits as any); if (isFinite(d) && digs(sV).length !== d) errs.push({ name, message: `Must have exactly ${d} digits.` });
//             const db = getV(v, 'digitsBetween', 'digits_between'); if (Array.isArray(db) && (digs(sV).length < +db[0] || digs(sV).length > +db[1])) errs.push({ name, message: `Must have between ${db[0]} and ${db[1]} digits.` });
//         }
//         if (f.type === 'tel') {
//             const minL = +getV(v, 'minLength', 'min_length'), maxL = +getV(v, 'maxLength', 'max_length'), exL = +getV(v, 'exactLength', 'exact_length'), dL = digs(sV).length;
//             if (isFinite(exL) && dL !== exL) errs.push({ name, message: `Must be exactly ${exL} digits.` }); else if (isFinite(minL) && dL < minL) errs.push({ name, message: `Must be at least ${minL} digits.` }); else if (isFinite(maxL) && dL > maxL) errs.push({ name, message: `Must be at most ${maxL} digits.` });
//         }
//         if (f.type === 'date') {
//             const minD = getV(v, 'minDate', 'min_date'), maxD = getV(v, 'maxDate', 'max_date'), d = new Date(sV);
//             if (isNaN(d.getTime())) errs.push({ name, message: 'Must be a valid date.' }); else if (minD && d < new Date(minD as string)) errs.push({ name, message: `Date must be on/after ${minD}.` }); else if (maxD && d > new Date(maxD as string)) errs.push({ name, message: `Date must be on/before ${maxD}.` });
//         }
//         if ((f.type === 'select' || f.type === 'radio') && !normOpts(f.properties?.options).includes(sV)) errs.push({ name, message: 'Please select a valid option.' });
//         if (f.type === 'checkbox') { if (v.accepted && val !== true) errs.push({ name, message: 'Must be accepted.' }); if (v.declined && val === true) errs.push({ name, message: 'Must be declined.' }); }
//         if (f.type === 'file') {
//             const files = Array.isArray(val) ? val : [], maxF = +getV(v, 'maxFiles', 'max_files'), maxS = +getV(v, 'maxFileSize', 'max_file_size'), all = getV(v, 'allowedFileTypes', 'allowed_file_types');
//             if (isFinite(maxF) && files.length > maxF) errs.push({ name, message: `Select up to ${maxF} file(s).` });
//             if (isFinite(maxS) && files.some((fl: any) => fl?.size > maxS * 1024 * 1024)) errs.push({ name, message: `Each file must be ≤ ${maxS} MB.` });
//             if (Array.isArray(all) && files.some((fl: any) => fl?.type && !all.includes(fl.type) && !all.includes('image/*'))) errs.push({ name, message: 'File type is not allowed.' });
//         }
//     }))); return errs;
// }
// export function applyPreviewErrors(form: UseFormReturn<FieldValues>, errs: PreviewValidationError[]) {
//     form.clearErrors(); errs.forEach(e => form.setError(e.name as Path<FieldValues>, { type: 'manual', message: e.message }));
// }
