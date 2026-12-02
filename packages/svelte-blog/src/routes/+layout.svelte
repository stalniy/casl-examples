<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { createAppAbility, guestRules } from '$lib/ability';
  import { logout, session } from '$lib/session';
  import { provideAbility } from '@casl/svelte';
  import { onDestroy } from 'svelte';
  import type { LayoutProps } from './$types';
  import '../style.css';

  let { children }: LayoutProps = $props();
  const { can, update } = provideAbility(createAppAbility());
  onDestroy(session.subscribe((value) => update(value?.rules ?? guestRules)));

  function signOut() {
    logout();
    if (page.url.pathname !== '/') void goto('/');
  }
</script>

<header class="app-header">
  <div class="header-inner">
    <a class="brand" href="/">CASL Journal</a>
    <a href="https://casl.js.org/">CASL docs</a>
    <div class="header-actions">
      {#if $session}
        <span id="user-email">{$session.email}</span>
        {#if can('create', 'Article')}
          <a class="button" id="create-article" href="/articles/new">Add article</a>
        {/if}
        <button class="secondary" id="logout" type="button" onclick={signOut}>Logout</button>
      {:else}
        <button name="goToLogin" type="button" onclick={() => goto('/login')}>Login</button>
      {/if}
    </div>
  </div>
</header>

<main>
  {@render children()}
</main>
