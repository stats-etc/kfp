<template>
  <div class="node-details">
    <div class="details-header">
      <h3>Node Details</h3>
      <div class="cluster-selector">
        <select v-model="selectedClusterId" @change="loadNodes">
          <option value="">Select Cluster</option>
          <option v-for="cluster in clusters" :key="cluster.id" :value="cluster.id">
            {{ cluster.name }}
          </option>
        </select>
      </div>
    </div>
    
    <div v-if="selectedClusterId && nodes.length > 0" class="nodes-container">
      <div class="nodes-grid">
        <div 
          v-for="node in nodes" 
          :key="node.id"
          :class="['node-card', `status-${node.status}`]"
        >
          <div class="node-header">
            <div class="node-info">
              <h4>{{ node.name }}</h4>
              <span class="node-role">{{ node.role }}</span>
            </div>
            <div :class="['status-badge', node.status]">
              {{ node.status.toUpperCase() }}
            </div>
          </div>
          
          <div class="node-info">
            <div class="node-basic-info">
              <div class="info-item">
                <span class="info-label">IP:</span>
                <span class="info-value">{{ node.ip }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Host:</span>
                <span class="info-value">{{ node.hostname }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">CPU:</span>
                <span class="info-value">{{ node.cpu.cores }} cores</span>
              </div>
              <div class="info-item">
                <span class="info-label">Pods:</span>
                <span class="info-value">{{ node.pods.running }}/{{ node.pods.capacity }}</span>
              </div>
            </div>
            
            <div class="node-metrics">
              <PieChart3D 
                :value="node.cpu.usage" 
                :color="getUsageColor(node.cpu.usage)"
                label="CPU"
                :size="105"
              />
              <PieChart3D 
                :value="node.memory.usage" 
                :color="getUsageColor(node.memory.usage)"
                label="Memory"
                :size="105"
              />
              <PieChart3D 
                :value="node.storage.usage" 
                :color="getUsageColor(node.storage.usage)"
                label="Storage"
                :size="105"
              />
            </div>
          </div>
          

          
          <div class="node-actions">
            <button @click="viewNodeLogs(node)" class="action-btn logs">
              View Logs
            </button>
            <button @click="viewNodePods(node)" class="action-btn pods">
              View Pods
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else-if="selectedClusterId && nodes.length === 0" class="empty-state">
      <p>No nodes found for the selected cluster.</p>
    </div>
    
    <div v-else class="empty-state">
      <p>Please select a cluster to view node details.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import PieChart3D from './PieChart3D.vue'

interface Node {
  id: string
  name: string
  status: 'ready' | 'not-ready' | 'unknown'
  role: 'master' | 'worker'
  ip: string
  hostname: string
  cpu: {
    cores: number
    usage: number
  }
  memory: {
    total: number // in GB
    usage: number // percentage
  }
  storage: {
    total: number // in GB
    usage: number // percentage
  }
  pods: {
    running: number
    capacity: number
  }
  clusterId: string
}



interface Cluster {
  id: string
  name: string
}

interface Props {
  selectedClusterId?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  viewLogs: [nodeId: string, nodeName: string]
  viewPods: [nodeId: string, nodeName: string]
}>()

const selectedClusterId = ref('')
const nodes = ref<Node[]>([])
const clusters = ref<Cluster[]>([])

const formatMemory = (gb: number): string => {
  return `${gb} GB`
}

const formatStorage = (gb: number): string => {
  if (gb >= 1024) {
    return `${(gb / 1024).toFixed(2)} TB`
  }
  return `${gb} GB`
}

const getUsageColor = (usage: number): string => {
  if (usage < 50) return '#22c55e' // Green
  if (usage < 80) return '#f59e0b' // Orange
  return '#ef4444' // Red
}

const viewNodeLogs = (node: Node) => {
  emit('viewLogs', node.id, node.name)
}

const viewNodePods = (node: Node) => {
  emit('viewPods', node.id, node.name)
}

const loadNodes = () => {
  if (!selectedClusterId.value) {
    nodes.value = []
    return
  }
  
  // Generate mock nodes for the selected cluster
  const nodeCount = Math.floor(Math.random() * 8) + 3
  nodes.value = Array.from({ length: nodeCount }, (_, i) => {
    const isMaster = i === 0
    const nodeNumber = i + 1
    return {
      id: `${selectedClusterId.value}-node-${nodeNumber}`,
      name: `node-${nodeNumber}`,
      status: Math.random() > 0.1 ? 'ready' : (Math.random() > 0.5 ? 'not-ready' : 'unknown'),
      role: isMaster ? 'master' : 'worker',
      ip: `192.168.1.${10 + nodeNumber}`,
      hostname: `k8s-node-${nodeNumber}.cluster.local`,
      cpu: {
        cores: isMaster ? 8 : Math.floor(Math.random() * 16) + 4,
        usage: Math.floor(Math.random() * 80) + 10
      },
      memory: {
        total: isMaster ? 32 : Math.floor(Math.random() * 64) + 16,
        usage: Math.floor(Math.random() * 75) + 15
      },
      storage: {
        total: isMaster ? 500 : Math.floor(Math.random() * 1000) + 200,
        usage: Math.floor(Math.random() * 60) + 20
      },
      pods: {
        running: Math.floor(Math.random() * 30) + 5,
        capacity: isMaster ? 110 : Math.floor(Math.random() * 50) + 30
      },
      clusterId: selectedClusterId.value
    }
  })
}

// Generate mock clusters
const generateMockClusters = (): Cluster[] => {
  return Array.from({ length: 2 }, (_, i) => ({
    id: `cluster-${i + 1}`,
    name: `K8s-Cluster-${i + 1}`
  }))
}

// Update node data periodically
let updateInterval: number

const updateNodeData = () => {
  nodes.value.forEach(node => {
    // Simulate resource usage changes
    node.cpu.usage = Math.max(5, Math.min(95, node.cpu.usage + (Math.random() - 0.5) * 10))
    node.memory.usage = Math.max(10, Math.min(90, node.memory.usage + (Math.random() - 0.5) * 8))
    node.storage.usage = Math.max(15, Math.min(85, node.storage.usage + (Math.random() - 0.5) * 5))
    
    // Occasionally change pod count
    if (Math.random() < 0.2) {
      node.pods.running = Math.max(1, Math.min(node.pods.capacity, 
        node.pods.running + Math.floor((Math.random() - 0.5) * 4)))
    }
  })
}

// Watch for external cluster selection
watch(() => props.selectedClusterId, (newClusterId) => {
  if (newClusterId && newClusterId !== selectedClusterId.value) {
    selectedClusterId.value = newClusterId
    loadNodes()
  }
}, { immediate: true })

onMounted(() => {
  clusters.value = generateMockClusters()
  
  // Auto-select first cluster
  if (clusters.value.length > 0) {
    selectedClusterId.value = clusters.value[0].id
    loadNodes()
  }
  
  // Update data every 5 seconds
  updateInterval = setInterval(updateNodeData, 5000)
})

onUnmounted(() => {
  if (updateInterval) {
    clearInterval(updateInterval)
  }
})
</script>

<style scoped>
.node-details {
  background: var(--color-background-soft);
  border-radius: 12px;
  padding: 1.5rem;
  border: var(--border-3d);
  box-shadow: var(--shadow-light), var(--shadow-dark);
  position: relative;
  transition: all 0.3s ease;
}

.node-details::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent);
  border-radius: 12px 12px 0 0;
}

