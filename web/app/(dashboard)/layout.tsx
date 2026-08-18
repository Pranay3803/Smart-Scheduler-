import type { ReactNode } from 'react';

import { AppShell } from '@/components/common/app-shell';

export default function DashboardLayout({
  children
}: Readonly<{
  children: ReactNode;
}>): JSX.Element {
  return <AppShell>{children}</AppShell>;
}
