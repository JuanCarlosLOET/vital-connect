import { isValidSeverity, SEVERITY } from './severity.js';
import { Location } from './location.js';

const DiagnosticSymbol = Symbol('Diagnostic');

export class Diagnostic {
  constructor(options = {}) {
    const { code, message, location, severity, context, timestamp } = options;

    if (!code || typeof code !== 'string') {
      throw new Error('Diagnostic code is required and must be a string');
    }

    if (!message || typeof message !== 'string') {
      throw new Error('Diagnostic message is required and must be a string');
    }

    if (!severity || !isValidSeverity(severity)) {
      throw new Error(
        `Invalid severity: ${severity}. Must be one of: ${Object.values(SEVERITY).join(', ')}`
      );
    }

    this[DiagnosticSymbol] = true;
    this.code = code;
    this.message = message;
    this.severity = severity;
    this.location = location instanceof Location ? location : new Location(location);
    this.context = Object.freeze({ ...context });
    this.timestamp = timestamp || new Date().toISOString();

    Object.freeze(this);
  }

  static info({ code, message, location, context }) {
    return new Diagnostic({ severity: SEVERITY.INFO, code, message, location, context });
  }

  static warning({ code, message, location, context }) {
    return new Diagnostic({ severity: SEVERITY.WARNING, code, message, location, context });
  }

  static error({ code, message, location, context }) {
    return new Diagnostic({ severity: SEVERITY.ERROR, code, message, location, context });
  }

  static fatal({ code, message, location, context }) {
    return new Diagnostic({ severity: SEVERITY.FATAL, code, message, location, context });
  }

  static fromError(error, options = {}) {
    return new Diagnostic({
      code: options.code || error.code || 'Error',
      context: { ...options.context, ...error.stack },
      message: error.message,
      location: options.location,
      severity: options.severity || 'error'
    });
  }

  toJSON() {
    return Object.freeze({
      code: this.code,
      message: this.message,
      severity: this.severity,
      location: this.location,
      context: this.context,
      timestamp: this.timestamp
    });
  }
}

export function isDiagnostic(diagnosticObj) {
  return (
    diagnosticObj && diagnosticObj instanceof Diagnostic && diagnosticObj[DiagnosticSymbol] === true
  );
}
