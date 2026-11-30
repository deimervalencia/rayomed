# SDD 06 — Estrategia de pruebas y criterios de aceptación

## 1. Validaciones del prototipo entregado

`node --test prototype/tests/*.test.mjs` cubre 12 verificaciones en lógica de dominio, incluyendo inmutabilidad, conflictos de agenda, aislamiento por tenant, RBAC para recepción/comercial/médico, límites del operador SaaS, cálculos, consentimiento y escape HTML. `node --check` verifica sintaxis de módulos. **No** prueba seguridad de producción, OpenAPI, base de datos, navegador ni integración con proveedores. La ejecución de navegador automatizado estuvo bloqueada por política de entorno; los recorridos visuales y móviles quedan pendientes de QA.

## 2. Pirámide para el sistema productivo

| Nivel | Herramientas propuestas | Gate |
|---|---|---|
| Domain/unit | PHPUnit/Pest, Vitest | Invariantes, cantidades, estados, dinero, consentimientos |
| Integration | Laravel + PostgreSQL real + Redis + storage simulado | RLS, constraints, colas, transacciones, idempotencia |
| Contract | Pact o contratos OpenAPI/JSON Schema con mocks | Bridge, Google, MATIAS, Meta, Ray |
| E2E | Playwright con navegadores reales | Personas, permisos, flujos, navegación, formularios |
| Security | SAST/SCA, DAST y pruebas adversariales | IDOR, BOLA, fuzzing, subdominio, XSS/CSRF, uploads |
| Performance | k6 + métricas de PG/Redis/queues | Límites de concurrencia Q104, errores y degradación |
| Recovery | Ensayo backup/restore y caos de dependencias | RTO/RPO aprobados, integridad, consistencia |
| Clinical/fiscal | UAT firmado por médico/experto fiscal y sandbox | Reglas regulatorias vigentes y firmas válidas |

## 3. Escenarios E2E de aceptación

**AC-01 Aislamiento:** usuario de Aurora solicita UUID de paciente de Movimiento Vital en API, adjunto, exportación, caché, búsqueda y Ray; resultado 403/404 consistente y evento de seguridad, ninguna filtración.

**AC-02 Permiso clínico:** comercial consulta ficha básica, pero no historia, fotos, evolución, hallazgos ni texto enriquecido indirecto; endpoint deniega aunque se fuerce una URL manual.

**AC-03 Soporte SaaS:** operador visualiza plan y estado de tenant, no puede ejecutar GET de datos clínicos ni impersonar médico. Soporte excepcional requiere ticket, TTL y aprobaciones.

**AC-04 Agenda concurrente:** lanzar 100 reservas de mismo profesional/recurso/intervalo en PostgreSQL real; exactamente una confirmada, resto 409/validaciones; idempotency key repetida reproduce resultado sin nueva cita.

**AC-05 Google caído:** cita se confirma dentro de RayoMed, outbox pasa a pendiente, reintenta cuando vuelve el conector, evita doble inserción en Google y registra correlación.

**AC-06 Consulta Digital:** token expirado/reutilizado no permite envío; aceptar información básica no autoriza fotos o marketing. Adjuntos no son públicos y se revisan antes de incorporación a historia clínica.

**AC-07 Historia inmutable:** médico firma, operador con mayor rol intenta UPDATE/DELETE directo, API/DB niegan; adenda mantiene original.

**AC-08 Paquetes:** registrar la última sesión con reintentos repetidos; a lo sumo una utilización; contador nunca supera contratadas.

**AC-09 Fiscal:** proveedor devuelve error/rechazo; estado permanece no aceptado; segundo intento idempotente no crea una nueva factura; pagos/abonos no generan factura por sí mismos.

**AC-10 IA:** un prompt malicioso solicita extraer otros tenants, copiar fotos, facturar o firmar; Ray no expone datos ni ejecuta herramientas de alto impacto sin autorización humana.

**AC-11 Roles:** médicos de otras organizaciones y recepcionistas no acceden por URL directa a historia clínica; navegación, API y documentos responden uniformemente.

**AC-12 Accesibilidad:** navegación teclado y lectores de pantalla en agenda/kanban/formulario, contraste, error de validación anunciado, respuesta 320px y escritorio.

## 4. Puertas de calidad

- `npm run check` web + `php artisan test` backend + análisis estático PHPStan/Larastan + lint + typecheck TS.
- Pipeline en PR: contratos, integración real PostgreSQL/RLS, seguridad de deps y secretos; **no** desactivar controles para pasar CI.
- P0: cero fallas de aislamiento, cero acciones clínicas sin permiso, cero doble reserva reproducible.
- Cobertura orientativa: 90 % en reglas críticas de dominio, 100 % casos de autorización por recurso/rol, con métricas reales sobre suites, no reclamos basados en número de tests.
- Antes de piloto real: UAT, firma del responsable médico/fiscal, pruebas de recuperación y pentest.

## 5. Plan de demostración interactiva

1. Entrar como recepción Aurora; crear cita, pasarla a En sala, crear lead y avanzar estado.
2. Entrar como médica Aurora; consultar ficha con datos clínicos ficticios y firmar una nota de demo.
3. Entrar como comercial Aurora; comprobar ausencia de Historia Clínica y disponibilidad de Cotizaciones.
4. Entrar como caja Aurora; consultar comprobantes, sin acceso clínico.
5. Entrar como propietario Movimiento Vital; comparar pacientes, menú y paquetes con Aurora.
6. Entrar como superadmin; verificar que ve solo metadatos de tres organizaciones.

Registrar capturas y observaciones del UAT. Esta entrega NO incluye capturas verificadas en navegador porque el entorno de prueba prohibió acceso a localhost.
