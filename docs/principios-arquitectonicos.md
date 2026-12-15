# Principios Arquitectónicos

Este documento establece los principios obligatorios que rigen el diseño y la implementación del sistema. Cada principio es verificable y tiene justificación explícita.

---

## 1. Dependency Inversion Principle (DIP)

### Regla
- **Domain** y **Application** definen **ports** (interfaces/contratos)
- **Infrastructure** implementa **adapters** que satisfacen esos ports
- La dirección de dependencia **siempre apunta hacia adentro** (hacia el núcleo)

### Verificación
```javascript
// ❌ PROHIBIDO: Domain importando infrastructure
// import { MongoClient } from 'mongodb'; // En domain/
// import express from 'express'; // En application/

// ✅ CORRECTO: Domain define port
// domain/ports/MonitorRepositoryPort.js
export interface MonitorRepositoryPort {
  findById(id: MonitorId): Promise<Monitor | null>;
  save(monitor: Monitor): Promise<void>;
}

// ✅ CORRECTO: Infrastructure implementa adapter
// infrastructure/adapters/mongodb/MonitorRepositoryAdapter.js
export class MonitorRepositoryAdapter implements MonitorRepositoryPort {
  constructor(private readonly db: Db) {}
  // ... implementación MongoDB
}
```

### Justificación
Permite sustituir MongoDB, Express, Pino, WebSocket sin tocar reglas de negocio. Facilita testing con fakes/stubs.

---

## 2. Single Responsibility Principle (SRP)

### Regla
Cada módulo, clase o función tiene **una sola razón para cambiar**.

### Aplicación por Capa

| Capa | Responsabilidad Única |
|------|----------------------|
| **Transport** | Solo bytes: TCP/UDP, buffers, reconexión |
| **Frame Extraction** | Solo MLLP: VT/FS/CR, framing, defragmentación |
| **Tokenizer** | Solo separadores HL7: MSH delimitadores, estructura anidada |
| **Navigator** | Solo acceso seguro por ruta: `PID-5.1`, `OBX-3.1` |
| **Mapper** | Solo transformación HL7 → Domain/DTO |
| **Validation Engine** | Solo ejecutar reglas, agrupar resultados |
| **Use Case** | Solo orquestar: validar invariantes, coordinar ports |
| **Repository Adapter** | Solo mapping Domain ↔ Document, queries MongoDB |
| **HTTP Controller** | Solo mapping HTTP ↔ Use Case DTO |
| **WebSocket Adapter** | Solo mapping Domain Events ↔ WS Messages |

### Justificación
Cambios en protocolo HL7 no afectan reglas clínicas. Cambios en BD no afectan casos de uso. Cambios en UI no afectan dominio.

---

## 3. Separation of Concerns (SoC)

### Regla
Separación estricta entre:
1. **Protocolo HL7** (sintaxis, framing, segments)
2. **Dominio Clínico** (paciente, signos vitales, alarmas, episodios)
3. **Infraestructura** (TCP, MongoDB, HTTP, WebSocket, Logging)
4. **Aplicación** (orquestación, casos de uso, políticas)

### Límites Explícitos

```
┌─────────────────────────────────────────────────────────┐
│                    DOMAIN                               │
│  Patient, VitalSign, Alarm, Monitor, Episode           │
│  Business Rules, Invariants, Domain Events             │
│  NO: HL7 types, TCP, MongoDB, Express, Pino, WS       │
└─────────────────────────────────────────────────────────┘
                            ▲
                            │ implements ports
┌─────────────────────────────────────────────────────────┐
│                  APPLICATION                            │
│  Use Cases, DTOs, Input/Output Ports, Policies         │
│  NO: Express, MongoDB, Pino, WebSocket concreto        │
└─────────────────────────────────────────────────────────┘
                            ▲
                            │ implements ports
┌─────────────────────────────────────────────────────────┐
│               INFRASTRUCTURE                            │
│  Adapters: TCP, MLLP, HL7 Parser, MongoDB, Express,    │
│  Pino, WebSocket, Config, Metrics                      │
└─────────────────────────────────────────────────────────┘
```

