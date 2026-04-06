import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Control, ControllerRenderProps, ControllerFieldState, FieldValues, Path } from 'react-hook-form';
import DatePicker from 'react-date-picker';
import { HelpCircle, CalendarDays } from 'lucide-react';
import type { CalendarProps as ReactCalendarProps } from 'react-calendar';
import 'react-date-picker/dist/DatePicker.css';
import 'react-calendar/dist/Calendar.css';
import '@/shared/fields/styles/react-date-picker.css';

import { cn } from '@/shared/lib/utils';
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/shared/fields/ui/form';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/fields/ui/tooltip';

type Value = Date | null;
type AllowedDates = 'past' | 'future' | 'all';

interface FormDatePickerBaseProps<TFieldValues extends FieldValues> {
  formControl: Control<TFieldValues>;
  formName: Path<TFieldValues>;
  label?: string;
  placeholder?: string;
  description?: string;
  required?: boolean;
  tooltip?: string | React.ReactNode;
  className?: string;
  disabled?: boolean;
  allowedDates?: AllowedDates;
  minDate?: Date;
  maxDate?: Date;
}

interface FormDatePickerSingleProps<TFieldValues extends FieldValues> extends FormDatePickerBaseProps<TFieldValues> {
  mode?: 'single';
}
type FormDatePickerProps<TFieldValues extends FieldValues> = FormDatePickerSingleProps<TFieldValues>;

const _isBrowser = typeof window !== 'undefined';

/** Returns current visual-viewport dimensions with fallbacks for older WebViews. */
function getViewportSize(): { vw: number; vh: number } {
  if (!_isBrowser) return { vw: 0, vh: 0 };
  const doc = document.documentElement;
  const vv = window.visualViewport;
  return {
    vw: vv?.width ?? window.innerWidth ?? doc?.clientWidth ?? 0,
    vh: vv?.height ?? window.innerHeight ?? doc?.clientHeight ?? 0,
  };
}

// Resolve once, reuse everywhere.
const _raf: (cb: FrameRequestCallback) => number = _isBrowser
  ? (window.requestAnimationFrame?.bind(window) ??
    (window as Window & { webkitRequestAnimationFrame?: typeof requestAnimationFrame }).webkitRequestAnimationFrame?.bind(window) ??
    ((cb: FrameRequestCallback) => window.setTimeout(() => cb(Date.now()), 16) as unknown as number))
  : (cb) => setTimeout(() => cb(0), 16) as unknown as number;

const _caf: (id: number) => void = _isBrowser
  ? (window.cancelAnimationFrame?.bind(window) ??
    (window as Window & { webkitCancelAnimationFrame?: typeof cancelAnimationFrame }).webkitCancelAnimationFrame?.bind(window) ??
    ((id: number) => clearTimeout(id)))
  : (id) => clearTimeout(id);

/** Positions the portal container at the top-left corner with zero footprint. */
function applyPortalLayerStyles(el: HTMLDivElement): void {
  const s = el.style;
  s.position = 'fixed';
  s.top = '0';
  s.left = '0';
  s.width = '0';
  s.height = '0';
  s.margin = '0';
  s.padding = '0';
  s.border = 'none';
  s.zIndex = '150';
  el.style.setProperty('-webkit-tap-highlight-color', 'transparent');
}

function isValidDate(d: unknown): d is Date {
  return d instanceof Date && !Number.isNaN(d.getTime());
}

