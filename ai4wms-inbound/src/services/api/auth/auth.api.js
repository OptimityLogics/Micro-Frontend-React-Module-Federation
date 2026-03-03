import API from '../../../constants/api/endpoints';
import inboundApi from '../../config/base.config';

export const authApi = inboundApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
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
  useUpdatePasswordMutation,
} = authApi;