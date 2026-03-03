import { useState, useEffect } from 'react';
import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Typography,
  Collapse,
  Badge,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Drawer,
  ExpandLess,
  ExpandMore,
  getNavIcon,
  useToast
} from '@ai4wms-shared';

import { useGetNavigationMutation } from '../../services/api/auth/auth.api';

const drawerWidth = 280;

// Default menu items fallback
const defaultMenuItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'IconDashboard',
    path: '/dashboard',
    children: []
  },
  {
    id: 'warehouse',
    label: 'Warehouse Management',
    icon: 'IconWarehouse',
    path: '/warehouse',
    children: []
  },
  {
    id: 'inventory',
    label: 'Inventory',
    icon: 'IconProductQuantity',
    path: '/inventory',
    children: []
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: null, // No icon - will not show icon
    path: '/reports',
    children: []
  },
  {
    id: 'admin',
    label: 'Administration',
    icon: 'IconAdmin',
    path: '/admin',
    children: [
      {
        id: 'users',
        label: 'User Management',
        icon: null, // No icon - will not show icon
        path: '/admin/users',
        children: []
      },
      {
        id: 'settings',
        label: 'System Settings',
        icon: 'IconAdmin',
        path: '/admin/settings',
        children: []
      }
    ]
  }
];

const Sidebar = ({ onMenuClick, selectedItem }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [getNavigation] = useGetNavigationMutation();
  const { showToast } = useToast();

  // Map icon names to actual icon components using shared NavIcons utility
  const getIconForMenuItem = (iconName) => {
    // Return null if no icon name provided or if iconName is null/undefined/empty
    if (!iconName || iconName === null || iconName === undefined || iconName === '') {
      return null;
    }
    
    // Use the shared getNavIcon function which handles all icon mappings
    return getNavIcon(iconName);
  };

  // Transform API response to internal menu format (simplified)
  const transformApiMenuItems = (apiModules) => {
    if (!Array.isArray(apiModules)) return [];
    
    return apiModules.map((module) => ({
      id: module.moduleId,
      label: module.moduleName,
      icon: module.icon, // Use API icon directly
      path: module.path,
      children: module.menus ? transformMenuItems(module.menus) : []
    }));
  };

  // Transform menu items recursively (simplified)
  const transformMenuItems = (menus) => {
    return menus.filter(menu => menu.caption && (menu.screenPath || menu.childMenu || menu.tabs))
      .map((menu) => ({
        id: menu.menuId,
        label: menu.caption,
        icon: menu.icon || null, // Only use icon if provided in API response, not caption
        path: menu.screenPath,
        children: [
          ...(menu.childMenu ? transformMenuItems(menu.childMenu) : []),
          ...(menu.tabs ? transformMenuItems(menu.tabs) : [])
        ]
      }));
  };


  // Fetch navigation menu from API
  useEffect(() => {
    let isMounted = true;
    
    const fetchNavigation = async () => {
      try {
        
        // Check if user is authenticated
        const token = localStorage.getItem('token');
        if (!token) {
          if (isMounted) {
            setMenuItems(defaultMenuItems);
            setLoading(false);
          }
          return;
        }

        // 🚀 OPTIMIZATION: Check if navigation data is already cached from login
        const cachedMenus = localStorage.getItem('navMenus');
        if (cachedMenus) {
          try {
            const parsedMenus = JSON.parse(cachedMenus);
            if (isMounted) {
              const transformedMenuItems = transformApiMenuItems(parsedMenus);
              setMenuItems(transformedMenuItems);
              setLoading(false);
            }
            return; // Exit early - we have the data
          } catch (parseError) {
          }
        }

        // If no cache, show loading and fetch from API
        setLoading(true);
        
        // Prepare payload - you can customize this based on API requirements
        const payload = {
          userType: localStorage.getItem('userType') || 'I',
          adminUser: localStorage.getItem('adminUser') || localStorage.getItem('aid'),
        };
        
        const result = await getNavigation(payload).unwrap();
        
        if (isMounted) {
          if (result && result.data && result.data.modules && Array.isArray(result.data.modules)) {
            // Transform API response to menu items format
            const transformedMenuItems = transformApiMenuItems(result.data.modules);
            setMenuItems(transformedMenuItems);
          } else {
            setMenuItems(defaultMenuItems);
          }
        }
        
      } catch (error) {
        if (isMounted) {
          // Handle different error types
          if (error.status === 503) {
            showToast('Navigation service temporarily unavailable. Using default menu.', 'warning');
          } else if (error.status === 401) {
            showToast('Authentication required for navigation', 'error');
          } else if (error.status === 404) {
            showToast('Navigation endpoint not found', 'error');
          } else {
            // Don't show error toast if data was preloaded during login
            const hasCache = localStorage.getItem('navMenus');
            if (!hasCache) {
              showToast('Failed to load navigation menu', 'warning');
            }
          }
          setMenuItems(defaultMenuItems);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchNavigation();
    
    return () => {
      isMounted = false;
    };
  }, []); // Empty dependency array - only run once on mount

  // Auto-expand parent menus when child is selected
  useEffect(() => {
    if (selectedItem && menuItems.length > 0) {
      const expandParents = (items, path = []) => {
        items.forEach((item) => {
          const currentPath = [...path, item.id];
          
          if (isMenuItemSelected(item, selectedItem) && item.children && item.children.length > 0) {
            setExpandedItems(prev => ({
              ...prev,
              [item.id]: true
            }));
          }
          
          if (item.children && item.children.length > 0) {
            expandParents(item.children, currentPath);
          }
        });
      };
      
      expandParents(menuItems);
    }
  }, [selectedItem, menuItems]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleExpandClick = (item) => {
    setExpandedItems(prev => ({
      ...prev,
      [item]: !prev[item]
    }));
  };

  const handleMenuItemClick = (path) => {
    onMenuClick(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  // Check if a menu item or any of its children are selected
  const isMenuItemSelected = (item, selectedPath) => {
    // Direct match
    if (item.path === selectedPath) {
      return true;
    }
    
    // Check if any child is selected (recursive)
    if (item.children && item.children.length > 0) {
      return item.children.some(child => isMenuItemSelected(child, selectedPath));
    }
    
    return false;
  };

  // Check if a menu item should be expanded (if it or any child is selected)
  const shouldExpandMenuItem = (item, selectedPath) => {
    if (item.children && item.children.length > 0) {
      return item.children.some(child => isMenuItemSelected(child, selectedPath));
    }
    return false;
  };

  const renderMenuItem = (item, level = 0, uniqueKey = null) => {
    const isSelected = isMenuItemSelected(item, selectedItem);
    const isDirectlySelected = selectedItem === item.path;
    const shouldAutoExpand = shouldExpandMenuItem(item, selectedItem);
    const isExpanded = expandedItems[item.id] || shouldAutoExpand;
    const hasChildren = item.children && item.children.length > 0;
    const iconComponent = getIconForMenuItem(item.icon);
    
    // Use uniqueKey if provided, otherwise fall back to item.id or item.path
    const key = uniqueKey || item.id || item.path || `menu-item-${level}`;

    return (
      <Box key={key}>
        <ListItem disablePadding>
          <ListItemButton
            selected={isSelected}
            onClick={() => {
              if (hasChildren) {
                handleExpandClick(item.id);
              } else if (item.path) {
                handleMenuItemClick(item.path);
              }
            }}
            sx={{
              pl: iconComponent ? 2 + level * 2 : 1 + level * 2, // Adjust padding when no icon
              py: 1.5,
              borderRadius: 1,
              mx: 1,
              mb: 0.5,
              '&.Mui-selected': {
                backgroundColor: isDirectlySelected ? 'primary.main' : 'primary.light',
                color: isDirectlySelected ? 'white' : 'primary.dark',
                '&:hover': {
                  backgroundColor: isDirectlySelected ? 'primary.dark' : 'primary.main',
                  color: 'white',
                },
                '& .MuiListItemIcon-root': {
                  color: isDirectlySelected ? 'white' : 'primary.dark',
                },
              },
              '&:hover': {
                backgroundColor: level === 0 ? 'action.hover' : 'action.selected',
              },
            }}
          >
            {iconComponent && (
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: isSelected ? (isDirectlySelected ? 'inherit' : 'primary.dark') : 'text.secondary',
                }}
              >
                {iconComponent}
              </ListItemIcon>
            )}
            
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography
                    variant={level === 0 ? 'body1' : 'body2'}
                    sx={{
                      fontWeight: isDirectlySelected ? 600 : (isSelected ? 500 : (level === 0 ? 600 : 500)),
                      fontSize: level === 0 ? '0.95rem' : '0.85rem'
                    }}
                  >
                    {item.label}
                  </Typography>
                  {/* Show indicator if parent has selected child */}
                  {isSelected && !isDirectlySelected && (
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        backgroundColor: 'primary.main',
                        ml: 'auto'
                      }}
                    />
                  )}
                  {item.badge && (
                    <Badge
                      badgeContent={item.badge.count}
                      color={item.badge.color}
                      sx={{ ml: 'auto' }}
                    />
                  )}
                </Box>
              }
              secondary={
                level > 0 && item.description ? (
                  <Typography variant="caption" color="textSecondary">
                    {item.description}
                  </Typography>
                ) : null
              }
            />
            
            {hasChildren && (
              <Box sx={{ ml: 1 }}>
                {isExpanded ? <ExpandLess /> : <ExpandMore />}
              </Box>
            )}
          </ListItemButton>
        </ListItem>

        {hasChildren && (
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children.map((child, index) => renderMenuItem(child, level + 1, `${item.id}-${index}`))}
            </List>
          </Collapse>
        )}
      </Box>
    );
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar />
      
      {/* Navigation Header */}
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="overline" color="textSecondary" sx={{ fontWeight: 600 }}>
          Navigation
        </Typography>
      </Box>

      {/* Main Navigation */}
      <Box sx={{ flex: 1, overflow: 'auto', py: 1 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
            <CircularProgress size={24} />
            <Typography variant="body2" sx={{ ml: 2 }}>
              Loading navigation...
            </Typography>
          </Box>
        ) : (
          <List>
            {menuItems.map((item, index) => renderMenuItem(item, 0, `root-${index}`))}
          </List>
        )}
      </Box>

    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: '1px solid',
            borderColor: 'divider',
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;