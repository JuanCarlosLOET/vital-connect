export const FSM_STATE = Object.freeze({
  INIT: 'INIT',
  SEGMENT_ID: 'SEGMENT_ID',
  DATA: 'DATA',
  ESCAPE: 'ESCAPE'
});

export const TOKEN_LEVEL = Object.freeze({
  BYTE: 0,
  FIELD: 1,
  REPETITION: 2,
  COMPONENT: 3,
  SUBCOMPONENT: 4
});

export const TOKEN_TYPE = Object.freeze({
  SEGMENT_ID: 'SEGMENT_ID',
  DELIMITER: 'DELIMITER',
  DATA: 'DATA',
  ESCAPE: 'ESCAPE',
  SEGMENT_END: 'SEGMENT_END',
  MESSAGE_END: 'MESSAGE_END',
  ERROR: 'ERROR'
});
