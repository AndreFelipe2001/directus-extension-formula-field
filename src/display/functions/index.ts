import { mathFunctions } from './math';
import { textFunctions } from './text';
import { logicFunctions } from './logic';
import { dateFunctions } from './date';
import { formatFunctions } from './format';
import type { FunctionRegistry } from '../types';

export const allFunctions: FunctionRegistry = {
  ...mathFunctions,
  ...textFunctions,
  ...logicFunctions,
  ...dateFunctions,
  ...formatFunctions,
};

export { mathFunctions } from './math';
export { textFunctions } from './text';
export { logicFunctions } from './logic';
export { dateFunctions } from './date';
export { formatFunctions } from './format';