### Justificación
Aislar volatilidad: protocolo HL7 cambia poco, dominio clínico evoluciona, infraestructura cambia a menudo.

---

## 4. Explicit Dependency Injection

### Regla
- **Constructor Injection** obligatorio
- **Composition Root** único y explícito
- **NO** service locator, **NO** global singletons, **NO** import side-effects

### Estructura Composition Root

```javascript
// composition/main.js - ÚNICO punto de wiring
import { createServer } from './infrastructure/http/expressServer.js';
import { createMongoClient } from './infrastructure/persistence/mongoClient.js';
import { createPinoLogger } from './infrastructure/logging/pinoLogger.js';
import { createWebSocketServer } from './infrastructure/websocket/wsServer.js';
import { createTcpServer } from './infrastructure/transport/tcpServer.js';
import { createUdpListener } from './infrastructure/transport/udpListener.js';

// Adapters (implementan ports)
import { MongoMonitorRepository } from './infrastructure/adapters/mongodb/MongoMonitorRepository.js';
import { MongoVitalSignRepository } from './infrastructure/adapters/mongodb/MongoVitalSignRepository.js';
import { MongoAlarmRepository } from './infrastructure/adapters/mongodb/MongoAlarmRepository.js';
import { MongoAuditRepository } from './infrastructure/adapters/mongodb/MongoAuditRepository.js';
import { PinoLoggerAdapter } from './infrastructure/adapters/logging/PinoLoggerAdapter.js';
import { WebSocketEventPublisher } from './infrastructure/adapters/websocket/WebSocketEventPublisher.js';
import { TcpMindrayAdapter } from './infrastructure/adapters/mindray/TcpMindrayAdapter.js';
import { UdpDiscoveryAdapter } from './infrastructure/adapters/mindray/UdpDiscoveryAdapter.js';
import { Hl7MessageProcessor } from './infrastructure/hl7/Hl7MessageProcessor.js';

// Use Cases (reciben ports por constructor)
import { DiscoverMonitorsUseCase } from './application/use-cases/monitor/DiscoverMonitorsUseCase.js';
import { ConnectMonitorUseCase } from './application/use-cases/monitor/ConnectMonitorUseCase.js';
import { ProcessVitalSignsUseCase } from './application/use-cases/vitals/ProcessVitalSignsUseCase.js';
import { ProcessAlarmsUseCase } from './application/use-cases/alarms/ProcessAlarmsUseCase.js';
import { GetMonitorsUseCase } from './application/use-cases/monitor/GetMonitorsUseCase.js';
import { GetVitalSignsHistoryUseCase } from './application/use-cases/vitals/GetVitalSignsHistoryUseCase.js';
import { GetAlarmsHistoryUseCase } from './application/use-cases/alarms/GetAlarmsHistoryUseCase.js';
import { GetAuditLogUseCase } from './application/use-cases/audit/GetAuditLogUseCase.js';

// HTTP Controllers (inbound adapters)
import { MonitorController } from './infrastructure/http/controllers/MonitorController.js';
import { VitalSignController } from './infrastructure/http/controllers/VitalSignController.js';
import { AlarmController } from './infrastructure/http/controllers/AlarmController.js';
import { AuditController } from './infrastructure/http/controllers/AuditController.js';

// Wiring
const logger = createPinoLogger(config);
const loggerAdapter = new PinoLoggerAdapter(logger);
const db = await createMongoClient(config);
const wsServer = createWebSocketServer(config);
const wsPublisher = new WebSocketEventPublisher(wsServer, loggerAdapter);

const monitorRepo = new MongoMonitorRepository(db, loggerAdapter);
const vitalSignRepo = new MongoVitalSignRepository(db, loggerAdapter);
const alarmRepo = new MongoAlarmRepository(db, loggerAdapter);
const auditRepo = new MongoAuditRepository(db, loggerAdapter);

const hl7Processor = new Hl7MessageProcessor(loggerAdapter);

const discoverMonitors = new DiscoverMonitorsUseCase(
  monitorRepo, hl7Processor, loggerAdapter
);
const connectMonitor = new ConnectMonitorUseCase(
  monitorRepo, vitalSignRepo, alarmRepo, hl7Processor, wsPublisher, loggerAdapter
);
const processVitalSigns = new ProcessVitalSignsUseCase(
  vitalSignRepo, monitorRepo, wsPublisher, loggerAdapter
);
const processAlarms = new ProcessAlarmsUseCase(
  alarmRepo, monitorRepo, wsPublisher, loggerAdapter
);

// ... resto de use cases

const tcpServer = createTcpServer(config, new TcpMindrayAdapter(
  connectMonitor, processVitalSigns, processAlarms, hl7Processor, loggerAdapter
));

const udpListener = createUdpListener(config, new UdpDiscoveryAdapter(
  discoverMonitors, hl7Processor, loggerAdapter
));

const httpServer = createServer(config, [
  new MonitorController(getMonitors, loggerAdapter),
  new VitalSignController(getVitalSignsHistory, loggerAdapter),
  new AlarmController(getAlarmsHistory, loggerAdapter),
  new AuditController(getAuditLog, loggerAdapter),
], loggerAdapter);

// Startup
await Promise.all([
  tcpServer.start(),
  udpListener.start(),
  httpServer.start(),
  wsServer.start(),
]);
```

