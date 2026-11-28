# Role Permission Matrix

Roles are scoped; platform admin manages installation but does not automatically read restricted content. Workspace owner manages membership and collections; document owner is accountability metadata. Roles may be combined explicitly.

| Action                       | Viewer   | Author   | Reviewer | Publisher | Workspace admin | Platform admin |
|------------------------------|----------|----------|----------|-----------|-----------------|----------------|
| Read published               | ACL      | ACL      | ACL      | ACL       | ACL             | ACL            |
| Edit draft                   | No       | Yes      | No       | No        | Explicit        | No             |
| Submit                       | No       | Yes      | No       | No        | Explicit        | No             |
| Review assigned              | No       | No       | Yes      | No        | Explicit        | No             |
| Publish                      | No       | No       | No       | Yes       | Explicit        | No             |
| Manage workspace             | No       | No       | No       | No        | Yes             | Platform scope |
| Manage global users/policies | No       | No       | No       | No        | No              | Yes            |
| Export/history               | Explicit | Explicit | Explicit | Explicit  | Explicit        | Explicit       |

Effective permission = active session + active resource hierarchy + action grant + visibility. Organization visibility grants published read to active users; workspace visibility requires membership; restricted requires explicit resource grant plus membership. Ancestor restriction cannot be widened by child. Draft access requires workspace action grant. Owner transfer requires eligible active member. No implicit superuser content bypass. Return 404 for concealed resources; 403 for known resource forbidden action.

## Phase 03 implementation

Global workspaces.manage is assigned to platform_admin for workspace installation metadata. workspace_admin explicitly carries workspace.manage and collection.manage within its membership; all five workspace roles carry collection.read, constrained by visibility. Workspace owner must remain active with an active workspace_admin assignment; transfer explicitly adds that role for the successor without removing prior administrator roles. Collection owner is accountability metadata and does not imply restricted read/review/publish. Organization visibility permits metadata discovery across teams for authenticated active users; restricted requires active membership and explicit collection.read grant. Metadata administration never grants content reading. No public/anonymous visibility is enabled by CR-001.
