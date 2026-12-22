import { isValidSeverity, SEVERITY } from './severity.js';
import { Location } from './location.js';

export class Diagnostic {
  static #make(options = {}) {
    let { code, message, location, severity, context, timestamp } = options;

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

    location = location instanceof Location ? location : new Location(location);

    // TODO: definir validación

    timestamp = timestamp || new Date().toISOString();

    const diagnostic = {
      timestamp,
      severity,
      code,
      message,
      location,
      context: Object.freeze({ ...context })
    };

    return Object.freeze(diagnostic);
  }

  static info({ code, message, location, context }) {
    return this.#make({ severity: SEVERITY.INFO, code, message, location, context });
  }

  static warning({ code, message, location, context }) {
    return this.#make({ severity: SEVERITY.WARNING, code, message, location, context });
  }

  static error({ code, message, location, context }) {
    return this.#make({ severity: SEVERITY.ERROR, code, message, location, context });
  }

  static fatal({ code, message, location, context }) {
    return this.#make({ severity: SEVERITY.FATAL, code, message, location, context });
  }

  //TODO: crear métodos  serialize y deserialize
}
