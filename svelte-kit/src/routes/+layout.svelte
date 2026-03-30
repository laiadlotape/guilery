<script>
  import '../app.css';
  let { children } = $props();
</script>

<div class="app-shell">
  <nav class="main-nav">
    <a href="/" class="nav-brand">
      <span class="brand-icon">&#9670;</span>
      <span class="brand-text">GUI Gallery</span>
    </a>
    <div class="nav-links">
      <a href="/">Home</a>
    </div>
  </nav>
  <main class="main-content">
    {@render children()}
  </main>
</div>

<style>
  .app-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .main-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 24px;
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border-color);
    position: sticky;
    top: 0;
    z-index: 100;
    backdrop-filter: blur(12px);
  }

  .nav-brand {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .nav-brand:hover {
    color: var(--accent-blue);
  }

  .brand-icon {
    font-size: 1.5rem;
    background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .nav-links {
    display: flex;
    gap: 16px;
  }

  .nav-links a {
    color: var(--text-secondary);
    font-size: 0.9rem;
    padding: 6px 12px;
    border-radius: var(--radius-sm);
    transition: all var(--transition-fast);
  }

  .nav-links a:hover {
    color: var(--text-primary);
    background: var(--bg-tertiary);
  }

  .main-content {
    flex: 1;
    padding: 24px;
    max-width: 1400px;
    width: 100%;
    margin: 0 auto;
  }

  @media (max-width: 768px) {
    .main-nav {
      padding: 10px 16px;
    }
    .main-content {
      padding: 16px;
    }
  }
</style>
