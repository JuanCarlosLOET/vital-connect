export const SEVERITY = Object.freeze({
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  FATAL: 'fatal'
});

const SEVERITY_ORDER = {
  [SEVERITY.INFO]: 10,
  [SEVERITY.WARNING]: 20,
  [SEVERITY.ERROR]: 30,
  [SEVERITY.FATAL]: 40
};

export function getSeverityOrder(level) {
  return SEVERITY_ORDER[level];
}

export function isValidSeverity(severity) {
  return Object.hasOwn(SEVERITY, severity);
}
