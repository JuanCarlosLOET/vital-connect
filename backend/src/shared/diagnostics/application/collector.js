import {
  isValidPolicy,
  isDiagnostic,
  SEVERITY_POLICY,
  normalizeRules,
  SEVERITY,
  createDiagnostic,
  Diagnostic,
} from '../domain/index.js';

function resolveSeverity(diagnostic, policy, rules) {
  if (rules.fatal.has(diagnostic.code)) {
    return SEVERITY.FATAL;
  }

  if (
    policy === SEVERITY_POLICY.STRICT &&
    rules.strictPromoted.has(diagnostic.code)
  ) {
    return SEVERITY.ERROR;
  }

  return diagnostic.severity;
}

export class DiagnosticCollector {
  #collector = [];
  #sink;

  constructor(options = {}) {
    const {
      policy = SEVERITY_POLICY.STRICT,
      rules,
      category = 'unknown',
      sink = null,
      buffer = false,
    } = options;

    if (!isValidPolicy(policy)) {
      throw new Error(
        `Invalid policy: ${policy}. Must be one of: ${Object.values(SEVERITY_POLICY).join(', ')}`,
      );
    }

    if (typeof category !== 'string') {
      throw new Error(
        'category is required and must be a string',
      );
    }

    this.policy = policy;
    this.#sink = sink;
    this.rules = normalizeRules(rules);
    this.buffer = Boolean(buffer);
  }

  get Diagnostics() {
    return [...this.#collector];
  }

  isClean() {
    return this.#collector.length === 0;
  }

  add(diagnostic) {
    if (!isDiagnostic(diagnostic)) {
      throw new TypeError('Invalid diagnostic object.');
    }

    const severity = resolveSeverity(
      diagnostic,
      this.policy,
      this.rules,
    );

    const resolvedDiagnostic = createDiagnostic({
      ...diagnostic,
      severity,
    });

    this.#emit(diagnostic);
    this.#collector.push(resolvedDiagnostic);
  }

  addInfo(options = {}) {
    this.add(Diagnostic.info(options));
  }

  addWarning(options = {}) {
    this.add(Diagnostic.warning(options));
  }

  addError(options = {}) {
    this.add(Diagnostic.error(options));
  }

  addFatal(options = {}) {
    this.add(Diagnostic.fatal(options));
  }

  addFromError(error, options = {}) {
    this.add(Diagnostic.fromError(error, options));
  }

  //TODO: Definir el proceso de emisión de mensaje y librería
  #emit(diagnostic) {
    this.#sink.emit(diagnostic);
  }
}
