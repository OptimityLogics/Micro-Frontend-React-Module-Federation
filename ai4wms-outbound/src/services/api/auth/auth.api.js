import API from '../../../constants/api/endpoints';
import backendApi from '../../config/base.config';

export const authApi = backendApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    logout: builder.mutation({
      query: () => ({
        url: API.AUTH.LOGOUT,
        method: 'POST',
      }),
      extraOptions: {
        mock: false,
      },
    }),
  }),
});

export const {
  useLogoutMutation,
} = authApi;