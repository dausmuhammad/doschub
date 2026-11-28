CREATE TABLE public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  normalized_email text NOT NULL UNIQUE CHECK (normalized_email = lower(btrim(normalized_email))),
  display_name text NOT NULL CHECK (length(display_name) BETWEEN 1 AND 100),
  password_hash text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  auth_version integer NOT NULL DEFAULT 1 CHECK (auth_version > 0),
  must_change_password boolean NOT NULL DEFAULT false,
  temporary_password_expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (must_change_password = (temporary_password_expires_at IS NOT NULL))
);
CREATE TABLE public.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token_hash text NOT NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  user_id uuid NOT NULL REFERENCES public.users(id), auth_version integer NOT NULL CHECK (auth_version > 0),
  created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL, revoked_at timestamptz,
  CHECK (expires_at > created_at)
);
CREATE INDEX sessions_user_active ON public.sessions(user_id, expires_at) WHERE revoked_at IS NULL;
CREATE TABLE public.roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), key text NOT NULL UNIQUE, name text NOT NULL,
  scope text NOT NULL CHECK (scope IN ('global','workspace')), UNIQUE (id, scope)
);
CREATE TABLE public.permissions (key text PRIMARY KEY, description text NOT NULL);
CREATE TABLE public.role_permissions (
  role_id uuid NOT NULL REFERENCES public.roles(id), permission_key text NOT NULL REFERENCES public.permissions(key),
  PRIMARY KEY (role_id, permission_key)
);
CREATE TABLE public.user_global_roles (
  user_id uuid NOT NULL REFERENCES public.users(id), role_id uuid NOT NULL,
  role_scope text NOT NULL DEFAULT 'global' CHECK (role_scope = 'global'),
  PRIMARY KEY (user_id, role_id), FOREIGN KEY (role_id, role_scope) REFERENCES public.roles(id, scope)
);
CREATE INDEX user_global_roles_role ON public.user_global_roles(role_id, user_id);
CREATE TABLE public.auth_rate_limits (
  key text PRIMARY KEY CHECK (key ~ '^[0-9a-f]{64}$'), attempts integer NOT NULL CHECK (attempts > 0), resets_at timestamptz NOT NULL
);
CREATE INDEX auth_rate_limits_expiry ON public.auth_rate_limits(resets_at);
CREATE TABLE public.audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid REFERENCES public.users(id), action text NOT NULL,
  resource_type text NOT NULL, resource_id uuid, safe_metadata jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(safe_metadata) = 'object'),
  correlation_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_events_actor_time ON public.audit_events(actor_id, created_at);
CREATE INDEX audit_events_resource ON public.audit_events(resource_type, resource_id, created_at);
CREATE FUNCTION public.prevent_audit_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Audit events are append-only' USING ERRCODE = '42501'; END;
$$;
CREATE TRIGGER audit_events_immutable BEFORE UPDATE OR DELETE OR TRUNCATE ON public.audit_events
  FOR EACH STATEMENT EXECUTE FUNCTION public.prevent_audit_mutation();
INSERT INTO public.roles (key, name, scope) VALUES
  ('member','Member','global'), ('platform_admin','Platform administrator','global'),
  ('viewer','Viewer','workspace'), ('author','Author','workspace'), ('reviewer','Reviewer','workspace'),
  ('publisher','Publisher','workspace'), ('workspace_admin','Workspace administrator','workspace');
INSERT INTO public.permissions (key, description) VALUES
  ('account.read','Read own account'), ('account.password.change','Change own password'),
  ('session.read','Read own sessions'), ('session.revoke','Revoke own sessions'),
  ('users.read','Read installation accounts'), ('users.create','Create installation accounts'),
  ('users.update','Update installation accounts'), ('users.reset','Reset another account password'),
  ('roles.read','Read role catalog'), ('roles.assign','Assign global roles');
INSERT INTO public.role_permissions (role_id, permission_key)
  SELECT r.id, p.key FROM public.roles r CROSS JOIN public.permissions p
  WHERE r.key = 'platform_admin' OR (r.key = 'member' AND p.key IN ('account.read','account.password.change','session.read','session.revoke'));
REVOKE ALL ON public.users, public.sessions, public.roles, public.permissions, public.role_permissions,
  public.user_global_roles, public.auth_rate_limits, public.audit_events FROM PUBLIC;
REVOKE ALL ON FUNCTION public.prevent_audit_mutation() FROM PUBLIC;
GRANT SELECT, INSERT ON public.users, public.sessions TO docshub_runtime;
GRANT UPDATE (normalized_email, display_name, password_hash, active, auth_version, must_change_password, temporary_password_expires_at, updated_at) ON public.users TO docshub_runtime;
GRANT UPDATE (revoked_at) ON public.sessions TO docshub_runtime;
GRANT SELECT ON public.roles, public.permissions, public.role_permissions TO docshub_runtime;
GRANT SELECT, INSERT, DELETE ON public.user_global_roles TO docshub_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.auth_rate_limits TO docshub_runtime;
GRANT INSERT ON public.audit_events TO docshub_runtime;
