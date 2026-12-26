/* eslint-disable */
const msg =
  'MSH|^~\\&|Mindray|Gateway|||||ORU^R01|2|P|2.3.1|\rPID|||M1015_00010||John^||20091112|M|||^^^^|||\rPV1||I~A|^^ICU&Bed5&3232241659&0&0|||||||||||||||A||||||||||||||||||||||||||20091201111211\rOBR||||Mindray Monitor|||20091203121631|\r';

import pino from "pino"



const logger = pino({name:"test", base:{service:"vital-connect", version:"1.0.1"}},)

const child = logger.child({module:"hl7"})
child.info("casa")


/* eslint-enable  */
