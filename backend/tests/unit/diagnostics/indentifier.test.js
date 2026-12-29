import { describe, it } from 'node:test';
import {
  DiagnosticIdentifier,
  resolveIdentifier,
} from '#shared/diagnostics/domain/identifier.js';

describe('DiagnosticIdentifier', () => {
  it('should accept valid identifier characters', ({ assert }) => {
    const validIdentifiers = [
      'hl7',
      'hl7.parser',
      'hl7_parser',
      'hl7-parser',
      'HL7Parser',
      'hl7.parser_v2-module',
      '123',
    ];

    for (const value of validIdentifiers) {
      assert.doesNotThrow(() => new DiagnosticIdentifier(value));
    }
  });

  it('should reject invalid identifier values', ({ assert }) => {
    const invalidIdentifiers = [
      '',
      ' ',
      'hl7 parser',
      'hl7/parser',
      'hl7\\parser',
      'hl7@parser',
      'hl7:parser',
      'hl7#parser',
    ];

    for (const value of invalidIdentifiers) {
      assert.throws(() => new DiagnosticIdentifier(value), {
        name: 'TypeError',
        message: `Invalid component identifier: "${value}".`,
      });
    }
  });

  it('should reject non-string values', ({ assert }) => {
    const invalidValues = [undefined, null, 123, true, {}, []];

    for (const value of invalidValues) {
      assert.throws(() => new DiagnosticIdentifier(value), {
        name: 'TypeError',
        message: `Invalid component identifier: "${value}".`,
      });
    }
  });

  it('should expose the identifier through a getter', ({ assert }) => {
    const identifier = new DiagnosticIdentifier('hl7.parser');

    assert.equal(identifier.value, 'hl7.parser');
  });

  it('should freeze the instance', ({ assert }) => {
    const identifier = new DiagnosticIdentifier('hl7.parser');

    assert.equal(Object.isFrozen(identifier), true);
  });
});

describe('resolveIdentifier', () => {
  it('should return the same instance when identifier is already resolved', ({
    assert,
  }) => {
    const identifier = new DiagnosticIdentifier('hl7.parser');

    const resolved = resolveIdentifier(identifier);

    assert.strictEqual(resolved, identifier);
  });

  it('should create an identifier from a valid string', ({ assert }) => {
    const resolved = resolveIdentifier('hl7.parser');

    assert.ok(resolved instanceof DiagnosticIdentifier);
    assert.equal(resolved.value, 'hl7.parser');
  });

  it('should reject an invalid identifier', ({ assert }) => {
    assert.throws(() => resolveIdentifier('hl7/parser'), {
      name: 'TypeError',
      message: `Invalid component identifier: "hl7/parser".`,
    });
  });

  it('should reject non-string values', ({ assert }) => {
    assert.throws(() => resolveIdentifier(null), TypeError);
  });
});
