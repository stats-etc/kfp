<template>
  <div class="cluster-status">
    <div class="status-header">
      <h3>Cluster Federation Status</h3>
      <div class="status-summary">
        <span class="total-clusters">{{ clusters.length }} Clusters</span>
        <span class="total-nodes">{{ totalNodes }} Nodes</span>
      </div>
    </div>
    <div class="clusters-grid">
      <div 
        v-for="cluster in clusters" 
        :key="cluster.id"
        :class="['cluster-card', `status-${cluster.status}`]"
        @click="selectCluster(cluster)"
      >
        <div class="cluster-header">
          <h4>{{ cluster.name }}</h4>
          <div :class="['status-indicator', cluster.status]">
            {{ cluster.status.toUpperCase() }}
          </div>
        </div>
        <div class="cluster-info">
          <div class="cluster-basic-info">
            <div class="info-item">
              <span class="info-label">Nodes:</span>
              <span class="info-value">{{ cluster.nodeCount }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Pods:</span>
              <span class="info-value">{{ cluster.podCount }}</span>
            </div>
          </div>
          
          <div class="cluster-metrics">
             <PieChart3D 
               :value="cluster.cpuUsage" 
               :color="getUsageColor(cluster.cpuUsage)"
               label="CPU"
               :size="105"
             />
             <PieChart3D 
               :value="cluster.memoryUsage" 
               :color="getUsageColor(cluster.memoryUsage)"
               label="Memory"
               :size="105"
             />
           </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import PieChart3D from './PieChart3D.vue'

interface Cluster {
  id: string
  name: string
  status: 'healthy' | 'warning' | 'critical' | 'offline'
  nodeCount: number
  podCount: number
  cpuUsage: number
  memoryUsage: number
  region: string
}

const emit = defineEmits<{
  clusterSelected: [cluster: Cluster]
}>()

const clusters = ref<Cluster[]>([])

const totalNodes = computed(() => {
  return clusters.value.reduce((sum, cluster) => sum + cluster.nodeCount, 0)
})

const selectCluster = (cluster: Cluster) => {
  emit('clusterSelected', cluster)
}

// Mock data generation
const generateMockClusters = (): Cluster[] => {
  const statuses: Cluster['status'][] = ['healthy', 'warning', 'critical', 'offline']
  const regions = ['us-east-1', 'us-west-2', 'eu-central-1', 'ap-southeast-1', 'ap-northeast-1']
  
  return Array.from({ length: 2 }, (_, i) => ({
    id: `cluster-${i + 1}`,
    name: `K8s-Cluster-${i + 1}`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    nodeCount: Math.floor(Math.random() * 20) + 3,
    podCount: Math.floor(Math.random() * 100) + 10,
    cpuUsage: Math.floor(Math.random() * 90) + 10,
    memoryUsage: Math.floor(Math.random() * 85) + 15,
    region: regions[Math.floor(Math.random() * regions.length)]
  }))
}

// Update cluster data periodically
let updateInterval: number

const getUsageColor = (usage: number): string => {
  if (usage < 50) return '#22c55e' // Green
  if (usage < 80) return '#f59e0b' // Orange
  return '#ef4444' // Red
}

const updateClusterData = () => {
  clusters.value.forEach(cluster => {
    // Simulate resource usage changes
    cluster.cpuUsage = Math.max(10, Math.min(95, cluster.cpuUsage + (Math.random() - 0.5) * 10))
    cluster.memoryUsage = Math.max(15, Math.min(90, cluster.memoryUsage + (Math.random() - 0.5) * 8))
    
    // Occasionally change pod count
    if (Math.random() < 0.3) {
      cluster.podCount = Math.max(5, cluster.podCount + Math.floor((Math.random() - 0.5) * 6))
    }
  })
}

onMounted(() => {
  clusters.value = generateMockClusters()
  
  // Update data every 5 seconds
  updateInterval = setInterval(updateClusterData, 5000)
})

onUnmounted(() => {
  if (updateInterval) {
    clearInterval(updateInterval)
  }
})
</script>

<style scoped>
.cluster-status {
  background: var(--color-background-soft);
  border-radius: 12px;
  padding: 1.5rem;
  border: var(--border-3d);
  box-shadow: var(--shadow-light), var(--shadow-dark);
  position: relative;
  transition: all 0.3s ease;
}

.cluster-status::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent);
  border-radius: 12px 12px 0 0;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--color-border);
}

