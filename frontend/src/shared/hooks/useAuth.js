import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearAuth } from '../../features/auth/authSlice';
import { useLogoutMutation } from '../../features/auth/authApi';

export const useAuth = () => {
  const { user, tokens } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutMutation] = useLogoutMutation();

  const logout = async () => {
    const refreshToken = localStorage.getItem('refreshToken');

    if (refreshToken) {
      try {
        await logoutMutation(refreshToken).unwrap();
      } catch (err) {
        console.error('Logout API call failed:', err);
      }
    }

    dispatch(clearAuth());
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const isAuthenticated = !!tokens?.accessToken;
  const isPhoneVerified = user?.phoneVerified === true;
  const isSmsOptedIn = user?.smsOptIn === true;

  return {
    user,
    tokens,
    isAuthenticated,
    isPhoneVerified,
    isSmsOptedIn,
    logout
  };
};
