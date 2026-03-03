// Export shared UI components by category
// Form Components
export * from './forms';

// Data Components
export * from './data';

// Layout Components
export * from './layout';

// Feedback Components
export * from './feedback';

// Export hooks
export { default as useToast } from '../hooks/useToast';
export { default as useFontSize } from '../hooks/useFontSize';

// Export NavIcons utility
export { default as getNavIcon, NavIcons } from '../utils/NavIcons';

// Export MUI components and utilities (avoiding conflicts)
export {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
  Snackbar,
  InputAdornment,
  IconButton,
  Tabs,
  Tab,
  Grid,
  Container,
  Paper,
  Divider,
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
  OutlinedInput,
  Radio,
  RadioGroup,
  FormControlLabel,
  Switch,
  CircularProgress,
  AppBar,
  Toolbar,
  Avatar,
  Menu,
  ListItemIcon,
  ListItemText,
  Tooltip,
  List,
  ListItem,
  ListItemButton,
  Collapse,
  Badge,
  useTheme,
  useMediaQuery,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Dialog,
  DialogContent,
  DialogActions,
  DialogTitle
} from '@mui/material';

// Export notistack
export { SnackbarProvider } from 'notistack';

export {
  Lock,
  Visibility,
  VisibilityOff,
  Clear,
  HighlightOff,
  ExpandMore,
  Inventory,
  Save,
  Receipt,
  Business,
  Place,
  LocalShipping,
  Send,
  ConfirmationNumber,
  Home,
  QrCode,
  Logout,
  Dashboard,
  TrendingUp,
  CheckCircle,
  Refresh,
  ExpandLess,
  Assessment,
  SwapHoriz,
  VpnKey,
  Settings,
  Security,
  Storage,
  Category,
  AccountTree,
  Build
} from '@mui/icons-material';