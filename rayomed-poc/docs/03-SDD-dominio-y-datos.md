# SDD 03 — Contextos, entidades y persistencia

## 1. Modelo de dominio y agregados

| Contexto | Entidades | Agregado / invariantes |
|---|---|---|
| Tenancy | Tenant, TenantPlan, Membership, ModuleConfig | Tenant activo; jamás inferir tenant del cuerpo de una petición pública |
| Identity & Access | User, Role, Permission, Session, SupportGrant | Usuario de clínica V1 tiene exactamente un tenant; operador global separado |
| CRM | Lead, Contact, PatientIdentity, Opportunity, PipelineStage | Lead ≠ paciente; un paciente puede tener varias oportunidades y cotizaciones; fusión solo humana |
| Scheduling | Appointment, Availability, Resource, Block, ExternalSync | Confirmación única por profesional/recurso/franja; reconciliación Google externa |
| Preconsultation | PreconsultForm, Version, Consent, Attachment, MagicLink | Datos sensibles solo bajo finalidad autorizada; link de un solo propósito y expiración |
| Clinical | Encounter, Evolution, ClinicalDocument, Amendment, Signature | Evolución firmada append-only; médico autoriza; ni propietario ni IA sobrescriben |
| Quotation | ServiceCatalog, RateVersion, Quote, QuoteLine, Package, SessionUsage | Precio y condiciones congeladas en la versión aprobada; nunca saldo negativo |
| Finance | CashMovement, Advance, InvoiceRequest, FiscalDocument, RipsJob | Pago/anticipo ≠ factura; idempotencia fiscal y estados verificables |
| Messaging | ConversationRef, InboxThread, AutomationDefinition, ScheduledAction | No duplicar envíos; permisos por tenant y canal |
| Integrations | ProviderConnection, IncomingEvent, OutboxEvent, DeliveryAttempt | Certificado/clave no sale de vault, `tenant_id` resuelto en backend |
| Governance | AuditEntry, RetentionPolicy, Incident | Lectura de datos sensibles auditada; retención por categoría y base legal |

## 2. Diagrama ER resumido

```mermaid
erDiagram
 TENANTS ||--o{ USERS : membership
 TENANTS ||--o{ PATIENTS : owns
 TENANTS ||--o{ LEADS : owns
 TENANTS ||--o{ APPOINTMENTS : schedules
 TENANTS ||--o{ PROVIDER_CONNECTIONS : configures
 PATIENTS ||--o{ APPOINTMENTS : attends
 PATIENTS ||--o{ PRECONSULTATIONS : submits
 PATIENTS ||--o{ ENCOUNTERS : receives
 ENCOUNTERS ||--o{ EVOLUTIONS : contains
 PATIENTS ||--o{ QUOTES : receives
 QUOTES ||--o{ QUOTE_LINES : has
 PATIENTS ||--o{ PACKAGES : has
 PACKAGES ||--o{ SESSION_USAGES : consumes
 PATIENTS ||--o{ INVOICE_REQUESTS : bills
 TENANTS ||--o{ AUDIT_EVENTS : has
 TENANTS ||--o{ OUTBOX_EVENTS : emits
```

Campos obligatorios de toda tabla de tenant: `id UUID PRIMARY KEY`, `tenant_id UUID NOT NULL`, `created_at timestamptz`, `updated_at timestamptz`, `version int` para concurrencia optimista cuando aplique. Claves externas compuestas `(tenant_id, foreign_entity_id)` impiden cruces accidentales. `tenant_id` NO se cambia durante la vida de un registro; migrar dato requiere proceso aprobado y auditado. Catálogos globales se separan y son de solo lectura para el tenant.

## 3. Estados y comandos

### Lead

`Nuevo → Contactado → Valoración agendada → Cotizado → Ganado` o `Perdido` desde estados autorizados; motivos obligatorios en cierres reales. El prototipo permite progresión lineal.

### Cita

`Solicitada → Reservada provisional → Confirmada → En sala → Atendida` o `Cancelada / No asistió`. Reservas provisionales deben expirar; el prototipo simplifica a Confirmada → En sala → Atendida.

### Historia clínica

`Borrador → Revisada → Firmada` y luego `Adenda firmada` para correcciones; jamás `Firmada → Borrador`. Validez de firma y trazabilidad requieren evaluación normativa y tecnológica independiente.

### Facturación

`Preparada → Solicitud enviada → Aceptada / Rechazada → Corrección / Documento relacionado`. Estados fiscales NO se derivan de HTTP 200 únicamente: consultar acuse/código de proveedor, identificadores y confirmación oficial.

## 4. Concurrencia y disponibilidad

No basta con `SELECT` de disponibilidad seguido de `INSERT`. Definir intervalos de tiempo con rangos PostgreSQL y exclusión `EXCLUDE USING gist` según `(tenant_id, resource_id, range)` para reservas confirmadas, apoyándose en transacción con aislamiento apropiado. Para citas de varios recursos: bloquear o reservar en orden estable, usar ID de operación idempotente y una sola transacción. Manejar concurrencia entre recepción, agent y portal sin confiar en frontend.

Para uso de paquete de sesiones, `UPDATE packages SET consumed=consumed+1 WHERE id=? AND tenant_id=? AND consumed<contracted RETURNING ...`, en una transacción con registro de consumo idempotente; la interfaz solo lo simula.

## 5. JSONB y personalización

- `custom_fields` como JSONB únicamente para campos declarados en metadatos de módulo (`field_definitions`), con validación JSON Schema, permisos por campo, tipos, límites e índices selectivos por filtros consultados.
- No usar JSONB para reemplazar relaciones clínicas que requieren integridad, versionado o vínculos auditables.
- Archivos de fotografías clínicas y consentimientos: bytes en almacenamiento de objetos privado, metadatos y controles en PostgreSQL. Nunca incluir archivos clínicos en payloads de eventos o logs.
- Controlar aislamiento también en búsquedas, índices semánticos y embeddings, no solamente en tablas transaccionales.

## 6. SQL de referencia

Consultar `../infra/rls-example.sql`. La aplicación debe establecer `SET LOCAL app.tenant_id` **solo dentro de la transacción** y no permitir que el cliente inyecte dicho valor. Usuario de runtime sin BYPASSRLS, sin ser propietario de tablas; usar `FORCE ROW LEVEL SECURITY` donde corresponde. Pruebas deben comprobar deny-by-default al faltar contexto, cross-tenant y pool con varias peticiones concurrentes.
