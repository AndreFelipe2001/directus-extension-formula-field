import { getNestedValue, toNumber } from './utils';
import { allFunctions } from './functions';
import type { Token, EvaluationContext, FunctionRegistry } from './types';

/**
 * Tokenize formula string
 */
function tokenize(formula: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < formula.length) {
    const char = formula[i];

    // Skip whitespace
    if (/\s/.test(char)) {
      i++;
      continue;
    }

    // Field reference: {field} or {relation.field}
    if (char === '{') {
      const endIndex = formula.indexOf('}', i);
      if (endIndex === -1) {
        throw new Error(`Unclosed field reference at position ${i}`);
      }
      const fieldName = formula.slice(i + 1, endIndex).trim();
      tokens.push({ type: 'field', value: fieldName, raw: formula.slice(i, endIndex + 1) });
      i = endIndex + 1;
      continue;
    }

    // String literal: "..." or '...'
    if (char === '"' || char === "'") {
      const quote = char;
      let value = '';
      i++;
      while (i < formula.length && formula[i] !== quote) {
        if (formula[i] === '\\' && i + 1 < formula.length) {
          i++;
          value += formula[i];
        } else {
          value += formula[i];
        }
        i++;
      }
      if (i >= formula.length) {
        throw new Error(`Unclosed string literal`);
      }
      i++; // Skip closing quote
      tokens.push({ type: 'string', value });
      continue;
    }

    // Number
    if (/[\d.]/.test(char)) {
      let numStr = '';
      while (i < formula.length && /[\d.]/.test(formula[i])) {
        numStr += formula[i];
        i++;
      }
      const num = parseFloat(numStr);
      if (isNaN(num)) {
        throw new Error(`Invalid number: ${numStr}`);
      }
      tokens.push({ type: 'number', value: num });
      continue;
    }

    // Boolean literals
    if (formula.slice(i, i + 4).toLowerCase() === 'true') {
      tokens.push({ type: 'boolean', value: true });
      i += 4;
      continue;
    }
    if (formula.slice(i, i + 5).toLowerCase() === 'false') {
      tokens.push({ type: 'boolean', value: false });
      i += 5;
      continue;
    }

    // Null literal
    if (formula.slice(i, i + 4).toLowerCase() === 'null') {
      tokens.push({ type: 'boolean', value: null as any });
      i += 4;
      continue;
    }

    // Operators
    if (['+', '-', '*', '/', '%', '^'].includes(char)) {
      tokens.push({ type: 'operator', value: char });
      i++;
      continue;
    }

    // Comparison operators (multi-char)
    if (formula.slice(i, i + 2) === '==' || formula.slice(i, i + 2) === '!=') {
      tokens.push({ type: 'operator', value: formula.slice(i, i + 2) });
      i += 2;
      continue;
    }
    if (formula.slice(i, i + 2) === '<=' || formula.slice(i, i + 2) === '>=') {
      tokens.push({ type: 'operator', value: formula.slice(i, i + 2) });
      i += 2;
      continue;
    }
    if (char === '<' || char === '>') {
      tokens.push({ type: 'operator', value: char });
      i++;
      continue;
    }

    // Parentheses
    if (char === '(' || char === ')') {
      tokens.push({ type: 'paren', value: char });
      i++;
      continue;
    }

    // Comma
    if (char === ',') {
      tokens.push({ type: 'comma', value: ',' });
      i++;
      continue;
    }

    // Function name or identifier
    if (/[a-zA-Z_]/.test(char)) {
      let name = '';
      while (i < formula.length && /[a-zA-Z0-9_]/.test(formula[i])) {
        name += formula[i];
        i++;
      }
      tokens.push({ type: 'function', value: name });
      continue;
    }

    // Unknown character
    throw new Error(`Unexpected character '${char}' at position ${i}`);
  }

  return tokens;
}

/**
 * Parse and evaluate expression
 */
class FormulaEvaluator {
  private tokens: Token[];
  private pos: number;
  private context: EvaluationContext;

  constructor(tokens: Token[], context: EvaluationContext) {
    this.tokens = tokens;
    this.pos = 0;
    this.context = context;
  }

  evaluate(): any {
    if (this.tokens.length === 0) return null;
    const result = this.parseExpression();
    return result;
  }

  private current(): Token | null {
    return this.pos < this.tokens.length ? this.tokens[this.pos] : null;
  }

  private consume(): Token | null {
    return this.tokens[this.pos++] || null;
  }

  private parseExpression(): any {
    return this.parseAdditive();
  }

  private parseAdditive(): any {
    let left = this.parseMultiplicative();

    while (this.current()?.type === 'operator' && ['+', '-'].includes(String(this.current()?.value))) {
      const op = this.consume()!.value;
      const right = this.parseMultiplicative();

      if (op === '+') {
        // String concatenation or number addition
        if (typeof left === 'string' || typeof right === 'string') {
          left = String(left ?? '') + String(right ?? '');
        } else {
          left = toNumber(left) + toNumber(right);
        }
      } else {
        left = toNumber(left) - toNumber(right);
      }
    }

    return left;
  }

