import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
  Snackbar,
  Grid
} from '@mui/material';
import { 
  Dropdown, 
  Button 
} from '@ai4wms-shared';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { addNotification } from '../../redux/slices/ui/uiSlice';
import {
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
} from '../../redux/slices/auth/buildingClientSlice';
import {
  useLazyGetAllWarehouseQuery,
  useLazyGetBuildingsQuery,
  useLazyGetClientsQuery,
  useUpdateWarehouseChangeMutation,
  useGetNavigationMutation,
} from '../../services/api/auth/auth.api';

const ChangeBuildingClientForm = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const {
    warehouseList,
    selectedWarehouse,
    buildingList,
    selectedBuilding,
    clientList,
    selectedClient,
    warehouseLoading,
    buildingLoading,
    clientLoading,
    updateLoading,
    warehouseError,
    buildingError,
    clientError,
    updateError,
  } = useAppSelector(state => state.buildingClient);
  
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [isUserChange, setIsUserChange] = useState(false);

  // API hooks
  const [getAllWarehouse] = useLazyGetAllWarehouseQuery();
  const [getBuildings] = useLazyGetBuildingsQuery();
  const [getClients] = useLazyGetClientsQuery();
  const [updateWarehouseChange] = useUpdateWarehouseChangeMutation();
  const [getNavigation] = useGetNavigationMutation();

  // Load warehouses on component mount
  useEffect(() => {
    loadWarehouses();
    loadUserDefaults();
  }, []);

  // Load user defaults from localStorage
  const loadUserDefaults = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    if (userInfo.whseId || userInfo.bldgId || userInfo.clientId) {
      dispatch(setInitialValues({
        warehouseId: userInfo.whseId,
        buildingId: userInfo.bldgId,
        clientId: userInfo.clientId,
      }));
    }
  };

  // Load warehouses
  const loadWarehouses = async () => {
    dispatch(setWarehouseLoading(true));
    try {
      const res = await getAllWarehouse();
      if (res?.data?.data) {
        const options = res.data.data.map((warehouse) => ({
          label: warehouse.id.warehouseId,
          value: { 
            id: warehouse.id.warehouseId, 
            description: warehouse.warehouseName 
          },
        }));
        dispatch(setWarehouseList(options));
      }
    } catch (err) {
      dispatch(setWarehouseError('Failed to load warehouses'));
    } finally {
      dispatch(setWarehouseLoading(false));
    }
  };

  // Load buildings when warehouse is selected
  const loadBuildings = async (warehouseId) => {
    dispatch(setBuildingLoading(true));
    try {
      const res = await getBuildings({ whseId: warehouseId });
      if (res?.data?.data) {
        const options = res.data.data.map((building) => ({
          label: building?.value,
          value: { 
            id: building?.value, 
            description: building?.label 
          },
        }));
        dispatch(setBuildingList(options));
      }
    } catch (err) {
      dispatch(setBuildingError('Failed to load buildings'));
    } finally {
      dispatch(setBuildingLoading(false));
    }
  };

  // Load clients when warehouse and building are selected
  const loadClients = async (warehouseId, buildingId) => {
    dispatch(setClientLoading(true));
    try {
      const res = await getClients({ whseId: warehouseId, bldgId: buildingId });
      if (res?.data?.data) {
        const options = res.data.data.map((client) => ({
          label: client?.value,
          value: { 
            id: client?.value, 
            description: client?.label 
          },
        }));
        dispatch(setClientList(options));
      }
    } catch (err) {
      dispatch(setClientError('Failed to load clients'));
    } finally {
      dispatch(setClientLoading(false));
    }
  };

  // Handle warehouse selection
  const handleWarehouseChange = (value) => {
    setIsUserChange(true);
    dispatch(setSelectedWarehouse(value));
    
    if (value?.value?.id) {
      loadBuildings(value.value.id);
    }
    
    // Clear errors
    if (errors.warehouseId) {
      setErrors(prev => ({ ...prev, warehouseId: '' }));
    }
  };

  // Handle building selection
  const handleBuildingChange = (value) => {
    setIsUserChange(true);
    dispatch(setSelectedBuilding(value));
    
    if (selectedWarehouse?.value?.id && value?.value?.id) {
      loadClients(selectedWarehouse.value.id, value.value.id);
    }
    
    // Clear errors
    if (errors.buildingId) {
      setErrors(prev => ({ ...prev, buildingId: '' }));
    }
  };

  // Handle client selection
  const handleClientChange = (value) => {
    setIsUserChange(true);
    dispatch(setSelectedClient(value));
    
    // Clear errors
    if (errors.client) {
      setErrors(prev => ({ ...prev, client: '' }));
    }
  };

  // Auto-load user's current selections
  useEffect(() => {
    if (isUserChange) return;
    
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    
    // Set warehouse if not already set
    if (warehouseList.length > 0 && !selectedWarehouse && userInfo.whseId) {
      const warehouse = warehouseList.find(w => w.value.id === userInfo.whseId);
      if (warehouse) {
        dispatch(setSelectedWarehouse(warehouse));
        loadBuildings(warehouse.value.id);
      }
    }
    
    // Set building if not already set
    if (buildingList.length > 0 && !selectedBuilding && userInfo.bldgId) {
      const building = buildingList.find(b => b.value.id === userInfo.bldgId);
      if (building) {
        dispatch(setSelectedBuilding(building));
        if (selectedWarehouse?.value?.id) {
          loadClients(selectedWarehouse.value.id, building.value.id);
        }
      }
    }
    
    // Set client if not already set
    if (clientList.length > 0 && !selectedClient && userInfo.clientId) {
      const client = clientList.find(c => c.value.id === userInfo.clientId);
      if (client) {
        dispatch(setSelectedClient(client));
      }
    }
  }, [warehouseList, buildingList, clientList, selectedWarehouse, selectedBuilding, selectedClient, isUserChange]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!selectedWarehouse) {
      newErrors.warehouseId = 'Warehouse ID is required';
    }
    
    if (!selectedBuilding) {
      newErrors.buildingId = 'Building ID is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Load navigation after successful update
  const loadNavigation = async () => {
    try {
      const res = await getNavigation();
      if (res?.data?.data?.modules) {
        // Handle navigation update logic here
        localStorage.setItem('navItems', JSON.stringify(res.data.data.modules));
      }
    } catch (err) {
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    dispatch(setUpdateLoading(true));
    dispatch(clearErrors());
    
    try {
      const payload = {
        whseId: selectedWarehouse.value.id,
        bldgId: selectedBuilding.value.id,
        clientId: selectedClient?.value?.id || '',
      };
      
      const res = await updateWarehouseChange(payload);
      
      if (res?.data?.data) {
        const { buildingId, clientId, warehouseId, token } = res.data.data;
        
        // Update localStorage
        const defaultUserInfo = JSON.parse(localStorage.getItem('defaultUserInfo') || '{}');
        const updatedUserInfo = {
          ...defaultUserInfo,
          whseId: warehouseId,
          bldgId: buildingId,
          clientId: clientId,
        };
        
        localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
        localStorage.setItem('userInfoUpdated', 'Y');
        localStorage.setItem('token', token);
        
        // Load navigation
        await loadNavigation();
        
        // Show success notification
        dispatch(addNotification({
          type: 'success',
          message: res.data.message || 'Configuration updated successfully',
          duration: 5000
        }));
        
        setShowSuccess(true);
        setIsUserChange(false);
        
      }
    } catch (error) {
      dispatch(setUpdateError('Failed to update configuration'));
      dispatch(addNotification({
        type: 'error',
        message: 'Failed to change building/client. Please try again.',
        duration: 5000
      }));
    } finally {
      dispatch(setUpdateLoading(false));
    }
  };

  const handleReset = () => {
    dispatch(resetForm());
    setErrors({});
    setIsUserChange(false);
    loadWarehouses();
    loadUserDefaults();
  };

  const isLoading = warehouseLoading || buildingLoading || clientLoading || updateLoading;
  const isFormValid = selectedWarehouse && selectedBuilding;

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Change Building/Client
      </Typography>
      
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Select your warehouse, building, and client configuration
      </Typography>

      <Card elevation={2}>
        <CardContent sx={{ p: 4 }}>
          <form onSubmit={handleSubmit}>
            <Grid container direction="column" spacing={3}>
              {/* Warehouse ID */}
              <Grid item xs={12}>
                <Dropdown
                  label="Warehouse ID"
                  value={selectedWarehouse?.value?.id || ''}
                  onChange={(value) => {
                    const warehouse = warehouseList.find(w => w.value.id === value);
                    handleWarehouseChange(warehouse);
                  }}
                  options={warehouseList.map(w => ({
                    value: w.value.id,
                    label: `${w.value.id} - ${w.value.description}`
                  }))}
                  required
                  error={!!errors.warehouseId || !!warehouseError}
                  helperText={errors.warehouseId || warehouseError}
                  disabled={warehouseLoading}
                  placeholder={warehouseLoading ? "Loading warehouses..." : "Select warehouse"}
                  fullWidth
                />
              </Grid>

              {/* Building ID */}
              <Grid item xs={12}>
                <Dropdown
                  label="Building ID"
                  value={selectedBuilding?.value?.id || ''}
                  onChange={(value) => {
                    const building = buildingList.find(b => b.value.id === value);
                    handleBuildingChange(building);
                  }}
                  options={buildingList.map(b => ({
                    value: b.value.id,
                    label: `${b.value.id} - ${b.value.description}`
                  }))}
                  required
                  error={!!errors.buildingId || !!buildingError}
                  helperText={errors.buildingId || buildingError}
                  disabled={!selectedWarehouse || buildingLoading}
                  placeholder={buildingLoading ? "Loading buildings..." : !selectedWarehouse ? "Select warehouse first" : "Select building"}
                  fullWidth
                />
              </Grid>

              {/* Client */}
              <Grid item xs={12}>
                <Dropdown
                  label="Client"
                  value={selectedClient?.value?.id || ''}
                  onChange={(value) => {
                    const client = clientList.find(c => c.value.id === value);
                    handleClientChange(client);
                  }}
                  options={clientList.map(c => ({
                    value: c.value.id,
                    label: `${c.value.id} - ${c.value.description}`
                  }))}
                  error={!!errors.client || !!clientError}
                  helperText={errors.client || clientError}
                  disabled={!selectedBuilding || clientLoading}
                  placeholder={clientLoading ? "Loading clients..." : !selectedBuilding ? "Select building first" : "Select client (optional)"}
                  fullWidth
                />
              </Grid>

              {/* Error Display */}
              {updateError && (
                <Grid item xs={12}>
                  <Alert severity="error" sx={{ mt: 2 }}>
                    {updateError}
                  </Alert>
                </Grid>
              )}

              {/* Action Buttons */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={handleReset}
                    disabled={isLoading}
                  >
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    loading={updateLoading}
                    disabled={!isFormValid || isLoading}
                    sx={{ minWidth: 120 }}
                  >
                    Confirm
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      {/* Success Snackbar */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setShowSuccess(false)} 
          severity="success" 
          sx={{ width: '100%' }}
        >
          Configuration updated successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ChangeBuildingClientForm;