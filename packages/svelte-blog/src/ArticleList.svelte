<script lang="ts">
  import { useAbility } from '@casl/svelte';
  import { onMount } from 'svelte';
  import { deleteArticle, errorMessage, listArticles, session } from './blog';
  import type { AppAbility, ArticleSubject } from './blog';

  let { onEdit }: { onEdit: (id: string) => void } = $props();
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

{#if loading}
  <p role="status">Loading articles…</p>
{:else if loadError}
  <p role="alert">{loadError}</p>
{:else if !visibleArticles.length}
  <p>No articles yet.</p>
{:else}
  <section class="article-grid" aria-label="Article list">
    {#each visibleArticles as article (article.id)}
      <article class="article" class:own={article.author === $session?.userId} class:draft={!article.published}>
        {#if !article.published}<span class="draft-label">Draft</span>{/if}
        <h3><a class="article-title" href="/articles/{article.id}">{article.title}</a></h3>
        {#if article.createdBy}<p class="byline">{article.createdBy.email}</p>{/if}
        <p class="excerpt">{article.body}</p>
        <div class="article-actions">
          {#if can('update', article)}
            <button class="secondary" type="button" name="edit" onclick={() => onEdit(article.id)}>Edit</button>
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
