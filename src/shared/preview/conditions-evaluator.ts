import type { ConditionAction, ConditionLogic, ConditionOperator, ConditionRule, FieldConditions } from './conditions-types';

export type ConditionEffects = {
  visible: boolean;
  readOnly: boolean;
  requiredOverride?: boolean;
};

function coerceToBoolean(v: unknown): boolean | null {
  if (v === true) return true;
  if (v === false) return false;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    if (s === 'true') return true;
    if (s === 'false') return false;
    if (s === 'yes' || s === 'y' || s === '1' || s === 'on') return true;
    if (s === 'no' || s === 'n' || s === '0' || s === 'off') return false;
  }
  if (typeof v === 'number') {
    if (v === 1) return true;
    if (v === 0) return false;
  }
  return null;
}

function coerceToNumber(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim().length > 0) {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function coerceToString(v: unknown): string {
  if (v == null) return '';
  return typeof v === 'string' ? v : String(v);
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function coerceToDateOnlyString(v: unknown): string | null {
  if (!v) return null;
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    return `${v.getFullYear()}-${pad2(v.getMonth() + 1)}-${pad2(v.getDate())}`;
  }
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (!s) return null;
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:\b|T| )/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const d = Number(dmy[1]);
    const m = Number(dmy[2]);
    const y = Number(dmy[3]);
    if (!Number.isFinite(d) || !Number.isFinite(m) || !Number.isFinite(y)) return null;
    if (y < 1000 || m < 1 || m > 12 || d < 1 || d > 31) return null;
    return `${y}-${pad2(m)}-${pad2(d)}`;
  }
  return null;
}

function compareAsDateOnly(actual: unknown, expected: unknown): number | null {
  const a = coerceToDateOnlyString(actual);
  const b = coerceToDateOnlyString(expected);
  if (!a || !b) return null;
  if (a === b) return 0;
  return a > b ? 1 : -1;
}

function valuesEqual(actual: unknown, expected: unknown): boolean {
  if (expected == null) return actual == null;

  if (typeof expected === 'boolean') {
    const a = coerceToBoolean(actual);
    return a === expected;
  }
  if (typeof expected === 'number') {
    const a = coerceToNumber(actual);
    return a === expected;
  }

  if (typeof expected === 'string') {
    const expectedDate = coerceToDateOnlyString(expected);
    if (expectedDate) {
      const actualDate = coerceToDateOnlyString(actual);
      if (actualDate) return actualDate === expectedDate;
    }

    const expectedBool = coerceToBoolean(expected);
    if (expectedBool !== null) {
      const actualBool = coerceToBoolean(actual);
      if (actualBool !== null) return actualBool === expectedBool;
    }
  }
  if (actual == null) return false;
  return coerceToString(actual) === coerceToString(expected);
}

function valuesStrictEqual(actual: unknown, expected: unknown): boolean {
  if (typeof expected !== typeof actual) return false;
  return actual === expected;
}

function normalizeExpectedList(expected: unknown): unknown[] {
  if (Array.isArray(expected)) return expected;
  if (expected == null) return [];
  if (typeof expected === 'string') {
    const s = expected.trim();
    if (!s) return [];
    if (s.includes(',') || s.includes('\n')) {
      return s
        .split(/[,\\n]/g)
        .map((x) => x.trim())
        .filter(Boolean);
    }
    return [s];
  }
  return [expected];
}

