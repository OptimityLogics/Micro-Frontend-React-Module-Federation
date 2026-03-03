# AI4WMS - Warehouse Management System

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- Yarn package manager

### Installation
```bash
# Install dependencies for all applications
yarn install
```

### Development

Start all applications in development mode:

```bash
# Start all applications (recommended)
yarn dev
```

Or start individually:
```bash
# Start shared library (required first)
cd ai4wms-shared && yarn dev &

# Start main application
cd ai4wms && yarn dev &

# Start inbound application  
cd ai4wms-inbound && yarn dev &

# Start outbound application
cd ai4wms-outbound && yarn dev &
```

### Preview URLs

Once all applications are running:

- **Main Application**: http://localhost:3000
- **Inbound Application**: http://localhost:3001  
- **Outbound Application**: http://localhost:3002

### Build for Production

```bash
# Build all applications
yarn build

# Preview production builds
yarn preview

# Clean all build artifacts
yarn clean
```

## 📁 Project Structure

```
ai4wms-codebase/
├── ai4wms/              # Main shell application
├── ai4wms-shared/       # Shared component library
├── ai4wms-inbound/      # Inbound operations app
├── ai4wms-outbound/     # Outbound operations app
└── README.md           # This file
```

