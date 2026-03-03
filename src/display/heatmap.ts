import { toNumber, isNumeric, isNullish } from './utils';
import type { HeatmapRule, HeatmapResult } from './types';

/**
 * Evaluate heatmap rules against a value
 */
export function evaluateHeatmap(
  value: any,
  rules: HeatmapRule[],
  defaultColor: string = '',
  defaultBackgroundColor: string = ''
): HeatmapResult {
  const result: HeatmapResult = {
    color: defaultColor || null,
    backgroundColor: defaultBackgroundColor || null,
    label: null,
  };

  if (!rules || !Array.isArray(rules) || rules.length === 0) {
    return result;
  }

  // If value is not numeric, we can't apply number-based heatmap rules
  if (isNullish(value) || !isNumeric(value)) {
    return result;
  }

  const numValue = toNumber(value);

  for (const rule of rules) {
    if (matchesRule(numValue, rule)) {
      if (rule.color) {
        result.color = rule.color;
      }
      if (rule.backgroundColor) {
        result.backgroundColor = rule.backgroundColor;
      }
      if (rule.label !== undefined && rule.label !== null) {
        result.label = String(rule.label);
      }
      // First matching rule wins
      break;
    }
  }

  return result;
}

/**
 * Check if value matches a heatmap rule
 */
function matchesRule(value: number, rule: HeatmapRule): boolean {
  const hasMin = rule.min !== undefined && rule.min !== null;
  const hasMax = rule.max !== undefined && rule.max !== null;

  if (hasMin && hasMax) {
    return value >= rule.min! && value <= rule.max!;
  }

  if (hasMin && !hasMax) {
    return value >= rule.min!;
  }

  if (!hasMin && hasMax) {
    return value <= rule.max!;
  }

  // Rule has no bounds - matches all
  return true;
}

/**
 * Parse heatmap rules from JSON string or array
 */
export function parseHeatmapRules(input: any): HeatmapRule[] {
  if (!input) {
    return [];
  }

  // Already an array
  if (Array.isArray(input)) {
    return input.filter(isValidRule).map(normalizeRule);
  }

  // JSON string
  if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input);
      if (Array.isArray(parsed)) {
        return parsed.filter(isValidRule).map(normalizeRule);
      }
    } catch {
      return [];
    }
  }

  return [];
}

/**
 * Check if object is a valid heatmap rule
 */
function isValidRule(rule: any): boolean {
  if (!rule || typeof rule !== 'object') {
    return false;
  }

  // Must have at least one meaningful property
  return (
    rule.min !== undefined ||
    rule.max !== undefined ||
    rule.color !== undefined ||
    rule.backgroundColor !== undefined ||
    rule.label !== undefined
  );
}

/**
 * Normalize rule values
 */
function normalizeRule(rule: any): HeatmapRule {
  const normalized: HeatmapRule = {};

  if (rule.min !== undefined && rule.min !== null && rule.min !== '') {
    normalized.min = toNumber(rule.min);
  }

  if (rule.max !== undefined && rule.max !== null && rule.max !== '') {
    normalized.max = toNumber(rule.max);
  }

  if (rule.color) {
    normalized.color = String(rule.color);
  }

  if (rule.backgroundColor) {
    normalized.backgroundColor = String(rule.backgroundColor);
  }

  if (rule.label !== undefined && rule.label !== null) {
    normalized.label = String(rule.label);
  }

  return normalized;
}

/**
 * Generate CSS styles from heatmap result
 */
export function generateHeatmapStyles(heatmapResult: HeatmapResult): Record<string, string> {
  const styles: Record<string, string> = {};

  if (heatmapResult.color) {
    styles.color = heatmapResult.color;
  }

  if (heatmapResult.backgroundColor) {
    styles.backgroundColor = heatmapResult.backgroundColor;
    styles.padding = '2px 8px';
    styles.borderRadius = '4px';
  }

  return styles;
}
