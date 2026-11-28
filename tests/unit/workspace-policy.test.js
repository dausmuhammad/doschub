import { expect,it } from 'vitest';
import { canManageWorkspace,canReadCollection } from '../../src/modules/workspace/domain/permissions.js';
import { INITIAL_TEAMS } from '../../src/modules/workspace/domain/initial-teams.js';
import { createWorkspaceSchema,updateMemberSchema } from '../../src/modules/workspace/validation/schemas.js';
it('denies unknown scopes and requires both membership and grants for restricted reading',()=>{
  for(const visibility of ['organization','workspace','restricted','public','unknown']) for(const member of [false,true]) for(const grant of [false,true]) {
    expect(canReadCollection(visibility,member,grant,false)).toBe(false);
    expect(canReadCollection(visibility,member,grant)).toBe(visibility==='organization' || (visibility==='workspace' && member) || (visibility==='restricted' && member && grant));
  }
  expect(canManageWorkspace(null)).toBe(false);
  expect(canManageWorkspace({permissions:['users.read']})).toBe(false);
  expect(canManageWorkspace({permissions:['workspaces.manage']})).toBe(true);
  expect(canManageWorkspace({permissions:[]},['workspace.manage'])).toBe(true);
});
it('uses exactly the six owner supplied team names and validates input strictly',()=>{
  expect(INITIAL_TEAMS.map(team=>team.slug)).toEqual(['ams','ahs','bas','bps','es','is']);
  expect(INITIAL_TEAMS.find(team=>team.slug==='bas').name).toBe('BAS - Bussiness Acquisition Solution');
  expect(createWorkspaceSchema.safeParse({name:'Team',slug:'team',role:'admin'}).success).toBe(false);
  expect(createWorkspaceSchema.safeParse({name:'Team',slug:'../team'}).success).toBe(false);
  const id='00000000-0000-4000-8000-000000000001';
  expect(updateMemberSchema.safeParse({active:true,role_ids:[id,id]}).success).toBe(false);
});
