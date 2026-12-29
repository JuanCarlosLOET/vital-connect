import {
  isNonEmptyString,
  isPlainObject,
  isSerializable,
  deepFreeze,
} from '#utils/index.js';

const OPERATION_REGEX = /^[a-zA-Z0-9_.-]+$/;
const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ID_REGEX = /^[a-zA-Z0-9-]+$/;
const MIN_ID_LENGTH = 8;

const validateId = (id, fieldName) => {
  if (!isNonEmptyString(id)) {
    throw new Error(`${fieldName} must be a non-empty string`);
  }

  if (id.length < MIN_ID_LENGTH) {
    throw new Error(
      `${fieldName} must be at least ${MIN_ID_LENGTH} characters long`,
    );
  }

  if (!UUID_V4_REGEX.test(id) && !ID_REGEX.test(id)) {
    throw new Error(
      `${fieldName} must be a valid UUID v4 or alphanumeric string with hyphens`,
    );
  }
};

function validateMetadata(args = {}) {
  const { operation, correlationId, executionId, attributes } = args;
  if (operation != null) {
    if (!isNonEmptyString(operation)) {
      throw new Error('operation must be a non-empty string when provided');
    }

    if (!OPERATION_REGEX.test(operation)) {
      throw new Error(
        'operation must contain only alphanumeric characters, dots, underscores, or hyphens',
      );
    }
  }

  if (correlationId != null) {
    validateId(correlationId, 'correlationId');
  }

  if (executionId != null) {
    validateId(executionId, 'executionId');
  }

  if (attributes != null) {
    if (!isPlainObject(attributes)) {
      throw new Error('attributes must be a plain object when provided');
    }

    for (const [key, value] of Object.entries(attributes)) {
      if (!isNonEmptyString(key)) {
        throw new Error('attributes keys must be non-empty strings');
      }
      if (!isSerializable(value)) {
        throw new Error(`attributes value for '${key}' is not serializable`);
      }
    }
  }
}

function hasMetadata(data) {
  return (
    data.operation != null ||
    data.correlationId != null ||
    data.executionId != null ||
    (data.attributes != null && Object.keys(data.attributes).length > 0)
  );
}

export class DiagnosticContext {
  #operation;
  #correlationId;
  #executionId;
  #attributes;
  #data;

  constructor(data = {}) {
    validateMetadata(data);

    if (!hasMetadata(data)) {
      throw new Error(
        'At least one property (operation, correlationId, executionId, or attributes) must be provided',
      );
    }

    this.#operation = data.operation;
    this.#correlationId = data.correlationId;
    this.#executionId = data.executionId;
    this.#attributes = deepFreeze({
      ...(data.attributes ?? {}),
    });
    this.#data = data;
  }

  get operation() {
    return this.#operation;
  }

  get correlationId() {
    return this.#correlationId;
  }

  get executionId() {
    return this.#executionId;
  }

  get attributes() {
    return this.#attributes;
  }

  get data() {
    return this.#data;
  }

  with(attributes = {}) {
    return new DiagnosticContext({
      operation: this.#operation,
      correlationId: this.#correlationId,
      executionId: this.#executionId,
      attributes: { ...this.#attributes, ...attributes },
    });
  }

  toJSON() {
    return Object.freeze({
      operation: this.#operation,
      correlationId: this.#correlationId,
      executionId: this.#executionId,
      attributes: Object.freeze(this.#attributes),
    });
  }
}

export function resolveContext(context) {
  if (context == null) {
    return null;
  }

  if (context instanceof DiagnosticContext) {
    return context;
  }

  if (!isPlainObject(context)) {
    throw new TypeError('Invalid diagnostic context');
  }

  return new DiagnosticContext(context);
}
