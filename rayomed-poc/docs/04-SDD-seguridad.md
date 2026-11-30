# SDD 04 — Seguridad, privacidad, auditoría y ética clínica

## Riesgos principales

RayoMed tratará potencialmente datos sanitarios sensibles, fotografías y expedientes de pacientes, además de datos económicos y credenciales de proveedores. **El prototipo NO posee esas garantías**: localStorage, contraseña `demo1234`, menús por rol y guardas JS son *simulaciones*, no controles de seguridad. El backend de producción es la autoridad.

## Control de acceso (deny by default)

| Operación | Propietario | Médico | Recepción | Comercial | Caja | Operador SaaS |
|---|---:|---:|---:|---:|---:|---:|
| Administrar tenant | Sí | No | No | No | No | Metadatos y provisioning |
| Agenda y estados logísticos | Sí | Sí | Sí | Lectura limitada | Lectura limitada | No |
| Leads comerciales | Sí | Lectura limitada | Sí | Sí | No | No |
| Datos demográficos de paciente | Según finalidad | Sí | Sí | Solo lo necesario | Solo facturación | No |
| Historia clínica y fotografías | No por ser propietario | Sí, con vínculo asistencial | No | No | No | No |
| Firmar evolución | No | Sí, con identidad clínica | No | No | No | No |
| Cotización | Sí | Sí | Lectura | Sí | Lectura | No |
| Facturación y cobro | Sí | No | No | No | Sí | Metadatos de plan, NO factura clínica |
| Configurar integraciones | Sí | No | No | No | No | Solo planos autorizados |
| Auditoría clínica | No indiscriminadamente | Auditoría acotada | No | No | No | No indiscriminadamente |

**En producción:** RBAC más ABAC contextual (tenant, paciente, profesional tratante, episodio, centro, finalidad, vínculo, clasificación del dato), políticas de acceso a recursos, scopes por endpoint y protección de campos. Cambiar visibilidad del menú nunca se considera autorización. Delegación extraordinaria de soporte: ticket, consentimiento del tenant, TTL, justificación, acceso mínimo, alerta y auditoría; excluye clínico por defecto.

## Aislamiento multitenant — cinco barreras

1. Resolución de tenant autenticada y firmada en API: no confiar en `tenant_id` enviado por cliente ni en un subdominio sin validar el vínculo del usuario.
2. Policies y query scopes obligatorios. Prohibido `Model::find($id)` directo en recursos tenant sin scope.
3. `tenant_id` obligatorio, claves foráneas compuestas y **RLS en PostgreSQL**, con rol sin bypass y transacciones de contexto.
4. Blob storage organizado por tenant y expediente, autorización antes de generar URL temporal de lectura, caducidad corta y no listar buckets.
5. Colas, eventos, auditoría, índices de IA, caché, exportaciones y backups siempre llevan tenant del contexto firmado y son probados con intentos cruzados.

## Identidad, sesiones, transportes

- HTTPS obligatorio, HSTS gradual, cookies `Secure; HttpOnly; SameSite=Lax/Strict` según flujo, sesiones rotatorias, CSRF, anti-replay, CSP sin scripts inline, MFA obligatorio para roles críticos; mejores opciones de WebAuthn.
- Login rate-limited por identidad/IP con respuesta uniforme y notificaciones de intentos anómalos; verificación de email; invitaciones firmadas y con TTL.
- Secretos en gestor de secretos/KMS; no `.env` en repositorio ni JS cliente, nunca credenciales de servicio en payloads hacia IA. Rotación y revocación planificadas.
- Cifrado en tránsito y reposo con claves gestionadas, backups cifrados, y control de llaves separadas por entorno/tenant cuando sea técnicamente requerido.

## Datos sensibles y consentimientos

- Consentimiento con propósitos separados: tratamiento de datos, fotografías médicas, mensajes comerciales, uso de IA cuando corresponda. Guardar versión de texto, propósito, evidencia, fecha, usuario, hash y fuente.
- Token de Consulta Digital: aleatorio criptográficamente fuerte, uso/alcance único, expiración, invalidación, control de tasa, acceso mínimo y almacenamiento de hash del token; nunca token en logs o analytics.
- De-identificación antes de enviar a modelos públicos: eliminación de identificadores directos, cuasi-identificadores evaluados, minimización, validación humana; verificar riesgos de reidentificación; no prometer anonimato absoluto por simple sustitución de nombre.
- Historia clínica firmada inmutable con addenda y referencias de versión; sello de tiempo y certificación/firma según evaluación jurídica. No usar el botón simulado de esta POC como evidencia legal.
- Retención, rectificación y eliminación condicionadas por tipo de dato y obligación legal: **Q096 quedó en hipótesis**; requiere política firmada por responsable de tratamiento. Evitar borrado automático de registros clínicos protegidos.

## Auditoría y observabilidad

Auditar login/sesión, acceso y descarga de anexos, vistas clínicas, firmas, consentimientos, cambio de permisos, facturación, tokens de integración, decisiones de IA, intentos fallidos y solicitudes de soporte, con trazas correlacionadas. Logs operativos SIN nombres, fotos, tokens, cuerpo de consultas clínicas ni prompts sensibles. Diseño append-only con retención protegida / hash encadenado / exportación a almacenamiento WORM donde sea viable.

## Amenazas y mitigaciones

| Amenaza | Defensa mínima | Prueba requerida |
|---|---|---|
| IDOR entre tenants | Scope API + RLS + claves compuestas | A no obtiene ni modifica B aunque cambie UUID |
| Escalada recepcionista→médico | Policies ABAC + campo sensible | No puede leer expediente ni imágenes |
| Superadmin indiscriminado | Control plane separado | No dispone de endpoint transversal de pacientes |
| Inyección prompt / tool calling | Reglas de herramienta + aprobación humana + sanitización de contexto | No emite factura, no firma, no exporta expediente |
| Webhook malicioso | Firmas, replay window, idempotencia | Payload reusado no duplica cita/cobro |
| Colisión de agenda | Índice exclusión/serialización | 100 procesos confirman a lo sumo 1 reserva |
| Filtración de fotos por URL | Bucket privado + auth + expiración | No abre URL expirada ni documento vecino |
| Corrupción/corrida de base | Migraciones reversibles + PITR | Restauración de tenant validada en entorno aislado |
| Error fiscal | Adaptador sandbox + validación de esquema y norma | Rechazo no se marca como aceptado |

## Gate de producción

DPIA/evaluación de riesgos, legal sign-off de tratamiento de datos, políticas de custodia de historia clínica, threat model, SAST/DAST/SCA, pentest, auditoría de permisos, ensayos restauración, contratos de encargados, pruebas de integración reales y aprobación por responsables médico/fiscal. **Sin esas pruebas no se debe manejar información de pacientes reales.**
