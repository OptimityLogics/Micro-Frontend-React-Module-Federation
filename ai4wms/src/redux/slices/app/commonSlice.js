import { createSlice } from '@reduxjs/toolkit';

let UUID = null;

if (localStorage.getItem('uuid')) {
  UUID = localStorage.getItem('uuid');
}

const commonState = createSlice({
  name: 'common',
  initialState: {
    UUID,
  },
  reducers: {
    setUrlMask: (state, action) => {
      state.UUID = action.payload;
    },
  },
});

export default commonState;

export const {
  setUrlMask,
} = commonState.actions;