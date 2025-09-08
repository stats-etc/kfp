# Kubernetes Federation Management Panel Template

A modern Vue.js dashboard template for managing Kubernetes cluster federation with NuNet DMS orchestrator.

## Features

- **Real-time Orchestrator Logs**: Monitor NuNet DMS orchestrator activity with live log streaming
- **Cluster Status Overview**: View federation status, cluster health, and resource utilization
- **Node Management**: Detailed node information including CPU, memory, and storage consumption
- **Pod Monitoring**: Comprehensive pod details with resource usage and status tracking
- **Interactive Log Viewer**: Modal-based log viewer with filtering, search, and export capabilities
- **Responsive Design**: Optimized for desktop and mobile devices
- **Pastel Color Scheme**: Beautiful 3-color pastel theme for enhanced user experience

## Technology Stack

- **Frontend**: Vue.js 3 with Composition API
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: CSS3 with custom properties
- **State Management**: Pinia
- **Routing**: Vue Router

## Color Palette

The application uses a carefully selected 3-color pastel palette:
- **Primary**: Soft Blue (#a7c7e7)
- **Secondary**: Soft Mint Green (#b8e6b8)
- **Accent**: Soft Peach (#ffd1a9)

## Project Structure

```
src/
├── components/
│   ├── OrchestratorLogs.vue    # NuNet DMS orchestrator logs
│   ├── ClusterStatus.vue       # Cluster federation status
│   ├── NodeDetails.vue         # Node resource information
│   ├── PodDetails.vue          # Pod monitoring and details
│   └── LogModal.vue            # Modal log viewer
├── assets/
│   ├── base.css               # CSS variables and base styles
│   └── main.css               # Global styles
├── App.vue                    # Main application component
└── main.ts                    # Application entry point
```

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
