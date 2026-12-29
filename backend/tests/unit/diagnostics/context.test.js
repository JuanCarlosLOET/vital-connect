import { describe, it } from 'node:test';
import {
  DiagnosticContext,
  resolveContext,
} from '#shared/diagnostics/domain/context.js';

const VALID_UUID = '550e8400-e29b-41d4-a716-446655440000';

describe('DiagnosticContext', () => {
  it('should create a context with operation', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
    });

    assert.equal(context.operation, 'hl7.parser');
  });

  it('should create a context with correlationId', ({ assert }) => {
    const context = new DiagnosticContext({
      correlationId: VALID_UUID,
    });

    assert.equal(context.correlationId, VALID_UUID);
  });

  it('should create a context with executionId', ({ assert }) => {
    const context = new DiagnosticContext({
      executionId: 'execution-123',
    });

    assert.equal(context.executionId, 'execution-123');
  });

  it('should create a context with attributes', ({ assert }) => {
    const context = new DiagnosticContext({
      attributes: { component: 'parser' },
    });

    assert.deepEqual(context.attributes, {
      component: 'parser',
    });
  });

  it('should accept multiple metadata properties', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
      correlationId: VALID_UUID,
      executionId: 'execution-123',
      attributes: { component: 'parser' },
    });

    assert.equal(context.operation, 'hl7.parser');
    assert.equal(context.correlationId, VALID_UUID);
    assert.equal(context.executionId, 'execution-123');
    assert.deepEqual(context.attributes, { component: 'parser' });
  });

  it('should reject an empty context', ({ assert }) => {
    assert.throws(() => new DiagnosticContext(), /At least one property/);

    assert.throws(() => new DiagnosticContext({}), /At least one property/);
  });

  it('should reject an empty attributes object without other metadata', ({
    assert,
  }) => {
    assert.throws(
      () => new DiagnosticContext({ attributes: {} }),
      /At least one property/,
    );
  });
});

describe('DiagnosticContext validation', () => {
  it('should reject invalid operation values', ({ assert }) => {
    const invalidValues = ['', ' ', 123, true, {}, []];

    for (const operation of invalidValues) {
      assert.throws(() => new DiagnosticContext({ operation }));
    }
  });

  it('should reject invalid operation characters', ({ assert }) => {
    const invalidOperations = [
      'hl7/parser',
      'hl7 parser',
      'hl7@parser',
      'hl7:parser',
    ];

    for (const operation of invalidOperations) {
      assert.throws(
        () => new DiagnosticContext({ operation }),
        /operation must contain only/,
      );
    }
  });

  it('should reject invalid correlationId values', ({ assert }) => {
    const invalidIds = ['', 'short', 'invalid/id', 'invalid_id', 'invalid.id'];

    for (const correlationId of invalidIds) {
      assert.throws(() => new DiagnosticContext({ correlationId }));
    }
  });

  it('should reject invalid executionId values', ({ assert }) => {
    const invalidIds = ['', 'short', 'invalid/id', 'invalid_id', 'invalid.id'];

    for (const executionId of invalidIds) {
      assert.throws(() => new DiagnosticContext({ executionId }));
    }
  });

  it('should accept valid UUID v4 identifiers', ({ assert }) => {
    assert.doesNotThrow(() => {
      new DiagnosticContext({
        correlationId: VALID_UUID,
      });
    });
  });

  it('should accept alphanumeric identifiers with hyphens', ({ assert }) => {
    assert.doesNotThrow(() => {
      new DiagnosticContext({
        executionId: 'execution-123',
      });
    });
  });

  it('should reject non-plain attributes', ({ assert }) => {
    const invalidAttributes = [[], new Map(), new Set(), new Date()];

    for (const attributes of invalidAttributes) {
      assert.throws(
        () =>
          new DiagnosticContext({
            operation: 'hl7.parser',
            attributes,
          }),
        /attributes must be a plain object/,
      );
    }
  });

  it('should reject non-serializable attribute values', ({ assert }) => {
    const invalidValues = [() => {}, Symbol('invalid'), undefined, 1n];

    for (const value of invalidValues) {
      assert.throws(
        () =>
          new DiagnosticContext({
            operation: 'hl7.parser',
            attributes: { invalid: value },
          }),
        /is not serializable/,
      );
    }
  });
});

describe('DiagnosticContext.with', () => {
  it('should create a new context with additional attributes', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
      correlationId: VALID_UUID,
      executionId: 'execution-123',
      attributes: { component: 'parser' },
    });

    const updated = context.with({ attempt: 2 });

    assert.notStrictEqual(updated, context);
    assert.equal(updated.operation, context.operation);
    assert.equal(updated.correlationId, context.correlationId);
    assert.equal(updated.executionId, context.executionId);

    assert.deepEqual(updated.attributes, {
      component: 'parser',
      attempt: 2,
    });
  });

  it('should overwrite existing attributes', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
      attributes: { attempt: 1 },
    });

    const updated = context.with({ attempt: 2 });

    assert.equal(updated.attributes.attempt, 2);
    assert.equal(context.attributes.attempt, 1);
  });

  it('should not modify the original context', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
      attributes: { attempt: 1 },
    });

    context.with({ attempt: 2 });

    assert.equal(context.attributes.attempt, 1);
  });

  it('should reject invalid additional attributes', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
    });

    assert.throws(() => context.with({ invalid: () => {} }));
  });
});

describe('DiagnosticContext immutability', () => {
  it('should freeze the attributes object', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
      attributes: { component: 'parser' },
    });

    assert.equal(Object.isFrozen(context.attributes), true);
  });

  it('should freeze nested attributes', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
      attributes: {
        metadata: {
          component: 'parser',
        },
      },
    });

    assert.equal(Object.isFrozen(context.attributes.metadata), true);
  });

  it('should return a frozen JSON representation', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
      attributes: { component: 'parser' },
    });

    const json = context.toJSON();

    assert.equal(Object.isFrozen(json), true);
    assert.equal(Object.isFrozen(json.attributes), true);
  });

  it('DiagnosticContext.toJSON', ({ assert }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
      correlationId: VALID_UUID,
      executionId: 'execution-123',
      attributes: { component: 'parser' },
    });

    assert.deepEqual(context.toJSON(), {
      operation: 'hl7.parser',
      correlationId: VALID_UUID,
      executionId: 'execution-123',
      attributes: { component: 'parser' },
    });
  });
});

describe('resolveContext', () => {
  it('should return null for nullish values', ({ assert }) => {
    assert.equal(resolveContext(null), null);
    assert.equal(resolveContext(undefined), null);
  });

  it('should return the same instance when context is resolved', ({
    assert,
  }) => {
    const context = new DiagnosticContext({
      operation: 'hl7.parser',
    });

    assert.strictEqual(resolveContext(context), context);
  });

  it('should create a context from a plain object', ({ assert }) => {
    const context = resolveContext({
      operation: 'hl7.parser',
    });

    assert.ok(context instanceof DiagnosticContext);
    assert.equal(context.operation, 'hl7.parser');
  });

  it('should reject non-plain objects', ({ assert }) => {
    const invalidContexts = [
      [],
      new Map(),
      new Set(),
      new Date(),
      'invalid',
      123,
    ];

    for (const context of invalidContexts) {
      assert.throws(() => resolveContext(context), {
        name: 'TypeError',
        message: 'Invalid diagnostic context',
      });
    }
  });

  it('should reject empty plain objects', ({ assert }) => {
    assert.throws(() => resolveContext({}), /At least one property/);
  });
});