### Justificación
Wiring centralizado = auditoría fácil, testing fácil, sin dependencias ocultas, startup ordenado.

---

## 5. High Cohesion, Low Coupling

### Regla
- **Cohesión alta**: Elementos relacionados están juntos (feature-first)
- **Acoplamiento bajo**: Módulos se comunican solo por ports definidos

### Organización por Feature (no por capa técnica)

```
src/
├── domain/
│   ├── monitor/
│   │   ├── Monitor.js
│   │   ├── MonitorId.js
│   │   ├── MonitorStatus.js
│   │   └── events/
│   │       ├── MonitorDiscovered.js
│   │       ├── MonitorConnected.js
│   │       └── MonitorDisconnected.js
│   ├── patient/
│   │   ├── Patient.js
│   │   ├── PatientId.js
│   │   ├── PatientType.js
│   │   └── events/
│   │       ├── PatientAdmitted.js
│   │       ├── PatientDischarged.js
│   │       └── PatientChanged.js
│   ├── vitals/
│   │   ├── VitalSign.js
│   │   ├── ParameterId.js
│   │   ├── Measurement.js
│   │   └── ValidationRules.js
│   ├── alarm/
│   │   ├── Alarm.js
│   │   ├── AlarmType.js (Physiological | Technical)
│   │   ├── AlarmPriority.js (High | Medium | Low | Message)
│   │   ├── AlarmState.js (Active | Acknowledged | Resolved)
│   │   └── events/
│   │       ├── AlarmRaised.js
│   │       ├── AlarmAcknowledged.js
│   │       └── AlarmResolved.js
│   └── shared/
│       ├── ValueObject.js
│       ├── Entity.js
│       ├── DomainEvent.js
│       └── DomainError.js
│
├── application/
│   ├── ports/
│   │   ├── inbound/
│   │   │   ├── MonitorDiscoveryPort.js
│   │   │   ├── MonitorConnectionPort.js
│   │   │   ├── VitalSignsProcessingPort.js
│   │   │   ├── AlarmsProcessingPort.js
│   │   │   ├── MonitorQueryPort.js
│   │   │   ├── VitalsHistoryQueryPort.js
│   │   │   ├── AlarmsHistoryQueryPort.js
│   │   │   └── AuditQueryPort.js
│   │   └── outbound/
│   │       ├── MonitorRepositoryPort.js
│   │       ├── VitalSignRepositoryPort.js
│   │       ├── AlarmRepositoryPort.js
│   │       ├── AuditRepositoryPort.js
│   │       ├── EventPublisherPort.js
│   │       ├── LoggerPort.js
│   │       ├── Hl7ParserPort.js
│   │       └── ClockPort.js
│   ├── use-cases/
│   │   ├── monitor/
│   │   │   ├── DiscoverMonitorsUseCase.js
│   │   │   ├── ConnectMonitorUseCase.js
│   │   │   └── GetMonitorsUseCase.js
│   │   ├── vitals/
│   │   │   ├── ProcessVitalSignsUseCase.js
│   │   │   └── GetVitalSignsHistoryUseCase.js
│   │   ├── alarms/
│   │   │   ├── ProcessAlarmsUseCase.js
│   │   │   └── GetAlarmsHistoryUseCase.js
│   │   └── audit/
│   │       └── GetAuditLogUseCase.js
│   ├── dtos/
│   │   ├── MonitorDto.js
│   │   ├── VitalSignDto.js
│   │   ├── AlarmDto.js
│   │   └── AuditEntryDto.js
│   └── policies/
│       ├── ReconnectionPolicy.js
│       ├── VitalSignValidationPolicy.js
│       └── AlarmDeduplicationPolicy.js
│
├── infrastructure/
│   ├── adapters/
│   │   ├── inbound/
│   │   │   ├── http/
│   │   │   │   ├── controllers/
│   │   │   │   ├── routes/
│   │   │   │   ├── middleware/
│   │   │   │   └── dtos/
│   │   │   └── websocket/
│   │   │       ├── WebSocketGateway.js
│   │   │       ├── ConnectionManager.js
│   │   │       └── MessageDispatcher.js
│   │   └── outbound/
│   │       ├── mongodb/
│   │       │   ├── MongoMonitorRepository.js
│   │       │   ├── MongoVitalSignRepository.js
│   │       │   ├── MongoAlarmRepository.js
│   │       │   ├── MongoAuditRepository.js
│   │       │   └── mappers/
│   │       ├── logging/
│   │       │   └── PinoLoggerAdapter.js
│   │       ├── websocket/
│   │       │   └── WebSocketEventPublisher.js
│   │       ├── mindray/
│   │       │   ├── TcpMindrayAdapter.js
│   │       │   └── UdpDiscoveryAdapter.js
│   │       └── hl7/
│   │           ├── Hl7MessageProcessor.js
│   │           ├── tokenizer/
│   │           ├── navigator/
│   │           └── mapper/
│   ├── transport/
│   │   ├── tcp/
│   │   │   ├── TcpServer.js
│   │   │   ├── TcpConnection.js
│   │   │   └── TcpEchoManager.js
│   │   └── udp/
│   │       ├── UdpListener.js
│   │       └── UdpMessageHandler.js
│   ├── persistence/
│   │   ├── mongodb/
│   │   │   ├── MongoClient.js
│   │   │   ├── Collections.js
│   │   │   └── Indexes.js
│   │   └── migrations/
│   ├── logging/
│   │   └── PinoLogger.js
│   ├── websocket/
│   │   ├── WsServer.js
│   │   ├── WsSession.js
│   │   └── WsAuthenticator.js
│   ├── config/
│   │   └── ConfigLoader.js
│   └── metrics/
│       └── MetricsCollector.js
│
└── composition/
    └── main.js
```

