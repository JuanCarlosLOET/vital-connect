import { log } from 'node:console';
import {
  splitHL7Segment,
  splitHL7Field,
  splitHL7Repetition,
  splitHL7Component,
  splitHL7SubComponent
} from './infraestructure/protocols/hl7/parser/splitter.js';

// const p = new HL7Parser();
//
// const msg =
//   'MSH|^~\\&|Mindray|Gateway|||||ORU^R01|2|P|2.3.1|\rPID|||M1015_00010||John^||20091112|M|||^^^^|||\rPV1||I|^^ICU&Bed5&3232241659&0&0|||||||||||||||A||||||||||||||||||||||||||20091201111211\rOBR||||Mindray Monitor|||20091203121631|\r';
//
// p.write(Buffer.from(msg));

const msg =
  'MSH|^~\\&|Mindray|Gateway|||||ORU^R01|2|P|2.3.1|\rPID|||M1015_00010||John^||20091112|M|||^^^^|||\rPV1||I~A|^^ICU&Bed5&3232241659&0&0|||||||||||||||A||||||||||||||||||||||||||20091201111211\rOBR||||Mindray Monitor|||20091203121631|\r';

let a = [];
for (const item of splitHL7Segment(msg)) {
  a.push(item);
  for (const item1 of splitHL7Field(item)) {
    for (const item2 of splitHL7Repetition(item1)) {
      for (const item3 of splitHL7Component(item2)) {
        for (const item4 of splitHL7SubComponent(item3)) {
          log(item4);
        }
      }
    }
  }
}

debugger;
