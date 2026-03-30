<script setup lang="ts">
import { ref, reactive } from 'vue'

const showBall = ref(true)
const showShape = ref(true)
const shapeClass = ref('circle')
const shapes = ['circle', 'square', 'triangle', 'diamond']
let shapeIdx = 0

function morphShape() {
  showShape.value = false
  setTimeout(() => {
    shapeIdx = (shapeIdx + 1) % shapes.length
    shapeClass.value = shapes[shapeIdx]
    showShape.value = true
  }, 300)
}

const listItems = ref(['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'])
let itemId = 6
function addItem() {
  const fruits = ['Fig', 'Grape', 'Kiwi', 'Lemon', 'Mango', 'Orange', 'Papaya', 'Quince']
  const fruit = fruits[Math.floor(Math.random() * fruits.length)]
  const pos = Math.floor(Math.random() * (listItems.value.length + 1))
  listItems.value.splice(pos, 0, `${fruit} ${itemId++}`)
}
function removeItem(index: number) {
  listItems.value.splice(index, 1)
}
function shuffleItems() {
  listItems.value = [...listItems.value].sort(() => Math.random() - 0.5)
}

const tickerValue = ref(1234)
function randomizeTicker() {
  tickerValue.value = Math.floor(Math.random() * 9999)
}

const showPulse = ref(true)

const slideDirection = ref<'left' | 'right'>('left')
const slideContent = ref(0)
const slideTexts = ['Slide One', 'Slide Two', 'Slide Three']
function nextSlide() {
  slideDirection.value = 'right'
  slideContent.value = (slideContent.value + 1) % slideTexts.length
}
function prevSlide() {
  slideDirection.value = 'left'
  slideContent.value = (slideContent.value - 1 + slideTexts.length) % slideTexts.length
}

const flipped = ref(false)

const jsAnimShow = ref(true)
function onBeforeEnter(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.opacity = '0'
  htmlEl.style.transform = 'scale(0.5) rotate(180deg)'
}
function onEnter(el: Element, done: () => void) {
  const htmlEl = el as HTMLElement
  htmlEl.offsetHeight
  htmlEl.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
  htmlEl.style.opacity = '1'
  htmlEl.style.transform = 'scale(1) rotate(0deg)'
  setTimeout(done, 600)
}
function onLeave(el: Element, done: () => void) {
  const htmlEl = el as HTMLElement
  htmlEl.style.transition = 'all 0.4s ease-in'
  htmlEl.style.opacity = '0'
  htmlEl.style.transform = 'scale(0.5) rotate(-180deg)'
  setTimeout(done, 400)
}
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Animations</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <div class="demo-grid">
      <!-- Bouncing Ball -->
      <div class="demo-card">
        <h3>Bouncing Ball</h3>
        <div class="demo-area">
          <div class="bouncing-ball"></div>
        </div>
      </div>

      <!-- Morphing Shapes -->
      <div class="demo-card">
        <h3>Morphing Shapes</h3>
        <div class="demo-area">
          <Transition name="morph" mode="out-in">
            <div :class="['shape', shapeClass]" :key="shapeClass" v-if="showShape"></div>
          </Transition>
        </div>
        <button class="btn btn-secondary" @click="morphShape">Morph</button>
      </div>

      <!-- Staggered List -->
      <div class="demo-card">
        <h3>Staggered List</h3>
        <div class="demo-area list-area">
          <TransitionGroup name="stag" tag="ul" class="stag-list">
            <li v-for="(item, i) in listItems" :key="item" :style="{ transitionDelay: `${i * 40}ms` }">
              <span>{{ item }}</span>
              <button class="remove-btn" @click="removeItem(i)">&times;</button>
            </li>
          </TransitionGroup>
        </div>
        <div class="btn-row">
          <button class="btn btn-secondary" @click="addItem">Add</button>
          <button class="btn btn-secondary" @click="shuffleItems">Shuffle</button>
        </div>
      </div>

      <!-- Number Ticker -->
      <div class="demo-card">
        <h3>Number Ticker</h3>
        <div class="demo-area">
          <div class="ticker">
            <TransitionGroup name="tick" tag="div" class="ticker-digits">
              <span v-for="(d, i) in String(tickerValue).padStart(4, '0').split('')" :key="i + '-' + d" class="ticker-digit">
                {{ d }}
              </span>
            </TransitionGroup>
          </div>
        </div>
        <button class="btn btn-secondary" @click="randomizeTicker">Randomize</button>
      </div>

      <!-- Pulse Effect -->
      <div class="demo-card">
        <h3>Pulse Effect</h3>
        <div class="demo-area">
          <div class="pulse-container">
            <div class="pulse-ring"></div>
            <div class="pulse-ring delay-1"></div>
            <div class="pulse-ring delay-2"></div>
            <div class="pulse-core"></div>
          </div>
        </div>
      </div>

      <!-- Slide Transitions -->
      <div class="demo-card">
        <h3>Slide Transitions</h3>
        <div class="demo-area slide-area">
          <Transition :name="'slide-' + slideDirection" mode="out-in">
            <div class="slide-content" :key="slideContent">
              {{ slideTexts[slideContent] }}
            </div>
          </Transition>
        </div>
        <div class="btn-row">
          <button class="btn btn-secondary" @click="prevSlide">&larr; Prev</button>
          <button class="btn btn-secondary" @click="nextSlide">Next &rarr;</button>
        </div>
      </div>

      <!-- Flip Card -->
      <div class="demo-card">
        <h3>Flip Card</h3>
        <div class="demo-area">
          <div :class="['flip-card', { flipped }]" @click="flipped = !flipped">
            <div class="flip-inner">
              <div class="flip-front">Front Side</div>
              <div class="flip-back">Back Side</div>
            </div>
          </div>
        </div>
        <p class="hint">Click the card to flip</p>
      </div>

      <!-- JS Hooks -->
      <div class="demo-card">
        <h3>JS Hook Animation</h3>
        <div class="demo-area">
          <Transition
            @before-enter="onBeforeEnter"
            @enter="onEnter"
            @leave="onLeave"
            :css="false"
          >
            <div v-if="jsAnimShow" class="js-anim-box">JS Hooks</div>
          </Transition>
        </div>
        <button class="btn btn-secondary" @click="jsAnimShow = !jsAnimShow">Toggle</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.demo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.demo-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.demo-card h3 {
  font-size: 1rem;
  color: var(--text-secondary);
  font-weight: 600;
}

