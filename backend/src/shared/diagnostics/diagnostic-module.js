import { createDiagnosticLogger } from '#shared/diagnostics/infraestructure/logger/logger.js';
import { DiagnosticAdapter } from '#shared/diagnostics/infraestructure/adapters/outbound/diagnostic-adapter.js';
import { DiagnosticCollector } from '#shared/diagnostics/application/collector.js';

const logger = createDiagnosticLogger();
const sink = new DiagnosticAdapter(logger);

export const collector = new DiagnosticCollector({
  sink,
});
