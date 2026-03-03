import { defineDisplay } from '@directus/extensions-sdk';
import DisplayComponent from './display.vue';

/**
 * Extract field references from formula string
 */
function extractFieldsFromFormula(formula: string): string[] {
  if (!formula || typeof formula !== 'string') return [];

  const fields: string[] = [];
  const regex = /\{([^}]+)\}/g;
  let match;

  while ((match = regex.exec(formula)) !== null) {
    const field = match[1].trim();
    if (field && !fields.includes(field)) {
      // Handle nested fields (e.g., "relation.field" -> "relation.field")
      fields.push(field);
    }
  }

  return fields;
}

export default defineDisplay({
  id: 'formula-field',
  name: 'Campo con Formula',
  description: 'Muestra valores calculados con formulas avanzadas y mapas de calor',
  icon: 'calculate',
  component: DisplayComponent,
  // Tell Directus which fields to load based on the formula
  fields: (options: Record<string, any>) => {
    const formula = options?.formula || '';
    const fields = extractFieldsFromFormula(formula);
    // Return array of field paths that need to be loaded
    return fields.length > 0 ? fields : [];
  },
  options: [
    // Formula Configuration
    {
      field: 'formula',
      name: 'Formula',
      type: 'text',
      meta: {
        interface: 'input-multiline',
        width: 'full',
        note: 'Usa {campo} para referencias. Ej: MULTIPLY({precio}, {cantidad}) o IF(GT({stock}, 0), "Disponible", "Agotado")',
        options: {
          placeholder: '{precio} * {cantidad}',
        },
      },
    },

    // Output Format
    {
      field: 'outputFormat',
      name: 'Formato de Salida',
      type: 'string',
      meta: {
        interface: 'select-dropdown',
        width: 'half',
        options: {
          choices: [
            { text: 'Texto', value: 'text' },
            { text: 'Numero', value: 'number' },
            { text: 'Moneda', value: 'currency' },
            { text: 'Porcentaje', value: 'percent' },
            { text: 'Fecha', value: 'date' },
          ],
        },
      },
      schema: {
        default_value: 'text',
      },
    },
    {
      field: 'decimals',
      name: 'Decimales',
      type: 'integer',
      meta: {
        interface: 'input',
        width: 'half',
        options: {
          min: 0,
          max: 10,
        },
      },
      schema: {
        default_value: 2,
      },
    },

    // Currency Options
    {
      field: 'currencySymbol',
      name: 'Simbolo de Moneda',
      type: 'string',
      meta: {
        interface: 'input',
        width: 'half',
        note: 'Ej: $, EUR, Q',
        conditions: [
          {
            rule: {
              outputFormat: {
                _eq: 'currency',
              },
            },
            hidden: false,
          },
        ],
      },
      schema: {
        default_value: '$',
      },
    },
    {
      field: 'currencyPosition',
      name: 'Posicion del Simbolo',
      type: 'string',
      meta: {
        interface: 'select-dropdown',
        width: 'half',
        options: {
          choices: [
            { text: 'Antes ($100)', value: 'before' },
            { text: 'Despues (100 $)', value: 'after' },
          ],
        },
        conditions: [
          {
            rule: {
              outputFormat: {
                _eq: 'currency',
              },
            },
            hidden: false,
          },
        ],
      },
      schema: {
        default_value: 'before',
      },
    },

    // Locale and Formatting
    {
      field: 'locale',
      name: 'Configuracion Regional',
      type: 'string',
      meta: {
        interface: 'select-dropdown',
        width: 'half',
        options: {
          choices: [
            { text: 'Espanol (ES)', value: 'es-ES' },
            { text: 'Espanol (MX)', value: 'es-MX' },
            { text: 'Espanol (GT)', value: 'es-GT' },
            { text: 'Ingles (US)', value: 'en-US' },
            { text: 'Ingles (GB)', value: 'en-GB' },
            { text: 'Frances', value: 'fr-FR' },
            { text: 'Aleman', value: 'de-DE' },
            { text: 'Portugues (BR)', value: 'pt-BR' },
          ],
        },
      },
      schema: {
        default_value: 'en-US',
      },
    },
    {
      field: 'thousandsSeparator',
      name: 'Separador de Miles',
      type: 'boolean',
      meta: {
        interface: 'boolean',
        width: 'half',
      },
      schema: {
        default_value: true,
      },
    },

    // Prefix/Suffix
    {
      field: 'prefix',
      name: 'Prefijo',
      type: 'string',
      meta: {
        interface: 'input',
        width: 'half',
        note: 'Texto antes del valor',
      },
    },
    {
      field: 'suffix',
      name: 'Sufijo',
      type: 'string',
      meta: {
        interface: 'input',
        width: 'half',
        note: 'Texto despues del valor',
      },
    },

    // Null Display
    {
      field: 'nullDisplay',
      name: 'Valor para Null',
      type: 'string',
      meta: {
        interface: 'input',
        width: 'half',
        note: 'Texto a mostrar cuando el valor es null',
      },
      schema: {
        default_value: '--',
      },
    },

    // Heatmap Configuration
    {
      field: 'heatmapEnabled',
      name: 'Activar Mapa de Calor',
      type: 'boolean',
      meta: {
        interface: 'boolean',
        width: 'half',
      },
      schema: {
        default_value: false,
      },
    },
    {
      field: 'heatmapRules',
      name: 'Reglas del Mapa de Calor',
      type: 'json',
      meta: {
        interface: 'list',
        width: 'full',
        note: 'Define rangos con colores. Cada regla puede tener: min, max, color, backgroundColor, label',
        options: {
          fields: [
            {
              field: 'min',
              name: 'Minimo',
              type: 'float',
              meta: {
                interface: 'input',
                width: 'half',
                note: 'Valor minimo (inclusive). Dejar vacio para -infinito',
              },
            },
            {
              field: 'max',
              name: 'Maximo',
              type: 'float',
              meta: {
                interface: 'input',
                width: 'half',
                note: 'Valor maximo (inclusive). Dejar vacio para +infinito',
              },
            },
            {
              field: 'color',
              name: 'Color de Texto',
              type: 'string',
              meta: {
                interface: 'select-color',
                width: 'half',
              },
            },
            {
              field: 'backgroundColor',
              name: 'Color de Fondo',
              type: 'string',
              meta: {
                interface: 'select-color',
                width: 'half',
              },
            },
            {
              field: 'label',
              name: 'Etiqueta',
              type: 'string',
              meta: {
                interface: 'input',
                width: 'full',
                note: 'Texto a mostrar en lugar del valor (ej: "Bajo", "Medio", "Alto")',
              },
            },
          ],
        },
        conditions: [
          {
            rule: {
              heatmapEnabled: {
                _eq: true,
              },
            },
            hidden: false,
          },
        ],
      },
    },

    // Default Colors
    {
      field: 'defaultColor',
      name: 'Color de Texto por Defecto',
      type: 'string',
      meta: {
        interface: 'select-color',
        width: 'half',
      },
    },
    {
      field: 'defaultBackgroundColor',
      name: 'Color de Fondo por Defecto',
      type: 'string',
      meta: {
        interface: 'select-color',
        width: 'half',
      },
    },

    // Debug
    {
      field: 'debugMode',
      name: 'Modo Debug',
      type: 'boolean',
      meta: {
        interface: 'boolean',
        width: 'half',
        note: 'Muestra logs en la consola del navegador',
      },
      schema: {
        default_value: false,
      },
    },
  ],
  types: ['string', 'text', 'integer', 'float', 'decimal', 'bigInteger', 'boolean', 'json', 'alias'],
});
