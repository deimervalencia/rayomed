# SDD 09 — DevOps, despliegue, operación y recuperación

## Entornos

`dev` reproducible con Docker Compose; `test` unit/PG real en CI; `staging` aislado de proveedores productivos con credenciales sandbox; `production` con secretos/keys independientes, auditoría, cambios aprobados y rollback. En prototipo estático no se publica ningún backend ni proveedor.

## Pipeline de CI/CD propuesto

1. Lint + TypeScript strict + Laravel Pint + PHPStan/Larastan y análisis de arquitectura de dependencias.
2. Tests de dominio, roles/tenant y esquemas JSON/OpenAPI.
3. Integración PostgreSQL 18 real con RLS, Redis y outbox.
4. SAST, SCA, secret scanning, SBOM y dependencias fijadas por lockfile.
5. Build de contenedores con imagen firmada, usuario no root y scanning.
6. Despliegue a staging, migración reversible, pruebas Playwright y sandbox de proveedores.
7. Aprobación de cambios a producción, migraciones expand-contract, rollout canario, health checks, observación y rollback de aplicación. Migraciones de datos no reversibles exigen plan específico.

## Variables y secretos

Configurar `APP_KEY`, `DB_URL`, `REDIS_URL`, `QUEUE_CONNECTION`, `SESSION_DOMAIN`, `TRUSTED_PROXIES`, object storage endpoint/bucket, `BRIDGE_SIGNING_KEY`, `META_APP_SECRET`, proveedor fiscal, Google OAuth y Ray via secret manager. Nunca subir `.env` ni claves privadas/certificados `.p12` de usuarios al GitHub o GitLab. Logs con request_id, provider, tenant **pseudónimo**, duración, estado y contador de reintentos, sin PHI ni tokens.

## Observabilidad

- SLI/SLO: disponibilidad API, `p95` de reserva, tasa de colisiones válidas, latencia Bridge, backlog de outbox, edad de DLQ, fallos por proveedor, latencia de validación fiscal, uso de CPU/RAM, saturación PG y errores 5xx.
- OpenTelemetry para trazas con atributos clasificados; no recolectar cuerpos clínicos.
- Dashboard por tenant solo con su información y dashboard global agregado con metadatos técnicos y sin salud identificable.
- Alertas por síntomas y fallos no resueltos; reportes diarios a administrador del tenant sobre fallos de integración.

## Escalabilidad y resiliencia

- API stateless detrás de balanceador; sesiones Redis/DB cifradas; workers por cola/prioridad; escalado por longitud y edad de cola.
- Separar colas `clinical`, `billing`, `calendar`, `messaging`, `reports` y controlar rate limits por tenant y proveedor.
- Índices multi-columna `(tenant_id, ...)`, paginación, evitar N+1 y cargas completas; gobernar JSONB/consultas pesadas.
- Control de consumo IA/mensajería por tenant y plan, presupuesto y límites de concurrencia; circuit breaker en adaptadores.

## Backup, restore, continuidad

- Backups PostgreSQL cifrados con PITR/WAL y snapshots validados, almacenamiento externo con política de retención y acceso limitado.
- Restore de tenant a entorno aislado, exportación con manifiesto e integridad, políticas de residencia y soporte legal.
- RTO/RPO no se inventan: requerir aceptación en Q097/Q105/Q109 y demostrarlo con al menos una restauración mensual de prueba.
- Procedimiento de incidente: detectar → contener → rotar credenciales → aislar tenant/conector → recuperar → comunicar legalmente según clasificación → postmortem con acciones.

## GitHub Pages para este prototipo

Conservar `deimervalencia/rayomed` y la aplicación Discovery Studio que ya existe en la raíz. Publicar esta demostración **bajo `/rayomed/prototype/`** incorporándola a `dist/prototype/` desde el `scripts/build.mjs` existente. Mantener rutas relativas (`./src/main.js`, `./styles.css`) y navegación hash para que Pages no devuelva 404 en recargas.

**Pruebas manuales pendientes**: viewport 320/768/1440, carga CSS, perfil con roles, localStorage, formularios, URL con hash, pestaña incógnito, Google Chrome/Firefox, pantalla táctil.
