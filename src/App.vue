<script setup lang="ts">
import { ref, onMounted } from 'vue'
import OrchestratorLogs from './components/OrchestratorLogs.vue'
import ClusterStatus from './components/ClusterStatus.vue'
import NodeDetails from './components/NodeDetails.vue'
import PodDetails from './components/PodDetails.vue'
import LogModal from './components/LogModal.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import { useTheme } from './composables/useTheme'

// Инициализация системы тем
const { theme } = useTheme()

// Применяем тему при монтировании компонента
onMounted(() => {
  // Тема уже применяется в useTheme composable
})

interface LogModalData {
  isVisible: boolean
  title: string
  subtitle: string
  resourceId: string
  resourceType: 'node' | 'pod' | 'orchestrator'
}

const logModal = ref<LogModalData>({
  isVisible: false,
  title: '',
  subtitle: '',
  resourceId: '',
  resourceType: 'orchestrator'
})

const selectedClusterId = ref('')
const selectedNodeId = ref('')

const showLogModal = (resourceId: string, resourceName: string, resourceType: 'node' | 'pod' | 'orchestrator') => {
  logModal.value = {
    isVisible: true,
    title: `${resourceType.charAt(0).toUpperCase() + resourceType.slice(1)} Logs`,
    subtitle: resourceName,
    resourceId,
    resourceType
  }
}

const closeLogModal = () => {
  logModal.value.isVisible = false
}

const handleClusterSelected = (cluster: any) => {
  selectedClusterId.value = cluster.id
  selectedNodeId.value = '' // Reset node selection when cluster changes
}

const handleViewNodeLogs = (nodeId: string, nodeName: string) => {
  showLogModal(nodeId, nodeName, 'node')
}

const handleViewNodePods = (nodeId: string, nodeName: string) => {
  selectedNodeId.value = nodeId
}

const handleViewPodLogs = (podId: string, podName: string) => {
  showLogModal(podId, podName, 'pod')
}

const handleDescribePod = (podId: string, podName: string) => {
  console.log('Describe pod:', podId, podName)
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <div class="header-content">
        <div class="logo-section">
          <div class="logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8Z"/>
            </svg>
          </div>
          <div class="title-section">
            <h1>Kubernetes Federation Panel</h1>
            <p>NuNet DMS Orchestrator Management</p>
          </div>
        </div>
        <div class="header-right">
          <div class="status-indicators">
            <div class="status-item">
              <div class="status-dot healthy"></div>
              <span>Orchestrator Online</span>
            </div>
            <div class="status-item">
              <div class="status-dot healthy"></div>
              <span>Federation Active</span>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>

    <main class="app-main">
      <div class="dashboard-grid">
        <!-- Orchestrator Logs Section -->
        <section class="dashboard-section logs-section">
          <OrchestratorLogs />
        </section>

        <!-- Cluster Status Section -->
        <section class="dashboard-section cluster-section">
          <ClusterStatus @cluster-selected="handleClusterSelected" />
        </section>

        <!-- Node Details Section -->
        <section class="dashboard-section node-section">
          <NodeDetails 
            :selected-cluster-id="selectedClusterId"
            @view-logs="handleViewNodeLogs"
            @view-pods="handleViewNodePods"
          />
        </section>

        <!-- Pod Details Section -->
        <section class="dashboard-section pod-section">
          <PodDetails 
            :selected-node-id="selectedNodeId"
            @view-logs="handleViewPodLogs"
            @describe-pod="handleDescribePod"
          />
        </section>
      </div>
    </main>

    <!-- Log Modal -->
    <LogModal 
      :is-visible="logModal.isVisible"
      :title="logModal.title"
      :subtitle="logModal.subtitle"
      :resource-id="logModal.resourceId"
      :resource-type="logModal.resourceType"
      @close="closeLogModal"
    />
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #1e2127 0%, #21252b 100%);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  transition: background 0.3s ease;
}

/* Light theme styles */
:global(.light-theme) .app {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.app-header {
  background: linear-gradient(135deg, #2c313c 0%, #3e4451 50%, #282c34 100%);
  border-bottom: 1px solid rgba(62, 68, 81, 0.3);
  padding: 1.5rem 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

:global(.light-theme) .app-header {
  background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 50%, #fef7cd 100%);
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #06b6d4, #3b82f6);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 12px rgba(6, 182, 212, 0.3);
}

.title-section h1 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 700;
  background: linear-gradient(135deg, #e6e6e6, #abb2bf);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  transition: all 0.3s ease;
}

:global(.light-theme) .title-section h1 {
  background: linear-gradient(135deg, #0f172a, #334155);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.title-section p {
  margin: 0.25rem 0 0 0;
  color: #828997;
  font-size: 0.95rem;
  font-weight: 500;
  transition: color 0.3s ease;
}

:global(.light-theme) .title-section p {
  color: #64748b;
}

.status-indicators {
  display: flex;
  gap: 1.5rem;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #abb2bf;
  font-weight: 500;
  transition: color 0.3s ease;
}

:global(.light-theme) .status-item {
  color: #475569;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.status-dot.healthy {
  background: #22c55e;
  box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
  }
  70% {
    box-shadow: 0 0 0 6px rgba(34, 197, 94, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(34, 197, 94, 0);
  }
}

.app-main {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: auto auto auto auto;
  gap: 2rem;
  grid-template-areas:
    "logs"
    "cluster"
    "nodes"
    "pods";
}

.logs-section {
  grid-area: logs;
}

.cluster-section {
  grid-area: cluster;
}

.node-section {
  grid-area: nodes;
}

.pod-section {
  grid-area: pods;
}

.dashboard-section {
  background: #282c34;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2), 0 1px 2px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(62, 68, 81, 0.5);
  transition: all 0.3s ease;
}

:global(.light-theme) .dashboard-section {
  background: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(226, 232, 240, 0.8);
}

.dashboard-section:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3), 0 2px 4px rgba(0, 0, 0, 0.4);
  transform: translateY(-1px);
}

:global(.light-theme) .dashboard-section:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Responsive Design */
@media (max-width: 1200px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
    grid-template-areas:
      "logs"
      "cluster"
      "nodes"
      "pods";
  }
}

@media (max-width: 768px) {
  .app-header {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .status-indicators {
    justify-content: center;
  }
  
  .app-main {
    padding: 1rem;
  }
  
  .title-section h1 {
    font-size: 1.5rem;
  }
}
</style>
