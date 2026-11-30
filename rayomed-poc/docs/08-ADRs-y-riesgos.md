# ADRs, contradicciones del levantamiento y riesgos

Se distinguen: **confirmado en fuente** = respuesta registrada, **propuesto** = recomendación técnica que requiere aprobación, **pendiente** = documento no lo cierra inequívocamente. Un campo `Confirmado` en el cuestionario no equivale a aceptación contractual, legal o clínica.

## ADR-001 · Núcleo Laravel y PostgreSQL (registrada)

D01, D04, D08, Q083: Laravel + PostgreSQL multi-tenant sin Vtiger. **Decisión objetivo**: monolito modular para transacciones y mantenimiento. Evita heredar la dependencia Vtiger/Node/MySQL de `carolinac2/crm-ia`, que es referencia de UI. Usar Laravel 13/PHP 8.3+ como propuesta de versión actual, revisando compatibilidad.

## ADR-002 · Frontend Vue 3 + TypeScript (propuesta)

El repositorio de diseño emplea Vue 3, TypeScript, Vite, Pinia, Router y CSS con paleta verde pino y crema. **Mantener** este stack para la implementación productiva por reuso conceptual de interfaz. La POC publicada es HTML/CSS/JS por simplicidad de alojamiento y pruebas sin dependencias; migración a Vue será una implementación real, no un simple renombrado.

## ADR-003 · Modelo multi-tenant (registrada / parte propuesta)

D01/D05/Q015/Q016: tenant = entidad pagadora/organización; miembros V1 pertenecen a un tenant. RLS es defensa adicional propuesta. `tenant_id` no puede derivarse del cuerpo de petición. Control SaaS separado, nunca lectura clínica transversal.

## ADR-004 · Agenda primaria (registrada)

D07, Q029/Q030/Q033: RayoMed fuente de verdad; Google espejo bidireccional. Comprobaciones con restricciones PostgreSQL y transacción, conflicto tratado, outbox para Google. No usar el modelo V9 de Google como fuente única.

## ADR-005 · Historia clínica (registrada)

D06 y Q004/Q038: evoluciones propias e inmutabilidad tras firma, Consulta Digital como insumo y no equivalente automático a historia clínica. **Pendiente**: validación legal de firma, custodia, interoperabilidad y retención.

## ADR-006 · Facturación (registrada con contradicciones)

Q079 selecciona **MATIAS API** y rechaza Dataico; D10 menciona MATIAS/Siigo/Alegra. Q004/Q006/Q007 conservan ejemplos de Dataico de una versión anterior. **Norma de precedencia propuesta**: Q079+D10 = selección técnica tentativa, siempre validar contrato, capacidad y endpoints antes de implementar. No usar Dataico como adaptador por defecto por error de versión.

## ADR-007 · Normativa RIPS (bloqueo de cumplimiento)

Al 30/11/2026, el levantamiento cita **Resolución 2275 de 2023**. Fuentes jurídicas posteriores señalan la **Resolución 948 de 2026** como régimen vigente y derogatorio de la 2275, con documentos técnicos y reglas asociados. El equipo debe obtener texto y documentos técnicos vigentes, revisar vigencias/transiciones, validar con especialista y proveedor MATIAS antes de diseñar el JSON fiscal. **No codificar rígidamente un esquema 2275**.

Fuentes de contraste externo: https://normograma.supersalud.gov.co/compilacion/docs/resolucion_minsaludps_0948_2026.htm y https://jurinfo.jep.gov.co/Normograma/compilacion/docs/resolucion_minsaludps_2275_2023.htm.

## ADR-008 · Bridge y Ray (registrada + propuesta)

D09/D11/Q086: Bridge como ACL con eventos idempotentes, IA Ray con datos mínimos y desidentificados, aprobación humana en actos críticos. **Pendiente**: contratos reales, modelo de riesgo y evaluaciones clínicas.

## ADR-009 · Plataforma y móvil (registrada, alcance pendiente)

Q099 plantea web responsive + app móvil; Q005 excluye diversas funciones de Fase 2. Propuesta: API-first y web PWA inicialmente; Flutter como proyecto con hitos posteriores, **sin borrar el requisito móvil**: ADR de implementación a aprobar según presupuesto y equipo.

## Contradicciones y posibles cambios

| Referencias | Diferencia detectada | Tratamiento |
|---|---|---|
| D10 vs Q079 vs Q004/Q007 | Proveedor fiscal MATIAS frente a menciones históricas de Dataico | MATIAS sujeto a contrato; registrar versiones y quitar proveedor rígido del core |
| V9 vs D06/Q004 | Historia clínica excluida frente a incluida | D06 y Q004 prevalecen en visión; definir fase y firma clínica explícita |
| V9 vs D07/Q029 | Google fuente única frente a RayoMed fuente primaria | Implementar agenda propia en producción |
| V9 vs D08/Q083 | Una instancia Vtiger por cliente frente a SaaS nativo | Descartar Vtiger por completo del producto objetivo |
| D05 y Q017/Q091 | Custodia y responsabilidad de datos | Abogado y responsables deben aprobar roles contractuales por tratamiento |
| Q019 vs Q099 | Sin cuenta de paciente frente a futura app móvil | App móvil para personal primero; paciente solo enlace en V1 |
| Q096 | Retención figura como hipótesis | Gate jurídico no aprobado |
| Q111 vs Q114 | Objetivo 30 días frente a calidad/alcance | Plan de demos y fases; no prometer MVP clínico/fiscal en 30 días sin estimación |
| 00-resumen-de-avance.md vs proyecto actual | Avantu AI Platform distinta de RayoMed | No trasladar avance, código o métricas como evidencia de RayoMed |

## Registro de riesgos inicial

| ID | Riesgo | Criticidad | Mitigación |
|---|---|---|---|
| R-001 | Cruce de datos clínicos entre organizaciones | Crítica | RLS+ABAC+scopes+pentest+tests cross-tenant |
| R-002 | Regla fiscal obsoleta y rechazos FEV/RIPS | Crítica | Jurídico/codificación vigente/MATIAS sandbox |
| R-003 | Firma clínica inválida o edición indebida | Crítica | Especialista legal/médico, append-only, hashes, adendas |
| R-004 | Filtración de fotografías o tokens en logs/IA | Alta | Minimización, almacenamiento privado, DLP, controles de salida |
| R-005 | Colisiones desde bot/Google/recepción | Alta | Restricciones PostgreSQL, idempotencia, reconciliación |
| R-006 | Proveedores externos caídos | Alta | Outbox, DLQ, circuit breaker, visibilidad de pendientes |
| R-007 | Múltiples verticales inflan MVP | Alta | Pilotar dos plantillas/consultorios y medir antes de crecer |
| R-008 | Demo confundida con producción | Alta | Identificadores demo visibles, contrato de alcance, no PHI |
