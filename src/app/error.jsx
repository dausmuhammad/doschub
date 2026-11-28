'use client';

import { Callout } from '@/components/ui/callout';
import { Button } from '@/components/ui/button';

export default function ErrorBoundary({ reset }) {
  return <main id="main-content" className="standalone-state"><h1>Something went wrong</h1><Callout tone="error" title="This page could not be loaded">Please try again.</Callout><Button onClick={reset}>Try again</Button></main>;
}
