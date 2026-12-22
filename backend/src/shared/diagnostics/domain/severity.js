export const SEVERITY = Object.freeze({
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  FATAL: 'fatal'
});

const SEVERITY_LEVEL = Object.freeze({
  [SEVERITY.INFO]: 1,
  [SEVERITY.WARNING]: 2,
  [SEVERITY.ERROR]: 3,
  [SEVERITY.FATAL]: 4
});

export function isValidSeverity(severity) {
  return Object.values(SEVERITY).includes(severity);
}

export function getSeverityLevel(severity) {
  return SEVERITY_LEVEL[severity] ?? null;
}
