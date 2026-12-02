<script lang="ts">
  import { goto } from '$app/navigation';
  import type { AppAbility, ArticleSubject } from '$lib/ability';
  import { deleteArticle, listArticles } from '$lib/articles';
  import { errorMessage } from '$lib/http';
  import { session } from '$lib/session';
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

  onMount(() => {
    listArticles()
      .then((items) => { articles = items; })
      .catch((error) => { loadError = errorMessage(error); })
      .finally(() => { loading = false; });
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

<h1>Articles</h1>
<p class="intro">Explore how CASL controls who can read, edit, publish, and delete articles.</p>

{#if loading}
  <p role="status">Loading articles…</p>
{:else if loadError}
  <p role="alert">{loadError}</p>
{:else if !visibleArticles.length}
  <p>No articles yet.</p>
{:else}
  <section class="article-grid" aria-label="Article list">
    {#each visibleArticles as article (article.id)}
      {@const id = encodeURIComponent(article.id)}
      <article class="article" class:own={article.author === $session?.userId} class:draft={!article.published}>
        {#if !article.published}<span class="draft-label">Draft</span>{/if}
        <h3><a class="article-title" href="/articles/{id}">{article.title}</a></h3>
        {#if article.createdBy}<p class="byline">{article.createdBy.email}</p>{/if}
        <p class="excerpt">{article.body}</p>
        <div class="article-actions">
          {#if can('update', article)}
            <button class="secondary" type="button" name="edit" onclick={() => goto(`/articles/${id}/edit`)}>Edit</button>
          {/if}
          {#if can('delete', article)}
            <button type="button" class="secondary" name="delete" onclick={() => confirmDelete(article)}>Delete</button>
          {/if}
        </div>
      </article>
    {/each}
  </section>
{/if}

<dialog
  bind:this={dialog}
  aria-labelledby="delete-title"
  onclose={() => { selected = null; }}
  oncancel={(event) => { if (deleting) event.preventDefault(); }}
>
  <h2 id="delete-title">Delete article?</h2>
  <p>“{selected?.title}” will be permanently deleted.</p>
  {#if deleteError}<p class="error" role="alert">{deleteError}</p>{/if}
  <div class="form-actions">
    <button class="secondary" type="button" name="reject" disabled={deleting} onclick={() => dialog.close()}>Cancel</button>
    <button class="danger" type="button" name="confirm" disabled={deleting} onclick={removeArticle}>Delete</button>
  </div>
</dialog>
