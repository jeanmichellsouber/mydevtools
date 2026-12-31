export interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: import('@/stores/auth.store').AuthUser) => void;
}
