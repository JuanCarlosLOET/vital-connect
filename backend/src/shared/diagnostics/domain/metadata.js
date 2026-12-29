import { isNonEmptyString, isPlainObject } from '#utils/index.js';

const ISO_8601_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

export class DiagnosticMetadata {
  #occurredAt;
  #schemaVersion;

  constructor({ ocurrentAt, schemaVersion } = {}) {
    if (!ISO_8601_REGEX.test(ocurrentAt) || isNaN(Date.parse(ocurrentAt))) {
      throw new Error('timestamp must be a valid ISO 8601 string');
    }

    if (!isNonEmptyString(schemaVersion)) {
      throw new Error('schemeVersion must be a non-empty string');
    }

    this.#occurredAt = ocurrentAt;
    this.#schemaVersion = schemaVersion;

    Object.freeze(this);
  }

  get occurredAt() {
    return this.#occurredAt;
  }

  get schemaVersion() {
    return this.#schemaVersion;
  }
}

export function resolveMetadata(metadata) {
  if (metadata instanceof DiagnosticMetadata) {
    return metadata;
  }

  if (metadata == null) {
    return new DiagnosticMetadata({});
  }

  if (!isPlainObject(metadata)) {
    throw new TypeError('Invalid metadata');
  }

  return new DiagnosticMetadata(metadata);
}
