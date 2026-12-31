import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Dialog, Theme } from '@radix-ui/themes';
import { useForm } from 'react-hook-form';
import { LuX } from 'react-icons/lu';
import { toast } from 'react-toastify/unstyled';
import { z } from 'zod';
import { useThemeStore } from '@/stores/theme.store';
import { API_BASE_URL } from '@/stores/auth.store';
import type { AuthUser } from '@/stores/auth.store';
import { StyledAuthDialog } from './AuthDialog.styles';
import type { AuthDialogProps } from './AuthDialog.types';

const loginSchema = z.object({
  emailAddress: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const signUpSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required'),
    emailAddress: z.email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    passwordConfirmation: z.string().min(1, 'Repeat your password'),
  })
  .refine(values => values.password === values.passwordConfirmation, {
    path: ['passwordConfirmation'],
    message: 'Passwords do not match',
  });

type LoginValues = z.infer<typeof loginSchema>;
type SignUpValues = z.infer<typeof signUpSchema>;

interface ApiErrorPayload {
  error?: string;
  errors?: Record<string, string[]>;
}

const getCsrfToken = async () => {
  const response = await fetch(`${API_BASE_URL}/api/v1/csrf`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Could not initialize secure authentication');
  }

  const payload = (await response.json()) as { csrf_token: string };
  return payload.csrf_token;
};

const getApiError = async (response: Response) => {
  const payload = (await response
    .json()
    .catch(() => null)) as ApiErrorPayload | null;
  if (payload?.error) return payload.error;

  if (payload?.errors) {
    return Object.values(payload.errors).flat().join(' ');
  }

  return 'Authentication request failed';
};