### Justificación
Feature-first = cambios localizados, ownership claro, testing por feature, onboarding fácil.

---

## 6. Fail Fast

### Regla
- Validar **temprano** en boundaries (inbound adapters, use case entry)
- **Tipos de error diferenciados**: DomainError, ApplicationError, ValidationError, InfrastructureError
- **Nunca** silenciar errores sin decisión explícita
- **Correlation ID** en cada request/connection para trazabilidad

### Ejemplo Use Case Entry

```javascript
export class ProcessVitalSignsUseCase {
  constructor(
    private readonly vitalSignRepo: VitalSignRepositoryPort,
    private readonly monitorRepo: MonitorRepositoryPort,
    private readonly eventPublisher: EventPublisherPort,
    private readonly logger: LoggerPort,
    private readonly clock: ClockPort,
    private readonly validationPolicy: VitalSignValidationPolicy
  ) {}

  async execute(input: ProcessVitalSignsInput): Promise<ProcessVitalSignsOutput> {
    // 1. Fail fast: validar input
    if (!input.monitorId) {
      throw new ApplicationError('MISSING_MONITOR_ID', 'Monitor ID is required');
    }
    if (!input.hl7Message) {
      throw new ApplicationError('MISSING_HL7_MESSAGE', 'HL7 message is required');
    }

    // 2. Fail fast: monitor existe y está conectado
    const monitor = await this.monitorRepo.findById(input.monitorId);
    if (!monitor) {
      throw new DomainError('MONITOR_NOT_FOUND', `Monitor ${input.monitorId} not found`);
    }
    if (!monitor.isConnected()) {
      throw new DomainError('MONITOR_DISCONNECTED', `Monitor ${input.monitorId} is not connected`);
    }

    // 3. Parsear y validar HL7 (delegado a processor)
    const parseResult = await this.hl7Processor.parseORU(input.hl7Message);
    if (parseResult.isFailure) {
      throw new ValidationError('HL7_PARSE_FAILED', parseResult.errors);
    }

    // 4. Validar reglas de negocio
    const validationResult = this.validationPolicy.validate(parseResult.vitalSigns);
    if (validationResult.hasErrors) {
      // Registrar pero no fallar: valores inválidos se marcan, no rechazan mensaje
      this.logger.warn('Vital sign validation warnings', {
        monitorId: input.monitorId,
        warnings: validationResult.warnings,
      });
    }

    // 5. Persistir y publicar
    const savedSigns = await this.vitalSignRepo.saveMany(parseResult.vitalSigns);
    await this.eventPublisher.publishVitalSignsUpdated({
      monitorId: input.monitorId,
      vitalSigns: savedSigns,
      timestamp: this.clock.now(),
    });

    return { vitalSigns: savedSigns };
  }
}
```

