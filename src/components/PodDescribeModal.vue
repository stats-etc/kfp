<template>
  <Teleport to="body">
    <div v-if="isVisible" class="modal-overlay" @click="closeModal">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <div class="modal-title">
            <h3>Pod Description</h3>
            <span class="modal-subtitle">{{ podName }}</span>
          </div>
          <div class="modal-controls">
            <button @click="downloadDescription" class="control-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
              </svg>
              Download
            </button>
            <button @click="closeModal" class="close-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
              </svg>
            </button>
          </div>
        </div>
        
        <div class="modal-content">
          <div class="description-container" ref="descriptionContainer">
            <div class="description-section">
              <h4>Metadata</h4>
              <div class="description-content">
                <div class="desc-item">
                  <span class="desc-label">Name:</span>
                  <span class="desc-value">{{ podDescription.metadata.name }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Namespace:</span>
                  <span class="desc-value">{{ podDescription.metadata.namespace }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">UID:</span>
                  <span class="desc-value">{{ podDescription.metadata.uid }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Creation Timestamp:</span>
                  <span class="desc-value">{{ podDescription.metadata.creationTimestamp }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Labels:</span>
                  <div class="desc-labels">
                    <span 
                      v-for="(value, key) in podDescription.metadata.labels" 
                      :key="key"
                      class="label-tag"
                    >
                      {{ key }}={{ value }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="description-section">
              <h4>Spec</h4>
              <div class="description-content">
                <div class="desc-item">
                  <span class="desc-label">Node Name:</span>
                  <span class="desc-value">{{ podDescription.spec.nodeName }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Restart Policy:</span>
                  <span class="desc-value">{{ podDescription.spec.restartPolicy }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Service Account:</span>
                  <span class="desc-value">{{ podDescription.spec.serviceAccount }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Containers:</span>
                  <div class="containers-list">
                    <div 
                      v-for="container in podDescription.spec.containers" 
                      :key="container.name"
                      class="container-item"
                    >
                      <div class="container-header">
                        <strong>{{ container.name }}</strong>
                      </div>
                      <div class="container-details">
                        <div class="desc-item">
                          <span class="desc-label">Image:</span>
                          <span class="desc-value">{{ container.image }}</span>
                        </div>
                        <div class="desc-item">
                          <span class="desc-label">Ports:</span>
                          <span class="desc-value">{{ container.ports.join(', ') }}</span>
                        </div>
                        <div class="desc-item">
                          <span class="desc-label">Resources:</span>
                          <div class="resource-details">
                            <div>CPU: {{ container.resources.requests.cpu }} / {{ container.resources.limits.cpu }}</div>
                            <div>Memory: {{ container.resources.requests.memory }} / {{ container.resources.limits.memory }}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="description-section">
              <h4>Status</h4>
              <div class="description-content">
                <div class="desc-item">
                  <span class="desc-label">Phase:</span>
                  <span :class="['desc-value', 'status-' + podDescription.status.phase.toLowerCase()]">{{ podDescription.status.phase }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Pod IP:</span>
                  <span class="desc-value">{{ podDescription.status.podIP }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Host IP:</span>
                  <span class="desc-value">{{ podDescription.status.hostIP }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Start Time:</span>
                  <span class="desc-value">{{ podDescription.status.startTime }}</span>
                </div>
                <div class="desc-item">
                  <span class="desc-label">Container Statuses:</span>
                  <div class="container-statuses">
                    <div 
                      v-for="status in podDescription.status.containerStatuses" 
                      :key="status.name"
                      class="container-status"
                    >
                      <div class="status-header">
                        <strong>{{ status.name }}</strong>
                        <span :class="['status-indicator', status.ready ? 'ready' : 'not-ready']">
                          {{ status.ready ? 'Ready' : 'Not Ready' }}
                        </span>
                      </div>
                      <div class="status-details">
                        <div>Restart Count: {{ status.restartCount }}</div>
                        <div>State: {{ status.state }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="description-section">
              <h4>Events</h4>
              <div class="description-content">
                <div class="events-list">
                  <div 
                    v-for="event in podDescription.events" 
                    :key="event.id"
                    :class="['event-item', 'event-' + event.type.toLowerCase()]"
                  >
                    <div class="event-header">
                      <span class="event-type">{{ event.type }}</span>
                      <span class="event-time">{{ formatEventTime(event.time) }}</span>
                    </div>
                    <div class="event-reason">{{ event.reason }}</div>
                    <div class="event-message">{{ event.message }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'

interface PodDescription {
  metadata: {
    name: string
    namespace: string
    uid: string
    creationTimestamp: string
    labels: Record<string, string>
  }
  spec: {
    nodeName: string
    restartPolicy: string
    serviceAccount: string
    containers: Array<{
      name: string
      image: string
      ports: string[]
      resources: {
        requests: {
          cpu: string
          memory: string
        }
        limits: {
          cpu: string
          memory: string
        }
      }
    }>
  }
  status: {
    phase: string
    podIP: string
    hostIP: string
    startTime: string
    containerStatuses: Array<{
      name: string
      ready: boolean
      restartCount: number
      state: string
    }>
  }
  events: Array<{
    id: string
    type: string
    reason: string
    message: string
    time: Date
  }>
}

interface Props {
  isVisible: boolean
  podId: string
  podName: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const podDescription = ref<PodDescription>({
  metadata: {
    name: '',
    namespace: '',
    uid: '',
    creationTimestamp: '',
    labels: {}
  },
  spec: {
    nodeName: '',
    restartPolicy: '',
    serviceAccount: '',
    containers: []
  },
  status: {
    phase: '',
    podIP: '',
    hostIP: '',
    startTime: '',
    containerStatuses: []
  },
  events: []
})

const descriptionContainer = ref<HTMLElement>()

const closeModal = () => {
  emit('close')
}

const downloadDescription = () => {
  const descText = generateDescriptionText()
  const blob = new Blob([descText], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.podName}-description.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const generateDescriptionText = (): string => {
  const desc = podDescription.value
  return `Pod Description: ${desc.metadata.name}

Metadata:
  Name: ${desc.metadata.name}
  Namespace: ${desc.metadata.namespace}
  UID: ${desc.metadata.uid}
  Creation Timestamp: ${desc.metadata.creationTimestamp}
  Labels: ${Object.entries(desc.metadata.labels).map(([k, v]) => `${k}=${v}`).join(', ')}

Spec:
  Node Name: ${desc.spec.nodeName}
  Restart Policy: ${desc.spec.restartPolicy}
  Service Account: ${desc.spec.serviceAccount}
  Containers: ${desc.spec.containers.map(c => c.name).join(', ')}

Status:
  Phase: ${desc.status.phase}
  Pod IP: ${desc.status.podIP}
  Host IP: ${desc.status.hostIP}
  Start Time: ${desc.status.startTime}

Events:
${desc.events.map(e => `  ${e.type}: ${e.reason} - ${e.message}`).join('\n')}
`
}

const formatEventTime = (time: Date): string => {
  const now = new Date()
  const diffMs = now.getTime() - time.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  
  if (diffMins < 60) {
    return `${diffMins}m ago`
  } else if (diffHours < 24) {
    return `${diffHours}h ago`
  } else {
    return time.toLocaleDateString()
  }
}

// Generate mock pod description data
const generateMockDescription = (): PodDescription => {
  const containerNames = ['app', 'sidecar', 'init']
  const images = ['nginx:1.21', 'redis:6.2', 'postgres:13', 'node:16-alpine']
  const eventTypes = ['Normal', 'Warning']
  const eventReasons = ['Scheduled', 'Pulling', 'Pulled', 'Created', 'Started', 'Killing']
  
  return {
    metadata: {
      name: props.podName,
      namespace: 'default',
      uid: `${Math.random().toString(36).substring(2, 15)}-${Math.random().toString(36).substring(2, 15)}`,
      creationTimestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
      labels: {
        'app': props.podName.split('-')[0] || 'app',
        'version': 'v1.0',
        'environment': 'production'
      }
    },
    spec: {
      nodeName: `node-${Math.floor(Math.random() * 5) + 1}`,
      restartPolicy: 'Always',
      serviceAccount: 'default',
      containers: Array.from({ length: Math.floor(Math.random() * 2) + 1 }, (_, i) => ({
        name: containerNames[i] || `container-${i}`,
        image: images[Math.floor(Math.random() * images.length)],
        ports: [`${Math.floor(Math.random() * 9000) + 3000}/TCP`],
        resources: {
          requests: {
            cpu: `${Math.floor(Math.random() * 500) + 100}m`,
            memory: `${Math.floor(Math.random() * 512) + 128}Mi`
          },
          limits: {
            cpu: `${Math.floor(Math.random() * 1000) + 500}m`,
            memory: `${Math.floor(Math.random() * 1024) + 512}Mi`
          }
        }
      }))
    },
    status: {
      phase: 'Running',
      podIP: `10.244.${Math.floor(Math.random() * 10) + 1}.${Math.floor(Math.random() * 200) + 10}`,
      hostIP: `192.168.1.${Math.floor(Math.random() * 20) + 11}`,
      startTime: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      containerStatuses: Array.from({ length: Math.floor(Math.random() * 2) + 1 }, (_, i) => ({
        name: containerNames[i] || `container-${i}`,
        ready: Math.random() > 0.2,
        restartCount: Math.floor(Math.random() * 3),
        state: Math.random() > 0.8 ? 'Waiting' : 'Running'
      }))
    },
    events: Array.from({ length: Math.floor(Math.random() * 8) + 3 }, (_, i) => ({
      id: `event-${i}`,
      type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
      reason: eventReasons[Math.floor(Math.random() * eventReasons.length)],
      message: `Container ${containerNames[0] || 'app'} ${eventReasons[Math.floor(Math.random() * eventReasons.length)].toLowerCase()} successfully`,
      time: new Date(Date.now() - Math.random() * 3600000)
    }))
  }
}

// Handle escape key
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.isVisible) {
    closeModal()
  }
}

// Watch for modal visibility changes
watch(() => props.isVisible, (visible) => {
  if (visible) {
    podDescription.value = generateMockDescription()
  }
})

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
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
  max-width: 1000px;
  height: 85vh;
  max-height: 900px;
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

.modal-content {
  flex: 1;
  overflow: hidden;
  padding: 0;
}

.description-container {
  height: 100%;
  overflow-y: auto;
  padding: 1.5rem;
}

.description-section {
  margin-bottom: 2rem;
}

.description-section h4 {
  margin: 0 0 1rem 0;
  color: var(--color-heading);
  font-size: 1.1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--color-primary);
}

.description-content {
  background: var(--color-background-soft);
  border-radius: 8px;
  padding: 1rem;
}

.desc-item {
  display: flex;
  margin-bottom: 0.75rem;
  align-items: flex-start;
}

.desc-item:last-child {
  margin-bottom: 0;
}

.desc-label {
  min-width: 150px;
  font-weight: 600;
  color: var(--color-text-mute);
  flex-shrink: 0;
}

.desc-value {
  color: var(--color-text);
  word-break: break-all;
}

.desc-value.status-running {
  color: #22c55e;
  font-weight: 600;
}

.desc-value.status-pending {
  color: #f59e0b;
  font-weight: 600;
}

.desc-value.status-failed {
  color: #ef4444;
  font-weight: 600;
}

.desc-labels {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.label-tag {
  background: var(--color-primary);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
}

.containers-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.container-item {
  background: var(--color-background);
  border-radius: 6px;
  padding: 1rem;
  border: 1px solid var(--color-border);
}

.container-header {
  margin-bottom: 0.5rem;
  color: var(--color-heading);
}

.container-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.resource-details {
  font-size: 0.9rem;
  color: var(--color-text-mute);
}

.container-statuses {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.container-status {
  background: var(--color-background);
  border-radius: 6px;
  padding: 0.75rem;
  border: 1px solid var(--color-border);
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.status-indicator {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-indicator.ready {
  background: #dcfce7;
  color: #166534;
}

.status-indicator.not-ready {
  background: #fee2e2;
  color: #991b1b;
}

.status-details {
  font-size: 0.9rem;
  color: var(--color-text-mute);
}

.events-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.event-item {
  background: var(--color-background);
  border-radius: 6px;
  padding: 0.75rem;
  border-left: 4px solid var(--color-border);
}

.event-item.event-normal {
  border-left-color: #22c55e;
}

.event-item.event-warning {
  border-left-color: #f59e0b;
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.event-type {
  font-weight: 600;
  font-size: 0.85rem;
}

.event-time {
  font-size: 0.8rem;
  color: var(--color-text-mute);
}

.event-reason {
  font-weight: 500;
  margin-bottom: 0.25rem;
  color: var(--color-heading);
}

.event-message {
  font-size: 0.9rem;
  color: var(--color-text);
}

/* Custom scrollbar */
.description-container::-webkit-scrollbar {
  width: 8px;
}

.description-container::-webkit-scrollbar-track {
  background: var(--color-background-mute);
  border-radius: 4px;
}

.description-container::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: 4px;
}

.description-container::-webkit-scrollbar-thumb:hover {
  background: var(--color-text-mute);
}

/* Responsive design */
@media (max-width: 768px) {
  .modal-container {
    width: 95vw;
    height: 90vh;
  }
  
  .desc-item {
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .desc-label {
    min-width: auto;
  }
  
  .modal-controls {
    flex-wrap: wrap;
  }
}
</style>