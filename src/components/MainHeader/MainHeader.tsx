import { useState } from 'react';
import { LuLogOut, LuUserRound } from 'react-icons/lu';
import { toast } from 'react-toastify/unstyled';
import { CustomSelectbox } from '../CustomSelectbox';
import { AuthDialog } from '../AuthDialog';
import { StyledMainHeader } from './MainHeader.styles';
import MyDevToolsLogo from '@/assets/images/mydevtools.svg';
import { Theme, useThemeStore } from '@/stores/theme.store';
import { useAuthStore } from '@/stores/auth.store';

export const MainHeader = () => {
  const setTheme = useThemeStore(state => state.setTheme);
  const theme = useThemeStore(state => state.theme);
  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);
  const logout = useAuthStore(state => state.logout);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);

  const handleAccountButtonClick = async () => {
    if (user) {
      const loggedOut = await logout();
      toast(loggedOut ? 'Logged out successfully' : 'Logged out locally', {
        type: loggedOut ? 'success' : 'warning',
      });
    } else {
      setAuthDialogOpen(true);
    }
  };

  return (
    <StyledMainHeader theme={theme}>
      <div>
        <a href="#/" aria-label="Go to Copy Commands">
          <img src={MyDevToolsLogo} title="MY_DEV Tools" alt="MY_DEV Tools" />
        </a>
      </div>
      <div className="header-actions">
        {user && <span className="account-name">{user.name}</span>}
        <button
          className="account-button"
          type="button"
          aria-label={user ? `Log out ${user.name}` : 'Open login and sign up'}
          title={user ? `Log out ${user.name}` : 'Login or sign up'}
          onClick={handleAccountButtonClick}
        >
          {user ? (
            <LuLogOut aria-hidden="true" />
          ) : (
            <LuUserRound aria-hidden="true" />
          )}
        </button>
        <CustomSelectbox
          options={[
            {
              label: 'Light mode 💡',
              value: 'light',
              selected: theme === 'light',
            },
            {
              label: 'Dark mode 🌙',
              value: 'dark',
              selected: theme === 'dark',
            },
          ]}
          onChange={e => {
            setTheme(e.target.value as Theme);
          }}
        />
      </div>

      <AuthDialog
        open={authDialogOpen}
        onClose={() => setAuthDialogOpen(false)}
        onAuthenticated={setUser}
      />
    </StyledMainHeader>
  );
};
