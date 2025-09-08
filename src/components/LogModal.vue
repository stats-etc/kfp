<template>
  <Teleport to="body">
    <div v-if="isVisible" class="modal-overlay" @click="closeModal">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <div class="modal-title">
            <h3>{{ title }}</h3>
            <span class="modal-subtitle">{{ subtitle }}</span>
          </div>
          <div class="modal-controls">
            <button @click="toggleAutoScroll" :class="{ active: autoScroll }" class="control-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L8 6h3v10H8l4 4 4-4h-3V6h3l-4-4z"/>
              </svg>
              Auto Scroll
            </button>
            <button @click="downloadLogs" class="control-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
              </svg>
              Download
            </button>
            <button @click="clearLogs" class="control-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"/>
              </svg>
              Clear
            </button>
            <button @click="closeModal" class="close-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
              </svg>
            </button>
          </div>
        </div>
        
        <div class="modal-filters">
          <div class="filter-group">
            <label>Log Level:</label>
            <select v-model="levelFilter" @change="filterLogs">
              <option value="all">All Levels</option>
              <option value="error">Error</option>
              <option value="warn">Warning</option>
              <option value="info">Info</option>
              <option value="debug">Debug</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Search:</label>
            <input 
              v-model="searchQuery" 
              @input="filterLogs"
              type="text" 
              placeholder="Search logs..."
              class="search-input"
            >
          </div>
          <div class="filter-group">
            <label>Lines:</label>
            <select v-model="maxLines" @change="limitLogs">
              <option value="100">Last 100</option>
              <option value="500">Last 500</option>
              <option value="1000">Last 1000</option>
              <option value="all">All</option>
            </select>
          </div>
        </div>
        
        <div class="modal-content">
          <div class="logs-container" ref="logsContainer">
            <div 
              v-for="(log, index) in displayedLogs" 
              :key="index"
              :class="['log-line', `level-${log.level}`]"
            >
              <span class="log-timestamp">{{ formatTimestamp(log.timestamp) }}</span>
              <span class="log-level">{{ log.level.toUpperCase() }}</span>
              <span class="log-message" v-html="highlightSearch(log.message)"></span>
            </div>
            <div v-if="displayedLogs.length === 0" class="no-logs">
              No logs match the current filters.
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <div class="log-stats">
            <span>Showing {{ displayedLogs.length }} of {{ filteredLogs.length }} logs</span>
            <span v-if="isLoading" class="loading-indicator">Loading...</span>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'

interface LogEntry {
  timestamp: Date
  level: 'error' | 'warn' | 'info' | 'debug'
  message: string
}

interface Props {
  isVisible: boolean
  title: string
  subtitle?: string
  resourceId: string
  resourceType: 'node' | 'pod' | 'orchestrator'
}

const props = withDefaults(defineProps<Props>(), {
  subtitle: ''
})

const emit = defineEmits<{
  close: []
}>()

const logs = ref<LogEntry[]>([])
const autoScroll = ref(true)
const levelFilter = ref('all')
const searchQuery = ref('')
const maxLines = ref('500')
const isLoading = ref(false)
const logsContainer = ref<HTMLElement>()

const filteredLogs = computed(() => {
  let filtered = logs.value
  
  // Filter by level
  if (levelFilter.value !== 'all') {
    filtered = filtered.filter(log => log.level === levelFilter.value)
  }
  
  // Filter by search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(log => 
      log.message.toLowerCase().includes(query)
    )
  }
  
  return filtered
})

const displayedLogs = computed(() => {
  if (maxLines.value === 'all') {
    return filteredLogs.value
  }
  
  const limit = parseInt(maxLines.value)
  return filteredLogs.value.slice(-limit)
})

