<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Bar, Pie, Doughnut, Radar, Scatter } from 'vue-chartjs'

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, RadialLinearScale,
  Title, Tooltip, Legend, Filler
)

const activeTab = ref('line')
const tabs = ['line', 'bar', 'pie', 'doughnut', 'radar', 'scatter']

const colors = [
  'rgba(124,92,252,0.8)',
  'rgba(94,234,212,0.8)',
  'rgba(244,113,181,0.8)',
  'rgba(251,146,60,0.8)',
  'rgba(96,165,250,0.8)',
  'rgba(74,222,128,0.8)',
  'rgba(251,191,36,0.8)',
]

const bgColors = colors.map(c => c.replace('0.8', '0.2'))
const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']

function rand(min = 10, max = 100) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function genData() {
  return labels.map(() => rand())
}

const dataKey = ref(0)
const dataset1 = ref(genData())
const dataset2 = ref(genData())

function randomize() {
  dataset1.value = genData()
  dataset2.value = genData()
  dataKey.value++
}

const chartOptions: any = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 800 },
  plugins: {
    legend: { labels: { color: '#9ca0b0' } },
    tooltip: { backgroundColor: '#1e1f33', titleColor: '#e1e2e8', bodyColor: '#9ca0b0', borderColor: '#2e2f45', borderWidth: 1 },
  },
  scales: {
    x: { ticks: { color: '#6b6f82' }, grid: { color: '#2e2f45' } },
    y: { ticks: { color: '#6b6f82' }, grid: { color: '#2e2f45' } },
  },
}

const radarOptions: any = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 800 },
  plugins: {
    legend: { labels: { color: '#9ca0b0' } },
  },
  scales: {
    r: { ticks: { color: '#6b6f82', backdropColor: 'transparent' }, grid: { color: '#2e2f45' }, angleLines: { color: '#2e2f45' }, pointLabels: { color: '#9ca0b0' } },
  },
}

const pieOptions: any = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 800 },
  plugins: { legend: { labels: { color: '#9ca0b0' } } },
}

const lineData = computed(() => ({
  labels,
  datasets: [
    { label: 'Series A', data: dataset1.value, borderColor: colors[0], backgroundColor: bgColors[0], fill: true, tension: 0.4 },
    { label: 'Series B', data: dataset2.value, borderColor: colors[1], backgroundColor: bgColors[1], fill: true, tension: 0.4 },
  ],
}))

const barData = computed(() => ({
  labels,
  datasets: [
    { label: 'Revenue', data: dataset1.value, backgroundColor: colors.map(c => c.replace('0.8','0.6')), borderColor: colors, borderWidth: 1 },
    { label: 'Expenses', data: dataset2.value, backgroundColor: colors.map(c => c.replace('0.8','0.3')), borderColor: colors.map(c => c.replace('0.8','0.5')), borderWidth: 1 },
  ],
}))

const pieData = computed(() => ({
  labels,
  datasets: [{ data: dataset1.value, backgroundColor: colors, borderColor: '#1a1b26', borderWidth: 2 }],
}))

const doughnutData = computed(() => ({
  labels,
  datasets: [{ data: dataset2.value, backgroundColor: colors, borderColor: '#1a1b26', borderWidth: 2 }],
}))

const radarData = computed(() => ({
  labels: ['Speed', 'Strength', 'Agility', 'Wisdom', 'Charisma', 'Luck', 'Defense'],
  datasets: [
    { label: 'Player 1', data: dataset1.value, borderColor: colors[0], backgroundColor: bgColors[0], pointBackgroundColor: colors[0] },
    { label: 'Player 2', data: dataset2.value, borderColor: colors[2], backgroundColor: bgColors[2], pointBackgroundColor: colors[2] },
  ],
}))

const scatterData = computed(() => ({
  datasets: [
    { label: 'Cluster A', data: dataset1.value.map((v, i) => ({ x: v, y: dataset2.value[i] })), backgroundColor: colors[0], pointRadius: 6 },
    { label: 'Cluster B', data: dataset2.value.map((v, i) => ({ x: v, y: dataset1.value[i] + rand(-10, 10) })), backgroundColor: colors[2], pointRadius: 6 },
  ],
}))
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Charts</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <div class="tabs">
      <button
        v-for="tab in tabs"
        :key="tab"
        :class="['tab-btn', { active: activeTab === tab }]"
        @click="activeTab = tab"
      >
        {{ tab.charAt(0).toUpperCase() + tab.slice(1) }}
      </button>
      <button class="btn btn-primary" style="margin-left:auto;" @click="randomize">Randomize Data</button>
    </div>

    <div class="chart-container" :key="dataKey">
      <Line v-if="activeTab === 'line'" :data="lineData" :options="chartOptions" />
      <Bar v-else-if="activeTab === 'bar'" :data="barData" :options="chartOptions" />
      <Pie v-else-if="activeTab === 'pie'" :data="pieData" :options="pieOptions" />
      <Doughnut v-else-if="activeTab === 'doughnut'" :data="doughnutData" :options="pieOptions" />
      <Radar v-else-if="activeTab === 'radar'" :data="radarData" :options="radarOptions" />
      <Scatter v-else-if="activeTab === 'scatter'" :data="scatterData" :options="chartOptions" />
    </div>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  flex-wrap: wrap;
  align-items: center;
}

.tab-btn {
  padding: 8px 20px;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 0.9rem;
}

.tab-btn.active {
  background: var(--accent-primary);
  color: white;
  border-color: var(--accent-primary);
}

.tab-btn:hover:not(.active) {
  border-color: var(--accent-primary);
}

.chart-container {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 24px;
  height: 500px;
  position: relative;
}
</style>
