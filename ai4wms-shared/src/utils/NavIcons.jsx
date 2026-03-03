import DashboardIcon from '@mui/icons-material/Dashboard';
import IconUser from '@mui/icons-material/Person';
import IconHamb from '@mui/icons-material/Menu';
import IconUserGroup from '@mui/icons-material/People';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import VoiceChatIcon from '@mui/icons-material/VoiceChat';
import SecurityIcon from '@mui/icons-material/Security';
import SchemaIcon from '@mui/icons-material/Schema';
import SummarizeIcon from '@mui/icons-material/Summarize';
import BorderInnerIcon from '@mui/icons-material/BorderInner';
import IntegrationInstructionsIcon from '@mui/icons-material/IntegrationInstructions';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ShoppingCartCheckoutIcon from '@mui/icons-material/ShoppingCartCheckout';
import AddTaskIcon from '@mui/icons-material/AddTask';
import ProductionQuantityLimitsIcon from '@mui/icons-material/ProductionQuantityLimits';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import BookmarkAddedIcon from '@mui/icons-material/BookmarkAdded';
import ImportantDevicesIcon from '@mui/icons-material/ImportantDevices';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import SettingsVoiceIcon from '@mui/icons-material/SettingsVoice';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';

export const NavIcons = {
  IconDashboard: <DashboardIcon />,
  IconUser: <IconUser />,
  IconHamb: <IconHamb />,
  IconUserGroup: <IconUserGroup />,
  IconRobotics: <SmartToyIcon />,
  IconWarehouse: <WarehouseIcon />,
  IconChatbot: <VoiceChatIcon />,
  IconSecurity: <SecurityIcon />,
  IconSchema: <SchemaIcon />,
  IconQuery: <SummarizeIcon />,
  IconInternal: <BorderInnerIcon />,
  IconInterface: <IntegrationInstructionsIcon />,
  IconOperations: <AccountBoxIcon />,
  IconAdmin: <AdminPanelSettingsIcon />,
  IconAccountCircle: <AccountCircleIcon />,
  IconProductQuantity: <ProductionQuantityLimitsIcon />,
  IconShoppingCart: <AddShoppingCartIcon />,
  IconShoppingCheckout: <ShoppingCartCheckoutIcon />,
  IconShopping: <ShoppingCartIcon />,
  IconAssignment: <AssignmentIcon />,
  IconAssignmentTurnedIn: <AssignmentTurnedInIcon />,
  IconBookMark: <AssignmentTurnedInIcon />,
  IconBookMarkAdded: <BookmarkAddedIcon />,
  IconSettingsVoice: <SettingsVoiceIcon />,
  IconTaskAdd: <AddTaskIcon />,
  IconImportantDevices: <ImportantDevicesIcon />,
  IconDirectionsRun: <DirectionsRunIcon />,
  IconSettings: <SettingsOutlinedIcon />,
};

export default function getNavIcon(iconName) {
  const icon = NavIcons[iconName];
  return icon || NavIcons.IconDashboard;
}