import { WorkspacePage } from '@/components/workspace/workspace-page';
import { workspacePageMetadata } from '@/lib/auth/workspace-page';
export const dynamic = 'force-dynamic';
export async function generateMetadata({params}) { return workspacePageMetadata(params); }
export default function Page(props) { return <WorkspacePage {...props} />; }
