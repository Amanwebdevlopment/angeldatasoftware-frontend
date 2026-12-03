'use client';

import './ui.css';

export function Badge({
  children,
  tone = 'blue',
}: {
  children: string;
  tone?: 'blue' | 'green' | 'red';
}) {
  const cls =
    tone === 'green' ? 'ui-badge ui-badge-green' : tone === 'red' ? 'ui-badge ui-badge-red' : 'ui-badge';
  return <span className={cls}>{children}</span>;
}
