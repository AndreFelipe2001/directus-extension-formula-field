import { defineHook } from '@directus/extensions-sdk';

interface FormulaFieldConfig {
  field: string;
  formula: string;
}

// Simple formula evaluator
function evaluateFormula(formula: string, data: Record<string, any>): any {
  if (!formula || typeof formula !== 'string') return null;

  // Replace field references {field} with actual values
  let expression = formula.trim();

  // Extract and replace field references
  const fieldRegex = /\{([^}]+)\}/g;
  expression = expression.replace(fieldRegex, (match, fieldName) => {
    const value = data[fieldName.trim()];
    if (value === null || value === undefined) {
      return '0';
    }
    if (typeof value === 'string') {
      return `"${value}"`;
    }
    return String(value);
  });

  try {
    // Evaluate the expression safely
    // Only allow basic math operations
    const sanitized = expression.replace(/[^0-9+\-*/%()."\s]/g, '');

    // Use Function constructor for safe evaluation of math expressions
    const result = new Function(`return (${sanitized})`)();

    return typeof result === 'number' && !isNaN(result) ? result : null;
  } catch (error) {
    console.error('[FormulaHook] Error evaluating formula:', error);
    return null;
  }
}

export default defineHook(({ filter }, { database, getSchema }) => {
  // Cache for formula fields per collection
  const formulaFieldsCache: Map<string, FormulaFieldConfig[]> = new Map();

  // Get formula fields for a collection
  async function getFormulaFields(collection: string): Promise<FormulaFieldConfig[]> {
    // Check cache first
    if (formulaFieldsCache.has(collection)) {
      return formulaFieldsCache.get(collection)!;
    }

    try {
      // Query directus_fields for fields using formula-field interface
      const fields = await database('directus_fields')
        .where('collection', collection)
        .where('interface', 'formula-field')
        .select('field', 'options');

      const formulaFields: FormulaFieldConfig[] = [];

      for (const field of fields) {
        let options = field.options;

        // Parse options if it's a string
        if (typeof options === 'string') {
          try {
            options = JSON.parse(options);
          } catch {
            continue;
          }
        }

        if (options && options.formula) {
          formulaFields.push({
            field: field.field,
            formula: options.formula,
          });
        }
      }

      // Cache the result
      formulaFieldsCache.set(collection, formulaFields);

      return formulaFields;
    } catch (error) {
      console.error('[FormulaHook] Error getting formula fields:', error);
      return [];
    }
  }

  // Clear cache when fields are updated
  filter('fields.update', async () => {
    formulaFieldsCache.clear();
  });

  filter('fields.create', async () => {
    formulaFieldsCache.clear();
  });

  filter('fields.delete', async () => {
    formulaFieldsCache.clear();
  });

  // Calculate formulas before creating items
  filter('items.create', async (payload, meta) => {
    const { collection } = meta;

    // Skip system collections
    if (collection.startsWith('directus_')) {
      return payload;
    }

    const formulaFields = await getFormulaFields(collection);

    if (formulaFields.length === 0) {
      return payload;
    }

    // Calculate each formula field
    for (const { field, formula } of formulaFields) {
      const result = evaluateFormula(formula, payload);
      if (result !== null) {
        payload[field] = result;
      }
    }

    return payload;
  });

  // Calculate formulas before updating items
  filter('items.update', async (payload, meta) => {
    const { collection, keys } = meta;

    // Skip system collections
    if (collection.startsWith('directus_')) {
      return payload;
    }

    const formulaFields = await getFormulaFields(collection);

    if (formulaFields.length === 0) {
      return payload;
    }

    // Get fields needed for formula calculation
    const neededFields = new Set<string>();

    for (const { formula } of formulaFields) {
      const fieldRegex = /\{([^}]+)\}/g;
      let match;
      while ((match = fieldRegex.exec(formula)) !== null) {
        neededFields.add(match[1].trim());
      }
    }

    // Fetch current item data for fields we need
    let currentData: Record<string, any> = {};

    if (keys && keys.length > 0) {
      try {
        const items = await database(collection)
          .whereIn('id', keys)
          .select([...neededFields])
          .first();

        currentData = items || {};
      } catch (error) {
        console.error('[FormulaHook] Error fetching current data:', error);
      }
    }

    // Merge current data with payload (payload takes precedence)
    const mergedData = { ...currentData, ...payload };

    // Calculate each formula field
    for (const { field, formula } of formulaFields) {
      const result = evaluateFormula(formula, mergedData);
      if (result !== null) {
        payload[field] = result;
      }
    }

    return payload;
  });
});
