import { slugify, capitalize } from '../utils';
import type { FormulaFunction } from '../types';

/**
 * Concatenate strings
 */
export const CONCAT: FormulaFunction = (...args: any[]): string => {
  return args.map(arg => (arg === null || arg === undefined ? '' : String(arg))).join('');
};

/**
 * Join with separator
 */
export const JOIN: FormulaFunction = (separator: any, ...args: any[]): string => {
  const sep = String(separator ?? '');
  const items = args
    .flat(Infinity)
    .filter(item => item !== null && item !== undefined)
    .map(String);
  return items.join(sep);
};

/**
 * Convert to uppercase
 */
export const UPPER: FormulaFunction = (value: any): string => {
  return String(value ?? '').toUpperCase();
};

/**
 * Convert to lowercase
 */
export const LOWER: FormulaFunction = (value: any): string => {
  return String(value ?? '').toLowerCase();
};

/**
 * Capitalize each word
 */
export const CAPITALIZE: FormulaFunction = (value: any): string => {
  return capitalize(String(value ?? ''));
};

/**
 * Trim whitespace
 */
export const TRIM: FormulaFunction = (value: any): string => {
  return String(value ?? '').trim();
};

/**
 * Get left characters
 */
export const LEFT: FormulaFunction = (value: any, count: any): string => {
  const str = String(value ?? '');
  const n = Math.max(0, Math.floor(Number(count) || 0));
  return str.slice(0, n);
};

/**
 * Get right characters
 */
export const RIGHT: FormulaFunction = (value: any, count: any): string => {
  const str = String(value ?? '');
  const n = Math.max(0, Math.floor(Number(count) || 0));
  if (n === 0) return '';
  return str.slice(-n);
};

/**
 * Get middle characters (like Excel MID)
 */
export const MID: FormulaFunction = (value: any, start: any, count: any): string => {
  const str = String(value ?? '');
  const s = Math.max(0, Math.floor(Number(start) || 0));
  const n = Math.max(0, Math.floor(Number(count) || 0));
  return str.slice(s, s + n);
};

/**
 * Get string length
 */
export const LEN: FormulaFunction = (value: any): number => {
  return String(value ?? '').length;
};

/**
 * Replace substring
 */
export const REPLACE: FormulaFunction = (value: any, search: any, replacement: any): string => {
  const str = String(value ?? '');
  const searchStr = String(search ?? '');
  const replaceStr = String(replacement ?? '');
  return str.split(searchStr).join(replaceStr);
};

/**
 * Split string into array
 */
export const SPLIT: FormulaFunction = (value: any, separator: any): string[] => {
  const str = String(value ?? '');
  const sep = String(separator ?? ',');
  return str.split(sep);
};

/**
 * Convert to URL-safe slug
 */
export const SLUG: FormulaFunction = (value: any): string => {
  return slugify(String(value ?? ''));
};

/**
 * Pad start of string
 */
export const PAD_START: FormulaFunction = (value: any, length: any, padChar: any): string => {
  const str = String(value ?? '');
  const len = Math.max(0, Math.floor(Number(length) || 0));
  const pad = String(padChar ?? ' ').charAt(0) || ' ';
  return str.padStart(len, pad);
};

/**
 * Pad end of string
 */
export const PAD_END: FormulaFunction = (value: any, length: any, padChar: any): string => {
  const str = String(value ?? '');
  const len = Math.max(0, Math.floor(Number(length) || 0));
  const pad = String(padChar ?? ' ').charAt(0) || ' ';
  return str.padEnd(len, pad);
};

/**
 * Repeat string
 */
export const REPEAT: FormulaFunction = (value: any, count: any): string => {
  const str = String(value ?? '');
  const n = Math.max(0, Math.min(1000, Math.floor(Number(count) || 0)));
  return str.repeat(n);
};

/**
 * Check if string contains substring
 */
export const CONTAINS: FormulaFunction = (value: any, search: any): boolean => {
  const str = String(value ?? '').toLowerCase();
  const searchStr = String(search ?? '').toLowerCase();
  return str.includes(searchStr);
};

/**
 * Check if string starts with substring
 */
export const STARTS_WITH: FormulaFunction = (value: any, search: any): boolean => {
  const str = String(value ?? '');
  const searchStr = String(search ?? '');
  return str.startsWith(searchStr);
};

/**
 * Check if string ends with substring
 */
export const ENDS_WITH: FormulaFunction = (value: any, search: any): boolean => {
  const str = String(value ?? '');
  const searchStr = String(search ?? '');
  return str.endsWith(searchStr);
};

export const textFunctions = {
  CONCAT,
  JOIN,
  UPPER,
  LOWER,
  CAPITALIZE,
  TRIM,
  LEFT,
  RIGHT,
  MID,
  LEN,
  REPLACE,
  SPLIT,
  SLUG,
  PAD_START,
  PAD_END,
  REPEAT,
  CONTAINS,
  STARTS_WITH,
  ENDS_WITH,
};
