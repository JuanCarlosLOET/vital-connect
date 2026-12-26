const redaction = {
  paths: [],
  censor: '[REDACTED]',
  remove: false
};

export function getDefaultRedaction() {
  return redaction;
}
