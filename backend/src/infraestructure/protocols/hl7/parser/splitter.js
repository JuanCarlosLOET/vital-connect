import { log } from 'node:console';

const SEGMENT_ID_LENGTH = 3;

export function* splitter(raw, delimiter, { includeLast = true } = {}) {
  let start = 0;
  let sequence = 1;

  for (let index = 0; index < raw.length; index++) {
    const byte = raw[index];

    if (byte === delimiter) {
      yield { sequence: sequence++, value: raw.slice(start, index) };
      start = index + 1;
    }
  }

  const value = raw.slice(start);

  if (value === null) return;

  if (includeLast || start < raw.length) {
    yield { sequence, value: raw.slice(start) };
  }
}

// TODO: confirmar proceso de diagnostico
// TODO: definir código de error o si merece una instancia propia de error asdasd
// TODO: definir validaciones

export function* splitHL7Segment(raw, delimiter = '\r') {
  const segments = splitter(raw, delimiter, { includeLast: false });

  for (const { sequence, value } of segments) {
    const segment = value.toString();
    yield {
      id: readSegmentId(segment),
      raw: segment,
      sequence,
      fields: []
    };
  }
}

export function* splitHL7Field(segment, delimiter = '|') {
  const { raw, fields } = segment;
  const fieldParts = splitter(raw, delimiter);

  for (const { sequence, value } of fieldParts) {
    const fieldNode = {
      index: sequence,
      raw: value,
      presence: 'null',
      repetitions: []
    };

    fields.push(fieldNode);

    yield fieldNode;
  }
}

export function* splitHL7Repetition(field, delimiter = '~') {
  const { raw, repetitions } = field;

  const repetitionParts = splitter(raw, delimiter);

  for (const { sequence, value } of repetitionParts) {
    const repetitionNode = {
      position: sequence,
      raw: value,
      components: []
    };

    log(repetitions);
    repetitions.push(repetitionNode);

    yield repetitionNode;
  }
}

export function* splitHL7Component(repetition, delimiter = '^') {
  const { raw, components } = repetition;

  const parts = splitter(raw, delimiter);

  for (const { sequence, value } of parts) {
    const node = {
      position: sequence,
      raw: value,
      subcomponents: []
    };

    components.push(node);

    yield node;
  }
}

export function* splitHL7SubComponent(component, delimiter = '&') {
  const { raw, subcomponents } = component;

  const parts = splitter(raw, delimiter);

  for (const { sequence, value } of parts) {
    const node = {
      position: sequence,
      raw: value
    };

    subcomponents.push(node);

    yield node;
  }
}

function readSegmentId(raw) {
  return raw.slice(0, SEGMENT_ID_LENGTH);
}
