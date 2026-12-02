<script lang="ts">
  import { createMongoAbility } from '@casl/ability';
  import { provideAbility } from '@casl/svelte';
  import { onDestroy } from 'svelte';
  import { guestRules, logout, session } from './blog';
  import type { AppAbility } from './blog';
  import ArticleList from './ArticleList.svelte';
  import ArticlePage from './ArticlePage.svelte';
  import Editor from './Editor.svelte';
  import Login from './Login.svelte';

  const { can, update } = provideAbility(createMongoAbility<AppAbility>());
  onDestroy(session.subscribe((value) => update(value?.rules ?? guestRules)));

  let path = $state(window.location.pathname);
  let articleMatch = $derived(/^\/articles\/([^/]+)(\/edit)?\/?$/.exec(path));

  function syncPath() {
    path = window.location.pathname;
  }

  function goTo(pathname: string) {
    window.history.pushState(null, '', pathname);
    syncPath();
    window.scrollTo(0, 0);
  }

  function signOut() {
    logout();
    if (path !== '/') goTo('/');
  }
</script>

<svelte:window onpopstate={syncPath} />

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
        <button name="goToLogin" type="button" onclick={() => goTo('/login')}>Login</button>
      {/if}
    </div>
  </div>
</header>

<main>
  {#key path}
    {#if path === '/'}
      <h1>Articles</h1>
      <p class="intro">Explore how CASL controls who can read, edit, publish, and delete articles.</p>
      <ArticleList onEdit={(id) => goTo(`/articles/${id}/edit`)} />
    {:else if path === '/login'}
      <Login onLogin={() => goTo('/')} />
    {:else if path === '/articles/new'}
      <Editor onSave={() => goTo('/')} />
    {:else if articleMatch?.[2]}
      <Editor id={articleMatch[1]} onSave={() => goTo('/')} />
    {:else if articleMatch}
      <ArticlePage id={articleMatch[1]} />
    {:else}
      <h1>Page not found</h1>
      <a href="/">Back to articles</a>
    {/if}
  {/key}
</main>
