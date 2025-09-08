<template>
  <div class="orchestrator-logs">
    <div class="logs-header">
      <h3>NuNet DMS Orchestrator Logs</h3>
      <div class="logs-controls">
        <button @click="toggleAutoScroll" :class="{ active: autoScroll }">
          Auto Scroll
        </button>
        <button @click="clearLogs">Clear</button>
      </div>
    </div>
    <div class="logs-container" ref="logsContainer">
      <div 
        v-for="(log, index) in logs" 
        :key="index" 
        :class="['log-entry', `log-${log.level}`]"
      >
        <span class="log-timestamp">{{ formatTimestamp(log.timestamp) }}</span>
        <span class="log-level">{{ log.level.toUpperCase() }}</span>
        <span class="log-message">{{ log.message }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'

interface LogEntry {
  timestamp: Date
  level: 'info' | 'warn' | 'error' | 'debug'
  message: string
}

const logs = ref<LogEntry[]>([])
const autoScroll = ref(true)
const logsContainer = ref<HTMLElement>()

// Mock data generation for demonstration
const generateMockLog = (): LogEntry => {
  const levels: LogEntry['level'][] = ['info', 'warn', 'error', 'debug']
  const messages = [
    'Cluster federation status updated',
    'Node health check completed',
    'Resource allocation optimized',
    'Pod scheduling in progress',
    'Network connectivity verified',
    'Storage volumes synchronized',
    'Authentication token refreshed',
    'Monitoring metrics collected'
  ]
  
  return {
    timestamp: new Date(),
    level: levels[Math.floor(Math.random() * levels.length)],
    message: messages[Math.floor(Math.random() * messages.length)]
  }
}

let logInterval: number

const addLog = (log: LogEntry) => {
  logs.value.push(log)
  if (logs.value.length > 1000) {
    logs.value.splice(0, 100) // Keep only last 1000 logs
  }
}

const toggleAutoScroll = () => {
  autoScroll.value = !autoScroll.value
}

const clearLogs = () => {
  logs.value = []
}

const formatTimestamp = (timestamp: Date): string => {
  return timestamp.toLocaleTimeString()
}

const scrollToBottom = async () => {
  if (autoScroll.value && logsContainer.value) {
    await nextTick()
    logsContainer.value.scrollTop = logsContainer.value.scrollHeight
  }
}

watch(logs, scrollToBottom, { deep: true })

onMounted(() => {
  // Generate mock logs every 2 seconds
  logInterval = setInterval(() => {
    addLog(generateMockLog())
  }, 2000)
  
  // Add initial logs
  for (let i = 0; i < 10; i++) {
    addLog(generateMockLog())
  }
})

onUnmounted(() => {
  if (logInterval) {
    clearInterval(logInterval)
  }
})
</script>

<style scoped>
.orchestrator-logs {
  background: var(--color-background-soft);
  border-radius: 12px;
  padding: 1.5rem;
  height: 400px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border);
}

.logs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--color-border);
}

.logs-header h3 {
  margin: 0;
  color: var(--color-heading);
  font-size: 1.2rem;
}

.logs-controls {
  display: flex;
  gap: 0.5rem;
}

.logs-controls button {
  padding: 0.5rem 1rem;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logs-controls button:hover {
  background: var(--color-background-mute);
}

.logs-controls button.active {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

.logs-container {
  flex: 1;
  overflow-y: auto;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.875rem;
  line-height: 1.4;
}

.log-entry {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 4px;
  margin-bottom: 0.5rem;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  line-height: 1.4;
  transition: all 0.2s ease;
  background: var(--color-background);
  border: 1px solid var(--color-border);
}

:global(.dark-theme) .log-entry {
  background: var(--color-background-mute);
}

.log-timestamp {
  color: var(--color-text-mute);
  min-width: 80px;
}

.log-level {
  min-width: 60px;
  font-weight: 600;
}

.log-info .log-level {
  color: #22c55e;
}

:global(.dark-theme) .log-info .log-level {
  color: #98c379;
}

.log-warn .log-level {
  color: #f59e0b;
}

:global(.dark-theme) .log-warn .log-level {
  color: #e5c07b;
}

.log-error .log-level {
  color: #ef4444;
}

:global(.dark-theme) .log-error .log-level {
  color: #e06c75;
}

.log-debug .log-level {
  color: #8b5cf6;
}

:global(.dark-theme) .log-debug .log-level {
  color: #c678dd;
}

.log-message {
  flex: 1;
  color: var(--color-text);
}

/* Custom scrollbar */
.logs-container::-webkit-scrollbar {
  width: 6px;
}

.logs-container::-webkit-scrollbar-track {
  background: var(--color-background-mute);
  border-radius: 3px;
}

.logs-container::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: 3px;
}

.logs-container::-webkit-scrollbar-thumb:hover {
  background: var(--color-text-mute);
}
</style>