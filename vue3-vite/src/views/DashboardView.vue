<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Doughnut } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler)

const visible = ref(false)
onMounted(() => { visible.value = true })

const stats = ref([
  { label: 'Total Users', value: 12847, change: '+12.5%', color: '#7c5cfc', icon: '\u{1F465}' },
  { label: 'Revenue', value: 84320, change: '+8.2%', color: '#4ade80', icon: '\u{1F4B0}', prefix: '$' },
  { label: 'Orders', value: 3654, change: '+23.1%', color: '#60a5fa', icon: '\u{1F4E6}' },
  { label: 'Conversion', value: 4.8, change: '-1.2%', color: '#f471b5', icon: '\u{1F4C8}', suffix: '%' },
])

const lineLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const lineValues = ref([320, 450, 380, 520, 490, 610, 580])

const lineData = computed(() => ({
  labels: lineLabels,
  datasets: [{
    label: 'Visitors',
    data: lineValues.value,
    borderColor: '#7c5cfc',
    backgroundColor: 'rgba(124,92,252,0.1)',
    fill: true,
    tension: 0.4,
    pointBackgroundColor: '#7c5cfc',
    pointRadius: 4,
  }],
}))

const lineOptions: any = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { ticks: { color: '#6b6f82' }, grid: { color: '#2e2f45' } },
    y: { ticks: { color: '#6b6f82' }, grid: { color: '#2e2f45' } },
  },
}

const doughnutData = computed(() => ({
  labels: ['Desktop', 'Mobile', 'Tablet'],
  datasets: [{
    data: [58, 32, 10],
    backgroundColor: ['#7c5cfc', '#5eead4', '#f471b5'],
    borderColor: '#1a1b26',
    borderWidth: 3,
  }],
}))

const doughnutOptions: any = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#9ca0b0' } } },
  cutout: '65%',
}

const activities = ref([
  { id: 1, text: 'New user registration', time: '2 min ago', type: 'user' },
  { id: 2, text: 'Order #4521 completed', time: '5 min ago', type: 'order' },
  { id: 3, text: 'Payment received $120', time: '12 min ago', type: 'payment' },
  { id: 4, text: 'Server CPU spike 85%', time: '18 min ago', type: 'alert' },
  { id: 5, text: 'New feature deployed', time: '25 min ago', type: 'deploy' },
  { id: 6, text: 'User feedback submitted', time: '32 min ago', type: 'user' },
])

const activityIcons: Record<string, string> = {
  user: '\u{1F464}',
  order: '\u{1F4E6}',
  payment: '\u{1F4B3}',
  alert: '\u26A0\uFE0F',
  deploy: '\u{1F680}',
}

let interval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  interval = setInterval(() => {
    // Update stats slightly
    stats.value = stats.value.map(s => ({
      ...s,
      value: typeof s.value === 'number' && !s.suffix
        ? s.value + Math.floor(Math.random() * 10 - 3)
        : s.value,
    }))

    // Update line chart
    lineValues.value = lineValues.value.map(v => Math.max(100, v + Math.floor(Math.random() * 60 - 30)))
  }, 3000)
})

onUnmounted(() => {
  if (interval) clearInterval(interval)
})

function formatNumber(n: number) {
  return n.toLocaleString()
}
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Dashboard</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <!-- Stats Cards -->
    <TransitionGroup name="stagger" tag="div" class="stats-grid" appear>
      <div
        v-for="(stat, i) in (visible ? stats : [])"
        :key="stat.label"
        class="stat-card"
        :style="{ transitionDelay: `${i * 100}ms`, borderLeftColor: stat.color }"
      >
        <div class="stat-icon">{{ stat.icon }}</div>
        <div class="stat-info">
          <span class="stat-label">{{ stat.label }}</span>
          <span class="stat-value">{{ stat.prefix || '' }}{{ formatNumber(stat.value) }}{{ stat.suffix || '' }}</span>
          <span class="stat-change" :class="{ positive: stat.change.startsWith('+'), negative: stat.change.startsWith('-') }">
            {{ stat.change }}
          </span>
        </div>
      </div>
    </TransitionGroup>

    <!-- Charts Row -->
    <div class="charts-row">
      <div class="chart-panel wide">
        <h3>Weekly Visitors</h3>
        <div class="chart-area">
          <Line :data="lineData" :options="lineOptions" :key="lineValues.join(',')" />
        </div>
      </div>
      <div class="chart-panel">
        <h3>Traffic Sources</h3>
        <div class="chart-area">
          <Doughnut :data="doughnutData" :options="doughnutOptions" />
        </div>
      </div>
    </div>

    <!-- Activity Feed -->
    <div class="activity-panel">
      <h3>Recent Activity</h3>
      <TransitionGroup name="list" tag="div" class="activity-list">
        <div v-for="act in activities" :key="act.id" class="activity-item">
          <span class="activity-icon">{{ activityIcons[act.type] || '\u25CF' }}</span>
          <span class="activity-text">{{ act.text }}</span>
          <span class="activity-time">{{ act.time }}</span>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-left: 4px solid;
  border-radius: var(--border-radius);
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}

.stat-icon {
  font-size: 2rem;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.stat-change {
  font-size: 0.8rem;
  font-weight: 500;
}

.stat-change.positive { color: var(--accent-green); }
.stat-change.negative { color: var(--accent-red); }

.charts-row {
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
}

.chart-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 20px;
  flex: 1;
}

.chart-panel.wide {
  flex: 2;
}

.chart-panel h3 {
  font-size: 1rem;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.chart-area {
  height: 250px;
  position: relative;
}

.activity-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 20px;
}

.activity-panel h3 {
  font-size: 1rem;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.activity-list {
  display: flex;
  flex-direction: column;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  font-size: 1.2rem;
  width: 32px;
  text-align: center;
}

.activity-text {
  flex: 1;
  font-size: 0.9rem;
}

.activity-time {
  font-size: 0.8rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.stagger-enter-active {
  transition: all 0.5s cubic-bezier(0.4,0,0.2,1);
}
.stagger-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

@media (max-width: 768px) {
  .charts-row {
    flex-direction: column;
  }
}
</style>