### Justificación
Errores detectados temprano = debugging fácil, no estado inconsistente, observabilidad clara.

---

## 7. Contract-First Programming

### Regla
- **Ports** = contratos explícitos (interfaces TypeScript/JSDoc)
- **Adapters** implementan contratos, no al revés
- **DTOs** en boundaries (inbound/outbound), no domain objects
- **Versionado** de contratos cuando cambian

### Ejemplo Port

```javascript
// application/ports/outbound/VitalSignRepositoryPort.js
/**
 * @interface VitalSignRepositoryPort
 * Contrato para persistencia de signos vitales.
 * Implementado por MongoDB adapter.
 */
export interface VitalSignRepositoryPort {
  /**
   * Guarda múltiples signos vitales atómicamente.
   * @param vitalSigns - Array de VitalSign domain entities
   * @returns Array de VitalSign guardados con IDs asignados
   * @throws PersistenceError si falla escritura
   */
  saveMany(vitalSigns: VitalSign[]): Promise<VitalSign[]>;

  /**
   * Busca signos vitales por monitor y rango temporal.
   * @param monitorId - Identificador del monitor
   * @param from - Inicio rango (inclusive)
   * @param to - Fin rango (inclusive)
   * @param parameterIds - Opcional: filtrar por parámetros
   * @returns Array de VitalSign ordenados por timestamp asc
   * @throws PersistenceError si falla consulta
   */
  findByMonitorAndTimeRange(
    monitorId: MonitorId,
    from: Date,
    to: Date,
    parameterIds?: ParameterId[]
  ): Promise<VitalSign[]>;

  /**
   * Busca último valor conocido por parámetro.
   * @param monitorId - Identificador del monitor
   * @param parameterId - Parámetro específico
   * @returns VitalSign o null si no existe
   */
  findLatestByParameter(
    monitorId: MonitorId,
    parameterId: ParameterId
  ): Promise<VitalSign | null>;
}
```

### Justificación
Contratos estables = evoluciona implementación sin romper consumidores, testing con fakes, documentación viva.

