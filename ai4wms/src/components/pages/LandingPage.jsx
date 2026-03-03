import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Dashboard,
  Inventory,
  LocalShipping,
  TrendingUp,
  CheckCircle,
  Refresh
} from '@ai4wms-shared';
import { useAuth } from '../../hooks/api/useAuth';

const LandingPage = () => {
  const { user } = useAuth();

  const quickStats = [
    {
      title: 'Total Inventory',
      value: '12,847',
      change: '+5.2%',
      trend: 'up',
      color: 'primary',
      icon: <Inventory />
    },
    {
      title: 'Pending Inbound',
      value: '24',
      change: '+12%',
      trend: 'up',
      color: 'info',
      icon: <TrendingUp />
    },
    {
      title: 'Active Outbound',
      value: '18',
      change: '-3%',
      trend: 'down',
      color: 'warning',
      icon: <LocalShipping />
    },
    {
      title: 'Completed Today',
      value: '156',
      change: '+8%',
      trend: 'up',
      color: 'success',
      icon: <CheckCircle />
    }
  ];




  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Welcome Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          {getGreeting()}, {user?.name}!
        </Typography>
        <Typography variant="h6" color="textSecondary" paragraph>
          Welcome to your AI4WMS Dashboard. Choose an operation to get started.
        </Typography>
      </Box>

      {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {quickStats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="body2">
                      {stat.title}
                    </Typography>
                    <Typography variant="h4" component="div" sx={{ fontWeight: 700 }}>
                      {stat.value}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                      <Typography
                        variant="body2"
                        color={stat.trend === 'up' ? 'success.main' : 'error.main'}
                        sx={{ fontWeight: 600 }}
                      >
                        {stat.change}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" sx={{ ml: 1 }}>
                        vs last week
                      </Typography>
                    </Box>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: `${stat.color}.main`,
                      width: 56,
                      height: 56
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default LandingPage;