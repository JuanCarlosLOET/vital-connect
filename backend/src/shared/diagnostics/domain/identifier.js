import { isString } from '#utils/index.js';
const COMPONENT_REGEX = /^[a-zA-Z0-9_.-]+$/;

export class DiagnosticIdentifier {
  #value;

  constructor(value) {
    if (!isString(value) || !COMPONENT_REGEX.test(value)) {
      throw new TypeError(`Invalid component identifier: "${value}".`);
    }

    this.#value = value;
    Object.freeze(this);
  }

  get value() {
    return this.#value;
  }
}

export function resolveIdentifier(identifier) {
  if (identifier instanceof DiagnosticIdentifier) {
    return identifier;
  }

  return new DiagnosticIdentifier(identifier);
}
