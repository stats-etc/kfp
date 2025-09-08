<template>
  <div class="pie-chart-3d">
    <svg :width="size" :height="size" class="pie-svg">
      <defs>
        <!-- Gradients for 3D effect -->
        <radialGradient :id="`gradient-${id}`" cx="30%" cy="30%" r="70%">
          <stop offset="0%" :stop-color="lightenColor(color, 0.3)" />
          <stop offset="70%" :stop-color="color" />
          <stop offset="100%" :stop-color="darkenColor(color, 0.2)" />
        </radialGradient>
        
        <!-- Shadow filter -->
        <filter :id="`shadow-${id}`" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity="0.3" />
        </filter>
      </defs>
      
      <!-- Background circle for depth -->
      <circle
        :cx="center"
        :cy="center + 3"
        :r="radius"
        :fill="darkenColor(color, 0.4)"
        opacity="0.6"
      />
      
      <!-- Main pie slice -->
      <path
        :d="createArcPath()"
        :fill="`url(#gradient-${id})`"
        :filter="`url(#shadow-${id})`"
        class="pie-slice"
      />
      
      <!-- Highlight edge -->
      <path
        :d="createArcPath()"
        fill="none"
        :stroke="lightenColor(color, 0.4)"
        stroke-width="1"
        opacity="0.8"
      />
    </svg>
    
    <div class="chart-label">
      <div class="chart-value">{{ Math.round(value) }}%</div>
      <div class="chart-name">{{ label }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  value: number // 0-100
  size?: number
  color?: string
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 80,
  color: '#3b82f6',
  label: ''
})

const id = computed(() => Math.random().toString(36).substring(7))
const center = computed(() => props.size / 2)
const radius = computed(() => (props.size / 2) - 10)

const createArcPath = () => {
  const percentage = Math.min(Math.max(props.value, 0), 100)
  const angle = (percentage / 100) * 360
  const radians = (angle * Math.PI) / 180
  
  const x1 = center.value + radius.value * Math.cos(-Math.PI / 2)
  const y1 = center.value + radius.value * Math.sin(-Math.PI / 2)
  const x2 = center.value + radius.value * Math.cos(-Math.PI / 2 + radians)
  const y2 = center.value + radius.value * Math.sin(-Math.PI / 2 + radians)
  
  const largeArcFlag = angle > 180 ? 1 : 0
  
  if (percentage === 100) {
    return `M ${center.value} ${center.value} m -${radius.value} 0 a ${radius.value} ${radius.value} 0 1 1 ${radius.value * 2} 0 a ${radius.value} ${radius.value} 0 1 1 -${radius.value * 2} 0`
  }
  
  return `M ${center.value} ${center.value} L ${x1} ${y1} A ${radius.value} ${radius.value} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`
}

const lightenColor = (color: string, amount: number): string => {
  const hex = color.replace('#', '')
  const r = parseInt(hex.substr(0, 2), 16)
  const g = parseInt(hex.substr(2, 2), 16)
  const b = parseInt(hex.substr(4, 2), 16)
  
  const newR = Math.min(255, Math.floor(r + (255 - r) * amount))
  const newG = Math.min(255, Math.floor(g + (255 - g) * amount))
  const newB = Math.min(255, Math.floor(b + (255 - b) * amount))
  
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`
}

const darkenColor = (color: string, amount: number): string => {
  const hex = color.replace('#', '')
  const r = parseInt(hex.substr(0, 2), 16)
  const g = parseInt(hex.substr(2, 2), 16)
  const b = parseInt(hex.substr(4, 2), 16)
  
  const newR = Math.max(0, Math.floor(r * (1 - amount)))
  const newG = Math.max(0, Math.floor(g * (1 - amount)))
  const newB = Math.max(0, Math.floor(b * (1 - amount)))
  
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`
}
</script>

<style scoped>
.pie-chart-3d {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.pie-svg {
  transform: rotate(-90deg);
}

.pie-slice {
  transition: all 0.3s ease;
}

.pie-slice:hover {
  transform: scale(1.05);
  transform-origin: center;
}

.chart-label {
  position: absolute;
  text-align: center;
  font-size: 0.75rem;
  font-weight: 600;
  pointer-events: none;
}

.chart-value {
  color: white;
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.chart-name {
  color: white;
  font-size: 0.625rem;
  font-weight: 500;
  margin-top: 2px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}
</style>