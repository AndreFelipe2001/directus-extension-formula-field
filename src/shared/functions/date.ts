import { parseDate, toNumber } from '../utils';
import type { FormulaFunction } from '../types';

/**
 * Get current date and time
 */
export const NOW: FormulaFunction = (): Date => {
  return new Date();
};

/**
 * Get today's date (midnight)
 */
export const TODAY: FormulaFunction = (): Date => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

/**
 * Create date from components
 */
export const DATE: FormulaFunction = (year: any, month: any, day: any): Date | null => {
  const y = toNumber(year);
  const m = toNumber(month) - 1; // JS months are 0-indexed
  const d = toNumber(day);
  const date = new Date(y, m, d);
  return isNaN(date.getTime()) ? null : date;
};

/**
 * Get year from date
 */
export const YEAR: FormulaFunction = (value: any): number => {
  const date = parseDate(value);
  return date ? date.getFullYear() : 0;
};

/**
 * Get month from date (1-12)
 */
export const MONTH: FormulaFunction = (value: any): number => {
  const date = parseDate(value);
  return date ? date.getMonth() + 1 : 0;
};

/**
 * Get day of month (1-31)
 */
export const DAY: FormulaFunction = (value: any): number => {
  const date = parseDate(value);
  return date ? date.getDate() : 0;
};

/**
 * Get day of week (0=Sunday, 6=Saturday)
 */
export const WEEKDAY: FormulaFunction = (value: any): number => {
  const date = parseDate(value);
  return date ? date.getDay() : 0;
};

/**
 * Get hour (0-23)
 */
export const HOUR: FormulaFunction = (value: any): number => {
  const date = parseDate(value);
  return date ? date.getHours() : 0;
};

/**
 * Get minute (0-59)
 */
export const MINUTE: FormulaFunction = (value: any): number => {
  const date = parseDate(value);
  return date ? date.getMinutes() : 0;
};

/**
 * Get second (0-59)
 */
export const SECOND: FormulaFunction = (value: any): number => {
  const date = parseDate(value);
  return date ? date.getSeconds() : 0;
};

/**
 * Add time to date
 */
export const DATE_ADD: FormulaFunction = (
  value: any,
  amount: any,
  unit: 'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds' = 'days'
): Date | null => {
  const date = parseDate(value);
  if (!date) return null;

  const result = new Date(date);
  const n = toNumber(amount);

  switch (unit) {
    case 'years':
      result.setFullYear(result.getFullYear() + n);
      break;
    case 'months':
      result.setMonth(result.getMonth() + n);
      break;
    case 'days':
      result.setDate(result.getDate() + n);
      break;
    case 'hours':
      result.setHours(result.getHours() + n);
      break;
    case 'minutes':
      result.setMinutes(result.getMinutes() + n);
      break;
    case 'seconds':
      result.setSeconds(result.getSeconds() + n);
      break;
  }

  return result;
};

/**
 * Calculate difference between dates
 */
export const DATE_DIFF: FormulaFunction = (
  date1: any,
  date2: any,
  unit: 'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds' = 'days'
): number => {
  const d1 = parseDate(date1);
  const d2 = parseDate(date2);

  if (!d1 || !d2) return 0;

  const diffMs = d2.getTime() - d1.getTime();

  switch (unit) {
    case 'years':
      return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25));
    case 'months':
      return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30.44));
    case 'days':
      return Math.floor(diffMs / (1000 * 60 * 60 * 24));
    case 'hours':
      return Math.floor(diffMs / (1000 * 60 * 60));
    case 'minutes':
      return Math.floor(diffMs / (1000 * 60));
    case 'seconds':
      return Math.floor(diffMs / 1000);
    default:
      return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }
};

/**
 * Format date with pattern
 */
export const DATE_FORMAT: FormulaFunction = (value: any, pattern: string = 'YYYY-MM-DD'): string => {
  const date = parseDate(value);
  if (!date) return '';

  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  return pattern
    .replace('YYYY', String(year))
    .replace('YY', String(year).slice(-2))
    .replace('MM', String(month).padStart(2, '0'))
    .replace('M', String(month))
    .replace('DD', String(day).padStart(2, '0'))
    .replace('D', String(day))
    .replace('HH', String(hours).padStart(2, '0'))
    .replace('H', String(hours))
    .replace('mm', String(minutes).padStart(2, '0'))
    .replace('m', String(minutes))
    .replace('ss', String(seconds).padStart(2, '0'))
    .replace('s', String(seconds));
};

/**
 * Convert date to ISO string
 */
export const DATE_ISO: FormulaFunction = (value: any): string => {
  const date = parseDate(value);
  return date ? date.toISOString() : '';
};

/**
 * Format time only
 */
export const TIME_FORMAT: FormulaFunction = (value: any, pattern: string = 'HH:mm:ss'): string => {
  const date = parseDate(value);
  if (!date) return '';

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  return pattern
    .replace('HH', String(hours).padStart(2, '0'))
    .replace('H', String(hours))
    .replace('mm', String(minutes).padStart(2, '0'))
    .replace('m', String(minutes))
    .replace('ss', String(seconds).padStart(2, '0'))
    .replace('s', String(seconds));
};

/**
 * Format datetime
 */
export const DATETIME_FORMAT: FormulaFunction = (
  value: any,
  pattern: string = 'YYYY-MM-DD HH:mm:ss'
): string => {
  return DATE_FORMAT(value, pattern);
};

export const dateFunctions = {
  NOW,
  TODAY,
  DATE,
  YEAR,
  MONTH,
  DAY,
  WEEKDAY,
  HOUR,
  MINUTE,
  SECOND,
  DATE_ADD,
  DATE_DIFF,
  DATE_FORMAT,
  DATE_ISO,
  TIME_FORMAT,
  DATETIME_FORMAT,
};
