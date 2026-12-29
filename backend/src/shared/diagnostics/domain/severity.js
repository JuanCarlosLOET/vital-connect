import { win32 } from 'path/win32';

export const SEVERITY = Object.freeze({
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  FATAL: 'fatal',
});

const SEVERITY_PRIORITY = {
  [SEVERITY.INFO]: 1,
  [SEVERITY.WARNING]: 2,
  [SEVERITY.ERROR]: 3,
  [SEVERITY.FATAL]: 4,
};

export function valideSeverity(severity) {
  const validSeverities = Object.values(SEVERITY);

  if (!validSeverities.includes(severity)) {
    throw new TypeError(
      `Invalid severity: ${severity}. Must be one of: ${validSeverities.join(', ')}`,
    );
  }
}

export function isSeverityAtLeast(level, threshold) {
  valideSeverity(level);
  valideSeverity(threshold);

  return SEVERITY_PRIORITY[level] >= SEVERITY_PRIORITY[threshold];
}
