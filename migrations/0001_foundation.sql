CREATE TABLE public.schema_migrations (
    id text PRIMARY KEY CHECK (id ~ '^[0-9]{4}_[a-z0-9_]+\.sql$'),
    checksum text NOT NULL CHECK (checksum ~ '^[0-9a-f]{64}$'),
    applied_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.schema_migrations FROM PUBLIC;
GRANT SELECT ON public.schema_migrations TO docshub_runtime;
