export type ConditionLogic = 'and' | 'or';

export type ConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'strict_equals'
  | 'strict_not_equals'
  | 'in'
  | 'not_in'
  | 'greater_than'
  | 'greater_or_equal'
  | 'less_than'
  | 'less_or_equal'
  | 'contains'
  | 'not_contains'
  | 'starts_with'
  | 'ends_with'
  | 'filled'
  | 'empty'
  | 'null'
  | 'not_null'
  | 'true'
  | 'false'
  | 'regex'
  | 'not_regex';

export type ConditionAction = 'hide' | 'show' | 'read_only' | 'require' | 'optional';

export type ConditionRule =
  | {
    field: string;
    operator: ConditionOperator;
    value?: unknown;
  }
  | {
    logic: ConditionLogic;
    rules: ConditionRule[];
  };

export type FieldConditions = {
  action: ConditionAction;
  logic: ConditionLogic;
  rules: ConditionRule[];
};

