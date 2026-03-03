import { toNumber, isNumeric } from '../utils';
import type { FormulaFunction } from '../types';

/**
 * Sum all arguments
 */
export const SUM: FormulaFunction = (...args: any[]): number => {
  const numbers = args.flat(Infinity).filter(isNumeric).map(toNumber);
  return numbers.reduce((acc, val) => acc + val, 0);
};

/**
 * Subtract second argument from first (or chain subtractions)
 */
export const SUBTRACT: FormulaFunction = (...args: any[]): number => {
  const numbers = args.map(toNumber);
  if (numbers.length === 0) return 0;
  if (numbers.length === 1) return numbers[0];
  return numbers.slice(1).reduce((acc, val) => acc - val, numbers[0]);
};

/**
 * Multiply all arguments
 */
export const MULTIPLY: FormulaFunction = (...args: any[]): number => {
  const numbers = args.flat(Infinity).filter(isNumeric).map(toNumber);
  if (numbers.length === 0) return 0;
  return numbers.reduce((acc, val) => acc * val, 1);
};

/**
 * Divide first argument by second (or chain divisions)
 */
export const DIVIDE: FormulaFunction = (...args: any[]): number => {
  const numbers = args.map(toNumber);
  if (numbers.length === 0) return 0;
  if (numbers.length === 1) return numbers[0];

  return numbers.slice(1).reduce((acc, val) => {
    if (val === 0) return 0;
    return acc / val;
  }, numbers[0]);
};

/**
 * Modulo operation
 */
export const MOD: FormulaFunction = (a: any, b: any): number => {
  const numA = toNumber(a);
  const numB = toNumber(b);
  if (numB === 0) return 0;
  return numA % numB;
};

/**
 * Power operation
 */
export const POWER: FormulaFunction = (base: any, exponent: any): number => {
  return Math.pow(toNumber(base), toNumber(exponent));
};

/**
 * Round to specified decimals
 */
export const ROUND: FormulaFunction = (value: any, decimals: any = 0): number => {
  const num = toNumber(value);
  const dec = Math.max(0, Math.min(10, Math.floor(toNumber(decimals))));
  const factor = Math.pow(10, dec);
  return Math.round(num * factor) / factor;
};

/**
 * Floor (round down)
 */
export const FLOOR: FormulaFunction = (value: any): number => {
  return Math.floor(toNumber(value));
};

/**
 * Ceil (round up)
 */
export const CEIL: FormulaFunction = (value: any): number => {
  return Math.ceil(toNumber(value));
};

/**
 * Truncate (remove decimals)
 */
export const TRUNC: FormulaFunction = (value: any): number => {
  return Math.trunc(toNumber(value));
};

/**
 * Average of all arguments
 */
export const AVG: FormulaFunction = (...args: any[]): number => {
  const numbers = args.flat(Infinity).filter(isNumeric).map(toNumber);
  if (numbers.length === 0) return 0;
  return numbers.reduce((acc, val) => acc + val, 0) / numbers.length;
};

/**
 * Minimum value
 */
export const MIN: FormulaFunction = (...args: any[]): number => {
  const numbers = args.flat(Infinity).filter(isNumeric).map(toNumber);
  if (numbers.length === 0) return 0;
  return Math.min(...numbers);
};

/**
 * Maximum value
 */
export const MAX: FormulaFunction = (...args: any[]): number => {
  const numbers = args.flat(Infinity).filter(isNumeric).map(toNumber);
  if (numbers.length === 0) return 0;
  return Math.max(...numbers);
};

/**
 * Absolute value
 */
export const ABS: FormulaFunction = (value: any): number => {
  return Math.abs(toNumber(value));
};

/**
 * Square root
 */
export const SQRT: FormulaFunction = (value: any): number => {
  const num = toNumber(value);
  return num < 0 ? 0 : Math.sqrt(num);
};

/**
 * Natural logarithm
 */
export const LOG: FormulaFunction = (value: any): number => {
  const num = toNumber(value);
  return num <= 0 ? 0 : Math.log(num);
};

/**
 * Base 10 logarithm
 */
export const LOG10: FormulaFunction = (value: any): number => {
  const num = toNumber(value);
  return num <= 0 ? 0 : Math.log10(num);
};

/**
 * Exponential (e^x)
 */
export const EXP: FormulaFunction = (value: any): number => {
  return Math.exp(toNumber(value));
};

export const mathFunctions = {
  SUM,
  SUBTRACT,
  MULTIPLY,
  DIVIDE,
  MOD,
  POWER,
  ROUND,
  FLOOR,
  CEIL,
  TRUNC,
  AVG,
  MIN,
  MAX,
  ABS,
  SQRT,
  LOG,
  LOG10,
  EXP,
};
