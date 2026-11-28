import { expect,it } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { identityFixture } from '../helpers/identity-fixtures.js';
import { isolatedDatabase } from '../helpers/database.js';
import { loadMigrations,migrate } from '../../src/lib/db/migrate.js';
const exec=promisify(execFile);
it('upgrades the Phase 02 schema without changing identity data or existing migration checksums',async()=>{
  const db=await isolatedDatabase();
  try {
    const migrations=await loadMigrations();await migrate(db.pool,migrations.slice(0,2));
    await db.pool.query("INSERT INTO public.users (normalized_email,display_name,password_hash) VALUES ('upgrade@phase03.invalid','Synthetic upgrade','synthetic-unused-hash')");
    const before=(await db.pool.query('SELECT id,checksum FROM public.schema_migrations ORDER BY id')).rows;
    await expect(migrate(db.pool,migrations)).resolves.toEqual(['0003_workspace_collections.sql']);
    expect((await db.pool.query('SELECT id,checksum FROM public.schema_migrations ORDER BY id')).rows.slice(0,2)).toEqual(before);
    expect((await db.pool.query('SELECT count(*)::int AS n FROM public.users')).rows[0].n).toBe(1);
    await expect(db.pool.query("INSERT INTO public.organizations (slug,name) VALUES ('another','Another')")).rejects.toMatchObject({code:'23505'});
  } finally {await db.close();}
});
it('provisions the requested teams once, retains owners on rerun, and refuses ambiguous owner selection',async()=>{
  const f=await identityFixture();
  try {
    const run=async args=>exec(process.execPath,['--conditions=react-server','scripts/provision-teams.js',...args],{env:{...process.env,DATABASE_URL:f.runtimeUrl.href},windowsHide:true});
    expect(JSON.parse((await run([])).stdout)).toEqual({created:6,configured:6});
    expect(JSON.parse((await run([])).stdout)).toEqual({created:0,configured:6});
    expect((await f.database.pool.query('SELECT count(*)::int AS n FROM public.workspaces WHERE owner_id=$1',[f.adminUser.id])).rows[0].n).toBe(6);
    await expect(run(['absent@phase03.invalid'])).rejects.toMatchObject({code:1});
  } finally {await f.close();}
});
