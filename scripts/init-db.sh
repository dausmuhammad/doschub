#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
  --set=migration_password="$MIGRATOR_DB_PASSWORD" --set=runtime_password="$RUNTIME_DB_PASSWORD" <<'SQL'
CREATE ROLE docshub_migrator LOGIN CREATEDB PASSWORD :'migration_password';
CREATE ROLE docshub_runtime LOGIN PASSWORD :'runtime_password';
CREATE DATABASE docshub OWNER docshub_migrator;
CREATE DATABASE docshub_test OWNER docshub_migrator;
REVOKE CONNECT ON DATABASE docshub FROM PUBLIC;
GRANT CONNECT ON DATABASE docshub TO docshub_migrator, docshub_runtime;
REVOKE CONNECT ON DATABASE docshub_test FROM PUBLIC;
GRANT CONNECT ON DATABASE docshub_test TO docshub_migrator, docshub_runtime;
\connect docshub
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
\connect docshub_test
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
SQL
