/**
 * SUPER SIMPLE ROUTING - Only API data, no confusion!
 * 
 * How it works:
 * 1. API gives us menu data with screenPath
 * 2. We create routes directly from API data
 * 3. That's it! No complex functions!
 */

import { lazy } from 'react';

// Import components - these are the ONLY components we have
const ChangePassword = lazy(() => 
  import('inboundApp/ChangePassword').catch(() => ({ 
    default: () => (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h3>Inbound App Not Available</h3>
        <p>The inbound application is not running or accessible.</p>
      </div>
    ) 
  }))
);

const UserPreference = lazy(() => 
  import('outboundApp/UserPreference').catch(() => ({ 
    default: () => (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h3>Outbound App Not Available</h3>
        <p>The outbound application is not running or accessible.</p>
      </div>
    ) 
  }))
);
import { ChangeBuildingClientForm } from '../../components/forms';

export function getComponentForPath(screenPath) {
  // Simple switch - easy to understand!
  switch (screenPath) {
    case '/user-preference':
      return { component: UserPreference, app: 'outbound' };
    
    case '/change-user-password':
    case '/change-password':
      return { component: ChangePassword, app: 'inbound' };
    
    case '/change-user-assignment':
    case '/change-building-client':
      return { component: ChangeBuildingClientForm, app: 'shell' };
    
    default:
      return null; // No component found
  }
}