// FIX #6 — anchor regex with $ to reject trailing garbage like "2024-01-01junk".
function parseDateValue(value: unknown): Date | null {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  // Anchored at both ends — rejects "2024-01-01garbage".
  const dateMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateMatch) {
    const [, year, month, day] = dateMatch;
    const parsed = new Date(Number(year), Number(month) - 1, Number(day));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  // Fallback for other ISO-like strings.
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function usePositionedDatePickerPortal(rootRef: React.RefObject<HTMLDivElement | null>, calendarOpen: boolean) {
  const portalRef = useRef<HTMLDivElement | null>(null);

  // Create the portal once on mount.
  useEffect(() => {
    if (typeof document === 'undefined' || !document.body) return;

    let el: HTMLDivElement | undefined;
    try {
      el = document.createElement('div');
      el.setAttribute('data-cp-date-picker-portal', '');
      applyPortalLayerStyles(el);
      document.body.appendChild(el);
      portalRef.current = el;
    } catch {
      // DOM not available (SSR edge case).
      return;
    }

    return () => {
      try {
        if (el?.isConnected) el.remove();
      } catch {
        // Already detached (iframe teardown etc.).
      }
      portalRef.current = null;
    };
  }, []);

  const syncPosition = useCallback(() => {
    if (!_isBrowser) return;

    const portal = portalRef.current;
    const root = rootRef.current;
    if (!portal?.isConnected || !root?.isConnected) return;

    // Query by our owned attribute first; fall back to library class.
    let cal: HTMLElement | null = null;
    try {
      cal =
        (portal.querySelector('[data-cp-calendar-open]') as HTMLElement | null) ??
        (portal.querySelector('.react-date-picker__calendar--open') as HTMLElement | null);
    } catch {
      return;
    }
    if (!cal?.isConnected) return;

    let rect: DOMRect;
    try {
      rect = root.getBoundingClientRect();
    } catch {
      return;
    }

    const fieldWidth = Math.max(0, rect.width);
    if (!Number.isFinite(fieldWidth)) return;

    const gap = 4;
    const pad = 8;
    const { vw, vh } = getViewportSize();
    if (!Number.isFinite(vw) || !Number.isFinite(vh)) return;

    try {
      cal.style.boxSizing = 'border-box';
      cal.style.width = `${fieldWidth}px`;
      cal.style.maxWidth = `${fieldWidth}px`;
      cal.style.minWidth = '0';
      cal.style.position = 'absolute';
      cal.style.pointerEvents = 'auto';

      let left = rect.left;
      let top = rect.bottom + gap;
      cal.style.left = `${left}px`;
      cal.style.top = `${top}px`;

      const calRect = cal.getBoundingClientRect();
      if (calRect.right > vw - pad) {
        left = Math.max(pad, rect.left - (calRect.right - (vw - pad)));
      }
      if (left < pad) left = pad;
      cal.style.left = `${left}px`;
      const calRect2 = cal.getBoundingClientRect();
      if (calRect2.bottom > vh - pad) {
        const above = rect.top - calRect2.height - gap;
        if (above >= pad) top = above;
      }
      cal.style.top = `${top}px`;
    } catch {
      // ignore
    }
  }, [rootRef]);

  useLayoutEffect(() => {
    if (!calendarOpen) return;
    let outerId = 0;
    let innerId = 0;

    outerId = _raf(() => {
      innerId = _raf(() => {
        innerId = 0;
        syncPosition();
      });
      outerId = 0;
    });

    return () => {
      if (outerId) _caf(outerId);
      if (innerId) _caf(innerId);
    };
  }, [calendarOpen, syncPosition]);

  const syncRef = useRef(syncPosition);
  useEffect(() => {
    syncRef.current = syncPosition;
  }, [syncPosition]);

  useEffect(() => {
    if (!calendarOpen) return;

    syncPosition();

    let roFrame = 0;
    const scheduleSync = () => {
      if (roFrame) _caf(roFrame);
      roFrame = _raf(() => {
        roFrame = 0;
        syncRef.current();
      });
    };

    // Stable wrapper — same reference for add/remove.
    const onScrollOrResize = () => {
      try {
        syncRef.current();
      } catch {
        // No-op: layout not yet ready.
      }
    };

    let ro: ResizeObserver | null = null;
    try {
      if (typeof ResizeObserver !== 'undefined' && rootRef.current?.isConnected) {
        ro = new ResizeObserver(scheduleSync);
        ro.observe(rootRef.current);
      }
    } catch {
      ro = null;
    }

    const scrollOpts: AddEventListenerOptions = { capture: true, passive: true };
    const resizeOpts: AddEventListenerOptions = { passive: true };
    window.addEventListener('scroll', onScrollOrResize, scrollOpts);
    window.addEventListener('resize', onScrollOrResize, resizeOpts);

    const vv = window.visualViewport;
    vv?.addEventListener('resize', onScrollOrResize);
    vv?.addEventListener('scroll', onScrollOrResize);

    return () => {
      if (roFrame) _caf(roFrame);
      try {
        ro?.disconnect();
      } catch {
        /* ignore */
      }
      window.removeEventListener('scroll', onScrollOrResize, scrollOpts);
      window.removeEventListener('resize', onScrollOrResize, resizeOpts);
      vv?.removeEventListener('resize', onScrollOrResize);
      vv?.removeEventListener('scroll', onScrollOrResize);
    };
  }, [calendarOpen, syncPosition, rootRef]);
  return portalRef;
}

interface SinglePickerInnerProps<TFieldValues extends FieldValues> {
  field: ControllerRenderProps<TFieldValues, Path<TFieldValues>>;
  fieldState: ControllerFieldState;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
}

function SinglePickerInner<TFieldValues extends FieldValues>({
  field,
  fieldState,
  minDate,
  maxDate,
  disabled,
}: SinglePickerInnerProps<TFieldValues>) {
  const selectedDate: Value = useMemo(() => parseDateValue(field.value), [field.value]);

  const [activeStartDate, setActiveStartDate] = useState<Date>(() => selectedDate ?? new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const portalRef = usePositionedDatePickerPortal(rootRef, calendarOpen);
  const selectedTime = selectedDate?.getTime() ?? null;
  useEffect(() => {
    if (selectedTime == null || !Number.isFinite(selectedTime)) {
      setActiveStartDate(new Date());
      return;
    }
    const next = new Date(selectedTime);
    if (!isValidDate(next)) return;
    setActiveStartDate((prev) => (isValidDate(prev) && prev.getTime() === next.getTime() ? prev : next));
  }, [selectedTime]);

  const safeMinDate = isValidDate(minDate) ? minDate : undefined;
  const safeMaxDate = isValidDate(maxDate) ? maxDate : undefined;

  const calendarProps = useMemo(
    (): Partial<ReactCalendarProps> => ({
      showFixedNumberOfWeeks: true,
      activeStartDate,
      onActiveStartDateChange: ({ activeStartDate: next }: { activeStartDate?: Date | null }) => {
        try {
          const d = next ?? new Date();
          if (isValidDate(d)) setActiveStartDate(d);
        } catch {
          // Invalid calendar navigation state — ignore.
        }
      },
    }),
    [activeStartDate],
  );

  const handleChange = useCallback(
    (value: Value | [Value, Value]) => {
      try {
        const date = Array.isArray(value) ? value[0] : value;
        if (isValidDate(date)) {
          const y = date.getFullYear();
          const m = String(date.getMonth() + 1).padStart(2, '0');
          const d = String(date.getDate()).padStart(2, '0');
          field.onChange(`${y}-${m}-${d}`);
          return;
        }
        field.onChange('');
      } catch {
        try {
          field.onChange('');
        } catch {
          /* form may be unmounted */
        }
      }
    },
    [field],
  );

  const onCalendarOpen = useCallback(() => setCalendarOpen(true), []);
  const onCalendarClose = useCallback(() => setCalendarOpen(false), []);

  return (
    <div ref={rootRef} className="w-full min-w-0">
      <DatePicker
        onChange={handleChange}
        value={selectedDate}
        format="dd/MM/yyyy"
        dayPlaceholder="DD"
        monthPlaceholder="MM"
        yearPlaceholder="YYYY"
        minDate={safeMinDate}
        maxDate={safeMaxDate}
        disabled={disabled}
        clearIcon={selectedDate ? undefined : null}
        calendarIcon={<CalendarDays className="h-4 w-4" />}
        showLeadingZeros
        portalContainer={portalRef.current ?? undefined}
        onCalendarOpen={onCalendarOpen}
        onCalendarClose={onCalendarClose}
        calendarProps={calendarProps}
        className={cn('react-date-picker-field', fieldState.error && 'react-date-picker-field--error')}
      />
    </div>
  );
}

function FieldLabel({ label, required, tooltip }: { label?: string; required?: boolean; tooltip?: string | React.ReactNode }) {
  if (!label) return null;
  return (
    <div className="flex items-center gap-2">
      <FormLabel className="text-sm font-medium whitespace-nowrap">
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </FormLabel>
      {tooltip && (
        <Tooltip>
          <TooltipTrigger asChild>
            <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
          </TooltipTrigger>
          <TooltipContent side="right" className="font-thin">
            {typeof tooltip === 'string' ? <p>{tooltip}</p> : tooltip}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}

export function FormDatePicker<TFieldValues extends FieldValues>(props: FormDatePickerProps<TFieldValues>) {
  const {
    formControl,
    formName,
    label,
    description,
    required = false,
    tooltip,
    className,
    disabled = false,
    allowedDates = 'all',
    minDate: minDateProp,
    maxDate: maxDateProp,
  } = props;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const minDate = minDateProp ?? (allowedDates === 'future' ? tomorrow : undefined);
  const maxDate = maxDateProp ?? (allowedDates === 'past' ? today : undefined);

  // ── Single mode ─────────────────────────────
  return (
    <FormField
      control={formControl}
      name={formName}
      render={({ field, fieldState }) => (
        <FormItem className={cn('flex flex-col', className)}>
          <FieldLabel label={label} required={required} tooltip={tooltip} />
          <FormControl>
            <SinglePickerInner field={field} fieldState={fieldState} minDate={minDate} maxDate={maxDate} disabled={disabled} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
