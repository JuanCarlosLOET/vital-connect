export const SEVERITY = Object.freeze({
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  FATAL: 'fatal'
});

export function isValidSeverity(severity) {
  return Object.values(SEVERITY).includes(severity);
}
