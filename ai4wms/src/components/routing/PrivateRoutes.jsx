
import React, { Suspense, useEffect, useState } from 'react';
import { Route, Routes, useNavigate, useLocation } from 'react-router-dom';
import { Box, Typography, CircularProgress } from '@ai4wms-shared';
import { useGetNavigationMutation } from '../../services/api/auth/auth.api';
import { getComponentForPath } from '../../config/routes/routeMapping.jsx';
import { AppHeader, Sidebar, MainContent } from '../layout';
import { LandingPage } from '../pages';
import { useDispatch } from 'react-redux';
import { setNavigationModules, setCurrentMenu } from '../../redux/slices/app/navigationSlice';

// Simple loading component
const PageLoader = ({ loading }) => (
  <Box sx={{ 
    display: 'flex', 
    flexDirection: 'column',
    alignItems: 'center', 
    justifyContent: 'center', 
    height: '60vh',
    gap: 2
  }}>
    <CircularProgress size={48} />
    <Typography variant="h6">
      {loading ? 'Loading...' : 'Preparing routes...'}
    </Typography>
  </Box>
);

// Simple default component for unknown routes
const DefaultComponent = ({ menuName }) => (
  <Box sx={{ p: 4 }}>
    <Typography variant="h4" gutterBottom>
      {menuName || 'Page'}
    </Typography>
    <Typography variant="body1" color="textSecondary">
      This page is under development.
    </Typography>
  </Box>
);

// Simple app layout
const AppLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  return (
    <Box sx={{ display: 'flex' }}>
      <AppHeader />
      <Sidebar 
        onMenuClick={(path) => navigate(path)} 
        selectedItem={location.pathname} 
      />
      <MainContent title="Application" breadcrumbs={[]}>
        {children}
      </MainContent>
    </Box>
  );
};

function PrivateRoutes() {
  const [getNavList, { isLoading: navLoading }] = useGetNavigationMutation();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
   const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    async function setupRoutes() {
      try {
        setLoading(true);
        
        let menuData = null;
        
        // Try to get menu data from API or cache
        const cachedMenus = localStorage.getItem('navMenus');
        if (cachedMenus) {
          menuData = JSON.parse(cachedMenus);
        } else {
          try {
            const result = await getNavList().unwrap();
            if (result?.data?.modules) {
              menuData = result.data.modules;
              localStorage.setItem('navMenus', JSON.stringify(menuData));
            }
          } catch (error) {
          }
        }
        
        // Create routes directly from API data
        const apiRoutes = [];
        if (menuData && Array.isArray(menuData)) {
          // store full menu tree in global navigation slice
          dispatch(setNavigationModules(menuData));

          menuData.forEach(module => {
            if (module.menus && Array.isArray(module.menus)) {
              module.menus.forEach(menu => {
                if (menu.screenPath) {
                  // Get component for this path
                  const componentInfo = getComponentForPath(menu.screenPath);
                  
                  // Create route
                  apiRoutes.push({
                    path: menu.screenPath,
                    component: componentInfo?.component || null,
                    name: menu.caption,
                    app: componentInfo?.app || 'shell'
                  });
                }
              });
            }
          });
        }
        
        setRoutes(apiRoutes);
        
      } catch (error) {
        setRoutes([]); // Empty routes on error
      } finally {
        setLoading(false);
      }
    }

    setupRoutes();
  }, [getNavList]);

  // Keep current menu in global store based on URL
  useEffect(() => {
    if (!routes || routes.length === 0) {
      dispatch(setCurrentMenu(null));
      return;
    }
    const match = routes.find((r) => r.path === location.pathname);
    if (match) {
      dispatch(
        setCurrentMenu({
          caption: match.name,
          screenPath: match.path,
          app: match.app,
        })
      );
    } else {
      dispatch(setCurrentMenu(null));
    }
  }, [location.pathname, routes, dispatch]);

  // Show loading while setting up routes
  if (loading) {
    return <PageLoader loading={loading || navLoading} />;
  }

  return (
    <Routes>
      {/* Home route */}
      <Route path="/" element={
        <AppLayout>
          <Suspense fallback={<PageLoader loading={true} />}>
            <LandingPage />
          </Suspense>
        </AppLayout>
      } />
      
    
      
      {/* All routes from API */}
      {routes.map((route) => (
        <Route
          key={route.path}
          path={route.path}
          element={
            <AppLayout>
              <Suspense fallback={<PageLoader loading={true} />}>
                {route.component ? (
                  <route.component />
                ) : (
                  <DefaultComponent menuName={route.name} />
                )}
              </Suspense>
            </AppLayout>
          }
        />
      ))}
      
      {/* 404 fallback */}
      <Route path="*" element={
        <AppLayout>
          <DefaultComponent menuName="Page Not Found" />
        </AppLayout>
      } />
    </Routes>
  );
}

export default PrivateRoutes;