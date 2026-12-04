<script lang="ts">
  import { useAbility } from '@casl/svelte';
  import { onMount } from 'svelte';
  import type { AppAbility, ArticleSubject } from './ability';
  import { loadArticle } from './articles';
  import { formatDate } from './date';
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

<svelte:head><title>{article && can('read', article) ? article.title : 'Article'} | CASL Journal</title></svelte:head>

<section class="reading-page">
  <a href="/" class="text-link">← Back to the journal</a>
  {#if error}
    <p class="error" role="alert">{error}</p>
  {:else if !article}
    <p role="status">Loading article…</p>
  {:else if can('read', article)}
    <article>
      <header class="reading-header"><span class="eyebrow">AUTHORIZATION / {article.published ? 'JOURNAL' : 'DRAFT'}</span><h1>{article.title}</h1><p>{article.createdBy?.email || 'CASL contributor'}{#if article.createdAt} · {formatDate(article.createdAt)}{/if}</p></header>
      <p class="article-body">{article.body}</p>
    </article>
    <aside class="reading-note">Thoughtful permissions start with expressive rules. <a href="https://casl.js.org/">Build with CASL ↗</a></aside>
  {:else}
    <p role="alert">You do not have permission to read this article.</p>
  {/if}
</section>
