import { randomUUID } from 'node:crypto';
import { getPool } from '../src/lib/db/pool.js';
import { identityTransaction } from '../src/modules/identity/service/authorization.js';
import { insertWorkspace } from '../src/modules/workspace/service/workspaces.js';
import { INITIAL_TEAMS } from '../src/modules/workspace/domain/initial-teams.js';
import { audit } from '../src/modules/audit/service/events.js';

const pool = getPool();
try {
  const result = await identityTransaction(pool,async db=>{
    const email = process.argv[2]?.trim().toLowerCase();
    const {rows} = await db.query(`SELECT DISTINCT u.id FROM public.users u JOIN public.user_global_roles g ON g.user_id=u.id JOIN public.roles r ON r.id=g.role_id
      WHERE u.active AND NOT u.must_change_password AND r.key='platform_admin' AND ($1::text IS NULL OR u.normalized_email=$1)`,[email||null]);
    if(rows.length!==1) throw new Error('Choose one active administrator: pass their email, or bootstrap the first administrator.');
    const ownerId = rows[0].id;
    let created = 0;
    for(const team of INITIAL_TEAMS) {
      if((await db.query('SELECT 1 FROM public.workspaces WHERE slug=$1',[team.slug])).rowCount) continue;
      const workspace = await insertWorkspace(db,team,ownerId);
      await audit(db,{actorId:ownerId,action:'workspace.provisioned',resourceType:'workspace',resourceId:workspace.id,requestId:randomUUID()});
      created++;
    }
    return {created,configured:INITIAL_TEAMS.length};
  });
  console.log(JSON.stringify(result));
} catch(error) {
  console.error(error.message?.startsWith('Choose one active administrator:') ? error.message : 'Team provisioning failed. Check migration readiness and administrator configuration.');
  process.exitCode = 1;
} finally { await pool.end(); }
