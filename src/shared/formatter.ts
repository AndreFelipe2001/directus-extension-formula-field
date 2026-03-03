import { toNumber, isNumeric, isNullish, parseDate } from './utils';
import type { FormatOptions } from './types';

/**
 * Format a value according to options
 */
export function formatValue(value: any, options: FormatOptions): string {
  // Handle null/undefined
  if (isNullish(value)) {
    return options.nullDisplay || '--';
  }

  let formatted: string;

  switch (options.outputFormat) {
    case 'number':
      formatted = formatNumber(value, options);
      break;
    case 'currency':
      formatted = formatCurrency(value, options);
      break;
    case 'percent':
      formatted = formatPercent(value, options);
      break;
    case 'date':
      formatted = formatDate(value, options);
      break;
    case 'text':
    default:
      formatted = formatText(value);
      break;
  }

  // Apply prefix and suffix
  if (formatted && formatted !== options.nullDisplay) {
    const prefix = options.prefix || '';
    const suffix = options.suffix || '';
    formatted = `${prefix}${formatted}${suffix}`;
  }

  return formatted;
}

/**
 * Format as number
 */
function formatNumber(value: any, options: FormatOptions): string {
  if (!isNumeric(value)) {
    return options.nullDisplay || '--';
  }

  const num = toNumber(value);
  const decimals = Math.max(0, Math.min(10, options.decimals ?? 2));
  const locale = options.locale || 'en-US';

  try {
    const formatOptions: Intl.NumberFormatOptions = {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: options.thousandsSeparator !== false,
    };

    return new Intl.NumberFormat(locale, formatOptions).format(num);
  } catch {
    return num.toFixed(decimals);
  }
}

/**
 * Format as currency
 */
function formatCurrency(value: any, options: FormatOptions): string {
  if (!isNumeric(value)) {
    return options.nullDisplay || '--';
  }

  const num = toNumber(value);
  const decimals = Math.max(0, Math.min(10, options.decimals ?? 2));
  const locale = options.locale || 'en-US';
  const symbol = options.currencySymbol || '$';
  const position = options.currencyPosition || 'before';

  // Format the number part
  let numberPart: string;
  try {
    const formatOptions: Intl.NumberFormatOptions = {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: options.thousandsSeparator !== false,
    };

    numberPart = new Intl.NumberFormat(locale, formatOptions).format(Math.abs(num));
  } catch {
    numberPart = Math.abs(num).toFixed(decimals);
  }

  // Add sign for negative numbers
  const sign = num < 0 ? '-' : '';

  // Combine based on position
  if (position === 'after') {
    return `${sign}${numberPart} ${symbol}`;
  } else {
    return `${sign}${symbol}${numberPart}`;
  }
}

/**
 * Format as percentage
 */
function formatPercent(value: any, options: FormatOptions): string {
  if (!isNumeric(value)) {
    return options.nullDisplay || '--';
  }

  const num = toNumber(value);
  const decimals = Math.max(0, Math.min(10, options.decimals ?? 0));
  const locale = options.locale || 'en-US';

  try {
    const formatOptions: Intl.NumberFormatOptions = {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    };

    return new Intl.NumberFormat(locale, formatOptions).format(num);
  } catch {
    return `${(num * 100).toFixed(decimals)}%`;
  }
}

/**
 * Format as date
 */
function formatDate(value: any, options: FormatOptions): string {
  const date = parseDate(value);
  if (!date) {
    return options.nullDisplay || '--';
  }

  const locale = options.locale || 'en-US';

  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

/**
 * Format as text
 */
function formatText(value: any): string {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }

  return String(value);
}

/**
 * Get default format options
 */
export function getDefaultFormatOptions(): FormatOptions {
  return {
    outputFormat: 'text',
    decimals: 2,
    currencySymbol: '$',
    currencyPosition: 'before',
    locale: 'en-US',
    thousandsSeparator: true,
    prefix: '',
    suffix: '',
    nullDisplay: '--',
  };
}