  private parseMultiplicative(): any {
    let left = this.parsePower();

    while (
      this.current()?.type === 'operator' &&
      ['*', '/', '%'].includes(String(this.current()?.value))
    ) {
      const op = this.consume()!.value;
      const right = this.parsePower();

      if (op === '*') {
        left = toNumber(left) * toNumber(right);
      } else if (op === '/') {
        const divisor = toNumber(right);
        left = divisor === 0 ? 0 : toNumber(left) / divisor;
      } else {
        const divisor = toNumber(right);
        left = divisor === 0 ? 0 : toNumber(left) % divisor;
      }
    }

    return left;
  }

  private parsePower(): any {
    let left = this.parseUnary();

    while (this.current()?.type === 'operator' && this.current()?.value === '^') {
      this.consume();
      const right = this.parseUnary();
      left = Math.pow(toNumber(left), toNumber(right));
    }

    return left;
  }

  private parseUnary(): any {
    const token = this.current();

    if (token?.type === 'operator' && token.value === '-') {
      this.consume();
      return -toNumber(this.parsePrimary());
    }

    if (token?.type === 'operator' && token.value === '+') {
      this.consume();
      return toNumber(this.parsePrimary());
    }

    return this.parsePrimary();
  }

  private parsePrimary(): any {
    const token = this.current();

    if (!token) {
      return null;
    }

    // Number
    if (token.type === 'number') {
      this.consume();
      return token.value;
    }

    // String
    if (token.type === 'string') {
      this.consume();
      return token.value;
    }

    // Boolean / Null
    if (token.type === 'boolean') {
      this.consume();
      return token.value;
    }

    // Field reference
    if (token.type === 'field') {
      this.consume();
      const fieldPath = String(token.value);
      const value = getNestedValue(this.context.item, fieldPath);

      if (this.context.debug) {
        console.log(`[Formula] Field {${fieldPath}} = `, value);
      }

      return value;
    }

    // Function call
    if (token.type === 'function') {
      const funcName = String(token.value).toUpperCase();
      this.consume();

      // Expect opening paren
      if (this.current()?.type !== 'paren' || this.current()?.value !== '(') {
        throw new Error(`Expected '(' after function ${funcName}`);
      }
      this.consume(); // consume '('

      // Parse arguments
      const args: any[] = [];
      while (this.current() && !(this.current()?.type === 'paren' && this.current()?.value === ')')) {
        args.push(this.parseExpression());

        if (this.current()?.type === 'comma') {
          this.consume();
        }
      }

      // Expect closing paren
      if (this.current()?.type !== 'paren' || this.current()?.value !== ')') {
        throw new Error(`Expected ')' after function arguments`);
      }
      this.consume(); // consume ')'

      // Execute function
      const func = this.context.functions[funcName];
      if (!func) {
        throw new Error(`Unknown function: ${funcName}`);
      }

      if (this.context.debug) {
        console.log(`[Formula] ${funcName}(`, args, ')');
      }

      return func(...args);
    }

    // Parenthesized expression
    if (token.type === 'paren' && token.value === '(') {
      this.consume();
      const result = this.parseExpression();

      if (this.current()?.type !== 'paren' || this.current()?.value !== ')') {
        throw new Error(`Expected closing ')'`);
      }
      this.consume();

      return result;
    }

    throw new Error(`Unexpected token: ${JSON.stringify(token)}`);
  }
}

/**
 * Parse and evaluate a formula
 */
export function evaluateFormula(
  formula: string,
  item: Record<string, any>,
  debug: boolean = false
): any {
  if (!formula || typeof formula !== 'string') {
    return null;
  }

  const trimmed = formula.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const tokens = tokenize(trimmed);

    if (debug) {
      console.log('[Formula] Tokens:', tokens);
    }

    const context: EvaluationContext = {
      item,
      functions: allFunctions,
      debug,
    };

    const evaluator = new FormulaEvaluator(tokens, context);
    const result = evaluator.evaluate();

    if (debug) {
      console.log('[Formula] Result:', result);
    }

    return result;
  } catch (error) {
    if (debug) {
      console.error('[Formula] Error:', error);
    }
    throw error;
  }
}

/**
 * Extract field references from formula
 */
export function extractFields(formula: string): string[] {
  const fields: string[] = [];
  const regex = /\{([^}]+)\}/g;
  let match;

  while ((match = regex.exec(formula)) !== null) {
    const field = match[1].trim();
    if (!fields.includes(field)) {
      fields.push(field);
    }
  }

  return fields;
}

/**
 * Validate formula syntax without evaluating
 */
export function validateFormula(formula: string): { valid: boolean; error?: string } {
  if (!formula || typeof formula !== 'string') {
    return { valid: true };
  }

  try {
    tokenize(formula.trim());
    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
