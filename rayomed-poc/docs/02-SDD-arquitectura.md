# SDD 02 — Arquitectura objetivo

## Registro de decisión técnica (v0)

**Se conserva Laravel**: el levantamiento D01/D04/D08 y Q083 confirmó núcleo nativo Laravel + PostgreSQL y exclusión de Vtiger. Para la parte web, el proyecto de referencia `carolinac2/crm-ia` ya utiliza **Vue 3, Pinia, Vue Router, Vite, TypeScript**; conservar estas competencias reduce migraciones de interfaz. Su backend Node/MySQL/Vtiger no se importa al diseño destino. La entrega del directorio `prototype/` es un shell demostrativo estático sin dependencias; **no es un esqueleto Laravel implementado**.

Recomendación de versiones al **30/11/2026**, sujetas a parches y compatibilidad verificados: Laravel 13.x/PHP 8.3+, PostgreSQL 18 con actualizaciones de seguridad, Vue 3/TypeScript/Vite, Redis, contenedores Docker. PostgreSQL 19 salió hace pocos días y se evalúa tras pruebas; no adoptarlo automáticamente por ser nuevo.

## C4 — Contexto

```mermaid
flowchart LR
 P[Paciente / enlace temporal] --> WEB[Web RayoMed]
 STAFF[Personal del consultorio] --> WEB
 OPS[Operador SaaS] --> CP[Plano de control]
 WEB --> API[Core Laravel API]
 CP --> API
 API --> PG[(PostgreSQL / tenant_id)]
 API --> OUT[Outbox y workers]
 OUT --> BRIDGE[Integration Hub - Bridge]
 BRIDGE --> META[Meta / EasyChatbot]
 BRIDGE --> GCAL[Google Calendar / Meet]
 BRIDGE --> FISC[MATIAS API / adaptadores]
 API --> RAY[Servicio Ray - IA restringida]
 API --> OBJECT[(Objetos cifrados)]
```

## C4 — Contenedores y límites

```mermaid
flowchart TB
 subgraph DMZ[Acceso HTTPS]
  FE[Vue SPA / PWA]
  PR[Portal temporal Consulta Digital]
  CTRL[Control plane privado]
 end
 subgraph Core[Laravel monolito modular]
  IAM[Identity + RBAC]
  TEN[Tenancy + catálogo]
  CRM[CRM / leads]
  SCH[Scheduling]
  PRE[Preconsultation]
  MED[Clinical]
  QUO[Quotes + packages]
  BILL[Billing adapter]
  MSG[Inbox/Automation]
  AUD[Audit + consent]
  INT[Integration contracts]
 end
 FE --> IAM
 PR --> PRE
 CTRL --> TEN
 IAM --> TEN
 CRM --> SCH
 SCH --> PRE
 PRE --> MED
 MED --> QUO
 QUO --> BILL
 SCH --> INT
 MSG --> INT
 INT --> Q[(Redis queues + outbox)]
 Core --> DB[(PostgreSQL / RLS)]
 Core --> S3[(Private object storage)]
```

## Decisiones de partición

- **Monolito modular antes de microservicios**: transacciones fiables y menos costos operativos. Contextos con interfaces y tests; separar solo ante una necesidad medida (volumen, autonomía de equipos, regulaciones).
- **Database shared / schema shared** por defecto con `tenant_id` no anulable e índices compuestos. Opcional base dedicada de clientes enterprise debe evaluarse y no introducirse inadvertidamente en MVP.
- **Plano de control separado** de operación clínica con base, credenciales y API scopes diferenciados. El superadmin no tiene `tenant_id` clínico y no hereda permisos del médico.
- **Calendario de RayoMed es source of truth**: Google es proyección bidireccional y los conflictos requieren reconciliación; firma de citas atómica en núcleo. No utilizar Google como fuente única pese a versiones previas V9.
- **Integration Hub (Bridge)**: ACL, validación de firma de webhooks, tenant resolution server-side, eventos idempotentes, orden parcial, retries con backoff y dead-letter.
- **Modelo IA**: interfaz provider-agnostic y clasificación de datos; contexto de un tenant + privilegio del solicitante + mínima finalidad; herramientas AI con aprobación; ninguna firma, cobro o mutación clínica automática.

## Patrones, principios y límites

- **DDD**: aggregates `Appointment`, `Patient`, `Quote`, `ClinicalRecord`, `Invoice`, `Tenant`; invariantes en entidades, value objects de importes, estados, identidad y horarios.
- **Ports & Adapters**: `CalendarPort`, `MessagingPort`, `BillingPort`, `AIProviderPort`, `ObjectStorePort`. Los adaptadores trabajan con contratos normalizados.
- **CQRS ligero**: comandos transaccionales, proyecciones de lectura por rol; eventos de dominio se publican por outbox, nunca directamente dentro de la transacción.
- **State Machines**: lead, cita, preconsulta, presupuesto, factura, episodio clínico.
- **Policies/Gates**: middleware de autenticación + contexto tenant + comprobación por recurso/acción + permisos de campo.
- **Error model**: Problem Details (`application/problem+json`), `code`, `correlation_id`, sin stack ni datos sanitarios en la respuesta; errores esperados no son 500.
- **Configuración**: planes/módulos/campos custom vía metadatos versionados; nunca SQL ni código arbitrario aportado por tenants.

## Estructura de monorepo objetivo

```text
apps/
  web/                       # Vue 3 + TS / Pinia + Router / design system
  patient-preconsult/        # interfaz separada para magic links
  api/                       # Laravel 13
    app/Domain/{Identity,Tenancy,CRM,Scheduling,Clinical,...}
    app/Application/{Commands,Queries,Handlers}
    app/Infrastructure/{Persistence,Bridge,Calendar,Billing,AI}
    app/Http/{Controllers,Requests,Resources,Policies}
  mobile/                    # opcional Flutter o web PWA, sujeto a ADR
packages/
  ui/                        # tokens, componentes y patrones de acceso
  api-contracts/             # OpenAPI y eventos JSON Schema
infra/
  docker/ ci/ dashboards/ backups/
docs/sdd/adr/             # decisiones versionadas
```

**Pruebas de arquitectura:** validadores de dependencia, detección de circularidad, gates por contexto, reglas críticas con integración PG real, autorización a nivel API y pruebas adversariales multi-tenant.
