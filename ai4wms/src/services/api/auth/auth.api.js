import API from '../../../constants/api/endpoints';
import backendApi from '../../config/base.config';

const mock = false;

export const authApi = backendApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: API.AUTH.LOGIN,
        method: 'POST',
        body: credentials,
      }),
      extraOptions: {
        mock: false,
      },
    }),
    logout: builder.mutation({
      query: () => ({
        url: API.AUTH.LOGOUT,
        method: 'POST',
      }),
      extraOptions: {
        mock: false,
      },
    }),
    getPublicDomains: builder.query({
      query: () => ({
        url: API.AUTH.GET_PUBLIC_DOMAINS,
        method: 'GET',
      }),
      extraOptions: {
        mock: false,
      },
    }),
    changePassword: builder.mutation({
      query: (payload) => ({
        url: API.AUTH.CHANGE_PASSWORD,
        method: 'POST',
        body: payload,
      }),
      extraOptions: {
        mock: true,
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
    getNavigation: builder.mutation({
      query: (payload) => ({
        url: API.USER.GET_NAVIGATION,
        method: 'POST',
        body: payload,
      }),
      extraOptions: {
        mock: false,
      },
    }),
    getAllWarehouse: builder.query({
      query: (params) => ({
        url: API.AUTH.GET_ALL_WAREHOUSE,
        method: 'GET',
        params,
      }),
      extraOptions: {
        mock,
      },
    }),
    getBuildings: builder.query({
      query: (params) => ({
        url: API.AUTH.GET_BUILDINGS,
        method: 'GET',
        params,
      }),
      extraOptions: { mock },
    }),
    getClients: builder.query({
      query: (params) => ({
        url: API.AUTH.GET_CLIENTS,
        method: 'GET',
        params,
      }),
      extraOptions: { mock },
    }),
     updateWarehouseChange: builder.mutation({
      query: (payload) => ({
        url: API.AUTH.UPDATE_WAREHOUSE_CHANGE,
        method: 'POST',
        body: payload,
      }),
      extraOptions: {
        mock,
      },
    }),
    updateShowActives: builder.mutation({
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
  useLoginMutation,
  useLogoutMutation,
  useGetNavigationMutation,
  useUpdateWarehouseChangeMutation,
  useGetAllWarehouseQuery,
  useLazyGetAllWarehouseQuery,
  useGetBuildingsQuery,
  useLazyGetBuildingsQuery,
  useGetClientsQuery,
  useLazyGetClientsQuery,
} = authApi;
