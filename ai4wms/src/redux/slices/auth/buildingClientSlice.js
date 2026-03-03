import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Warehouse data
  warehouseList: [],
  selectedWarehouse: null,
  
  // Building data
  buildingList: [],
  selectedBuilding: null,
  
  // Client data
  clientList: [],
  selectedClient: null,
  
  // Loading states
  warehouseLoading: false,
  buildingLoading: false,
  clientLoading: false,
  updateLoading: false,
  
  // Error states
  warehouseError: null,
  buildingError: null,
  clientError: null,
  updateError: null,
  
  // Form state
  hasChanges: false,
};

const buildingClientSlice = createSlice({
  name: 'buildingClient',
  initialState,
  reducers: {
    // Warehouse actions
    setWarehouseLoading: (state, action) => {
      state.warehouseLoading = action.payload;
    },
    setWarehouseList: (state, action) => {
      state.warehouseList = action.payload;
      state.warehouseError = null;
    },
    setWarehouseError: (state, action) => {
      state.warehouseError = action.payload;
      state.warehouseLoading = false;
    },
    setSelectedWarehouse: (state, action) => {
      state.selectedWarehouse = action.payload;
      // Reset dependent dropdowns when warehouse changes
      state.buildingList = [];
      state.selectedBuilding = null;
      state.clientList = [];
      state.selectedClient = null;
      state.hasChanges = true;
    },
    
    // Building actions
    setBuildingLoading: (state, action) => {
      state.buildingLoading = action.payload;
    },
    setBuildingList: (state, action) => {
      state.buildingList = action.payload;
      state.buildingError = null;
    },
    setBuildingError: (state, action) => {
      state.buildingError = action.payload;
      state.buildingLoading = false;
    },
    setSelectedBuilding: (state, action) => {
      state.selectedBuilding = action.payload;
      // Reset client dropdown when building changes
      state.clientList = [];
      state.selectedClient = null;
      state.hasChanges = true;
    },
    
    // Client actions
    setClientLoading: (state, action) => {
      state.clientLoading = action.payload;
    },
    setClientList: (state, action) => {
      state.clientList = action.payload;
      state.clientError = null;
    },
    setClientError: (state, action) => {
      state.clientError = action.payload;
      state.clientLoading = false;
    },
    setSelectedClient: (state, action) => {
      state.selectedClient = action.payload;
      state.hasChanges = true;
    },
    
    // Update actions
    setUpdateLoading: (state, action) => {
      state.updateLoading = action.payload;
    },
    setUpdateError: (state, action) => {
      state.updateError = action.payload;
      state.updateLoading = false;
    },
    
    // Reset form
    resetForm: (state) => {
      return {
        ...initialState,
        warehouseList: state.warehouseList, // Keep warehouse list
      };
    },
    
    // Clear errors
    clearErrors: (state) => {
      state.warehouseError = null;
      state.buildingError = null;
      state.clientError = null;
      state.updateError = null;
    },
    
    // Set initial values from user info
    setInitialValues: (state, action) => {
      const { warehouseId, buildingId, clientId } = action.payload;
      
      if (warehouseId && state.warehouseList.length > 0) {
        const warehouse = state.warehouseList.find(w => w.value.id === warehouseId);
        if (warehouse) {
          state.selectedWarehouse = warehouse;
        }
      }
      
      if (buildingId && state.buildingList.length > 0) {
        const building = state.buildingList.find(b => b.value.id === buildingId);
        if (building) {
          state.selectedBuilding = building;
        }
      }
      
      if (clientId && state.clientList.length > 0) {
        const client = state.clientList.find(c => c.value.id === clientId);
        if (client) {
          state.selectedClient = client;
        }
      }
      
      state.hasChanges = false;
    },
  },
});

export const {
  setWarehouseLoading,
  setWarehouseList,
  setWarehouseError,
  setSelectedWarehouse,
  setBuildingLoading,
  setBuildingList,
  setBuildingError,
  setSelectedBuilding,
  setClientLoading,
  setClientList,
  setClientError,
  setSelectedClient,
  setUpdateLoading,
  setUpdateError,
  resetForm,
  clearErrors,
  setInitialValues,
} = buildingClientSlice.actions;

export default buildingClientSlice.reducer;