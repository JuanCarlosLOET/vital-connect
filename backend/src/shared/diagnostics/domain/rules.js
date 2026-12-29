const severityRulesSymbol = Symbol('severityRulesSymbol');

function toSet(value, name) {
  if (value == null) {
    return new Set();
  }

  if (value instanceof Set) {
    return new Set(value);
  }

  if (Array.isArray(value)) {
    return new Set(value);
  }

  throw new TypeError(
    `createRules: "${name}" must be a Set, Array, undefined or null`,
  );
}

export function createSeverityRules(input = {}) {
  const fatal = toSet(input.fatal, 'fatal');
  const strictPromoted = toSet(input.strictPromoted, 'strictPromoted');

  for (const code of fatal) {
    strictPromoted.delete(code);
  }

  return {
    [severityRulesSymbol]: true,
    fatal,
    strictPromoted,
  };
}

export const EMPTY_RULES = createSeverityRules();

export function isSeverityRules(rules) {
  return Boolean(rules?.[severityRulesSymbol]);
}

export function normalizeRules(rules) {
  if (rules == null) {
    return EMPTY_RULES;
  }

  if (!isSeverityRules(rules)) {
    throw new TypeError('Invalid severity rules.');
  }

  return rules;
}