.status-header h3 {
  margin: 0;
  color: var(--color-heading);
  font-size: 1.2rem;
}

.status-summary {
  display: flex;
  gap: 1rem;
  font-size: 0.9rem;
  color: var(--color-text-mute);
}

.clusters-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem 0;
}

.cluster-card {
  background: var(--color-background-soft);
  border-radius: 8px;
  padding: 1rem;
  border: var(--border-3d);
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-light), var(--shadow-dark);
  position: relative;
  overflow: hidden;
}

:global(.dark-theme) .cluster-card {
  background: linear-gradient(145deg, #2c313c, #282c34);
}

.cluster-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(97, 175, 239, 0.3), transparent);
  border-radius: 8px 8px 0 0;
}

:global(.light-theme) .cluster-card::before {
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9), transparent);
}

.cluster-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.6), 0 12px 32px rgba(0, 0, 0, 0.4);
}

:global(.light-theme) .cluster-card:hover {
  box-shadow: 0 6px 20px rgba(255, 255, 255, 0.9), 0 12px 32px rgba(0, 0, 0, 0.2);
}

.cluster-card:active {
  transform: translateY(-1px);
  box-shadow: var(--shadow-inset);
}

.cluster-card.status-healthy {
  border-color: #22c55e;
}

.cluster-card.status-warning {
  border-color: #f59e0b;
}

.cluster-card.status-critical {
  border-color: #ef4444;
}

.cluster-card.status-offline {
  border-color: #6b7280;
}

.cluster-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.cluster-header h4 {
  margin: 0;
  color: var(--color-heading);
  font-size: 1.1rem;
}

.status-indicator {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-indicator.healthy {
  background: rgba(152, 195, 121, 0.2);
  color: #98c379;
}

:global(.light-theme) .status-indicator.healthy {
  background: #dcfce7;
  color: #166534;
}

.status-indicator.warning {
  background: rgba(229, 192, 123, 0.2);
  color: #e5c07b;
}

:global(.light-theme) .status-indicator.warning {
  background: #fef3c7;
  color: #92400e;
}

.status-indicator.critical {
  background: rgba(224, 108, 117, 0.2);
  color: #e06c75;
}

:global(.light-theme) .status-indicator.critical {
  background: #fee2e2;
  color: #991b1b;
}

.status-indicator.offline {
  background: #f3f4f6;
  color: #374151;
}

:global(.dark-theme) .status-indicator.offline {
  background: rgba(130, 137, 151, 0.2);
  color: #828997;
}

.cluster-info {
  display: flex;
  gap: 1.5rem;
  margin: 1rem 0;
  align-items: center;
}

.cluster-basic-info {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background: var(--color-background-mute);
  border-radius: 4px;
  border: var(--border-3d);
  font-size: 0.8rem;
  box-shadow: var(--shadow-inset);
  transition: all 0.2s ease;
}

.info-item:hover {
  box-shadow: inset 1px 1px 3px rgba(0, 0, 0, 0.3), inset -1px -1px 3px rgba(62, 68, 81, 0.5);
}

:global(.light-theme) .info-item:hover {
  box-shadow: inset 1px 1px 3px rgba(255, 255, 255, 0.9), inset -1px -1px 3px rgba(0, 0, 0, 0.08);
}

.info-label {
  font-weight: 500;
  color: var(--color-text-mute);
}

.info-value {
  font-weight: 600;
  color: var(--color-text);
}

.cluster-metrics {
  display: flex;
  gap: 1rem;
  align-items: center;
}
</style>