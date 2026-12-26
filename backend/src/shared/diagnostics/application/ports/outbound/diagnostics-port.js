export class DiagnosticPort {
  emit(diagnostic) {
    throw new Error("'emit() must be implemented by adapter'");
  }
}

export function isDiagnosticPort(sinkObj) {
  return sinkObj instanceof DiagnosticSink;
}
