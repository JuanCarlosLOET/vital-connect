import { it, describe } from 'node:test';
import { DiagnosticContext } from '#shared/diagnostics/domain/context.js';
import {
  valideSeverity,
  isSeverityAtLeast,
  SEVERITY,
} from '#shared/diagnostics/domain/severity.js';
import { assert, log } from 'console';

const validSeverities = Object.values(SEVERITY);

describe('valideSeverity', () => {
  it('should accept every valid severity', ({ assert }) => {
    for (const severity of Object.values(SEVERITY)) {
      assert.doesNotThrow(() => valideSeverity(severity));
    }
  });

  it('should throw TypeError for invalid severity', ({ assert }) => {
    const invalidSeverities = [
      'INFO',
      'WARNING',
      'ERROR',
      'FATAL',
      'UNKNOWN',
      '',
      null,
      undefined,
      123,
    ];

    for (const severity of invalidSeverities) {
      assert.throws(
        () => {
          valideSeverity(severity);
        },
        {
          name: 'TypeError',
          message: `Invalid severity: ${severity}. Must be one of: ${validSeverities.join(', ')}`,
        },
      );
    }
  });
});

describe('isSeverityAtLeast', () => {
  it('should return true when both severities are equal', ({ assert }) => {
    for (const severity of validSeverities) {
      assert.equal(isSeverityAtLeast(severity, severity), true);
    }
  });

  it("'should return true when severity exceeds threshold", ({ assert }) => {
    assert.equal(isSeverityAtLeast(SEVERITY.FATAL, SEVERITY.ERROR), true);
  });

  it('should return false when severity is below threshold', ({ assert }) => {
    assert.equal(isSeverityAtLeast(SEVERITY.ERROR, SEVERITY.FATAL), false);
  });

  it('should reject invalid severity level', ({ assert }) => {
    assert.throws(
      () => isSeverityAtLeast('INVALID', SEVERITY.ERROR),
      TypeError,
    );
  });

  it('should reject invalid threshold', ({ assert }) => {
    assert.throws(
      () => isSeverityAtLeast(SEVERITY.ERROR, 'INVALID'),
      TypeError,
    );
  });
});
