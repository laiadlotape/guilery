<script setup lang="ts">
defineProps<{
  title: string
  description: string
  icon: string
  to: string
  color: string
}>()
</script>

<template>
  <router-link :to="to" class="gallery-card" :style="{ '--card-accent': color }">
    <div class="card-icon">{{ icon }}</div>
    <h3 class="card-title">{{ title }}</h3>
    <p class="card-description">{{ description }}</p>
    <div class="card-arrow">&#8594;</div>
  </router-link>
</template>

<style scoped>
.gallery-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  text-decoration: none;
  color: var(--text-primary);
  position: relative;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.gallery-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--card-accent);
  transform: scaleX(0);
  transition: transform 0.4s ease;
}

.gallery-card:hover {
  transform: translateY(-4px);
  border-color: var(--card-accent);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 1px var(--card-accent);
}

.gallery-card:hover::before {
  transform: scaleX(1);
}

.card-icon {
  font-size: 2rem;
  margin-bottom: 12px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(124, 92, 252, 0.1);
  border-radius: 12px;
}

.card-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.card-description {
  font-size: 0.85rem;
  color: var(--text-secondary);
  line-height: 1.5;
  flex: 1;
}

.card-arrow {
  position: absolute;
  bottom: 16px;
  right: 16px;
  font-size: 1.2rem;
  color: var(--text-muted);
  transition: all 0.3s ease;
  opacity: 0;
  transform: translateX(-8px);
}

.gallery-card:hover .card-arrow {
  opacity: 1;
  transform: translateX(0);
  color: var(--card-accent);
}
</style>
