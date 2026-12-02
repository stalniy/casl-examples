<script lang="ts">
  import { useAbility } from '@casl/svelte';
  import { onMount } from 'svelte';
  import type { AppAbility, ArticleSubject } from './ability';
  import { loadArticle } from './articles';
  import { errorMessage } from './http';

  let { id }: { id: string } = $props();
  const { can } = useAbility<AppAbility>();
  let article = $state.raw<ArticleSubject | null>(null);
  let error = $state('');

  onMount(() => {
    loadArticle(id)
      .then((item) => { article = item; })
      .catch((cause) => { error = errorMessage(cause); });
  });
</script>

<svelte:head>
  <title>{article && can('read', article) ? article.title : 'Article'} | CASL Journal</title>
</svelte:head>

<a href="/">← All articles</a>
{#if error}
  <p class="error" role="alert">{error}</p>
{:else if !article}
  <p role="status">Loading article…</p>
{:else if can('read', article)}
  <article class="article-page">
    <h1>{article.title}</h1>
    {#if !article.published}<span class="draft-label">Draft</span>{/if}
    {#if article.createdBy}<p class="byline">{article.createdBy.email}</p>{/if}
    <p class="article-body">{article.body}</p>
  </article>
{:else}
  <p role="alert">You do not have permission to read this article.</p>
{/if}
