import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

export function RoleCatalog({ roles }) {
  return <Table label="Role and permission catalog"><TableHead><TableRow><TableHeader>Role</TableHeader><TableHeader>Scope</TableHeader><TableHeader>Permissions</TableHeader></TableRow></TableHead><TableBody>{roles.map(role => <TableRow key={role.id}><TableCell>{role.name}</TableCell><TableCell><Badge>{role.scope}</Badge></TableCell><TableCell>{role.permissions.length ? role.permissions.join(', ') : 'No assignments available in this scope yet.'}</TableCell></TableRow>)}</TableBody></Table>;
}
