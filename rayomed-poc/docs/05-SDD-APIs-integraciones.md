# SDD 05 — API, eventos e integraciones

## 1. Contrato transversal

Base sugerida `https://api.rayomed.cloud/v1`. Respuestas en JSON, errores según `application/problem+json`; cada respuesta incluye `X-Request-Id`. Autorización por cookie segura o bearer firmado solo donde corresponda, y token de paciente separado y limitado. **No aceptar `tenant_id` de usuario final como ámbito de autoridad**; resolver desde sesión o proveedor autenticado. En operaciones con efectos usar cabecera `Idempotency-Key` y TTL documentado. Filtros siempre scoped, con cursores opacos.

Ejemplo de error:

```json
{
  "type": "https://docs.rayomed.cloud/errors/appointment-conflict",
  "title": "La agenda ya está ocupada",
  "status": 409,
  "code": "APPOINTMENT_CONFLICT",
  "detail": "Selecciona otro horario o recurso disponible.",
  "request_id": "req_demo_001"
}
```

Evitar incluir datos clínicos, stack traces y secretos en errores.

## 2. Endpoints propuestos (a implementar y consensuar)

| Método | Ruta | Permiso y actor | Efecto |
|---|---|---|---|
| POST | `/auth/login` | Público con rate limit | Sesión segura / MFA |
| POST | `/auth/logout` | Autenticado | Revocar sesión |
| GET | `/me` | Autenticado | Identidad, tenant, capacidades |
| GET | `/appointments?from=&to=` | `appointments.read` | Agenda del tenant |
| POST | `/appointments` | `appointments.create` | Reserva atómica, no doble cupo |
| PATCH | `/appointments/{id}/status` | `appointments.transition` | Transición validada |
| GET/POST | `/leads` | `leads.read/create` | Prospectos y atribución |
| POST | `/leads/{id}/convert` | `leads.convert` | Crear vínculo paciente tras validación |
| GET | `/patients` | `patients.read_basic` | Vista mínima por rol |
| GET | `/patients/{id}/record` | `clinical.read` + vínculo | Historia clínica segmentada |
| POST | `/encounters/{id}/evolutions` | `clinical.draft` | Borrador vinculado |
| POST | `/evolutions/{id}/sign` | `clinical.sign` + MFA según política | Firmar inmutable |
| POST | `/patient-links` | `patient_link.issue` | Token opaco temporal |
| POST | `/preconsult/{token}/submit` | Token contextual | Consents, payload y adjuntos |
| POST | `/quotes` | `quote.create` | Versión de cotización |
| POST | `/quotes/{id}/approve` | `quote.approve` | Aprobación explícita |
| POST | `/packages/{id}/sessions` | `session.consume` | Consumo idempotente |
| POST | `/cash-movements` | `cash.record` | Caja separado del fiscal |
| POST | `/fiscal-documents` | `billing.issue` | Encola solicitud autorizada |
| GET | `/integrations/health` | `integration.read` | Estado sin secretos |
| POST | `/integrations/{provider}/connect` | `integration.manage` | OAuth/credenciales en vault |
| GET | `/automations` | `automation.read` | Versiones y estado |
| POST | `/ai/clinical-suggestions` | `clinical.ai_suggest` | Sugerencia sin ejecución |
| GET | `/platform/tenants` | Rol global | Metadatos, sin pacientes |
| POST | `/platform/support-grants` | Rol global + aprobación | Acceso temporal mínimo |

No considerar estos endpoints implementados por el prototipo: son el contrato a desarrollar bajo SDD.

## 3. Outbox, idempotencia y fallos

```mermaid
sequenceDiagram
 participant R as Recepción / EasyChatbot
 participant A as Laravel API
 participant DB as PostgreSQL
 participant W as Worker
 participant B as Bridge
 participant G as Google Calendar
 R->>A: POST /appointments + Idempotency-Key
 A->>DB: BEGIN, scope tenant, lock/exclusion
 DB-->>A: Cupo confirmado + outbox event
 A-->>R: 201 Confirmada + estado sync Pendiente
 W->>DB: Leer outbox pendiente
 W->>B: appointment.confirmed (firmado)
 B->>G: Crear/actualizar evento
 G-->>B: event_id o error recuperable
 B-->>W: ACK / Retry policy
 W->>DB: Actualizar checkpoint y estado sync
```

- **Inbox** de webhooks externos: verificar firma y timestamp, resolver tenant a partir de credenciales/registro de conexión de servidor; almacenar `provider + event_id` UNIQUE, versionar payload, rechazar replay; nunca confiar en un `tenant_id` arbitrario del payload.
- **Outbox**: insertar evento dentro de la transacción principal; worker entrega con backoff exponencial y jitter, máximo de reintentos, DLQ y alertas diarias de no resueltos.
- **Conflictos Google**: agenda RayoMed es autoridad; acciones externas se convierten en propuesta o bloqueo tras reconciliación según regla Q029/Q033. Nunca borrar silenciosamente una cita.
- **Facturación**: `fiscal_request_id` estable; reintentos no generan nuevos documentos. Reconciliar estados reales con acuses del proveedor.

## 4. Proveedores y estado

- **Bridge**: middleware existente y señalado funcional en el levantamiento; verificar versión, endpoint, contrato y seguridad al integrarlo, nunca probar contra producción sin staging.
- **Google Calendar + Meet**: OAuth por tenant/profesional, scopes mínimos, tokens cifrados, refresh token y sincronización incremental, callbacks verificables.
- **Meta WhatsApp Cloud API**: credenciales por tenant; recepción desde Bridge, plantillas aprobadas, consentimiento comercial y política de ventanas de atención; no hacer envío masivo con contenido clínico.
- **EasyChatbot**: se usa de forma inicial, pero no es el origen de verdad de agenda, pacientes ni historia clínica.
- **MATIAS API**: Q079 confirma preferencia por MATIAS y descarta Dataico. Validar contratación, plan Casa de Software, sandbox, certificados, SLA, endpoints reales y soporte actual del estándar normativo antes de construir adaptador. Las menciones de Dataico en Q004/Q006/Q007 y borradores previos no prevalecen automáticamente.
- **Ray**: servicio opcional con puerto de AI, filtros y taxonomía de sensibilidad. Respuestas son sugerencias y requieren registro de aceptación/edición/rechazo.

## 5. Contrato sugerido para eventos

```json
{
 "event_id":"019a-demo-uuid",
 "event_type":"appointment.confirmed.v1",
 "schema_version":1,
 "tenant_ref":"<internal signed scope>",
 "aggregate_id":"<uuid>",
 "aggregate_version":3,
 "occurred_at":"2026-11-30T14:00:00Z",
 "correlation_id":"req-demo",
 "data":{"appointment_id":"<uuid>","starts_at":"2026-12-01T15:00:00Z"}
}
```

Ejemplo NO exhaustivo. Evitar nombres/diagnósticos en el bus; usar referencias con autorización, cifrado y TTL. Los `schema_version` y `event_type` deben tener JSON Schema y contract tests en CI.
