import { toNumber, isNumeric, isNullish } from '../utils';
import type { FormulaFunction } from '../types';

/**
 * Format number with options
 */
export const FORMAT_NUMBER: FormulaFunction = (
  value: any,
  decimals: any = 2,
  locale: any = 'en-US'
): string => {
  if (isNullish(value) || !isNumeric(value)) return '';

  const num = toNumber(value);
  const dec = Math.max(0, Math.min(10, Math.floor(toNumber(decimals))));
  const loc = String(locale || 'en-US');

  try {
    return new Intl.NumberFormat(loc, {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    }).format(num);
  } catch {
    return num.toFixed(dec);
  }
};

/**
 * Format as currency
 */
export const FORMAT_CURRENCY: FormulaFunction = (
  value: any,
  currency: any = 'USD',
  locale: any = 'en-US'
): string => {
  if (isNullish(value) || !isNumeric(value)) return '';

  const num = toNumber(value);
  const cur = String(currency || 'USD');
  const loc = String(locale || 'en-US');

  try {
    return new Intl.NumberFormat(loc, {
      style: 'currency',
      currency: cur,
    }).format(num);
  } catch {
    return `${cur} ${num.toFixed(2)}`;
  }
};

/**
 * Format as percentage
 */
export const FORMAT_PERCENT: FormulaFunction = (
  value: any,
  decimals: any = 0,
  locale: any = 'en-US'
): string => {
  if (isNullish(value) || !isNumeric(value)) return '';

  const num = toNumber(value);
  const dec = Math.max(0, Math.min(10, Math.floor(toNumber(decimals))));
  const loc = String(locale || 'en-US');

  try {
    return new Intl.NumberFormat(loc, {
      style: 'percent',
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    }).format(num);
  } catch {
    return `${(num * 100).toFixed(dec)}%`;
  }
};

/**
 * Convert to integer
 */
export const TO_INT: FormulaFunction = (value: any): number => {
  return Math.floor(toNumber(value));
};

/**
 * Convert to float
 */
export const TO_FLOAT: FormulaFunction = (value: any): number => {
  return toNumber(value);
};

/**
 * Convert to string
 */
export const TO_STRING: FormulaFunction = (value: any): string => {
  if (isNullish(value)) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

/**
 * Convert to boolean
 */
export const TO_BOOLEAN: FormulaFunction = (value: any): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const lower = value.toLowerCase().trim();
    return lower === 'true' || lower === '1' || lower === 'yes' || lower === 'si';
  }
  return Boolean(value);
};

/**
 * Convert to JSON string
 */
export const TO_JSON: FormulaFunction = (value: any): string => {
  try {
    return JSON.stringify(value);
  } catch {
    return '';
  }
};

/**
 * Parse JSON string
 */
export const FROM_JSON: FormulaFunction = (value: any): any => {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const formatFunctions = {
  FORMAT_NUMBER,
  FORMAT_CURRENCY,
  FORMAT_PERCENT,
  TO_INT,
  TO_FLOAT,
  TO_STRING,
  TO_BOOLEAN,
  TO_JSON,
  FROM_JSON,
};
