<script lang="ts">
  import { goto } from '$app/navigation';
  import type { AppAbility, ArticleSubject } from '$lib/services/ability';
  import { deleteArticle, listArticles } from '$lib/services/articles';
  import { formatDate } from '$lib/utils/date';
  import { errorMessage } from '$lib/services/http';
  import { session } from '$lib/stores/session';
  import { useAbility } from '@casl/svelte';
  import { onMount } from 'svelte';

  const { can } = useAbility<AppAbility>();
  let articles = $state.raw<ArticleSubject[]>([]);
  let visibleArticles = $derived(articles.filter((article) => can('read', article)));
  let loading = $state(true);
  let loadError = $state('');
  let deleteError = $state('');
  let selected = $state.raw<ArticleSubject | null>(null);
  let deleting = $state(false);
  let dialog: HTMLDialogElement;

  function shorten(value = '') {
    return value.length > 250 ? `${value.slice(0, 200)}...` : value;
  }

  async function loadArticles() {
    try {
      articles = await listArticles();
    } catch (error) {
      loadError = errorMessage(error);
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    void loadArticles();
  });

  function confirmDelete(article: ArticleSubject) {
    selected = article;
    deleteError = '';
    dialog.showModal();
  }

  async function removeArticle() {
    if (!selected || !can('delete', selected) || deleting) return;
    const { id } = selected;
    deleting = true;
    try {
      await deleteArticle(id);
      articles = articles.filter((article) => article.id !== id);
      dialog.close();
    } catch (error) {
      deleteError = errorMessage(error);
    } finally {
      deleting = false;
    }
  }
</script>

<svelte:head><title>CASL Journal</title></svelte:head>

<div class="home-page">
  <section class="hero">
    <div class="hero-copy">
      <span class="eyebrow"><span class="status-dot"></span> THE CASL JOURNAL</span>
      <h1>Great apps start<br />with <em>clear permissions.</em></h1>
      <p>Ideas, patterns, and practical guides for building authorization that grows with your JavaScript application.</p>
      <div class="hero-actions">
        <a class="primary-link" href="#latest">Explore the journal <span aria-hidden="true">↗</span></a>
        <a class="text-link" href="https://casl.js.org/">Meet CASL <span aria-hidden="true">→</span></a>
      </div>
      <div class="hero-note"><span aria-hidden="true">✳</span> Small rules. Powerful possibilities.</div>
    </div>
    <div class="code-scene">
      <div class="code-window">
        <div class="code-toolbar"><span class="window-dots" aria-hidden="true">● ● ●</span><span>permissions.ts</span><span>JS</span></div>
        <div class="code-caption">A LITTLE CODE. A LOT OF CONTROL.</div>
        <pre><code><span class="code-purple">const</span> {'{ can, build }'} = new <span class="code-green">AbilityBuilder</span>(<br />  createMongoAbility<br />);<br /><br /><span class="code-muted">// Let your rules do the talking.</span><br />can(<span class="code-peach">'read'</span>, <span class="code-peach">'Article'</span>);<br />can(<span class="code-peach">'update'</span>, <span class="code-peach">'Article'</span>, {'{'}<br />  authorId: <span class="code-green">user.id</span><br />{'}'});<br /><br /><span class="code-purple">const</span> ability = build();</code></pre>
        <div class="code-result"><span class="status-dot"></span> Your app. Your rules. <span aria-hidden="true">✓</span></div>
      </div>
      <div class="code-sticker"><span aria-hidden="true">✳</span> Permission to build better.</div>
    </div>
  </section>
  <div class="principles"><span>POWERED BY CASL.js</span><p>Expressive rules <b>·</b> Shared across your stack <b>·</b> Built for JavaScript &amp; TypeScript</p><a href="https://github.com/stalniy/casl">Explore on GitHub ↗</a></div>
  <section id="latest" class="journal-section" aria-labelledby="journal-heading">
    <div class="section-heading"><div><span class="eyebrow">THE AUTHORIZATION NOTEBOOK</span><h2 id="journal-heading">Fresh perspectives.</h2></div><p>Less guesswork. More good decisions.</p></div>
    {#if loading}
      <div class="articles-loading" role="status">Loading the journal…</div>
    {:else if loadError}
      <div class="empty-journal" role="alert"><h3>The journal couldn’t load.</h3><p>Please refresh to try again.</p></div>
    {:else if !visibleArticles.length}
      <div class="empty-journal"><h3>A new chapter starts here.</h3><p>There are no articles to read yet. Check back soon for ideas on CASL and authorization.</p></div>
    {:else}
      <div class="article-grid" aria-label="Article list">
        {#each visibleArticles as article, index (article.id)}
          {@const id = encodeURIComponent(article.id)}
          <article class="article" class:own={article.author === $session?.userId} class:draft={!article.published}>
            <div class="article-card">
              <div class="article-art article-art-{index % 3}" aria-hidden="true"><span class="art-orbit"></span><span class="art-glyph">{['{ }', '✓', '✳'][index % 3]}</span><span class="art-label">CASL / FIELD NOTES</span><span class="art-number">{String(index + 1).padStart(2, '0')}</span></div>
              <div class="article-category">AUTHORIZATION <span>{article.published ? 'JOURNAL' : 'DRAFT'}</span></div>
              <header class="article-header">
                <span class="author-avatar" aria-hidden="true">{(article.createdBy?.email || 'C')[0].toUpperCase()}</span>
                <div class="article-heading"><h3><a class="article-title" href="/articles/{id}">{article.title}</a></h3><p class="article-byline">{article.createdBy?.email || 'CASL contributor'}{#if article.createdAt} · {formatDate(article.createdAt)}{/if}</p></div>
              </header>
              <div class="article-excerpt"><p>{shorten(article.body)}</p></div>
              <div class="article-actions">
                {#if can('update', article)}<button class="icon-button" type="button" name="edit" aria-label="Edit {article.title}" onclick={() => goto(`/articles/${id}/edit`)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 3 5 5-12 12H4v-5L16 3Zm-2 3 5 5M4 20l5-1" /></svg></button>{/if}
                {#if can('delete', article)}<button class="icon-button" type="button" name="delete" aria-label="Delete {article.title}" onclick={() => confirmDelete(article)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" /></svg></button>{/if}
                <a class="read-link" href="/articles/{id}">Read article <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>
  <aside class="casl-banner"><span class="banner-symbol" aria-hidden="true">✳</span><div><span class="eyebrow">BUILD WITH CONFIDENCE</span><h2>Make authorization your superpower.</h2><p>Discover CASL, the isomorphic authorization library for JavaScript.</p></div><a class="primary-link" href="https://casl.js.org/">Get started with CASL ↗</a></aside>
</div>

<dialog bind:this={dialog} class="confirm-dialog" aria-labelledby="delete-title" onclose={() => { selected = null; }} oncancel={(event) => { if (deleting) event.preventDefault(); }}>
  <header class="dialog-header"><h2 id="delete-title">Delete Article</h2></header>
  <div class="dialog-body"><p>Are you sure you want to delete "{selected?.title}"?</p>{#if deleteError}<p class="field-errors" role="alert">{deleteError}</p>{/if}</div>
  <footer class="dialog-actions"><button class="button button-muted" type="button" name="reject" disabled={deleting} onclick={() => dialog.close()}>No</button><button class="button button-danger" type="button" name="confirm" disabled={deleting} onclick={removeArticle}>Delete</button></footer>
</dialog>
