const API = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    GET_PUBLIC_DOMAINS: '/auth/public-domains',
    CHANGE_PASSWORD: '/auth/change-password',
    POST_RESET_PASSWORD: 'auth/password/reset',
    POST_UPDATE_PASSWORD: '/auth/updatePassword',
    UPDATE_WAREHOUSE_CHANGE: '/auth/updateUserTokenParams',
    GET_BUILDINGS: '/auth/getBuildings',
    GET_CLIENTS: '/auth/getClients',
    GET_ALL_WAREHOUSE: '/auth/getAllWarehouse',
  },
  USER: {
    GET_NAVIGATION: '/auth/navigate',
  },
  USER_PREFERENCE: {
    UPDATE_SHOW_ACTIVES: '/auth/updateShowAll',
  },
};

export default API;
