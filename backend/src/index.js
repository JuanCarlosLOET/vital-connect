/* eslint-disable */
const msg =
  'MSH|^~\\&|Mindray|Gateway|||||ORU^R01|2|P|2.3.1|\rPID|||M1015_00010||John^||20091112|M|||^^^^|||\rPV1||I~A|^^ICU&Bed5&3232241659&0&0|||||||||||||||A||||||||||||||||||||||||||20091201111211\rOBR||||Mindray Monitor|||20091203121631|\r';

import { log } from 'console';

import { createDiagnostic, isDiagnostic } from "./shared/diagnostics/domain/diagnostic.js"

try{
const d = createDiagnostic({message:"message", severity:"info"})
}catch(e){
  log(e.message)
}
