# RayoMed · Prototipo multitenant + especificación SDD

> **ENTREGA DE PROTOTIPO. NO ES UN SISTEMA CLÍNICO, UN SERVICIO DE FACTURACIÓN NI UNA IMPLEMENTACIÓN DE SEGURIDAD DE PRODUCCIÓN.** Todas las organizaciones, usuarios, teléfonos, pacientes, notas, cobros y mensajes son ficticios.

## Dónde está cada cosa

- `prototype/`: demostración web interactiva sin dependencias de instalación; diseño inspirado en la estética del repositorio de referencia `carolinac2/crm-ia` (verde profundo, marfil, panel lateral, componentes compactos, jerarquía visual clínica).
- `docs/01-PRD.md`: producto, alcance, personas, historias, métricas.
- `docs/02-SDD-arquitectura.md`: arquitectura objetivo y diagramas.
- `docs/03-SDD-dominio-y-datos.md`: entidades, flujos, multi-tenancy y ejemplo PostgreSQL.
- `docs/04-SDD-seguridad.md`: RBAC, protección de datos, defensa en profundidad, IA, auditoría.
- `docs/05-SDD-APIs-integraciones.md`: contratos de API y eventos.
- `docs/06-SDD-pruebas-y-aceptacion.md`: verificación, escenarios y criterios.
- `docs/07-backlog-fases.md`: backlog ordenado para Codex/Claude Code.
- `docs/08-ADRs-y-riesgos.md`: decisiones arquitectónicas, contradicciones y temas pendientes.
- `docs/09-operacion-y-despliegue.md`: CI/CD, observabilidad, despliegue, recuperación, inventario.
- `docs/10-prompt-agentes.md`: contexto y prompt de ejecución controlada.
- `docs/trazabilidad.csv`: 117 preguntas técnicas del levantamiento clasificadas, sin las respuestas privadas.
- `infra/rls-example.sql`: ejemplo para diseñar RLS, **NO** migración lista para producción.

## Cómo ejecutar el prototipo

```bash
cd prototype
python3 -m http.server 5177
# Abrir http://localhost:5177
```

No abrir `index.html` mediante `file://` porque los módulos ES requieren HTTP. También funciona en hosting estático o GitHub Pages usando rutas relativas. **No requiere npm ni servidor de aplicaciones.** Para verificar reglas del prototipo:

```bash
cd prototype
npm run check
```

## Iniciar sesión (simulado)

1. Selecciona el usuario ficticio en la pantalla de ingreso.
2. Usa la contraseña exclusivamente ilustrativa `demo1234`.
3. Recorre distintos perfiles y organizaciones; para cambiar de tenant, cierra sesión y entra con un usuario de otro consultorio.
4. El superadministrador solo observa metadatos de tenants y **no** puede ver pacientes ni historias clínicas.

Los cambios se guardan en `localStorage` por tenant. Se puede volver al estado inicial borrando los datos del sitio en el navegador. No hay red de servicios, cifrado, sesiones de servidor, protección contra manipulación del cliente ni persistencia médica real.

## Stack recomendado para construir el producto real

- **Frontend:** Vue 3 + TypeScript + Vite + Pinia + Vue Router, siguiendo la interfaz y organización por módulos del repositorio de referencia. Formularios con validación de esquema y accesibilidad comprobada. PWA progresiva.
- **Backend:** Laravel 13 sobre PHP ≥ 8.3, estructurado en un monolito modular con Clean Architecture pragmática, DDD por contexto, policies, comandos/aplicación, transacciones y outbox. La elección de Laravel proviene del levantamiento (D01 y Q083); no se propone reemplazarlo por moda.
- **Datos:** PostgreSQL 18 como línea base estable planificada (validar versiones soportadas y parches al implementar), `tenant_id`, índices compuestos, políticas RLS como segunda barrera, JSONB para extensibilidad con controles de esquema, Redis para colas/caché, almacenamiento de objetos compatible S3 para documentos.
- **Integraciones:** Bridge ya existente como adaptador y Anti-Corruption Layer; Google Calendar/Meet, EasyChatbot, Meta WABA, MATIAS API, conectores configurables.
- **IA:** Ray como servicio desacoplado o adaptador invocable, con desidentificación, validación humana, trazas y restricciones por permiso. No conectar IA pública directamente a la base clínica.
- **Infraestructura:** Docker Compose en desarrollo, contenedores escalables en despliegue, workers aislados, supervisión, CI/CD, telemetría y respaldos probados.

**Importante:** no se ha creado un backend Laravel real en esta entrega. Este paquete es un prototipo operativo con **contratos SDD**, no un MVP listo para producción. El repositorio de referencia `crm-ia` contiene dependencias de Vtiger, MySQL y APIs Node; son fuentes de estilo y patrones de interfaz, **no** la arquitectura objetivo adoptada.

## Origen y privacidad de la documentación

El levantamiento contiene datos de clientes y personas reales, por lo que **no se incorpora íntegro** al código de un repositorio público. La trazabilidad mantiene referencias `Qxxx` y decisiones `Dxx`; debe mantenerse el original en un repositorio/documento privado con control de acceso. El archivo `00-resumen-de-avance.md` corresponde a **Avantu AI Platform**, otro producto; aporta ideas de prácticas de seguridad pero no prueba que esas funciones existan en RayoMed.

### Estado de verificación

- Pruebas automatizadas de reglas: `node --test prototype/tests/*.test.mjs`.
- Comprobación de módulos: `node --check`.
- Revisión funcional manual en Chrome/Firefox: pendiente en esta entrega cuando se habilite un navegador sin bloqueo de localhost; **no** está declarada como superada.
- Integraciones externas: todas simuladas, sin validación real.

© Prototipo técnico. Nombres, imágenes y cifras de pacientes son ficción.
