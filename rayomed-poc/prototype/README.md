# RayoMed POC — prototipo navegable sin dependencias

Sirve esta carpeta mediante HTTP: `python3 -m http.server 5177` y abre `http://localhost:5177`. En GitHub Pages funciona en una subruta porque las rutas del HTML son relativas. `npm test` ejecuta las pruebas unitarias de seguridad simulada y lógica de dominio.

Prueba cuentas **ficticias** (contraseña para todas: `demo1234`):

| Perfil | Cuenta | Qué ve |
|---|---|---|
| SaaS | `plataforma@rayomed.example.test` | Empresas, planes y metadatos, sin pacientes |
| Propietario Aurora | `admin@aurora.example.test` | Operación, agenda, equipo, finanzas, integraciones; no historias clínicas sensibles |
| Médica Aurora | `medico@aurora.example.test` | Pacientes, consulta digital, historia clínica, agenda y cotizaciones |
| Recepción Aurora | `recepcion@aurora.example.test` | Agenda, prospectos, pacientes básicos, mensajes; sin historia clínica |
| Comercial Aurora | `comercial@aurora.example.test` | Prospectos, cotizador; sin historia clínica |
| Finanzas Aurora | `finanzas@aurora.example.test` | Cobros, reportes, datos mínimos; sin datos clínicos |
| Dueña Vital | `admin@vital.example.test` | Otra organización y sesiones de fisioterapia |
| Fisioterapeuta | `medico@vital.example.test` | Registros clínicos y sesiones de Vital |
| Dueña Podo | `admin@podo.example.test` | Otra organización, podología |

En la aplicación, el menú se genera por las capacidades del usuario y los módulos del tenant. La capa de dominio repite una validación, pero esta **no sustituye autorización en servidor**. La separación real debe imponerse en API, consultas SQL, RLS, blob storage y worker.

## Ejemplos de flujos verificables

- Como recepción, crea una cita en una fecha/hora, intenta duplicarla para el mismo profesional y comprueba la negativa.
- Como comercial, crea un prospecto y avanza una etapa; intenta consultar Historia Clínica y observa que no aparece.
- Como médico, abre un paciente, registra una nota ficticia y observa el estado de firma/inmutabilidad.
- Como fisioterapeuta, registra una sesión de un paquete hasta alcanzar su límite.
- Como usuario SaaS, visualiza tenants pero no ninguna ficha de paciente.
- Cierra sesión y entra a otro consultorio para comprobar que cambia completamente el conjunto de datos.

**No usar datos reales.** La clave es solo para demostración y no implica autenticación. Todas las operaciones son locales. No existe garantía de seguridad, retención, firma electrónica, auditoría inmutable ni validez fiscal.
