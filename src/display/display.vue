<template>
  <span class="formula-display" :style="containerStyles">{{ displayValue }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  value: any;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  nullDisplay?: string;
  outputFormat?: 'number' | 'currency' | 'percent' | 'date' | 'text';
  currencySymbol?: string;
  currencyPosition?: 'before' | 'after';
  locale?: string;
  thousandsSeparator?: boolean;
  heatmapEnabled?: boolean;
  heatmapRules?: any[];
  defaultColor?: string;
  defaultBackgroundColor?: string;
}

const props = withDefaults(defineProps<Props>(), {
  decimals: 2,
  prefix: '',
  suffix: '',
  nullDisplay: '--',
  outputFormat: 'text',
  currencySymbol: '$',
  currencyPosition: 'before',
  locale: 'en-US',
  thousandsSeparator: true,
  heatmapEnabled: false,
  heatmapRules: () => [],
  defaultColor: '',
  defaultBackgroundColor: '',
});

// Format the value for display
const displayValue = computed(() => {
  const val = props.value;

  // Handle null/undefined
  if (val === null || val === undefined || val === '') {
    return props.nullDisplay;
  }

  // Convert to number if needed
  const numVal = typeof val === 'string' ? parseFloat(val) : val;

  // If it's not a valid number, return as string
  if (typeof numVal !== 'number' || isNaN(numVal)) {
    return `${props.prefix}${val}${props.suffix}`;
  }

  // Format based on output format
  let formatted: string;

  switch (props.outputFormat) {
    case 'currency':
      formatted = formatNumber(numVal);
      if (props.currencyPosition === 'before') {
        formatted = `${props.currencySymbol}${formatted}`;
      } else {
        formatted = `${formatted} ${props.currencySymbol}`;
      }
      break;

    case 'percent':
      formatted = `${formatNumber(numVal)}%`;
      break;

    case 'number':
      formatted = formatNumber(numVal);
      break;

    default:
      formatted = formatNumber(numVal);
  }

  return `${props.prefix}${formatted}${props.suffix}`;
});

// Format number with locale and separators
function formatNumber(num: number): string {
  if (props.thousandsSeparator) {
    return num.toLocaleString(props.locale, {
      minimumFractionDigits: props.decimals,
      maximumFractionDigits: props.decimals,
    });
  }
  return num.toFixed(props.decimals);
}

// Evaluate heatmap rules and return matching style
const containerStyles = computed(() => {
  if (!props.heatmapEnabled || !props.heatmapRules?.length) {
    return {
      color: props.defaultColor || undefined,
      backgroundColor: props.defaultBackgroundColor || undefined,
    };
  }

  const val = props.value;
  const numVal = typeof val === 'string' ? parseFloat(val) : val;

  if (typeof numVal !== 'number' || isNaN(numVal)) {
    return {};
  }

  // Find matching rule
  for (const rule of props.heatmapRules) {
    const min = rule.min !== null && rule.min !== undefined ? rule.min : -Infinity;
    const max = rule.max !== null && rule.max !== undefined ? rule.max : Infinity;

    if (numVal >= min && numVal <= max) {
      return {
        color: rule.color || props.defaultColor || undefined,
        backgroundColor: rule.backgroundColor || props.defaultBackgroundColor || undefined,
        padding: rule.backgroundColor ? '2px 6px' : undefined,
        borderRadius: rule.backgroundColor ? '4px' : undefined,
      };
    }
  }

  return {
    color: props.defaultColor || undefined,
    backgroundColor: props.defaultBackgroundColor || undefined,
  };
});
</script>

<style scoped>
.formula-display {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
