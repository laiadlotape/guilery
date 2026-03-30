<script lang="ts">
  let primaryColor = $state('#6c63ff');
  let secondaryColor = $state('#ff6584');
  let backgroundColor = $state('#1a1a2e');
  let textColor = $state('#e0e0e0');
  let accentColor = $state('#00d4aa');
  let fontFamily = $state('Inter, system-ui, sans-serif');
  let borderRadius = $state(8);
  let fontSize = $state(16);

  const presets: Record<string, { primary: string; secondary: string; bg: string; text: string; accent: string }> = {
    Dark: { primary: '#6c63ff', secondary: '#ff6584', bg: '#1a1a2e', text: '#e0e0e0', accent: '#00d4aa' },
    Light: { primary: '#4a90d9', secondary: '#e74c3c', bg: '#f5f5f5', text: '#333333', accent: '#27ae60' },
    Ocean: { primary: '#0077b6', secondary: '#00b4d8', bg: '#03045e', text: '#caf0f8', accent: '#90e0ef' },
    Forest: { primary: '#2d6a4f', secondary: '#95d5b2', bg: '#1b4332', text: '#d8f3dc', accent: '#b7e4c7' },
    Sunset: { primary: '#ff6b35', secondary: '#f7c59f', bg: '#2b2d42', text: '#edf2f4', accent: '#ef233c' },
    Nord: { primary: '#88c0d0', secondary: '#81a1c1', bg: '#2e3440', text: '#eceff4', accent: '#a3be8c' },
    Dracula: { primary: '#bd93f9', secondary: '#ff79c6', bg: '#282a36', text: '#f8f8f2', accent: '#50fa7b' },
  };

  function applyPreset(name: string) {
    const p = presets[name];
    primaryColor = p.primary;
    secondaryColor = p.secondary;
    backgroundColor = p.bg;
    textColor = p.text;
    accentColor = p.accent;
  }

  let cssOutput = $derived(`
:root {
  --primary: ${primaryColor};
  --secondary: ${secondaryColor};
  --background: ${backgroundColor};
  --text: ${textColor};
  --accent: ${accentColor};
  --font-family: ${fontFamily};
  --border-radius: ${borderRadius}px;
  --font-size: ${fontSize}px;
}`.trim());

  let copied = $state(false);
  function copyCSS() {
    navigator.clipboard.writeText(cssOutput);
    copied = true;
    setTimeout(() => { copied = false; }, 2000);
  }

  const fonts = [
    'Inter, system-ui, sans-serif',
    'Georgia, serif',
    'Menlo, monospace',
    'Helvetica, Arial, sans-serif',
  ];
</script>

