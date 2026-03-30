<script>
  import { fly, fade, slide, scale, blur, draw } from 'svelte/transition';
  import { tweened } from 'svelte/motion';
  import { spring } from 'svelte/motion';
  import { cubicOut, elasticOut } from 'svelte/easing';
  import { flip } from 'svelte/animate';

  let showFly = $state(true);
  let showFade = $state(true);
  let showSlide = $state(true);
  let showScale = $state(true);
  let showBlur = $state(true);
  let showDraw = $state(true);

  const progress = tweened(0, { duration: 1500, easing: cubicOut });
  let progressRunning = $state(false);

  function animateProgress() {
    progressRunning = true;
    progress.set(0, { duration: 0 }).then(() => {
      progress.set(100).then(() => { progressRunning = false; });
    });
  }

  const springCoords = spring({ x: 200, y: 100 }, { stiffness: 0.1, damping: 0.4 });
  let springDragging = $state(false);

  function springMouseDown() { springDragging = true; }
  function springMouseUp() { springDragging = false; }
  function springMouseMove(e) {
    if (!springDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    springCoords.set({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  }

  let staggerItems = $state([
    { id: 1, text: 'First item' },
    { id: 2, text: 'Second item' },
    { id: 3, text: 'Third item' },
    { id: 4, text: 'Fourth item' },
    { id: 5, text: 'Fifth item' },
  ]);
  let showStagger = $state(true);
  let staggerKey = $state(0);

  function reshuffleStagger() {
    showStagger = false;
    setTimeout(() => {
      staggerItems = [...staggerItems].sort(() => Math.random() - 0.5);
      showStagger = true;
      staggerKey++;
    }, 300);
  }

  const counter = tweened(0, { duration: 2000, easing: elasticOut });
  function animateCounter() {
    counter.set(0, { duration: 0 }).then(() => counter.set(1234));
  }
</script>

<svelte:head>
  <title>Animations - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Svelte Animations Showcase</h1>
</div>

<div class="demos-grid">
  <!-- Fly -->
  <div class="demo-card">
    <h3>Fly Transition</h3>
    <div class="demo-area">
      {#if showFly}
        <div class="demo-box blue" transition:fly={{ y: 60, duration: 500 }}>Fly!</div>
      {/if}
    </div>
    <button class="demo-btn" onclick={() => showFly = !showFly}>Toggle</button>
  </div>

  <!-- Fade -->
  <div class="demo-card">
    <h3>Fade Transition</h3>
    <div class="demo-area">
      {#if showFade}
        <div class="demo-box purple" transition:fade={{ duration: 500 }}>Fade!</div>
      {/if}
    </div>
    <button class="demo-btn" onclick={() => showFade = !showFade}>Toggle</button>
  </div>

  <!-- Slide -->
  <div class="demo-card">
    <h3>Slide Transition</h3>
    <div class="demo-area">
      {#if showSlide}
        <div class="demo-box green" transition:slide={{ duration: 400 }}>Slide!</div>
      {/if}
    </div>
    <button class="demo-btn" onclick={() => showSlide = !showSlide}>Toggle</button>
  </div>

  <!-- Scale -->
  <div class="demo-card">
    <h3>Scale Transition</h3>
    <div class="demo-area">
      {#if showScale}
        <div class="demo-box pink" transition:scale={{ duration: 400, start: 0.2 }}>Scale!</div>
      {/if}
    </div>
    <button class="demo-btn" onclick={() => showScale = !showScale}>Toggle</button>
  </div>

  <!-- Blur -->
  <div class="demo-card">
    <h3>Blur Transition</h3>
    <div class="demo-area">
      {#if showBlur}
        <div class="demo-box orange" transition:blur={{ duration: 500, amount: 10 }}>Blur!</div>
      {/if}
    </div>
    <button class="demo-btn" onclick={() => showBlur = !showBlur}>Toggle</button>
  </div>

  <!-- Draw -->
  <div class="demo-card">
    <h3>Draw Transition</h3>
    <div class="demo-area">
      {#if showDraw}
        <svg viewBox="0 0 120 120" class="draw-svg">
          <path
            transition:draw={{ duration: 1500 }}
            d="M10 80 Q 60 10 110 80 Q 85 110 60 80 Q 35 110 10 80"
            fill="none"
            stroke="var(--accent-cyan)"
            stroke-width="3"
            stroke-linecap="round"
          />
        </svg>
      {/if}
    </div>
    <button class="demo-btn" onclick={() => { showDraw = false; setTimeout(() => showDraw = true, 100); }}>Replay</button>
  </div>

  <!-- Tweened Progress -->
  <div class="demo-card wide">
    <h3>Tweened Progress Bar</h3>
    <div class="demo-area">
      <div class="progress-track">
        <div class="progress-fill" style="width: {$progress}%"></div>
      </div>
      <div class="progress-label">{Math.round($progress)}%</div>
    </div>
    <button class="demo-btn" onclick={animateProgress} disabled={progressRunning}>Animate</button>
  </div>

  <!-- Tweened Counter -->
  <div class="demo-card wide">
    <h3>Tweened Counter</h3>
    <div class="demo-area">
      <div class="counter-value">{Math.round($counter)}</div>
    </div>
    <button class="demo-btn" onclick={animateCounter}>Count Up</button>
  </div>

  <!-- Spring Draggable -->
  <div class="demo-card wide">
    <h3>Spring Physics Draggable</h3>
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="spring-area" onmousemove={springMouseMove} onmouseup={springMouseUp} onmouseleave={springMouseUp}>
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="spring-ball"
        style="left: {$springCoords.x}px; top: {$springCoords.y}px;"
        onmousedown={springMouseDown}
      ></div>
    </div>
  </div>

  <!-- Staggered List -->
  <div class="demo-card wide">
    <h3>Staggered & Shuffled List</h3>
    <div class="demo-area">
      {#if showStagger}
        <div class="stagger-list">
          {#each staggerItems as item, i (item.id)}
            <div
              class="stagger-item"
              in:fly={{ x: -40, duration: 400, delay: i * 100 }}
              animate:flip={{ duration: 300 }}
            >
              {item.text}
            </div>
          {/each}
        </div>
      {/if}
    </div>
    <button class="demo-btn" onclick={reshuffleStagger}>Shuffle</button>
  </div>
</div>

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .demos-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }

  .demo-card {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .demo-card.wide {
    grid-column: span 2;
  }

  .demo-card h3 {
    font-size: 0.95rem;
    color: var(--text-secondary);
  }

  .demo-area {
    min-height: 100px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 8px;
  }

  .demo-box {
    padding: 16px 28px;
    border-radius: var(--radius-md);
    font-weight: 700;
    font-size: 1.1rem;
    color: #fff;
  }

  .blue { background: var(--accent-blue); }
  .purple { background: var(--accent-purple); }
  .green { background: var(--accent-green); }
  .pink { background: var(--accent-pink); }
  .orange { background: var(--accent-orange); }

  .demo-btn {
    padding: 8px 16px;
    background: var(--bg-tertiary);
    color: var(--text-primary);
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
    align-self: flex-start;
  }

  .demo-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .draw-svg {
    width: 120px;
    height: 120px;
  }

  .progress-track {
    width: 100%;
    height: 16px;
    background: var(--bg-tertiary);
    border-radius: 8px;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent-blue), var(--accent-purple));
    border-radius: 8px;
    transition: width 50ms linear;
  }

  .progress-label {
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--accent-blue);
  }

  .counter-value {
    font-size: 3rem;
    font-weight: 800;
    background: linear-gradient(135deg, var(--accent-green), var(--accent-cyan));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .spring-area {
    width: 100%;
    height: 200px;
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
    position: relative;
    overflow: hidden;
    cursor: default;
  }

  .spring-ball {
    position: absolute;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--accent-pink), var(--accent-purple));
    transform: translate(-50%, -50%);
    cursor: grab;
    box-shadow: 0 4px 20px rgba(168, 85, 247, 0.4);
  }

  .spring-ball:active { cursor: grabbing; }

  .stagger-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }

  .stagger-item {
    padding: 10px 16px;
    background: var(--bg-tertiary);
    border-radius: var(--radius-sm);
    border-left: 3px solid var(--accent-blue);
    font-size: 0.9rem;
  }

  @media (max-width: 768px) {
    .demo-card.wide { grid-column: span 1; }
  }
</style>
