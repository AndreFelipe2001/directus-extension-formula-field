import { toNumber, isNullish, isNumeric } from '../utils';
import type { FormulaFunction } from '../types';

/**
 * If condition then value else other
 */
export const IF: FormulaFunction = (condition: any, thenValue: any, elseValue: any = ''): any => {
  return condition ? thenValue : elseValue;
};

/**
 * Multiple conditions (like Excel IFS)
 */
export const IFS: FormulaFunction = (...args: any[]): any => {
  for (let i = 0; i < args.length; i += 2) {
    const condition = args[i];
    const value = args[i + 1];
    if (condition) {
      return value;
    }
  }
  return '';
};

/**
 * Switch statement
 */
export const SWITCH: FormulaFunction = (expression: any, ...cases: any[]): any => {
  for (let i = 0; i < cases.length - 1; i += 2) {
    const caseValue = cases[i];
    const result = cases[i + 1];
    if (expression === caseValue) {
      return result;
    }
  }
  // Last value is default if odd number of cases
  if (cases.length % 2 === 1) {
    return cases[cases.length - 1];
  }
  return '';
};

/**
 * Logical AND
 */
export const AND: FormulaFunction = (...args: any[]): boolean => {
  return args.every(Boolean);
};

/**
 * Logical OR
 */
export const OR: FormulaFunction = (...args: any[]): boolean => {
  return args.some(Boolean);
};

/**
 * Logical NOT
 */
export const NOT: FormulaFunction = (value: any): boolean => {
  return !value;
};

/**
 * Equal comparison
 */
export const EQ: FormulaFunction = (a: any, b: any): boolean => {
  return a === b;
};

/**
 * Not equal comparison
 */
export const NEQ: FormulaFunction = (a: any, b: any): boolean => {
  return a !== b;
};

/**
 * Greater than
 */
export const GT: FormulaFunction = (a: any, b: any): boolean => {
  return toNumber(a) > toNumber(b);
};

/**
 * Greater than or equal
 */
export const GTE: FormulaFunction = (a: any, b: any): boolean => {
  return toNumber(a) >= toNumber(b);
};

/**
 * Less than
 */
export const LT: FormulaFunction = (a: any, b: any): boolean => {
  return toNumber(a) < toNumber(b);
};

/**
 * Less than or equal
 */
export const LTE: FormulaFunction = (a: any, b: any): boolean => {
  return toNumber(a) <= toNumber(b);
};

/**
 * Check if value is between min and max (inclusive)
 */
export const BETWEEN: FormulaFunction = (value: any, min: any, max: any): boolean => {
  const num = toNumber(value);
  const minNum = toNumber(min);
  const maxNum = toNumber(max);
  return num >= minNum && num <= maxNum;
};

/**
 * Check if value is null or undefined
 */
export const IS_NULL: FormulaFunction = (value: any): boolean => {
  return isNullish(value);
};

/**
 * Check if value is not null or undefined
 */
export const IS_NOT_NULL: FormulaFunction = (value: any): boolean => {
  return !isNullish(value);
};

/**
 * Return first non-null value
 */
export const COALESCE: FormulaFunction = (...args: any[]): any => {
  for (const arg of args) {
    if (!isNullish(arg)) {
      return arg;
    }
  }
  return null;
};

/**
 * Check if value is a number
 */
export const IS_NUMBER: FormulaFunction = (value: any): boolean => {
  return isNumeric(value);
};

/**
 * Check if value is a string
 */
export const IS_STRING: FormulaFunction = (value: any): boolean => {
  return typeof value === 'string';
};

/**
 * Check if value is a boolean
 */
export const IS_BOOLEAN: FormulaFunction = (value: any): boolean => {
  return typeof value === 'boolean';
};

/**
 * Check if value is an array
 */
export const IS_ARRAY: FormulaFunction = (value: any): boolean => {
  return Array.isArray(value);
};

export const logicFunctions = {
  IF,
  IFS,
  SWITCH,
  AND,
  OR,
  NOT,
  EQ,
  NEQ,
  GT,
  GTE,
  LT,
  LTE,
  BETWEEN,
  IS_NULL,
  IS_NOT_NULL,
  COALESCE,
  IS_NUMBER,
  IS_STRING,
  IS_BOOLEAN,
  IS_ARRAY,
};