<div class="page">
  <header>
    <a href="/" class="back">← Back to Gallery</a>
    <h1>🎨 Theme Customizer</h1>
    <p>Design your perfect color scheme with live preview</p>
  </header>

  <div class="content">
    <div class="controls">
      <h2>Presets</h2>
      <div class="presets">
        {#each Object.keys(presets) as name}
          <button
            class="preset-btn"
            style="background: {presets[name].bg}; color: {presets[name].text}; border: 2px solid {presets[name].primary};"
            onclick={() => applyPreset(name)}
          >
            {name}
          </button>
        {/each}
      </div>

      <h2>Colors</h2>
      <div class="color-grid">
        <label><span>Primary</span><input type="color" bind:value={primaryColor} /></label>
        <label><span>Secondary</span><input type="color" bind:value={secondaryColor} /></label>
        <label><span>Background</span><input type="color" bind:value={backgroundColor} /></label>
        <label><span>Text</span><input type="color" bind:value={textColor} /></label>
        <label><span>Accent</span><input type="color" bind:value={accentColor} /></label>
      </div>

      <h2>Typography</h2>
      <label class="full-width">
        <span>Font Family</span>
        <select bind:value={fontFamily}>
          {#each fonts as f}<option value={f}>{f.split(',')[0]}</option>{/each}
        </select>
      </label>
      <label class="full-width">
        <span>Font Size: {fontSize}px</span>
        <input type="range" min="12" max="24" bind:value={fontSize} />
      </label>
      <label class="full-width">
        <span>Border Radius: {borderRadius}px</span>
        <input type="range" min="0" max="24" bind:value={borderRadius} />
      </label>

      <h2>CSS Output</h2>
      <div class="css-output">
        <pre>{cssOutput}</pre>
        <button class="copy-btn" onclick={copyCSS}>{copied ? '✓ Copied!' : 'Copy CSS'}</button>
      </div>
    </div>

    <div class="preview" style="--p-primary:{primaryColor};--p-secondary:{secondaryColor};--p-bg:{backgroundColor};--p-text:{textColor};--p-accent:{accentColor};--p-font:{fontFamily};--p-radius:{borderRadius}px;--p-font-size:{fontSize}px;">
      <div class="preview-panel">
        <h2>Live Preview</h2>
        <div class="preview-card">
          <h3>Card Component</h3>
          <p>This is a sample card with your theme applied.</p>
          <button class="btn-primary">Primary Button</button>
          <button class="btn-secondary">Secondary Button</button>
        </div>
        <div class="preview-card">
          <h3>Form Elements</h3>
          <input type="text" placeholder="Text input..." class="preview-input" />
          <div class="badge-row">
            <span class="badge primary">Primary</span>
            <span class="badge secondary">Secondary</span>
            <span class="badge accent">Accent</span>
          </div>
        </div>
        <div class="preview-card">
          <h3>Progress</h3>
          <div class="progress-bar"><div class="progress-fill"></div></div>
          <div class="color-swatches">
            <div class="swatch" style="background:{primaryColor}"></div>
            <div class="swatch" style="background:{secondaryColor}"></div>
            <div class="swatch" style="background:{accentColor}"></div>
            <div class="swatch" style="background:{textColor}"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .page { max-width: 1400px; margin: 0 auto; padding: 2rem; }
  header { margin-bottom: 2rem; }
  .back { color: #6c63ff; text-decoration: none; }
  .back:hover { text-decoration: underline; }
  h1 { color: #fff; margin: 0.5rem 0 0.25rem; }
  header p { color: #888; margin: 0; }
  .content { display: grid; grid-template-columns: 380px 1fr; gap: 2rem; }
  @media (max-width: 900px) { .content { grid-template-columns: 1fr; } }
  .controls { background: #16213e; border-radius: 12px; padding: 1.5rem; }
  .controls h2 { color: #fff; font-size: 1rem; margin: 1.5rem 0 0.75rem; border-bottom: 1px solid #ffffff15; padding-bottom: 0.5rem; }
  .controls h2:first-child { margin-top: 0; }
  .presets { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .preset-btn { padding: 0.4rem 0.8rem; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 600; transition: transform 0.15s; }
  .preset-btn:hover { transform: scale(1.05); }
  .color-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
  .color-grid label, .full-width { display: flex; flex-direction: column; gap: 0.3rem; }
  .color-grid label span, .full-width span { color: #aaa; font-size: 0.8rem; }
  input[type="color"] { width: 100%; height: 36px; border: none; border-radius: 6px; cursor: pointer; }
  select, input[type="range"] { width: 100%; padding: 0.4rem; background: #0f3460; border: 1px solid #ffffff20; border-radius: 6px; color: #fff; }
  .full-width { margin-top: 0.5rem; }
  .css-output { background: #0a0a1a; border-radius: 8px; padding: 1rem; position: relative; }
  .css-output pre { color: #aaa; font-size: 0.75rem; margin: 0; white-space: pre-wrap; }
  .copy-btn { position: absolute; top: 0.5rem; right: 0.5rem; padding: 0.3rem 0.6rem; background: #6c63ff; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 0.75rem; }
  .preview { background: var(--p-bg); border-radius: 12px; padding: 1.5rem; font-family: var(--p-font); font-size: var(--p-font-size); color: var(--p-text); transition: all 0.3s ease; }
  .preview h2 { margin: 0 0 1rem; }
  .preview-panel { display: flex; flex-direction: column; gap: 1rem; }
  .preview-card { background: color-mix(in srgb, var(--p-bg) 80%, white 10%); border-radius: var(--p-radius); padding: 1.25rem; border: 1px solid color-mix(in srgb, var(--p-text) 20%, transparent); }
  .preview-card h3 { margin: 0 0 0.75rem; color: var(--p-primary); }
  .preview-card p { margin: 0 0 1rem; }
  .btn-primary, .btn-secondary { padding: 0.5rem 1rem; border: none; border-radius: var(--p-radius); cursor: pointer; font-weight: 600; margin-right: 0.5rem; transition: transform 0.15s; }
  .btn-primary { background: var(--p-primary); color: white; }
  .btn-secondary { background: var(--p-secondary); color: white; }
  .btn-primary:hover, .btn-secondary:hover { transform: scale(1.05); }
  .preview-input { width: 100%; padding: 0.5rem; background: var(--p-bg); border: 1px solid color-mix(in srgb, var(--p-text) 30%, transparent); border-radius: var(--p-radius); color: var(--p-text); font-family: var(--p-font); margin-bottom: 0.75rem; box-sizing: border-box; }
  .badge-row { display: flex; gap: 0.5rem; }
  .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; }
  .badge.primary { background: var(--p-primary); color: white; }
  .badge.secondary { background: var(--p-secondary); color: white; }
  .badge.accent { background: var(--p-accent); color: #000; }
  .progress-bar { height: 8px; background: color-mix(in srgb, var(--p-text) 20%, transparent); border-radius: 4px; overflow: hidden; margin-bottom: 1rem; }
  .progress-fill { width: 65%; height: 100%; background: linear-gradient(90deg, var(--p-primary), var(--p-accent)); border-radius: 4px; }
  .color-swatches { display: flex; gap: 0.5rem; }
  .swatch { width: 36px; height: 36px; border-radius: var(--p-radius); border: 2px solid color-mix(in srgb, var(--p-text) 30%, transparent); }
</style>
