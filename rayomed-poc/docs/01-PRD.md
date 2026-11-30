# PRD — RayoMed.ai · Gestión de consultorios con continuidad comercial-clínica

**Estado:** borrador trazado a levantamiento; sujeto a aceptación formal de dirección, responsables médicos y expertos en cumplimiento. **Edición:** 2026-11-30.

## 1. Problema, visión y propuesta de valor

Los consultorios de especialistas independientes suelen operar comercial, agenda, mensajería, documentos de preparación, atención clínica y facturación en aplicaciones separadas. RayoMed aspira a unificar la experiencia de operación sin pretender sustituir por sí mismo todos los servicios terceros. El foco inicial responde a **Q001–Q005**: cirugía plástica/estética, fisioterapia y podología; un consultorio/organización es un tenant. La experiencia ha de conectar captación, cita, Consulta Digital, cotización/propuesta, episodio de atención, evolución y cierre administrativo.

### Valor comercial por contexto

- Cirugía estética: captura de interés, valoración presencial o por Google Meet, Consulta Digital con consentimiento y documentos, cotización dinámica de procedimiento, seguimiento.
- Fisioterapia/podología: agenda, paquetes de sesiones, control de sesiones usadas y disponibles, convenios/particulares, registro clínico modular.
- Todos: estados trazables, roles explícitos, accesibilidad, ventanas de fallo de proveedores y gestión de comunicaciones.

## 2. Usuarios y acceso

| Persona | Resultado esperado | Acceso permitido | Límite |
|---|---|---|---|
| Dirección/propietario de clínica | Visión global del consultorio | Operación, ventas, caja, integraciones | NO acceso clínico automático solo por ser propietario |
| Médico/especialista | Atención y evolución | Historia clínica, preconsulta con consentimiento, agenda | Firma personal; IA no firma |
| Recepción | Agendar y coordinar | Agenda, pacientes básicos, consentimientos como estado | No historiales ni fotografías diagnósticas |
| Asesor comercial | Convertir interesados | Leads, oportunidades, cotización, seguimiento | No datos sensibles |
| Facturación/caja | Cobrar y preparar fiscal | Documentos de cobro, tarifas, estados RIPS | No diagnósticos innecesarios |
| Administrador SaaS | Operar plataforma multitenant | Altas, planes, soporte auditado y salud de proveedores | Sin acceso clínico transversal ni impersonación irrestricta |
| Paciente | Completar Consulta Digital | Magic link temporal y contextual sin cuenta en V1 | No portal persistente en V1 |

**Fuente:** D01–D11; Q015–Q021; Q038–Q042; Q098–Q103. En V1 cada miembro pertenece a **un tenant**; una misma identidad multi-tenant se deja fuera salvo cambio aprobado (Q016).

## 3. Funciones objetivo y alcance ilustrado en el prototipo

| Capacidad | Demostración interactiva | Objetivo productivo |
|---|---|---|
| Dashboard por perfil | Sí | Métricas reales y alertas de fallos |
| Identidad por organización | Selector login simulado | SSO/opcional MFA, invitaciones, sesiones servidor |
| Agenda central | Crear/actualizar, detectar colisión simple | Motor atómico multi-recurso y Google/Meet bidireccional |
| Leads y pacientes | Datos ficticios, Kanban y ficha | Máquina de estados, deduplicación aprobada |
| Consulta Digital | Calcular IMC y consentimiento de prueba | Magic links limitados, formularios por especialidad, adjuntos cifrados |
| Cotizador | Precio por concepto, cantidad y descuento | Motor de reglas aprobadas por especialidad, versionado de tarifas |
| Paquetes y sesiones | Crear/consumir sesiones | Contadores transaccionales y conciliación de atenciones |
| Historia clínica | Notas simuladas firmadas e inmutables | Expediente y firmas con garantías legales + interoperabilidad |
| IA Ray | Sugerencias predefinidas | Asistencia mínima desidentificada, humana en circuito |
| Inbox | Conversación ilustrativa | Integración real a Bridge/EasyChatbot/Meta |
| Cobro / RIPS | Comprobantes ficticios | MATIAS API/conector seleccionado, validación reglamentaria vigente |
| Integraciones | Estados configurables ficticios | Sandbox/prod, credenciales por tenant, reintentos, auditabilidad |
| Automatizaciones | Catálogo ejemplo | Versionado, motor de eventos, aprobaciones, colas |
| Auditoría | Bitácora UI demo | Append-only cifrada y verificable |
| Configuración | Preferencias locales | Plantillas, campos custom validados, RBAC por módulo |

### Exclusiones de la primera fase real

WhatsApp Calling nativo, recaudo online integrado, multi-sede/quirófanos complejos, inventario detallado, odontograma, hospitalización, ERP contable/nómina, simulación de resultados estéticos por IA, motor conversacional propio y certificación propia como proveedor de timbrado. La lista se basa en Q005; revisar dependencias con socios.

## 4. Historias de usuario prioritarias

- **US-001** Como operador SaaS, creo un tenant con plantilla y propietario invitado, sin ver sus pacientes.
- **US-002** Como propietario de consultorio, invito un usuario con rol y módulo, con trazabilidad.
- **US-003** Como recepción, confirmo una cita con recurso disponible; dos peticiones simultáneas nunca confirman el mismo recurso.
- **US-004** Como paciente mediante enlace temporal, doy autorización diferenciada y envío mi consulta previa.
- **US-005** Como especialista, reviso datos enviados y registro una evolución que no puede alterarse tras firmarse.
- **US-006** Como comercial, gestiono oportunidad y preparo cotización sin acceso a información médica.
- **US-007** Como fisioterapeuta, consumo una sesión de paquete sin sobrepasar el saldo.
- **US-008** Como caja, registro anticipo separado de factura y solicito emisión fiscal al adaptador autorizado.
- **US-009** Como administrador, veo errores pendientes de integración y puedo reintentar sin duplicar hechos.
- **US-010** Como especialista, reviso sugerencias de Ray y las acepto/edito/descarto sin acciones clínicas autónomas.

## 5. Métricas y aceptación

La fuente propone valores objetivo, **no resultados conseguidos** (Q006): 85 % de citas diarias operadas en RayoMed, 98 % de sincronización sin conflictos, 65 % de Consulta Digital diligenciada, cotización media ≤ 5 min, 40 % menos digitación, 80 % de sugerencias IA aceptadas tras revisión, emisión FEV/RIPS eficaz y conexión WABA en ≤ 30 min; validar factibilidad, línea base y método antes de comprometerlos. Ventanas de observación 30/60 días después de go-live.

## 6. Decisiones pendientes

Presupuesto y fechas contractuales exactas; responsable legal/fiscal que aprueba los casos; adjudicación final de proveedores y endpoints; criterios de historia clínica interoperable; validación comercial de expectativas y licencias; soporte móvil nativo paralelo. **Las 20 preguntas ejecutivas del archivo fuente no estaban respondidas**, aunque sí figuran decisiones D01–D12. No confundas el estado de una decisión con la firma del cliente.
