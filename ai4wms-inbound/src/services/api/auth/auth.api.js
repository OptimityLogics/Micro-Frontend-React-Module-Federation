import API from '../../../constants/api/endpoints';
import inboundApi from '../../config/base.config';

export const authApi = inboundApi.injectEndpoints({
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
    updatePassword: builder.mutation({
      query: (payload) => ({
        url: API.AUTH.POST_UPDATE_PASSWORD,
        method: 'POST',
        body: payload,
      }),
      extraOptions: {
        mock: false,
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useUpdatePasswordMutation,
} = authApi;