---

## 8. Immutability Where It Matters

### Regla
- **Value Objects**: Siempre inmutables (PatientId, MonitorId, ParameterId, VitalSignValue)
- **Entities**: Mutación controlada vía métodos de negocio (no setters públicos)
- **Domain Events**: Inmutables, representan hecho pasado
- **DTOs**: Inmutables (Object.freeze o readonly properties)
- **Parsed HL7**: Inmutable después de tokenizado

### Ejemplo Value Object

```javascript
// domain/vitals/ParameterId.js
export class ParameterId {
  private readonly _value: number;
  private readonly _name: string;

  private constructor(value: number, name: string) {
    if (!Number.isInteger(value) || value <= 0) {
      throw new DomainError('INVALID_PARAMETER_ID', `Parameter ID must be positive integer: ${value}`);
    }
    this._value = value;
    this._name = name;
    Object.freeze(this);
  }

  static create(value: number, name: string): ParameterId {
    return new ParameterId(value, name);
  }

  static fromMHC(code: number): ParameterId {
    const name = MHC_CODES[code]?.name ?? `UNKNOWN_${code}`;
    return new ParameterId(code, name);
  }

  get value(): number { return this._value; }
  get name(): string { return this._name; }

  equals(other: ParameterId): boolean {
    return other instanceof ParameterId && this._value === other._value;
  }

  toString(): string { return `${this._value}^${this._name}`; }
}
```

### Justificación
Inmutabilidad = thread-safety, predictibilidad, fácil razonamiento, no side-effects en domain logic.

---

## 9. Operational vs Programming Errors

### Regla
Separación estricta:

| Categoría | Ejemplos | Manejo |
|-----------|----------|--------|
| **Operational** (esperados) | Monitor desconectado, HL7 malformado, validación fallida, BD timeout | Tipados, manejados, logged, retry policy |
| **Programming** (bugs) | Null reference, tipo incorrecto, invariante rota, assertion fallida | Crash inmediato, stack trace, alerta on-call |

### Implementación

```javascript
// shared/errors/DomainError.js - Operational
export class DomainError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly context?: Record<string, unknown>,
    public readonly cause?: Error
  ) {
    super(message);
    this.name = 'DomainError';
    Error.captureStackTrace(this, this.constructor);
  }
}

// shared/errors/ApplicationError.js - Operational
export class ApplicationError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 400,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApplicationError';
    Error.captureStackTrace(this, this.constructor);
  }
}

// shared/errors/ValidationError.js - Operational
export class ValidationError extends Error {
  constructor(
    public readonly code: string,
    public readonly failures: ValidationFailure[],
    public readonly warnings: ValidationWarning[] = []
  ) {
    super(`Validation failed: ${failures.map(f => f.message).join('; ')}`);
    this.name = 'ValidationError';
    Error.captureStackTrace(this, this.constructor);
  }
}

// Infrastructure errors - Operational
export class PersistenceError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly cause: Error,
    public readonly isRetryable: boolean = false
  ) {
    super(message);
    this.name = 'PersistenceError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export class TransportError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly cause?: Error,
    public readonly isRecoverable: boolean = true
  ) {
    super(message);
    this.name = 'TransportError';
    Error.captureStackTrace(this, this.constructor);
  }
}

// Programming errors = usar Error nativo, assert, never throw DomainError para bugs
function assertNever(x: never): never {
  throw new Error(`Unexpected value: ${x}`);
}
```

### Justificación
Operational errors = parte del dominio, se manejan. Programming errors = bugs, deben fallar rápido y ruido.

---

## 10. Observability by Design

### Regla
- **Correlation ID** propagado en toda cadena: UDP → TCP → HL7 → Use Case → DB → WS
- **Structured logging** (Pino) con serializers, redaction, levels
- **Metrics ports** para latencia, throughput, errores, colas
- **No logs de datos sensibles** (PHI, HL7 crudo, tokens)

### Correlation ID Flow

