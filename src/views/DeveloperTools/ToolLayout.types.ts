import type { ReactNode } from 'react';

export interface ToolLayoutProps {
  title: string;
  titleAction?: ReactNode;
  description: string;
  children: ReactNode;
}

export interface ToolOutputProps {
  value: string;
  syntaxHighlight?: boolean;
}
