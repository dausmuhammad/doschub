CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), singleton boolean NOT NULL DEFAULT true UNIQUE CHECK (singleton),
  slug text NOT NULL UNIQUE, name text NOT NULL, settings jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(settings)='object'),
  created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.organizations (slug,name) VALUES ('installation','DocsHub');
CREATE TABLE public.workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES public.organizations(id),
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 150), slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug)<=80),
  owner_id uuid NOT NULL REFERENCES public.users(id), active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (organization_id,slug)
);
CREATE INDEX workspaces_owner ON public.workspaces(owner_id);
CREATE TABLE public.workspace_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), workspace_id uuid NOT NULL REFERENCES public.workspaces(id),
  user_id uuid NOT NULL REFERENCES public.users(id), active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (workspace_id,user_id)
);
CREATE INDEX workspace_members_user ON public.workspace_members(user_id,workspace_id);
ALTER TABLE public.workspaces ADD CONSTRAINT workspace_owner_member FOREIGN KEY (id,owner_id)
  REFERENCES public.workspace_members(workspace_id,user_id) DEFERRABLE INITIALLY DEFERRED;
CREATE TABLE public.workspace_member_roles (
  member_id uuid NOT NULL REFERENCES public.workspace_members(id), role_id uuid NOT NULL,
  role_scope text NOT NULL DEFAULT 'workspace' CHECK (role_scope='workspace'), PRIMARY KEY (member_id,role_id),
  FOREIGN KEY (role_id,role_scope) REFERENCES public.roles(id,scope)
);
CREATE INDEX workspace_member_roles_role ON public.workspace_member_roles(role_id,member_id);
CREATE TABLE public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), workspace_id uuid NOT NULL REFERENCES public.workspaces(id),
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 150), slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug)<=80),
  owner_id uuid NOT NULL REFERENCES public.users(id), visibility text NOT NULL DEFAULT 'workspace' CHECK (visibility IN ('organization','workspace','restricted')),
  active boolean NOT NULL DEFAULT true, api_version text CHECK (length(api_version) BETWEEN 1 AND 80),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (workspace_id,slug),
  FOREIGN KEY (workspace_id,owner_id) REFERENCES public.workspace_members(workspace_id,user_id) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX collections_owner ON public.collections(owner_id);
CREATE TABLE public.resource_grants (
  collection_id uuid NOT NULL REFERENCES public.collections(id), user_id uuid NOT NULL REFERENCES public.users(id),
  permission text NOT NULL CHECK (permission='collection.read'), PRIMARY KEY (collection_id,user_id,permission)
);
CREATE INDEX resource_grants_user ON public.resource_grants(user_id,collection_id);
INSERT INTO public.permissions (key,description) VALUES
 ('workspaces.manage','Manage installation workspace metadata'),
 ('workspace.manage','Manage workspace settings and members'), ('collection.manage','Manage collection metadata'),
 ('collection.read','Read authorized collection metadata');
INSERT INTO public.role_permissions (role_id,permission_key)
 SELECT id,'workspaces.manage' FROM public.roles WHERE key='platform_admin';
INSERT INTO public.role_permissions (role_id,permission_key)
 SELECT r.id,p.key FROM public.roles r CROSS JOIN public.permissions p
 WHERE r.key='workspace_admin' AND p.key IN ('workspace.manage','collection.manage');
INSERT INTO public.role_permissions (role_id,permission_key)
 SELECT id,'collection.read' FROM public.roles WHERE scope='workspace';
-- Deferred guards permit atomic owner/member provisioning, and defend raw runtime writes too.
CREATE FUNCTION public.check_workspace_owners() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM public.workspaces w JOIN public.users u ON u.id=w.owner_id
   LEFT JOIN public.workspace_members m ON m.workspace_id=w.id AND m.user_id=w.owner_id
   WHERE w.active AND (NOT u.active OR m.id IS NULL OR NOT m.active OR NOT EXISTS (
     SELECT 1 FROM public.workspace_member_roles mr JOIN public.roles r ON r.id=mr.role_id WHERE mr.member_id=m.id AND r.key='workspace_admin')))
 OR EXISTS (SELECT 1 FROM public.collections c JOIN public.workspaces w ON w.id=c.workspace_id JOIN public.users u ON u.id=c.owner_id
   LEFT JOIN public.workspace_members m ON m.workspace_id=w.id AND m.user_id=c.owner_id
   WHERE c.active AND w.active AND (NOT u.active OR m.id IS NULL OR NOT m.active))
 THEN RAISE EXCEPTION 'Active owner required' USING ERRCODE='23514'; END IF;
 RETURN NULL;
END;
$$;
CREATE CONSTRAINT TRIGGER workspace_owner_guard AFTER INSERT OR UPDATE ON public.workspaces DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.check_workspace_owners();
CREATE CONSTRAINT TRIGGER collection_owner_guard AFTER INSERT OR UPDATE ON public.collections DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.check_workspace_owners();
CREATE CONSTRAINT TRIGGER member_owner_guard AFTER UPDATE OR DELETE ON public.workspace_members DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.check_workspace_owners();
CREATE CONSTRAINT TRIGGER role_owner_guard AFTER DELETE OR UPDATE ON public.workspace_member_roles DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.check_workspace_owners();
CREATE CONSTRAINT TRIGGER user_owner_guard AFTER UPDATE ON public.users DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.check_workspace_owners();
REVOKE ALL ON public.organizations,public.workspaces,public.workspace_members,public.workspace_member_roles,public.collections,public.resource_grants FROM PUBLIC;
REVOKE ALL ON FUNCTION public.check_workspace_owners() FROM PUBLIC;
GRANT SELECT ON public.organizations TO docshub_runtime;
GRANT SELECT,INSERT ON public.workspaces,public.workspace_members,public.collections TO docshub_runtime;
GRANT UPDATE (name,slug,owner_id,active,updated_at) ON public.workspaces TO docshub_runtime;
GRANT UPDATE (active,updated_at) ON public.workspace_members TO docshub_runtime;
GRANT UPDATE (name,slug,owner_id,visibility,active,api_version,updated_at) ON public.collections TO docshub_runtime;
GRANT SELECT,INSERT,DELETE ON public.workspace_member_roles,public.resource_grants TO docshub_runtime;
