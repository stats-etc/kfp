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
          <div class="info-item">
            <span class="label">Nodes:</span>
            <span class="value">{{ cluster.nodeCount }}</span>
          </div>
          <div class="info-item">
            <span class="label">Pods:</span>
            <span class="value">{{ cluster.podCount }}</span>
          </div>
          <div class="info-item">
              <span class="label">CPU Usage:</span>
              <span class="value">{{ cluster.cpuUsage.toFixed(2) }}%</span>
            </div>
            <div class="info-item">
              <span class="label">Memory:</span>
              <span class="value">{{ cluster.memoryUsage.toFixed(2) }}%</span>
            </div>
        </div>
        <div class="cluster-resources">
          <div class="resource-bar">
            <div class="resource-label">CPU</div>
            <div class="progress-bar">
              <div 
                class="progress-fill cpu" 
                :style="{ width: cluster.cpuUsage + '%' }"
              ></div>
            </div>
          </div>
          <div class="resource-bar">
            <div class="resource-label">Memory</div>
            <div class="progress-bar">
              <div 
                class="progress-fill memory" 
                :style="{ width: cluster.memoryUsage + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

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
  
  return Array.from({ length: 6 }, (_, i) => ({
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
  border: 1px solid var(--color-border);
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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.cluster-card {
  background: var(--color-background);
  border-radius: 8px;
  padding: 1rem;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cluster-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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
  background: #dcfce7;
  color: #166534;
}

.status-indicator.warning {
  background: #fef3c7;
  color: #92400e;
}

.status-indicator.critical {
  background: #fee2e2;
  color: #991b1b;
}

.status-indicator.offline {
  background: #f3f4f6;
  color: #374151;
}

.cluster-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
}

.info-item .label {
  color: var(--color-text-mute);
}

.info-item .value {
  font-weight: 600;
  color: var(--color-text);
}

.cluster-resources {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.resource-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.resource-label {
  min-width: 60px;
  font-size: 0.8rem;
  color: var(--color-text-mute);
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: var(--color-background-mute);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-fill.cpu {
  background: linear-gradient(90deg, #22c55e, #f59e0b, #ef4444);
}

.progress-fill.memory {
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ef4444);
}
</style>