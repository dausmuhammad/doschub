import { identityFixture,memberFixture,requestId } from './identity-fixtures.js';
import { createWorkspace } from '../../src/modules/workspace/service/workspaces.js';
import { workspaceRoles,addMember } from '../../src/modules/workspace/service/members.js';
export async function workspaceFixture() {
  const fixture = await identityFixture();
  try {
    fixture.member = await memberFixture(fixture);
    fixture.other = await memberFixture(fixture,'other@phase03.invalid');
    fixture.workspace = await createWorkspace(fixture.runtime,fixture.admin.hash,{name:'Synthetic team',slug:'synthetic'},requestId());
    fixture.roles = await workspaceRoles(fixture.runtime,fixture.admin.hash,fixture.workspace.id);
    fixture.role = key=>fixture.roles.find(role=>role.key===key).id;
    fixture.join = (user,key='viewer')=>addMember(fixture.runtime,fixture.admin.hash,fixture.workspace.id,{email:user.email,role_ids:[fixture.role(key)]},requestId());
    await fixture.join(fixture.member);
    return fixture;
  } catch(error) { await fixture.close(); throw error; }
}