.details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--color-border);
}

.details-header h3 {
  margin: 0;
  color: var(--color-heading);
  font-size: 1.2rem;
}

.cluster-selector select {
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-background);
  color: var(--color-text);
  font-size: 0.9rem;
}

.nodes-container {
  max-height: 600px;
  overflow-y: auto;
}

.nodes-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.node-card {
  background: var(--color-background-soft);
  border-radius: 8px;
  padding: 1.25rem;
  border: var(--border-3d);
  transition: all 0.3s ease;
  box-shadow: var(--shadow-light), var(--shadow-dark);
  position: relative;
  overflow: hidden;
}

.node-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9), transparent);
  border-radius: 8px 8px 0 0;
}

.node-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.6), 0 12px 32px rgba(0, 0, 0, 0.4);
}

:global(.light-theme) .node-card:hover {
  box-shadow: 0 6px 20px rgba(255, 255, 255, 0.9), 0 12px 32px rgba(0, 0, 0, 0.2);
}

.node-card.status-ready {
  border-color: #22c55e;
}

.node-card.status-not-ready {
  border-color: #ef4444;
}

.node-card.status-unknown {
  border-color: #f59e0b;
}

.node-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.node-info h4 {
  margin: 0 0 0.25rem 0;
  color: var(--color-heading);
  font-size: 1.1rem;
}

.node-role {
  font-size: 0.8rem;
  color: var(--color-text-mute);
  text-transform: uppercase;
  font-weight: 600;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.ready {
  background: rgba(152, 195, 121, 0.2);
  color: #98c379;
}

:global(.light-theme) .status-badge.ready {
  background: #dcfce7;
  color: #166534;
}

.status-badge.not-ready {
  background: rgba(224, 108, 117, 0.2);
  color: #e06c75;
}

:global(.light-theme) .status-badge.not-ready {
  background: #fee2e2;
  color: #991b1b;
}

.status-badge.unknown {
  background: rgba(229, 192, 123, 0.2);
  color: #e5c07b;
}

:global(.light-theme) .status-badge.unknown {
  background: #fef3c7;
  color: #92400e;
}

.node-info {
  display: flex;
  gap: 1.5rem;
  margin: 1rem 0;
  align-items: center;
}

.node-basic-info {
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

.node-metrics {
  display: flex;
  gap: 1rem;
  align-items: center;
}



.node-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  flex: 1;
  padding: 0.5rem 1rem;
  border: var(--border-3d);
  background: var(--color-background-soft);
  color: var(--color-text);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s ease;
  box-shadow: var(--shadow-light), var(--shadow-dark);
  position: relative;
  overflow: hidden;
}

.action-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(97, 175, 239, 0.3), transparent);
  border-radius: 6px 6px 0 0;
}

:global(.light-theme) .action-btn::before {
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9), transparent);
}

.action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.6), 0 4px 16px rgba(0, 0, 0, 0.4);
}

:global(.light-theme) .action-btn:hover {
  box-shadow: 0 2px 12px rgba(255, 255, 255, 0.9), 0 4px 16px rgba(0, 0, 0, 0.15);
}

.action-btn:active {
  transform: translateY(0);
  box-shadow: var(--shadow-inset);
}

.action-btn.logs {
  border-color: #3b82f6;
  color: #3b82f6;
}

.action-btn.logs:hover {
  background: #3b82f6;
  color: white;
}

.action-btn.pods {
  border-color: #8b5cf6;
  color: #8b5cf6;
}

.action-btn.pods:hover {
  background: #8b5cf6;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: var(--color-text-mute);
}

/* Custom scrollbar */
.nodes-container::-webkit-scrollbar {
  width: 6px;
}

.nodes-container::-webkit-scrollbar-track {
  background: var(--color-background-mute);
  border-radius: 3px;
}

.nodes-container::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: 3px;
}

.nodes-container::-webkit-scrollbar-thumb:hover {
  background: var(--color-text-mute);
}
</style>