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
          
          <div class="node-specs">
            <div class="spec-item">
              <span class="spec-label">IP Address:</span>
              <span class="spec-value">{{ node.ip }}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Hostname:</span>
              <span class="spec-value">{{ node.hostname }}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">CPU:</span>
              <span class="spec-value">{{ node.cpu.cores }} cores</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Memory:</span>
              <span class="spec-value">{{ formatMemory(node.memory.total) }}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Storage:</span>
              <span class="spec-value">{{ formatStorage(node.storage.total) }}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Pods:</span>
              <span class="spec-value">{{ node.pods.running }}/{{ node.pods.capacity }}</span>
            </div>
          </div>
          
          <div class="resource-usage">
            <div class="usage-item">
              <div class="usage-header">
                <span>CPU Usage</span>
                <span class="usage-percent">{{ node.cpu.usage.toFixed(2) }}%</span>
              </div>
              <div class="usage-bar">
                <div 
                  class="usage-fill cpu" 
                  :style="{ width: node.cpu.usage + '%' }"
                ></div>
              </div>
            </div>
            
            <div class="usage-item">
              <div class="usage-header">
                <span>Memory Usage</span>
                <span class="usage-percent">{{ node.memory.usage.toFixed(2) }}%</span>
              </div>
              <div class="usage-bar">
                <div 
                  class="usage-fill memory" 
                  :style="{ width: node.memory.usage + '%' }"
                ></div>
              </div>
            </div>
            
            <div class="usage-item">
              <div class="usage-header">
                <span>Storage Usage</span>
                <span class="usage-percent">{{ node.storage.usage.toFixed(2) }}%</span>
              </div>
              <div class="usage-bar">
                <div 
                  class="usage-fill storage" 
                  :style="{ width: node.storage.usage + '%' }"
                ></div>
              </div>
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
  
  // Update data every 6 seconds
  updateInterval = setInterval(updateNodeData, 6000)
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
  border: 1px solid var(--color-border);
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
  background: var(--color-background);
  border-radius: 8px;
  padding: 1.25rem;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.node-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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
  background: #dcfce7;
  color: #166534;
}

.status-badge.not-ready {
  background: #fee2e2;
  color: #991b1b;
}

.status-badge.unknown {
  background: #fef3c7;
  color: #92400e;
}

.node-specs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--color-border);
}

.spec-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
}

.spec-label {
  color: var(--color-text-mute);
}

.spec-value {
  font-weight: 600;
  color: var(--color-text);
}

.resource-usage {
  margin-bottom: 1rem;
}

.usage-item {
  margin-bottom: 0.75rem;
}

.usage-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
  font-size: 0.85rem;
}

.usage-percent {
  font-weight: 600;
  color: var(--color-text);
}

.usage-bar {
  height: 6px;
  background: var(--color-background-mute);
  border-radius: 3px;
  overflow: hidden;
}

.usage-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.usage-fill.cpu {
  background: linear-gradient(90deg, #22c55e, #f59e0b, #ef4444);
}

.usage-fill.memory {
  background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ef4444);
}

.usage-fill.storage {
  background: linear-gradient(90deg, #06b6d4, #f59e0b, #ef4444);
}

.node-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  flex: 1;
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: var(--color-background-mute);
  transform: translateY(-1px);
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