export const AuthDialog = ({
  open,
  onClose,
  onAuthenticated,
}: AuthDialogProps) => {
  const theme = useThemeStore(state => state.theme);
  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  });
  const signUpForm = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    mode: 'onBlur',
  });

  const submitLogin = loginForm.handleSubmit(async values => {
    try {
      const csrfToken = await getCsrfToken();
      const response = await fetch(`${API_BASE_URL}/api/v1/session`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          email_address: values.emailAddress,
          password: values.password,
        }),
      });

      if (!response.ok) throw new Error(await getApiError(response));

      const payload = (await response.json()) as { data: AuthUser };
      toast('Logged in successfully!', { type: 'success' });
      onAuthenticated(payload.data);
      onClose();
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not log in', {
        type: 'error',
      });
    }
  });

  const submitSignUp = signUpForm.handleSubmit(async values => {
    try {
      const csrfToken = await getCsrfToken();
      const response = await fetch(`${API_BASE_URL}/api/v1/registration`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({
          user: {
            name: values.name,
            email_address: values.emailAddress,
            password: values.password,
            password_confirmation: values.passwordConfirmation,
          },
        }),
      });

      if (!response.ok) throw new Error(await getApiError(response));

      const payload = (await response.json()) as { data: AuthUser };
      toast('Account created successfully!', { type: 'success' });
      onAuthenticated(payload.data);
      onClose();
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Could not create account',
        {
          type: 'error',
        },
      );
    }
  });

  return (
    <Dialog.Root open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <Theme appearance={theme} asChild>
        <Dialog.Content
          maxWidth="760px"
          className={`${theme}-theme`}
          style={{ paddingBottom: '48px' }}
        >
          <StyledAuthDialog>
            <Dialog.Close>
              <button
                className="close-button"
                type="button"
                aria-label="Close login dialog"
                onClick={onClose}
              >
                <LuX aria-hidden="true" />
              </button>
            </Dialog.Close>

            <Dialog.Title
              className="gradientFont1"
              style={{
                fontSize: '32px',
                lineHeight: 1.2,
                marginBottom: '4px',
              }}
            >
              Account
            </Dialog.Title>
            <Dialog.Description>
              Log in to your account or create a new one.
            </Dialog.Description>

            <div className="auth-grid">
              <form className="auth-form" onSubmit={submitLogin} noValidate>
                <h2>Login</h2>

                <input
                  id="login-email"
                  type="email"
                  placeholder="Email"
                  aria-label="Email"
                  autoComplete="email"
                  disabled={
                    loginForm.formState.isSubmitting ||
                    signUpForm.formState.isSubmitting
                  }
                  {...loginForm.register('emailAddress')}
                />
                {loginForm.formState.errors.emailAddress && (
                  <span className="field-error">
                    {loginForm.formState.errors.emailAddress.message}
                  </span>
                )}

                <input
                  id="login-password"
                  type="password"
                  placeholder="Password"
                  aria-label="Password"
                  autoComplete="current-password"
                  disabled={
                    loginForm.formState.isSubmitting ||
                    signUpForm.formState.isSubmitting
                  }
                  {...loginForm.register('password')}
                />
                {loginForm.formState.errors.password && (
                  <span className="field-error">
                    {loginForm.formState.errors.password.message}
                  </span>
                )}

                <Button
                  type="submit"
                  size="3"
                  disabled={
                    loginForm.formState.isSubmitting ||
                    signUpForm.formState.isSubmitting
                  }
                  style={
                    theme === 'dark'
                      ? { backgroundColor: '#195f72', color: '#ffffff' }
                      : undefined
                  }
                >
                  {loginForm.formState.isSubmitting
                    ? 'Logging in...'
                    : 'Log in'}
                </Button>
              </form>

              <div className="vertical-divider" aria-hidden="true" />

              <form className="auth-form" onSubmit={submitSignUp} noValidate>
                <h2>Sign Up</h2>

                <input
                  id="signup-name"
                  type="text"
                  placeholder="Name"
                  aria-label="Name"
                  autoComplete="name"
                  disabled={
                    loginForm.formState.isSubmitting ||
                    signUpForm.formState.isSubmitting
                  }
                  {...signUpForm.register('name')}
                />
                {signUpForm.formState.errors.name && (
                  <span className="field-error">
                    {signUpForm.formState.errors.name.message}
                  </span>
                )}

                <input
                  id="signup-email"
                  type="email"
                  placeholder="Email"
                  aria-label="Email"
                  autoComplete="email"
                  disabled={
                    loginForm.formState.isSubmitting ||
                    signUpForm.formState.isSubmitting
                  }
                  {...signUpForm.register('emailAddress')}
                />
                {signUpForm.formState.errors.emailAddress && (
                  <span className="field-error">
                    {signUpForm.formState.errors.emailAddress.message}
                  </span>
                )}

                <input
                  id="signup-password"
                  type="password"
                  placeholder="Password"
                  aria-label="Password"
                  autoComplete="new-password"
                  disabled={
                    loginForm.formState.isSubmitting ||
                    signUpForm.formState.isSubmitting
                  }
                  {...signUpForm.register('password')}
                />
                {signUpForm.formState.errors.password && (
                  <span className="field-error">
                    {signUpForm.formState.errors.password.message}
                  </span>
                )}

                <input
                  id="signup-password-confirmation"
                  type="password"
                  placeholder="Repeat Password"
                  aria-label="Repeat Password"
                  autoComplete="new-password"
                  disabled={
                    loginForm.formState.isSubmitting ||
                    signUpForm.formState.isSubmitting
                  }
                  {...signUpForm.register('passwordConfirmation')}
                />
                {signUpForm.formState.errors.passwordConfirmation && (
                  <span className="field-error">
                    {signUpForm.formState.errors.passwordConfirmation.message}
                  </span>
                )}

                <Button
                  type="submit"
                  size="3"
                  disabled={
                    loginForm.formState.isSubmitting ||
                    signUpForm.formState.isSubmitting
                  }
                  style={
                    theme === 'dark'
                      ? { backgroundColor: '#195f72', color: '#ffffff' }
                      : undefined
                  }
                >
                  {signUpForm.formState.isSubmitting
                    ? 'Signing up...'
                    : 'Sign up'}
                </Button>
              </form>
            </div>
          </StyledAuthDialog>
        </Dialog.Content>
      </Theme>
    </Dialog.Root>
  );
};