```
UDP Message Received
    │
    ▼
┌──────────────────────────────────────┐
│ correlationId = generateId()         │
│ logger.child({ correlationId })      │
└──────────────────────────────────────┘
    │
    ├──► Frame Extraction (child logger)
    │
    ├──► HL7 Tokenizer (child logger)
    │
    ├──► HL7 Parser (child logger)
    │
    ├──► Mapper (child logger)
    │
    ├──► Use Case (logger con correlationId)
    │       │
    │       ├──► Repository (child logger)
    │       │
    │       └──► Event Publisher (correlationId en evento)
    │
    └──► WebSocket Adapter (correlationId en mensaje)
```

### Pino Redaction Config

```javascript
const logger = pino({
  level: config.logLevel,
  redact: {
    paths: [
      '*.hl7RawMessage',      // HL7 completo
      '*.patientName',        // PHI
      '*.patientId',          // PHI
      '*.medicalRecordNumber', // PHI
      '*.authorization',      // Auth headers
      '*.token',              // JWT tokens
      '*.password',           // Credenciales
      'req.headers.authorization',
      'req.headers.cookie',
    ],
    censor: '[REDACTED]',
  },
  serializers: {
    err: pino.stdSerializers.err,
    req: (req) => ({
      method: req.method,
      url: req.url,
      correlationId: req.correlationId,
      // NO: body, headers sensibles
    }),
    res: (res) => ({
      statusCode: res.statusCode,
      correlationId: res.correlationId,
    }),
  },
  formatters: {
    level: (label) => ({ level: label }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});
```

### Justificación
Observabilidad no es afterthought. Correlation ID = debugging distribuido. Redaction = compliance por defecto.

---

## Matriz de Cumplimiento de Principios

| Principio | Domain | Application | Infrastructure | Composition |
|-----------|--------|-------------|----------------|-------------|
| DIP | Define ports | Define ports, usa ports | Implementa ports | Wire ports→adapters |
| SRP | Entities, VOs, Events, Rules | Use Cases, DTOs, Policies | Adapters, Transport, Parsers | Solo wiring |
| SoC | Solo dominio clínico | Solo orquestación | Solo technical details | Solo composición |
| DI Explícita | N/A | Constructor ports | Constructor adapters | Único punto wiring |
| High Cohesion | Por aggregate | Por use case | Por adapter type | N/A |
| Fail Fast | Invariantes en métodos | Entry validation | Timeouts, retries | Startup validation |
| Contract-First | Domain interfaces | Port interfaces | Implementa ports | N/A |
| Immutability | VOs, Events, DTOs | DTOs frozen | Config frozen | N/A |
| Error Separation | DomainError | ApplicationError, ValidationError | InfrastructureError subtypes | N/A |
| Observability | Domain events con correlationId | Use case logging | Structured logs, metrics | CorrelationId generation |

---

## Decisiones Derivadas (ADR Preview)

| ADR | Título | Estado |
|-----|--------|--------|
| ADR-001 | Hexagonal Architecture Adoption | Aprobado |
| ADR-002 | Three-Layer HL7 Parser (Tokenizer/Navigator/Mapper) | Aprobado |
| ADR-003 | Validation Engine as Independent Module | Aprobado |
| ADR-004 | Error Taxonomy by Layer | Aprobado |
| ADR-005 | Pino as Logging Adapter with Redaction | Aprobado |
| ADR-006 | MongoDB Behind Repository Ports | Aprobado |
| ADR-007 | Express as Inbound HTTP Adapter | Aprobado |
| ADR-008 | WebSocket as Outbound Event Adapter | Aprobado |
| ADR-009 | Composition Root Pattern | Aprobado |
| ADR-010 | node:test for All Testing | Aprobado |
| ADR-011 | MLLP Frame Extraction Separation | Aprobado |
| ADR-012 | Correlation ID Propagation | Aprobado |
| ADR-013 | Operational vs Programming Error Separation | Aprobado |
| ADR-014 | Feature-First Module Organization | Aprobado |
