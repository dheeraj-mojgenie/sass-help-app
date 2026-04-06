/**
 * `FormDatePicker` portals react-date-picker into `document.body` (see `data-cp-date-picker-portal` in FormDatePicker).
 * Radix dismissable layers only treat the React subtree of the layer as "inside"; portaled UI is considered outside,
 * so pointer/focus on calendar nav (e.g. `»`) would dismiss Dialog/Sheet/Popover unless prevented.
 */
export function preventRadixDismissIfEventTargetsDatePickerPortal(event: {
  preventDefault: () => void;
  target: EventTarget | null;
  detail?: { originalEvent?: Event };
}): void {
  const fromDetail = event.detail?.originalEvent?.target;
  const t = (fromDetail ?? event.target) as EventTarget | null;
  if (t instanceof Element && t.closest('[data-cp-date-picker-portal]')) {
    event.preventDefault();
  }
}
