import { valideSeverity, SEVERITY, isSeverityAtLeast } from './severity.js';
import { isNonEmptyString } from '#utils/index.js';
import { resolveContext } from './context.js';
import { resolveMetadata } from './metadata.js';
import { resolveIdentifier } from './identifier.js';

export class Diagnostic {
  #id;
  #message;
  #context;
  #metadata;
  #severity;
  #error;

  constructor({ id, message, severity, context, metadata, error } = {}) {
    if (!message || !isNonEmptyString(message)) {
      throw new Error('Diagnostic message is required and must be a string');
    }

    if (!severity) {
      throw new Error('Diagnostic severity is required and must be a string');
    }

    valideSeverity(severity);

    if (error != null) {
      if (!(error instanceof Error)) {
        throw new TypeError('error must be an Error instance');
      }

      if (!isSeverityAtLeast(severity, 'error')) {
        throw new Error(
          'A diagnostic containing an error requires a severity level of ERROR or FATAL',
        );
      }
    }

    this.#error = error;
    this.#id = resolveIdentifier(id);
    this.#message = message;
    this.#severity = severity;
    this.#context = resolveContext(context);
    this.#metadata = resolveMetadata(metadata);

    Object.freeze(this);
  }

  static info({ id, message, context, metadata } = {}) {
    return new Diagnostic({
      severity: SEVERITY.INFO,
      id,
      message,
      context,
      metadata,
    });
  }

  static warning({ id, message, context, metadata } = {}) {
    return new Diagnostic({
      severity: SEVERITY.WARNING,
      id,
      message,
      context,
      metadata,
    });
  }

  static error({ id, message, context, metadata } = {}) {
    return new Diagnostic({
      severity: SEVERITY.ERROR,
      id,
      message,
      context,
      metadata,
    });
  }

  static fatal({ id, message, context, metadata } = {}) {
    return new Diagnostic({
      severity: SEVERITY.FATAL,
      id,
      message,
      context,
      metadata,
    });
  }

  static fromError(error, options = {}) {
    return new Diagnostic({
      id: options.id,
      message: options.message ?? error.message,
      severity: options.severity ?? SEVERITY.ERROR,
      metadata: options.metadata,
      context: options.context,
      error,
    });
  }

  toJSON() {
    return Object.freeze({
      id: this.#id,
      metadata: { ...this.#metadata },
      severity: this.#severity,
      message: this.#message,
      context: this.#context.data,
      error: this.#error
        ? {
            name: this.#error.name,
            message: this.#error.message,
            stack: this.#error.stack ?? null,
            cause: this.#error.cause ?? null,
          }
        : null,
    });
  }
}

export function isDiagnostic(diagnosticObj) {
  return diagnosticObj instanceof Diagnostic;
}

export function createDiagnostic({
  id,
  message,
  severity,
  context,
  metadata,
  error,
} = {}) {
  return new Diagnostic({ id, message, severity, context, metadata, error });
}