.demo-area {
  flex: 1;
  min-height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.btn-row {
  display: flex;
  gap: 8px;
}

.hint {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-align: center;
}

/* Bouncing Ball */
.bouncing-ball {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-pink));
  border-radius: 50%;
  animation: bounce 1s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(-40px); animation-timing-function: cubic-bezier(0.8, 0, 1, 1); }
  50% { transform: translateY(40px); animation-timing-function: cubic-bezier(0, 0, 0.2, 1); }
}

/* Morphing Shapes */
.shape {
  width: 80px;
  height: 80px;
  transition: all 0.3s ease;
}

.circle {
  background: var(--accent-primary);
  border-radius: 50%;
}

.square {
  background: var(--accent-secondary);
  border-radius: 8px;
}

.triangle {
  width: 0;
  height: 0;
  background: transparent;
  border-left: 40px solid transparent;
  border-right: 40px solid transparent;
  border-bottom: 80px solid var(--accent-pink);
}

.diamond {
  background: var(--accent-orange);
  transform: rotate(45deg) scale(0.7);
}

.morph-enter-active, .morph-leave-active {
  transition: all 0.3s ease;
}
.morph-enter-from { opacity: 0; transform: scale(0.5) rotate(90deg); }
.morph-leave-to { opacity: 0; transform: scale(0.5) rotate(-90deg); }

/* Staggered List */
.list-area {
  align-items: stretch;
}

.stag-list {
  list-style: none;
  width: 100%;
  padding: 8px;
}

.stag-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  margin-bottom: 4px;
  background: var(--bg-tertiary);
  border-radius: 6px;
  font-size: 0.85rem;
}

.remove-btn {
  background: none;
  color: var(--accent-red);
  font-size: 1.2rem;
  padding: 0 4px;
}

.stag-enter-active, .stag-leave-active { transition: all 0.3s ease; }
.stag-enter-from { opacity: 0; transform: translateX(-20px); }
.stag-leave-to { opacity: 0; transform: translateX(20px); }
.stag-move { transition: transform 0.3s ease; }

/* Number Ticker */
.ticker {
  font-size: 3rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.ticker-digits {
  display: flex;
  gap: 4px;
  overflow: hidden;
}

.ticker-digit {
  display: inline-block;
  background: var(--bg-tertiary);
  padding: 4px 12px;
  border-radius: 8px;
  color: var(--accent-secondary);
}

.tick-enter-active, .tick-leave-active { transition: all 0.3s ease; }
.tick-enter-from { opacity: 0; transform: translateY(-100%); }
.tick-leave-to { opacity: 0; transform: translateY(100%); }

/* Pulse Effect */
.pulse-container {
  position: relative;
  width: 80px;
  height: 80px;
}

.pulse-ring {
  position: absolute;
  inset: 0;
  border: 2px solid var(--accent-primary);
  border-radius: 50%;
  animation: pulseRing 2s ease-out infinite;
}

.delay-1 { animation-delay: 0.5s; }
.delay-2 { animation-delay: 1s; }

.pulse-core {
  position: absolute;
  inset: 25%;
  background: var(--accent-primary);
  border-radius: 50%;
  animation: pulseCore 2s ease-in-out infinite;
}

@keyframes pulseRing {
  0% { transform: scale(0.5); opacity: 1; }
  100% { transform: scale(1.5); opacity: 0; }
}

@keyframes pulseCore {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

/* Slide Transitions */
.slide-area {
  overflow: hidden;
}

.slide-content {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--accent-secondary);
  padding: 20px;
  text-align: center;
  width: 100%;
}

.slide-right-enter-active, .slide-right-leave-active,
.slide-left-enter-active, .slide-left-leave-active {
  transition: all 0.3s ease;
}
.slide-right-enter-from { transform: translateX(100%); opacity: 0; }
.slide-right-leave-to { transform: translateX(-100%); opacity: 0; }
.slide-left-enter-from { transform: translateX(-100%); opacity: 0; }
.slide-left-leave-to { transform: translateX(100%); opacity: 0; }

/* Flip Card */
.flip-card {
  width: 140px;
  height: 100px;
  perspective: 600px;
  cursor: pointer;
}

.flip-inner {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.flipped .flip-inner {
  transform: rotateY(180deg);
}

.flip-front, .flip-back {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-weight: 600;
}

.flip-front {
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-blue));
  color: white;
}

.flip-back {
  background: linear-gradient(135deg, var(--accent-pink), var(--accent-orange));
  color: white;
  transform: rotateY(180deg);
}

/* JS Hook Animation */
.js-anim-box {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, var(--accent-green), var(--accent-secondary));
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: #0f1117;
}
</style>