function evaluateLeafRule(rule: Extract<ConditionRule, { field: string }>, values: Record<string, unknown>): boolean {
  const fieldName = rule.field;
  const actual = fieldName ? values[fieldName] : undefined;
  const op = rule.operator as ConditionOperator;
  const expected = rule.value;

  switch (op) {
    case 'equals':
      return valuesEqual(actual, expected);
    case 'not_equals':
      return !valuesEqual(actual, expected);
    case 'strict_equals':
      return valuesStrictEqual(actual, expected);
    case 'strict_not_equals':
      return !valuesStrictEqual(actual, expected);
    case 'in': {
      const arr = normalizeExpectedList(expected);
      if (arr.length === 0) return false;
      return arr.some((x) => valuesEqual(actual, x));
    }
    case 'not_in': {
      const arr = normalizeExpectedList(expected);
      if (arr.length === 0) return true;
      return !arr.some((x) => valuesEqual(actual, x));
    }
    case 'greater_than': {
      const dateCmp = compareAsDateOnly(actual, expected);
      if (dateCmp != null) return dateCmp > 0;
      const a = coerceToNumber(actual);
      const b = coerceToNumber(expected);
      return a != null && b != null ? a > b : false;
    }
    case 'greater_or_equal': {
      const dateCmp = compareAsDateOnly(actual, expected);
      if (dateCmp != null) return dateCmp >= 0;
      const a = coerceToNumber(actual);
      const b = coerceToNumber(expected);
      return a != null && b != null ? a >= b : false;
    }
    case 'less_than': {
      const dateCmp = compareAsDateOnly(actual, expected);
      if (dateCmp != null) return dateCmp < 0;
      const a = coerceToNumber(actual);
      const b = coerceToNumber(expected);
      return a != null && b != null ? a < b : false;
    }
    case 'less_or_equal': {
      const dateCmp = compareAsDateOnly(actual, expected);
      if (dateCmp != null) return dateCmp <= 0;
      const a = coerceToNumber(actual);
      const b = coerceToNumber(expected);
      return a != null && b != null ? a <= b : false;
    }
    case 'contains': {
      const a = coerceToString(actual);
      const b = coerceToString(expected);
      return a && b ? a.includes(b) : false;
    }
    case 'not_contains': {
      const a = coerceToString(actual);
      const b = coerceToString(expected);
      return a && b ? !a.includes(b) : true;
    }
    case 'starts_with': {
      const a = coerceToString(actual);
      const b = coerceToString(expected);
      return a && b ? a.startsWith(b) : false;
    }
    case 'ends_with': {
      const a = coerceToString(actual);
      const b = coerceToString(expected);
      return a && b ? a.endsWith(b) : false;
    }
    case 'filled': {
      if (actual == null) return false;
      if (typeof actual === 'string') return actual.trim().length > 0;
      return true;
    }
    case 'empty': {
      if (actual == null) return true;
      if (typeof actual === 'string') return actual.trim().length === 0;
      return false;
    }
    case 'null':
      return actual == null || coerceToString(actual).toLowerCase() === 'null';
    case 'not_null':
      return !(actual == null || coerceToString(actual).toLowerCase() === 'null');
    case 'true':
      return coerceToBoolean(actual) === true;
    case 'false':
      return coerceToBoolean(actual) === false;
    case 'regex': {
      const a = coerceToString(actual);
      const pattern = coerceToString(expected);
      if (!a || !pattern) return false;
      try {
        const re = new RegExp(pattern);
        return re.test(a);
      } catch {
        return false;
      }
    }
    case 'not_regex': {
      const a = coerceToString(actual);
      const pattern = coerceToString(expected);
      if (!a || !pattern) return true;
      try {
        const re = new RegExp(pattern);
        return !re.test(a);
      } catch {
        return false;
      }
    }
    default:
      return false;
  }
}

function isRuleGroup(rule: ConditionRule): rule is Extract<ConditionRule, { logic: ConditionLogic; rules: ConditionRule[] }> {
  return !!rule && typeof rule === 'object' && 'rules' in rule;
}

function evaluateRulesGroup(rules: ConditionRule[], logic: ConditionLogic, values: Record<string, unknown>): boolean {
  if (!Array.isArray(rules) || rules.length === 0) return false;
  const results = rules.map((r) => {
    if (isRuleGroup(r)) {
      return evaluateRulesGroup(r.rules, r.logic, values);
    }
    return evaluateLeafRule(r as Extract<ConditionRule, { field: string }>, values);
  });

  if (logic === 'or') return results.some(Boolean);
  return results.every(Boolean);
}

export function shouldRenderFieldBasedOnConditions(conditions: unknown, values: Record<string, unknown>): boolean {
  return getConditionEffects(conditions, values).visible;
}

export function getConditionEffects(conditions: unknown, values: Record<string, unknown>): ConditionEffects {
  if (!conditions || typeof conditions !== 'object') {
    return { visible: true, readOnly: false };
  }
  if (Array.isArray(conditions)) {
    return { visible: true, readOnly: false };
  }

  const c = conditions as Partial<FieldConditions> & {
    action?: ConditionAction | 'enable' | 'disable';
    logic?: ConditionLogic;
    rules?: ConditionRule[];
  };

  const action = c.action as string | undefined;
  const logic = (c.logic ?? 'and') as ConditionLogic;
  const rules = Array.isArray(c.rules) ? c.rules : [];

  const matches = evaluateRulesGroup(rules, logic, values);

  if (action === 'hide') {
    return { visible: !matches, readOnly: false };
  }
  if (action === 'show') {
    return { visible: matches, readOnly: false };
  }
  if (action === 'read_only') {
    return { visible: true, readOnly: matches };
  }
  if (action === 'require') {
    return { visible: true, readOnly: false, requiredOverride: matches ? true : undefined };
  }
  if (action === 'optional') {
    return { visible: true, readOnly: false, requiredOverride: matches ? false : undefined };
  }

  return { visible: true, readOnly: false };
}
