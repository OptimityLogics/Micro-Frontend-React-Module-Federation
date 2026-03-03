import API from '../../../constants/api/endpoints';
import outboundApi from '../../config/base.config';

export const commonApi = outboundApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    updateShowAcives: builder.mutation({
      query: (params) => ({
        url: API.USER_PREFERENCE.UPDATE_SHOW_ACTIVES,
        method: 'GET',
        params,
      }),
      extraOptions: {
        mock: false,
      },
    }),
  }),
});

export const {
useUpdateShowAcivesMutation
} = commonApi;