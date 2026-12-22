const LocationSymbol = Symbol('Location');

export class Location {
  constructor(data = {}) {
    const { service, component, operation, metadata = {} } = data;

    this[LocationSymbol] = true;
    this.service = service || 'unknown'; // Nombre del servicio/módulo;
    this.component = component || 'unknown'; // Componente específico (ej: 'tcp-connection', 'hl7-parser')
    this.operation = operation || 'unknown'; // Operación en curso (ej: 'connect', 'parse', 'process')

    this.metadata = Object.freeze({ ...metadata });

    Object.freeze(this);
  }

  with(extra) {
    return new Location({
      service: this.service,
      component: this.component,
      operation: this.operation,
      metadata: { ...this.metadata, ...Object.freeze(extra) }
    });
  }

  toJSON() {
    return Object.freeze({
      service: this.service,
      component: this.component,
      operation: this.operation,
      metadata: this.metadata
    });
  }
}
