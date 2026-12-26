import { DiagnosticPort } from '#shared/diagnostics/application/ports/outbound/diagnostics-port.js';
import { isLogger } from '#shared/diagnostics/infraestructure/logger/logger.js';
import { isDiagnostic } from '#shared/diagnostics/domain/diagnostic.js';

export class DiagnosticAdapter extends DiagnosticPort {
  #logger;

  constructor(logger) {
    if (!isLogger(logger)) {
      throw new TypeError(
        'Expected a valid Logger instance',
      );
    }
    super();

    this.#logger = logger;
  }

  emit(diagnostic) {
    this.#dispatchLog(diagnostic);
  }

  #dispatchLog(diagnostic) {
    if (!isDiagnostic(diagnostic)) {
      throw new TypeError('Invalid diagnostic object.');
    }

    const logObject = {
      diagnostic: diagnostic.toJSON(),
    };

    this.#logger(logObject);
  }
}
