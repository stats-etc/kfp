<template>
  <div class="circular-progress">
    <svg :width="size" :height="size" class="progress-ring">
      <circle
        class="progress-ring-circle-bg"
        :stroke="backgroundColor"
        :stroke-width="strokeWidth"
        fill="transparent"
        :r="normalizedRadius"
        :cx="center"
        :cy="center"
      />
      <circle
        class="progress-ring-circle"
        :stroke="color"
        :stroke-width="strokeWidth"
        :stroke-dasharray="circumference + ' ' + circumference"
        :stroke-dashoffset="strokeDashoffset"
        fill="transparent"
        :r="normalizedRadius"
        :cx="center"
        :cy="center"
      />
    </svg>
    <div class="progress-text">
      <div class="progress-value">{{ Math.round(value) }}%</div>
      <div class="progress-label">{{ label }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  value: number // 0-100
  size?: number
  strokeWidth?: number
  color?: string
  backgroundColor?: string
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 80,
  strokeWidth: 6,
  color: '#3b82f6',
  backgroundColor: '#e5e7eb',
  label: ''
})

const center = computed(() => props.size / 2)
const normalizedRadius = computed(() => center.value - props.strokeWidth / 2)
const circumference = computed(() => normalizedRadius.value * 2 * Math.PI)

const strokeDashoffset = computed(() => {
  const progress = Math.min(Math.max(props.value, 0), 100)
  return circumference.value - (progress / 100) * circumference.value
})
</script>

<style scoped>
.circular-progress {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.progress-ring {
  transform: rotate(-90deg);
}

.progress-ring-circle {
  transition: stroke-dashoffset 0.5s ease-in-out;
  stroke-linecap: round;
}

.progress-ring-circle-bg {
  opacity: 0.3;
}

.progress-text {
  position: absolute;
  text-align: center;
  font-size: 0.75rem;
  font-weight: 600;
}

.progress-value {
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1;
}

.progress-label {
  color: var(--color-text-mute);
  font-size: 0.625rem;
  font-weight: 500;
  margin-top: 2px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
</style>