const formatTimestamp = (timestamp: Date): string => {
  return timestamp.toLocaleTimeString('en-US', { 
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const highlightSearch = (message: string): string => {
  if (!searchQuery.value.trim()) {
    return message
  }
  
  const query = searchQuery.value.trim()
  const regex = new RegExp(`(${query})`, 'gi')
  return message.replace(regex, '<mark>$1</mark>')
}

const toggleAutoScroll = () => {
  autoScroll.value = !autoScroll.value
}

const downloadLogs = () => {
  const logText = displayedLogs.value
    .map(log => `${formatTimestamp(log.timestamp)} [${log.level.toUpperCase()}] ${log.message}`)
    .join('\n')
  
  const blob = new Blob([logText], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.resourceType}-${props.resourceId}-logs.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const clearLogs = () => {
  logs.value = []
}

const closeModal = () => {
  emit('close')
}

const filterLogs = () => {
  // Filtering is handled by computed properties
}

const limitLogs = () => {
  // Limiting is handled by computed properties
}

const scrollToBottom = async () => {
  if (autoScroll.value && logsContainer.value) {
    await nextTick()
    logsContainer.value.scrollTop = logsContainer.value.scrollHeight
  }
}

// Generate mock logs based on resource type
const generateMockLogs = (): LogEntry[] => {
  const levels: LogEntry['level'][] = ['error', 'warn', 'info', 'debug']
  const messages = {
    node: [
      'Node health check completed successfully',
      'Kubelet service restarted',
      'Container runtime status: healthy',
      'Disk usage warning: 85% full',
      'Network interface eth0 is up',
      'Memory pressure detected',
      'CPU throttling activated',
      'Pod eviction due to resource constraints',
      'Node ready condition changed to True',
      'System load average: 2.45'
    ],
    pod: [
      'Container started successfully',
      'Application server listening on port 8080',
      'Database connection established',
      'Health check endpoint responding',
      'Memory usage: 512MB/1GB',
      'Processing request from user',
      'Cache miss for key: user_session_123',
      'Background job completed',
      'Error connecting to external API',
      'Graceful shutdown initiated'
    ],
    orchestrator: [
      'Cluster federation status updated',
      'Node scheduling optimization completed',
      'Resource allocation rebalanced',
      'Pod migration initiated',
      'Network policy updated',
      'Storage volume provisioned',
      'Authentication token refreshed',
      'Monitoring metrics collected',
      'Backup operation completed',
      'Configuration sync in progress'
    ]
  }
  
  const resourceMessages = messages[props.resourceType] || messages.orchestrator
  const logCount = Math.floor(Math.random() * 200) + 50
  
  return Array.from({ length: logCount }, (_, i) => {
    const timestamp = new Date(Date.now() - (logCount - i) * 1000 + Math.random() * 1000)
    const level = levels[Math.floor(Math.random() * levels.length)]
    const message = resourceMessages[Math.floor(Math.random() * resourceMessages.length)]
    
    return {
      timestamp,
      level,
      message: `${message} (${Math.random().toString(36).substring(7)})`
    }
  })
}

// Simulate real-time log streaming
let logInterval: number

const addNewLog = () => {
  if (!props.isVisible) return
  
  const levels: LogEntry['level'][] = ['error', 'warn', 'info', 'debug']
  const messages = {
    node: [
      'System metrics updated',
      'Container runtime check',
      'Network connectivity verified',
      'Resource usage monitored'
    ],
    pod: [
      'Request processed successfully',
      'Health check passed',
      'Memory usage within limits',
      'Application responding normally'
    ],
    orchestrator: [
      'Cluster state synchronized',
      'Resource optimization completed',
      'Node health verified',
      'Pod scheduling updated'
    ]
  }
  
  const resourceMessages = messages[props.resourceType] || messages.orchestrator
  const newLog: LogEntry = {
    timestamp: new Date(),
    level: levels[Math.floor(Math.random() * levels.length)],
    message: resourceMessages[Math.floor(Math.random() * resourceMessages.length)]
  }
  
  logs.value.push(newLog)
  
  // Keep only last 2000 logs to prevent memory issues
  if (logs.value.length > 2000) {
    logs.value.splice(0, 100)
  }
}

// Watch for changes to auto-scroll
watch(displayedLogs, scrollToBottom, { deep: true })

// Watch for modal visibility changes
watch(() => props.isVisible, (visible) => {
  if (visible) {
    // Load initial logs when modal opens
    isLoading.value = true
    setTimeout(() => {
      logs.value = generateMockLogs()
      isLoading.value = false
    }, 500)
    
    // Start real-time log streaming
    logInterval = setInterval(addNewLog, 3000)
  } else {
    // Stop log streaming when modal closes
    if (logInterval) {
      clearInterval(logInterval)
    }
    
    // Reset filters
    levelFilter.value = 'all'
    searchQuery.value = ''
    maxLines.value = '500'
  }
})

// Handle escape key
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.isVisible) {
    closeModal()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  if (logInterval) {
    clearInterval(logInterval)
  }
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-container {
  background: var(--color-background);
  border-radius: 12px;
  width: 90vw;
  max-width: 1200px;
  height: 80vh;
  max-height: 800px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  border: 1px solid var(--color-border);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-background-soft);
  border-radius: 12px 12px 0 0;
}

.modal-title h3 {
  margin: 0;
  color: var(--color-heading);
  font-size: 1.3rem;
}

.modal-subtitle {
  color: var(--color-text-mute);
  font-size: 0.9rem;
  margin-top: 0.25rem;
  display: block;
}

.modal-controls {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.control-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.control-btn:hover {
  background: var(--color-background-mute);
}

.control-btn.active {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

.close-btn {
  padding: 0.5rem;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #ef4444;
  color: white;
  border-color: #ef4444;
}

.modal-filters {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem;
  background: var(--color-background-soft);
  border-bottom: 1px solid var(--color-border);
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-group label {
  font-size: 0.85rem;
  color: var(--color-text-mute);
  min-width: 60px;
}

.filter-group select,
.search-input {
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  background: var(--color-background);
  color: var(--color-text);
  font-size: 0.85rem;
}

.search-input {
  min-width: 200px;
}

.modal-content {
  flex: 1;
  overflow: hidden;
  padding: 0;
}

.logs-container {
  height: 100%;
  overflow-y: auto;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.8rem;
  line-height: 1.4;
  padding: 1rem;
  background: var(--color-background);
  color: var(--color-text);
}

.log-line {
  display: flex;
  gap: 1rem;
  padding: 0.25rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  word-break: break-all;
}

.log-timestamp {
  color: var(--color-text-mute);
  min-width: 100px;
  flex-shrink: 0;
}

.log-level {
  min-width: 60px;
  font-weight: 600;
  flex-shrink: 0;
}

.level-error .log-level {
  color: var(--color-error);
}

.level-warn .log-level {
  color: var(--color-warning);
}

.level-info .log-level {
  color: var(--color-success);
}

.level-debug .log-level {
  color: #a78bfa;
}

.log-message {
  flex: 1;
  color: var(--color-text);
}

.log-message :deep(mark) {
  background: #ffd93d;
  color: #1a1a1a;
  padding: 0.1rem 0.2rem;
  border-radius: 2px;
}

.no-logs {
  text-align: center;
  padding: 2rem;
  color: var(--color-text-mute);
  font-style: italic;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--color-border);
  background: var(--color-background-soft);
  border-radius: 0 0 12px 12px;
}

.log-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: var(--color-text-mute);
}

.loading-indicator {
  color: var(--color-primary);
  font-weight: 500;
}

/* Custom scrollbar for logs */
.logs-container::-webkit-scrollbar {
  width: 8px;
}

.logs-container::-webkit-scrollbar-track {
  background: var(--color-background-mute);
  border-radius: 4px;
}

.logs-container::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: 4px;
}

.logs-container::-webkit-scrollbar-thumb:hover {
  background: var(--color-border-hover);
}

/* Responsive design */
@media (max-width: 768px) {
  .modal-container {
    width: 95vw;
    height: 90vh;
  }
  
  .modal-filters {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .filter-group {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .search-input {
    min-width: 100%;
  }
  
  .modal-controls {
    flex-wrap: wrap;
  }
}
</style>