/* eslint-disable */
import { log } from 'node:console';
import {
  splitHL7Segment,
  splitHL7Field,
  splitHL7Repetition,
  splitHL7Component,
  splitHL7SubComponent
} from './infraestructure/protocols/hl7/parser/splitter.js';

import {
  Diagnostic,
  Location,
  isDiagnostic,
  isValidPolicy,
  SEVERITY,
  SEVERITY_POLICY,
  isValidSeverity
} from './shared/diagnostics/domain/index.js';

const msg =
  'MSH|^~\\&|Mindray|Gateway|||||ORU^R01|2|P|2.3.1|\rPID|||M1015_00010||John^||20091112|M|||^^^^|||\rPV1||I~A|^^ICU&Bed5&3232241659&0&0|||||||||||||||A||||||||||||||||||||||||||20091201111211\rOBR||||Mindray Monitor|||20091203121631|\r';

const l = new Location({ service: 'casa', component: 'perro' });

const d = new Diagnostic({
  code: 'sd',
  message: 'casa',
  location: l,
  severity: SEVERITY.ERROR
});

log(d.toJSON());

/* eslint-enable  */
