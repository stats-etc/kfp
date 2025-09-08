<template>
  <div class="pod-details">
    <div class="details-header">
      <h3>Pod Details</h3>
      <div class="filters">
        <select v-model="selectedNodeId" @change="loadPods">
          <option value="">Select Node</option>
          <option 
            v-for="node in nodes" 
            :key="node.id" 
            :value="node.isHeader ? '' : node.id"
            :disabled="node.isHeader"
            :style="node.isHeader ? 'font-weight: bold; color: #666; background: #f5f5f5;' : ''"
          >
            {{ node.name }} {{ !node.isHeader && selectedNodeId === node.id ? '(Current)' : '' }}
          </option>
        </select>
        <select v-model="statusFilter" @change="filterPods">
          <option value="all">All Status</option>
          <option value="running">Running</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="succeeded">Succeeded</option>
        </select>
      </div>
    </div>
    
    <div v-if="selectedNodeId && filteredPods.length > 0" class="pods-container">
      <div class="pods-stats">
        <div class="stat-item">
          <span class="stat-label">Total Pods:</span>
          <span class="stat-value">{{ pods.length }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Running:</span>
          <span class="stat-value running">{{ getStatusCount('running') }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Pending:</span>
          <span class="stat-value pending">{{ getStatusCount('pending') }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Failed:</span>
          <span class="stat-value failed">{{ getStatusCount('failed') }}</span>
        </div>
      </div>
      
      <div class="pods-grid">
        <div 
          v-for="pod in filteredPods" 
          :key="pod.id"
          :class="['pod-card', `status-${pod.status}`]"
        >
          <div class="pod-header">
            <div class="pod-info">
              <h4>{{ pod.name }}</h4>
              <span class="pod-namespace">{{ pod.namespace }}</span>
            </div>
            <div :class="['status-badge', pod.status]">
              {{ pod.status.toUpperCase() }}
            </div>
          </div>
          
          <div class="pod-info">
             <div class="pod-basic-info">
               <div class="info-item">
                 <span class="info-label">Image:</span>
                 <span class="info-value">{{ pod.image }}</span>
               </div>
               <div class="info-item">
                 <span class="info-label">Pod IP:</span>
                 <span class="info-value">{{ pod.ip }}</span>
               </div>
               <div class="info-item">
                 <span class="info-label">Host IP:</span>
                 <span class="info-value">{{ pod.hostIP }}</span>
               </div>
               <div class="info-item">
                 <span class="info-label">Created:</span>
                 <span class="info-value">{{ formatDate(pod.createdAt) }}</span>
               </div>
               <div class="info-item">
                 <span class="info-label">Restarts:</span>
                 <span class="info-value">{{ pod.restartCount }}</span>
               </div>
               <div v-if="pod.ports.length > 0" class="info-item">
                 <span class="info-label">Ports:</span>
                 <div class="ports-list">
                   <span v-for="port in pod.ports" :key="port.port" class="port-tag">
                     {{ port.port }}/{{ port.protocol }}
                   </span>
                 </div>
               </div>
             </div>
             
             <div class="pod-metrics">
                <PieChart3D 
                  :value="Math.min((pod.resources.cpu.used / pod.resources.cpu.limit) * 100, 100)" 
                  :color="getUsageColor(Math.min((pod.resources.cpu.used / pod.resources.cpu.limit) * 100, 100))"
                  label="CPU"
                  :size="105"
                />
                <PieChart3D 
                  :value="Math.min((pod.resources.memory.used / pod.resources.memory.limit) * 100, 100)" 
                  :color="getUsageColor(Math.min((pod.resources.memory.used / pod.resources.memory.limit) * 100, 100))"
                  label="Memory"
                  :size="105"
                />
                <PieChart3D 
                  :value="Math.min((pod.resources.storage.used / pod.resources.storage.limit) * 100, 100)" 
                  :color="getUsageColor(Math.min((pod.resources.storage.used / pod.resources.storage.limit) * 100, 100))"
                  label="Storage"
                  :size="105"
                />
              </div>
           </div>
          
          <div class="pod-actions">
            <button @click="viewPodLogs(pod)" class="action-btn logs">
              View Logs
            </button>
            <button @click="describePod(pod)" class="action-btn describe">
              Describe
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else-if="selectedNodeId && filteredPods.length === 0" class="empty-state">
      <p>No pods found for the selected node and filter.</p>
    </div>
    
    <div v-else class="empty-state">
      <p>Please select a node to view pod details.</p>
    </div>
    
    <!-- Pod Describe Modal -->
    <PodDescribeModal 
      :is-visible="showDescribeModal"
      :pod-id="selectedPodForDescribe.id"
      :pod-name="selectedPodForDescribe.name"
      @close="closeDescribeModal"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import PodDescribeModal from './PodDescribeModal.vue'
import PieChart3D from './PieChart3D.vue'

interface Pod {
  id: string
  name: string
  namespace: string
  status: 'running' | 'pending' | 'failed' | 'succeeded'
  image: string
  createdAt: Date
  restartCount: number
  ip: string
  hostIP: string
  resources: {
    cpu: {
      used: number // in millicores
      limit: number // in millicores
    }
    memory: {
      used: number // in MB
      limit: number // in MB
    }
    storage: {
      used: number // GB
      limit: number // GB
    }
  }
  ports: Array<{
    port: number
    protocol: 'TCP' | 'UDP'
  }>
  nodeId: string
}



interface Node {
  id: string
  name: string
  isHeader?: boolean
  clusterId?: string
}

interface Props {
  selectedNodeId?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  viewLogs: [podId: string, podName: string]
  describePod: [podId: string, podName: string]
}>()

const selectedNodeId = ref('')
const statusFilter = ref('all')
const pods = ref<Pod[]>([])
const nodes = ref<Node[]>([])

const filteredPods = computed(() => {
  if (statusFilter.value === 'all') {
    return pods.value
  }
  return pods.value.filter(pod => pod.status === statusFilter.value)
})

const getStatusCount = (status: Pod['status']): number => {
  return pods.value.filter(pod => pod.status === status).length
}

const formatDate = (date: Date): string => {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  
  if (diffMins < 60) {
    return `${diffMins}m ago`
  } else if (diffHours < 24) {
    return `${diffHours}h ago`
  } else {
    return `${diffDays}d ago`
  }
}

const formatMemory = (mb: number): string => {
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)}Gi`
  }
  return `${mb.toFixed(2)}Mi`
}

const viewPodLogs = (pod: Pod) => {
  emit('viewLogs', pod.id, pod.name)
}

const showDescribeModal = ref(false)
const selectedPodForDescribe = ref({ id: '', name: '' })

const describePod = (pod: Pod) => {
  selectedPodForDescribe.value = { id: pod.id, name: pod.name }
  showDescribeModal.value = true
}

const closeDescribeModal = () => {
  showDescribeModal.value = false
}

const filterPods = () => {
  // Filtering is handled by computed property
}

const getUsageColor = (percentage: number): string => {
  if (percentage < 50) return '#22c55e'
  if (percentage < 80) return '#f59e0b'
  return '#ef4444'
}

const loadPods = () => {
  if (!selectedNodeId.value) {
    pods.value = []
    return
  }
  
  // Generate mock pods for the selected node
  const podCount = Math.floor(Math.random() * 25) + 5
  const namespaces = ['default', 'kube-system', 'monitoring', 'ingress-nginx', 'cert-manager']
  const images = [
    'nginx:1.21',
    'redis:6.2',
    'postgres:13',
    'node:16-alpine',
    'python:3.9-slim',
    'mysql:8.0',
    'mongodb:5.0',
    'elasticsearch:7.15'
  ]
  const statuses: Pod['status'][] = ['running', 'pending', 'failed', 'succeeded']
  
  pods.value = Array.from({ length: podCount }, (_, i) => {
    const createdHoursAgo = Math.floor(Math.random() * 168) // Up to 7 days ago
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    
    // Adjust status probabilities (more running pods)
    const adjustedStatus = Math.random() < 0.7 ? 'running' : status
    
    const podNumber = i + 1
    return {
      id: `${selectedNodeId.value}-pod-${podNumber}`,
      name: `pod-${Math.random().toString(36).substring(7)}`,
      namespace: namespaces[Math.floor(Math.random() * namespaces.length)],
      status: adjustedStatus,
      image: images[Math.floor(Math.random() * images.length)],
      createdAt: new Date(Date.now() - createdHoursAgo * 60 * 60 * 1000),
      restartCount: Math.floor(Math.random() * 5),
      ip: `10.244.${Math.floor(Math.random() * 10) + 1}.${podNumber + 10}`,
      hostIP: `192.168.1.${Math.floor(Math.random() * 20) + 11}`,
      resources: {
        cpu: {
          used: Math.floor(Math.random() * 800) + 50,
          limit: Math.floor(Math.random() * 1000) + 500
        },
        memory: {
          used: Math.floor(Math.random() * 1500) + 100,
          limit: Math.floor(Math.random() * 2000) + 1000
        },
        storage: {
          used: Math.floor(Math.random() * 8) + 1,
          limit: 10
        }
      },
      ports: Math.random() > 0.5 ? [
        {
          port: Math.floor(Math.random() * 9000) + 3000,
          protocol: Math.random() > 0.8 ? 'UDP' : 'TCP'
        }
      ] : [],
      nodeId: selectedNodeId.value
    }
  })
}

// Generate mock nodes based on available clusters with hierarchical structure
const generateMockNodes = (): Node[] => {
  const allNodes: Node[] = []
  
  // Generate nodes for each cluster
  for (let clusterId = 1; clusterId <= 2; clusterId++) {
    const nodeCount = Math.floor(Math.random() * 8) + 3
    
    // Add cluster header as disabled option
    allNodes.push({
      id: `cluster-${clusterId}-header`,
      name: `── K8s-Cluster-${clusterId} ──`,
      isHeader: true
    })
    
    // Add nodes for this cluster
    for (let nodeIdx = 1; nodeIdx <= nodeCount; nodeIdx++) {
      allNodes.push({
        id: `cluster-${clusterId}-node-${nodeIdx}`,
        name: `  └─ node-${nodeIdx}`,
        clusterId: `cluster-${clusterId}`
      })
    }
  }
  
  return allNodes
}

// Update pod data periodically
let updateInterval: number

const updatePodData = () => {
  pods.value.forEach(pod => {
    if (pod.status === 'running') {
      // Simulate resource usage changes for running pods
      pod.resources.cpu.used = Math.max(10, Math.min(pod.resources.cpu.limit * 0.9, 
        pod.resources.cpu.used + (Math.random() - 0.5) * 100))
      pod.resources.memory.used = Math.max(50, Math.min(pod.resources.memory.limit * 0.9, 
        pod.resources.memory.used + (Math.random() - 0.5) * 200))
      pod.resources.storage.used = Math.max(0.5, Math.min(pod.resources.storage.limit * 0.9, 
        pod.resources.storage.used + (Math.random() - 0.5) * 1))
    }
  })
}

// Watch for external node selection
watch(() => props.selectedNodeId, (newNodeId) => {
  if (newNodeId && newNodeId !== selectedNodeId.value) {
    selectedNodeId.value = newNodeId
    loadPods()
  }
}, { immediate: true })

onMounted(() => {
  nodes.value = generateMockNodes()
  
  // Auto-select first non-header node
  const firstNode = nodes.value.find(node => !node.isHeader)
  if (firstNode) {
    selectedNodeId.value = firstNode.id
    loadPods()
  }
  
  // Update data every 4 seconds
  updateInterval = setInterval(updatePodData, 4000)
})

onUnmounted(() => {
  if (updateInterval) {
    clearInterval(updateInterval)
  }
})
</script>

<style scoped>
.pod-details {
  background: var(--color-background-soft);
  border-radius: 12px;
  padding: 1.5rem;
  border: var(--border-3d);
  box-shadow: var(--shadow-light), var(--shadow-dark);
  position: relative;
  transition: all 0.3s ease;
}

.pod-details::before {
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

.filters {
  display: flex;
  gap: 0.5rem;
}

.filters select {
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-background);
  color: var(--color-text);
  font-size: 0.9rem;
}

.pods-container {
  max-height: 700px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
}

.pods-stats {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: var(--color-background);
  border-radius: 8px;
  border: 1px solid var(--color-border);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.stat-label {
  font-size: 0.8rem;
  color: var(--color-text-mute);
}

.stat-value {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--color-text);
}

.stat-value.running {
  color: #98c379;
}

:global(.light-theme) .stat-value.running {
  color: #22c55e;
}

.stat-value.pending {
  color: #e5c07b;
}

:global(.light-theme) .stat-value.pending {
  color: #f59e0b;
}

.stat-value.failed {
  color: #e06c75;
}

:global(.light-theme) .stat-value.failed {
  color: #ef4444;
}

.pods-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pod-card {
  background: var(--color-background-soft);
  border-radius: 8px;
  padding: 1.5rem;
  border: var(--border-3d);
  transition: all 0.3s ease;
  width: 100%;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-light), var(--shadow-dark);
  position: relative;
  overflow: hidden;
}

.pod-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.9), transparent);
  border-radius: 8px 8px 0 0;
}

.pod-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.6), 0 12px 32px rgba(0, 0, 0, 0.4);
}

:global(.light-theme) .pod-card:hover {
  box-shadow: 0 6px 20px rgba(255, 255, 255, 0.9), 0 12px 32px rgba(0, 0, 0, 0.2);
}

.pod-card.status-running {
  border-color: #22c55e;
}

.pod-card.status-pending {
  border-color: #f59e0b;
}

.pod-card.status-failed {
  border-color: #ef4444;
}

.pod-card.status-succeeded {
  border-color: #3b82f6;
}

.pod-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.pod-info h4 {
  margin: 0 0 0.25rem 0;
  color: var(--color-heading);
  font-size: 1rem;
  word-break: break-all;
}

.pod-namespace {
  font-size: 0.75rem;
  color: var(--color-text-mute);
  background: var(--color-background-mute);
  padding: 0.125rem 0.5rem;
  border-radius: 12px;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;
}

.status-badge.running {
  background: rgba(152, 195, 121, 0.2);
  color: #98c379;
}

:global(.light-theme) .status-badge.running {
  background: #dcfce7;
  color: #166534;
}

.status-badge.pending {
  background: rgba(229, 192, 123, 0.2);
  color: #e5c07b;
}

:global(.light-theme) .status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.failed {
  background: rgba(224, 108, 117, 0.2);
  color: #e06c75;
}

:global(.light-theme) .status-badge.failed {
  background: #fee2e2;
  color: #991b1b;
}

.status-badge.succeeded {
  background: rgba(97, 175, 239, 0.2);
  color: #61afef;
}

:global(.light-theme) .status-badge.succeeded {
  background: #dbeafe;
  color: #1e40af;
}

.pod-info {
  display: flex;
  gap: 1.5rem;
  margin: 1rem 0;
  align-items: center;
}

.pod-basic-info {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.pod-metrics {
  display: flex;
  gap: 1rem;
  align-items: center;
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

.ports-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-top: 0.25rem;
}

.port-tag {
  background: rgba(97, 175, 239, 0.2);
  color: #61afef;
  padding: 0.125rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

:global(.light-theme) .port-tag {
  background: var(--color-primary);
  color: white;
}

.pod-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}

.action-btn {
  flex: 1;
  padding: 0.5rem 1rem;
  border: var(--border-3d);
  border-radius: 6px;
  background: var(--color-background-soft);
  color: var(--color-text);
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.8rem;
  font-weight: 500;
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

.action-btn.describe {
  border-color: #8b5cf6;
  color: #8b5cf6;
}

.action-btn.describe:hover {
  background: #8b5cf6;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: var(--color-text-mute);
}

/* Custom scrollbar */
.pods-container::-webkit-scrollbar {
  width: 6px;
}

.pods-container::-webkit-scrollbar-track {
  background: var(--color-background-mute);
  border-radius: 3px;
}

.pods-container::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: 3px;
}

.pods-container::-webkit-scrollbar-thumb:hover {
  background: var(--color-text-mute);
}
</style>