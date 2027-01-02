export interface DialogProps {
  children: React.ReactNode;
  open: boolean;
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'plain';
  ariaLabel?: string;
}
