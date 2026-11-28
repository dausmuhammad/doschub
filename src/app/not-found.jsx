import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return <main id="main-content" className="standalone-state"><p className="eyebrow">404</p><h1>Page not found</h1><p>The page you are looking for is not available.</p><Button asChild><Link href="/">Back to DocsHub</Link></Button></main>;
}
