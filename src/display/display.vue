<template>
  <div class="formula-display" :style="containerStyles">
    <span v-if="hasError" class="error-indicator" :title="errorMessage">
      <v-icon name="error" small />
    </span>
    <span class="formula-value">{{ displayValue }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { evaluateFormula } from './formula-parser';
import { formatValue, getDefaultFormatOptions } from './formatter';
import { evaluateHeatmap, parseHeatmapRules, generateHeatmapStyles } from './heatmap';
import type { FormatOptions, HeatmapRule, HeatmapResult } from './types';

// Debug: Log when component mounts
onMounted(() => {
  console.log('[FormulaDisplay] Component mounted');
});

interface Props {
  value: any;
  item?: Record<string, any>;
  formula?: string;
  outputFormat?: 'number' | 'currency' | 'percent' | 'date' | 'text';
  decimals?: number;
  currencySymbol?: string;
  currencyPosition?: 'before' | 'after';
  locale?: string;
  thousandsSeparator?: boolean;
  prefix?: string;
  suffix?: string;
  nullDisplay?: string;
  heatmapEnabled?: boolean;
  heatmapRules?: HeatmapRule[] | string;
  defaultColor?: string;
  defaultBackgroundColor?: string;
  debugMode?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  formula: '',
  outputFormat: 'text',
  decimals: 2,
  currencySymbol: '$',
  currencyPosition: 'before',
  locale: 'en-US',
  thousandsSeparator: true,
  prefix: '',
  suffix: '',
  nullDisplay: '--',
  heatmapEnabled: false,
  heatmapRules: () => [],
  defaultColor: '',
  defaultBackgroundColor: '',
  debugMode: false,
});

// Compute the formula result
const formulaResult = computed(() => {
  // Always log for debugging
  console.log('[FormulaDisplay] === Evaluating ===');
  console.log('[FormulaDisplay] props.value:', props.value);
  console.log('[FormulaDisplay] props.formula:', props.formula);
  console.log('[FormulaDisplay] props.item:', props.item);
  console.log('[FormulaDisplay] All props:', { ...props });

  // PRIORITY 1: If we have a value from the DB (calculated by hook), use it
  if (props.value !== null && props.value !== undefined && props.value !== '') {
    console.log('[FormulaDisplay] Using DB value:', props.value);
    return { value: props.value, error: null };
  }

  // PRIORITY 2: If no DB value but we have a formula and item data, calculate it
  if (props.formula && props.formula.trim() !== '') {
    const itemData = props.item || {};

    // Check if we have the required data
    if (Object.keys(itemData).length === 0) {
      console.log('[FormulaDisplay] No item data available, showing null');
      return { value: null, error: null };
    }

    try {
      const result = evaluateFormula(props.formula, itemData, props.debugMode);
      console.log('[FormulaDisplay] Calculated result:', result);
      return { value: result, error: null };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('[FormulaDisplay] Evaluation error:', error);
      return { value: null, error: errorMsg };
    }
  }

  // No value and no formula
  console.log('[FormulaDisplay] No value and no formula');
  return { value: null, error: null };
});

// Check if there's an error
const hasError = computed(() => formulaResult.value.error !== null);
const errorMessage = computed(() => formulaResult.value.error || '');

// Get format options
const formatOptions = computed<FormatOptions>(() => ({
  ...getDefaultFormatOptions(),
  outputFormat: props.outputFormat,
  decimals: props.decimals,
  currencySymbol: props.currencySymbol,
  currencyPosition: props.currencyPosition,
  locale: props.locale,
  thousandsSeparator: props.thousandsSeparator,
  prefix: props.prefix,
  suffix: props.suffix,
  nullDisplay: props.nullDisplay,
}));

// Evaluate heatmap
const heatmapResult = computed<HeatmapResult>(() => {
  if (!props.heatmapEnabled) {
    return {
      color: props.defaultColor || null,
      backgroundColor: props.defaultBackgroundColor || null,
      label: null,
    };
  }

  const rules = parseHeatmapRules(props.heatmapRules);
  return evaluateHeatmap(
    formulaResult.value.value,
    rules,
    props.defaultColor,
    props.defaultBackgroundColor
  );
});

// Format the display value
const displayValue = computed(() => {
  if (hasError.value) {
    return props.nullDisplay || '--';
  }

  // If heatmap has a label, use it
  if (heatmapResult.value.label) {
    return heatmapResult.value.label;
  }

  return formatValue(formulaResult.value.value, formatOptions.value);
});

// Generate container styles
const containerStyles = computed(() => {
  return generateHeatmapStyles(heatmapResult.value);
});
</script>

<style scoped>
.formula-display {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  white-space: nowrap;
}

.formula-value {
  overflow: hidden;
  text-overflow: ellipsis;
}

.error-indicator {
  color: var(--theme--danger);
  flex-shrink: 0;
  cursor: help;
}

.error-indicator :deep(.v-icon) {
  --v-icon-color: var(--theme--danger);
}
</style>
