# Project Structure

Proposed paths (not source code):

    src/app/(auth)/
    src/app/(portal)/docs/
    src/app/studio/
    src/app/admin/
    src/app/api/v1/
    src/modules/<domain>/{domain,service,repository,validation}/
    src/components/{ui,docs,studio,admin}/
    src/lib/{db,auth,storage,security}/
    src/worker/
    migrations/
    tests/{unit,integration,e2e,security,concurrency}/
    public/fonts/

Route handlers thin; domain logic independent of React. Server-only modules cannot be imported into client components. Use .js/.jsx, path aliases, shared validation, explicit module exports. Keep migration files immutable after applied; forward fixes only.
