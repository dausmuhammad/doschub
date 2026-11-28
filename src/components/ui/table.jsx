import { cn } from '@/lib/utils';

export function Table({ className, label = 'Data table', ...props }) {
  return <div className="table-scroll" role="region" aria-label={label} tabIndex={0}><table className={cn('ui-table', className)} {...props} /></div>;
}
export function TableHead(props) { return <thead {...props} />; }
export function TableBody(props) { return <tbody {...props} />; }
export function TableRow(props) { return <tr {...props} />; }
export function TableHeader(props) { return <th scope="col" {...props} />; }
export function TableCell(props) { return <td {...props} />; }
