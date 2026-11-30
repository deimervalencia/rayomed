-- DISEÑO ILUSTRATIVO: NO ES UNA MIGRACIÓN LISTA PARA PRODUCCIÓN.
-- En Laravel, establecer SET LOCAL app.tenant_id exclusivamente en una transacción autenticada.
-- El rol de conexión debe ser separado del owner y sin BYPASSRLS.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE tenants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL,
 status text NOT NULL CHECK(status IN ('active','suspended','closed')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE patients (
 id uuid NOT NULL DEFAULT gen_random_uuid(),
 tenant_id uuid NOT NULL REFERENCES tenants(id),
 display_name text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(tenant_id,id)
);
CREATE INDEX patients_tenant_created ON patients (tenant_id,created_at DESC);
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients FORCE ROW LEVEL SECURITY;
CREATE POLICY patients_tenant_isolation ON patients
 USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid)
 WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
-- Set the transaction-scoped tenant context after authenticating the tenant membership:
-- BEGIN;
-- SELECT set_config('app.tenant_id','<authenticated server-side tenant uuid>', true);
-- SELECT ... FROM patients WHERE ...;
-- COMMIT;
-- DO NOT accept an arbitrary tenant id from the request body.
-- PDO/PgBouncer transaction pooling and any security-definer functions require explicit review.
-- RLS is an extra barrier, NOT a substitute for application policies or field-level access.
