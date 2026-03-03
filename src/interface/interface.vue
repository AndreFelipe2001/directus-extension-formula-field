<template>
  <div class="formula-interface" :style="containerStyles">
    <span v-if="hasError" class="error-indicator" :title="errorMessage">
      <v-icon name="error" small />
      <span class="error-text">Error en formula</span>
    </span>
    <span v-else class="formula-value">{{ displayValue }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, watch, isRef, type Ref } from 'vue';
import { evaluateFormula } from '../shared/formula-parser';
import { formatValue, getDefaultFormatOptions } from '../shared/formatter';
import { evaluateHeatmap, parseHeatmapRules, generateHeatmapStyles } from '../shared/heatmap';
import type { FormatOptions, HeatmapRule, HeatmapResult } from '../shared/types';

interface Props {
  value: any;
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

// Emit to update the field value
const emit = defineEmits<{
  (e: 'update:value', value: any): void;
}>();

// Inject the values from Directus form context
// This is a Ref containing the reactive values object
const valuesRef = inject<Ref<Record<string, any>> | Record<string, any>>('values');

// Extract field names from formula
function extractFields(formula: string): string[] {
  const fields: string[] = [];
  const regex = /\{([^}]+)\}/g;
  let match;
  while ((match = regex.exec(formula)) !== null) {
    fields.push(match[1].trim());
  }
  return fields;
}

// Get the actual values object from the Ref
function getValuesObject(): Record<string, any> {
  if (!valuesRef) return {};

  // If it's a Ref, access .value
  if (isRef(valuesRef)) {
    return valuesRef.value || {};
  }

  // If it has a .value property (ComputedRef or similar)
  if (valuesRef && typeof valuesRef === 'object' && 'value' in valuesRef) {
    return (valuesRef as any).value || {};
  }

  // Otherwise return as-is
  return valuesRef as Record<string, any>;
}

// Calculate the formula result
function calculate(): any {
  if (!props.formula || props.formula.trim() === '') {
    return props.value;
  }

  const values = getValuesObject();

  // Build item data from values
  const itemData: Record<string, any> = {};
  const fields = extractFields(props.formula);

  for (const field of fields) {
    itemData[field] = values[field];
  }

  if (props.debugMode) {
    console.log('[FormulaField] Formula:', props.formula);
    console.log('[FormulaField] Fields needed:', fields);
    console.log('[FormulaField] Item data:', itemData);
    console.log('[FormulaField] Values object keys:', Object.keys(values));
    console.log('[FormulaField] isRef:', isRef(valuesRef));
  }

  try {
    const result = evaluateFormula(props.formula, itemData, props.debugMode);
    if (props.debugMode) {
      console.log('[FormulaField] Result:', result);
    }
    return result;
  } catch (error) {
    if (props.debugMode) {
      console.error('[FormulaField] Error:', error);
    }
    return null;
  }
}

// Computed value that recalculates when dependencies change
const calculatedValue = computed(() => calculate());

// Watch the values for changes and emit the calculated value
watch(
  () => getValuesObject(),
  () => {
    const newValue = calculate();
    if (props.debugMode) {
      console.log('[FormulaField] Values changed, emitting:', newValue);
    }
    emit('update:value', newValue);
  },
  { deep: true, immediate: true }
);

// Compute the formula result with error handling
const formulaResult = computed(() => {
  if (!props.formula || props.formula.trim() === '') {
    return { value: props.value, error: null };
  }

  const values = getValuesObject();
  const itemData: Record<string, any> = {};
  const fields = extractFields(props.formula);

  for (const field of fields) {
    itemData[field] = values[field];
  }

  try {
    const result = evaluateFormula(props.formula, itemData, props.debugMode);
    return { value: result, error: null };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return { value: null, error: errorMsg };
  }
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
  const styles = generateHeatmapStyles(heatmapResult.value);
  return {
    ...styles,
    display: 'inline-flex',
    alignItems: 'center',
    minHeight: '36px',
    padding: styles.backgroundColor ? '4px 12px' : '4px 0',
  };
});
</script>

<style scoped>
.formula-interface {
  font-family: var(--theme--fonts--sans--font-family);
  font-size: 14px;
  line-height: 1.4;
  gap: 8px;
  border-radius: var(--theme--border-radius);
}

.formula-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.error-indicator {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--theme--danger);
}

.error-indicator :deep(.v-icon) {
  --v-icon-color: var(--theme--danger);
}

.error-text {
  font-size: 12px;
}
</style>
