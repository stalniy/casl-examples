<script lang="ts">
  import { onMount } from 'svelte';
  import { ability, errorMessage, loadArticle } from './blog';
  import type { ArticleSubject } from './blog';

  let { id }: { id: string } = $props();
  let article = $state.raw<ArticleSubject | null>(null);
  let error = $state('');

  onMount(() => {
    loadArticle(id)
      .then((item) => { article = item; })
      .catch((cause) => { error = errorMessage(cause); });
  });
</script>

<svelte:head>
  <title>{article && $ability.can('read', article) ? article.title : 'Article'} | CASL Journal</title>
</svelte:head>

<a href="/">← All articles</a>
{#if error}
  <p class="error" role="alert">{error}</p>
{:else if !article}
  <p role="status">Loading article…</p>
{:else if $ability.can('read', article)}
  <article class="article-page">
    <h1>{article.title}</h1>
    {#if !article.published}<span class="draft-label">Draft</span>{/if}
    {#if article.createdBy}<p class="byline">{article.createdBy.email}</p>{/if}
    <p class="article-body">{article.body}</p>
  </article>
{:else}
  <p role="alert">You do not have permission to read this article.</p>
{/if}
