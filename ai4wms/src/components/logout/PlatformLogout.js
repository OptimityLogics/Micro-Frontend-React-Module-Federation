import backendApi from '../../services/config/base.config';
import { setToken } from '../../redux/slices/auth/authSlice';
import { setUrlMask } from '../../redux/slices/app/commonSlice';

const platformLogout = async (logoutUser, dispatch, showToast) => {
  try {
    await logoutUser({}).unwrap();
    showToast('User Logout Success', 'success');
    
    // Clear data (simplified version without WBCONST dependency)
    dispatch(backendApi.util.resetApiState());
    dispatch(setUrlMask(''));
    dispatch(setToken(null));
    
    // Clear common storage items
    localStorage.removeItem('token');
    localStorage.removeItem('uuid');
    localStorage.removeItem('navMenus');
    localStorage.removeItem('userType');
    localStorage.removeItem('adminUser');
    sessionStorage.clear();
  } catch (error) {
  }
};

export default platformLogout;
