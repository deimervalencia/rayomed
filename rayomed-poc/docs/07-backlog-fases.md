# Backlog — Ruta de implementación posterior al prototipo

Los puntos son candidatos de trabajo; no equivalen a funcionalidades terminadas ni a compromisos cerrados. Cada ítem necesita issue, dueño, historia y evidencia (tests + captura + contrato). Utilizar pull requests pequeños y tener revisión de seguridad antes de modificar datos sensibles.

| Orden | ID | Historia / entrega | Dependencia | Aceptación mínima |
|---:|---|---|---|---|
| 0 | ARC-001 | Monorepo Vue/TS + Laravel 13 + PostgreSQL + Redis; entorno Docker/CI | Ninguna | Arranque reproducible y pruebas automatizadas |
| 1 | SEC-001 | Contexto tenant firmado, RBAC/ABAC, scopes y RLS | ARC-001 | Pruebas cross-tenant en todos los módulos |
| 2 | SEC-002 | Login real, sesiones, MFA progresivo, invitaciones y soporte limitado | SEC-001 | Revocación, throttling, auditoría |
| 3 | SAAS-001 | Alta de organizaciones, plantilla, módulos y plan | SEC-001/002 | Idempotente, sin datos de terceros |
| 4 | CRM-001 | Leads, pacientes, identidad, detección de duplicados | SEC-001 | FSM y fusiones humanas |
| 5 | CAL-001 | Agenda RayoMed con resources + restricciones PG | CRM-001 | 100 concurrentes → solo una reserva |
| 6 | INT-001 | Bridge outbox/inbox firmado y observabilidad | ARC-001, SEC-001 | Reintentos, DLQ e idempotencia |
| 7 | CAL-002 | Google Calendar/Meet + reconciliación | CAL-001, INT-001 | Desconexiones sin pérdida de cita |
| 8 | PRE-001 | Consulta Digital y enlaces seguros con consentimiento | CRM-001, SEC-002 | TTL, adjuntos privados, logs mínimos |
| 9 | QUO-001 | Catálogo, reglas, cotización versionada y PDF/web | CRM-001 | Cálculos auditables y aprobaciones |
| 10 | PKG-001 | Paquetes/sesiones y consumo atómico | CAL-001, QUO-001 | Cero saldo negativo y double charge |
| 11 | CLN-001 | Expediente básico, evoluciones, firma, adenda y permisos | PRE-001, SEC-001 | Modelo inmutable + UAT médico |
| 12 | AI-001 | Ray provider adapter, minimización y evaluaciones | CLN-001, INT-001 | Nunca firma ni prescribe autónomamente |
| 13 | FISC-001 | Caja, anticipos y estados separados | QUO-001 | Conciliación interna y auditoría |
| 14 | FISC-002 | MATIAS API: FEV/RIPS/catálogos regulatorios vigentes | FISC-001, CLN-001 | Sandbox, experto fiscal y aceptación |
| 15 | MSG-001 | EasyChatbot/Meta WABA, catálogos y plantillas | INT-001 | Identificador tenant verificado |
| 16 | AUTO-001 | Motor de reglas, tareas, aprobación, DLQ | INT-001 | Versionado y replay controlado |
| 17 | SEC-003 | Exportación clínica, privacidad y retención | CLN-001 | DPIA, permisos y UAT jurídico |
| 18 | OPS-001 | Observabilidad, staging, SLO, backups, restauración | ARC-001 | RTO/RPO verificados |
| 19 | MOB-001 | PWA y estudio de Flutter para app móvil | APIs estables | ADR de uso offline y control de sesión |

## Fases sugeridas

- **Fase A · fundación**: ARC + SEC + SAAS + CRM, seguridad y contratos. No permitir pacientes reales.
- **Fase B · flujo visible**: CAL + INT + PRE + QUO + PKG; validar proceso comercial y operativo.
- **Fase C · clínico/fiscal bajo validación**: CLN + AI + FISC; requiere especialistas médico y fiscal.
- **Fase D · conectividad y endurecimiento**: Google/Meta/EasyChatbot/MATIAS; integraciones reales en staging, chaos/rollback, observabilidad.
- **Fase E · piloto controlado**: entrenamiento, UAT, contratos, DPIA, respaldos, despliegue, SLO y plan de respuesta a incidentes.

**No dar por cumplido el objetivo de 30 días (Q111)**: es una aspiración recogida del levantamiento, no una estimación fiable después de revisar el alcance clínico, fiscal, regulatorio, IA e integraciones. Construir un demo convincente y hacer un sistema seguro regulado son hitos distintos.
