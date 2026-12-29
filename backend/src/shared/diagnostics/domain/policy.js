export const SEVERITY_POLICY = Object.freeze({
  STRICT: 'strict',
  LENIENT: 'lenient',
});

export function isValidPolicy(policy) {
  return Object.hasOwn(SEVERITY_POLICY, policy);
}
