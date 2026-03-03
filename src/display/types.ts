export interface HeatmapRule {
  min?: number;
  max?: number;
  color?: string;
  backgroundColor?: string;
  label?: string;
}

export interface HeatmapResult {
  color: string | null;
  backgroundColor: string | null;
  label: string | null;
}

export interface FormatOptions {
  outputFormat: 'number' | 'currency' | 'percent' | 'date' | 'text';
  decimals: number;
  currencySymbol: string;
  currencyPosition: 'before' | 'after';
  locale: string;
  thousandsSeparator: boolean;
  prefix: string;
  suffix: string;
  nullDisplay: string;
}

export interface DisplayOptions extends FormatOptions {
  formula: string;
  heatmapEnabled: boolean;
  heatmapRules: HeatmapRule[];
  defaultColor: string;
  defaultBackgroundColor: string;
  debugMode: boolean;
}

export type FormulaFunction = (...args: any[]) => any;

export interface FunctionRegistry {
  [name: string]: FormulaFunction;
}

export interface Token {
  type: 'number' | 'string' | 'field' | 'function' | 'operator' | 'paren' | 'comma' | 'boolean';
  value: string | number | boolean;
  raw?: string;
}

export interface ParsedFormula {
  tokens: Token[];
  fields: string[];
}

export interface EvaluationContext {
  item: Record<string, any>;
  functions: FunctionRegistry;
  debug?: boolean;
}
