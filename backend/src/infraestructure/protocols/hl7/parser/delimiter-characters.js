import { readSegmentId } from './utils.js';

export const DELIMITERS_DEFAULT = Object.freeze({
  FIELD: 0x7c,
  COMPONENT: 0x5e,
  REPETITION: 0x7e,
  ESCAPE: 0x5c,
  SUBCOMPONENT: 0x26,
  SEGMENT: 0x0d
});

const MSH_ID = Buffer.from('MSH');
const FIELD_SEPARATOR_INDEX = 3;
const MSH_ENCODING_START = 4;
const MSH_ENCODING_LENGTH = 4;

const isAlphanumeric = (byte) =>
  (byte >= 0x30 && byte <= 0x39) ||
  (byte >= 0x41 && byte <= 0x5a) ||
  (byte >= 0x61 && byte <= 0x7a);

const isValidDelimiter = (byte) => byte >= 0x21 && byte <= 0x7e && !isAlphanumeric(byte);

export function createDelimiters(segment) {
  const fieldSeparator = segment[FIELD_SEPARATOR_INDEX];

  if (fieldSeparator === undefined) {
    throw new Error('MSH segment is too short');
  }

  const encodingStart = MSH_ENCODING_START;
  const encodingEnd = segment.indexOf(fieldSeparator, MSH_ENCODING_START);

  if (encodingEnd === -1) {
    throw new Error('MSH-2 is not terminated by the field separator');
  }

  const encodingLength = encodingEnd - encodingStart;

  if (encodingLength !== MSH_ENCODING_LENGTH) {
    throw new Error(
      `MSH-2 must have ${MSH_ENCODING_LENGTH} characters in HL7 v2.3.1, got ${encodingLength}`
    );
  }

  const encoding = segment.subarray(encodingStart, encodingEnd);

  const all = [fieldSeparator, ...encoding];

  if (new Set(all).size !== all.length) {
    throw new Error('MSH-1 and MSH-2 must not repeat a delimiter character');
  }

  for (const byte of all) {
    if (!isValidDelimiter(byte)) {
      throw new Error(`0x${byte.toString(16).padStart(2, '0')} cannot be used as an HL7 delimiter`);
    }
  }

  const [field, component, repetition, escape, subcomponent] = all;

  return {
    field,
    component,
    repetition,
    escape,
    subcomponent
  };
}

export class HL7Encoding {
  constructor({ field, repetition, component, subcomponent, escape } = {}) {
    this.field = field ?? DELIMITERS_DEFAULT.FIELD;
    this.repetition = repetition ?? DELIMITERS_DEFAULT.REPETITION;
    this.component = component ?? DELIMITERS_DEFAULT.COMPONENT;
    this.subcomponent = subcomponent ?? DELIMITERS_DEFAULT.SUBCOMPONENT;
    this.escape = escape ?? DELIMITERS_DEFAULT.ESCAPE;
  }
  static fromMSH2(MSH) {
    if (!Buffer.isBuffer(MSH)) {
      throw new Error('MSH segement must be a Buffer');
    }

    const id = readSegmentId(MSH);

    if (!id.equals(MSH_ID)) {
      throw new Error('message must start with MSH');
    }

    return new HL7Encoding(createDelimiters(MSH));
  }
}
