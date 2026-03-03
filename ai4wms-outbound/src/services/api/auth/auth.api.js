import API from '../../../constants/api/endpoints';
import outboundApi from '../../config/base.config';

export const authApi = outboundApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: API.AUTH.POST_LOGIN || '/api/auth/login',
        method: 'POST',
        body: credentials,
      }),
      extraOptions: {
        mock: false,
      },
    }),
    logout: builder.mutation({
      query: () => ({
        url: API.AUTH.POST_LOGOUT || '/api/auth/logout',
        method: 'POST',
      }),
      extraOptions: {
        mock: false,
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
} = authApi;
