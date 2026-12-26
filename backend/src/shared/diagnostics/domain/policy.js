export const SEVERITY_POLICY = Object.freeze({
  STRICT: 'strict',
  LENIENT: 'lenient'
});

export function isValidPolicy(policy) {
  return Object.values(SEVERITY_POLICY).includes(policy);
}
