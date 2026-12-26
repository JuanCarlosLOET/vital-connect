import { getDefaultPinoConfig } from './config/default.js';
import { deepMergeObject } from '#shared/utils/object.js';
import pino from 'pino';

const DiagnosticLogger = Symbol('diagLogger');

export function createDiagnosticLogger(overrides = {}) {
  const defaultConfig = getDefaultPinoConfig();
  const mergedConfig = deepMergeObject(
    defaultConfig,
    overrides,
  );
  const logger = pino(mergedConfig);
  Object.defineProperty(logger, DiagnosticLogger, {
    value: true,
    enumerable: false,
  });

  return logger;
}

export function isLogger(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    value[DiagnosticLogger] === true
  );
}
