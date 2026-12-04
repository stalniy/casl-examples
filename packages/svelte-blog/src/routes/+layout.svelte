<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { createAppAbility, guestRules } from '$lib/services/ability';
  import { logout, session } from '$lib/stores/session';
  import { provideAbility } from '@casl/svelte';
  import { onDestroy } from 'svelte';
  import type { LayoutProps } from './$types';
  import '../style.css';

  let { children }: LayoutProps = $props();
  const { can, update } = provideAbility(createAppAbility());
  onDestroy(session.subscribe((value) => update(value?.rules ?? guestRules)));
  let menuOpen = $state(false);
  let menuButton = $state<HTMLButtonElement>();

  function closeMenu() {
    menuOpen = false;
    menuButton?.focus();
  }

  function signOut() {
    menuOpen = false;
    logout();
    void goto('/login');
  }

  function handleAccountBlur(event: FocusEvent) {
    if (!event.currentTarget || !(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
      menuOpen = false;
    }
  }
</script>

<div class="app-shell">
  <header class="app-header">
    <div class="header-inner">
      <a class="brand" href="/" aria-label="CASL Journal home"><span class="brand-mark" aria-hidden="true">c.</span><span>CASL<span class="brand-divider">/</span><span class="brand-journal">journal</span></span></a>
      <nav class="header-nav" aria-label="Main navigation">
        <a href="/" aria-current={page.url.pathname === '/' ? 'page' : undefined}>Journal</a>
        <a href="https://casl.js.org/">Documentation ↗</a>
        <a href="https://github.com/stalniy/casl">GitHub ↗</a>
      </nav>
      {#if $session}
        <div class="header-actions" onfocusout={handleAccountBlur}>
          <span id="user-email">{$session.email}</span>
          <button bind:this={menuButton} class="account-toggle" type="button" name="menu" aria-label="Account menu" aria-expanded={menuOpen} aria-controls="account-actions" onclick={() => menuOpen = !menuOpen} onkeydown={(event) => { if (event.key === 'Escape') closeMenu(); }}>⋮</button>
          {#if menuOpen}
            <div id="account-actions" class="account-menu" role="group" aria-label="Account actions">
              {#if can('create', 'Article')}<a id="create-article" href="/articles/new" onclick={() => menuOpen = false}>Add Article</a>{/if}
              <button id="logout" type="button" onclick={signOut}>Logout</button>
            </div>
          {/if}
        </div>
      {:else}
        <button class="button login-button" name="goToLogin" type="button" onclick={() => goto('/login')}>Login</button>
      {/if}
    </div>
  </header>
  <main id="main-content" class="app-main">{@render children()}</main>
  <footer class="site-footer">
    <a href="https://casl.js.org/" class="footer-brand">c. <strong>CASL</strong></a>
    <span>Good boundaries. Endless possibilities.</span>
    <a href="https://github.com/stalniy/casl-examples">Explore this example ↗</a>
  </footer>
</div>
