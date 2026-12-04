<script lang="ts">
  import { goto } from '$app/navigation';
  import { useAbility } from '@casl/svelte';
  import { onMount } from 'svelte';
  import type { AppAbility, ArticleSubject } from '../services/ability';
  import { loadArticle, saveArticle } from '../services/articles';
  import { errorMessage } from '../services/http';

  let { id }: { id?: string } = $props();
  const { can } = useAbility<AppAbility>();
  let original = $state.raw<ArticleSubject | null>(null);
  let title = $state('');
  let body = $state('');
  let published = $state(false);
  let loading = $state(true);
  let saving = $state(false);
  let loadError = $state('');
  let saveError = $state('');
  let titleError = $state('');
  let bodyError = $state('');

  let canSave = $derived(id
    ? original !== null && can('update', original)
    : can('create', 'Article'));
  let canPublish = $derived(can('publish', original ?? 'Article'));

  onMount(async () => {
    try {
      if (id) {
        original = await loadArticle(id);
        ({ title, body, published } = original);
      }
    } catch (error) {
      loadError = errorMessage(error);
    } finally {
      loading = false;
    }
  });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!canSave || saving) return;

    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    titleError = trimmedTitle.length > 250 ? 'Use at most 250 characters.' : '';
    if (!trimmedTitle) titleError = 'Enter a title.';
    bodyError = trimmedBody ? '' : 'Enter some content.';
    saveError = '';
    if (titleError || bodyError) return;

    saving = true;
    try {
      await saveArticle({
        title: trimmedTitle,
        body: trimmedBody,
        ...(canPublish ? { published } : {}),
      }, id);
      await goto('/');
    } catch (error) {
      saveError = errorMessage(error);
    } finally {
      saving = false;
    }
  }
</script>

<svelte:head><title>{id ? 'Edit article' : 'New article'} | CASL Journal</title></svelte:head>

<section class="editor-page">
  <div class="page-intro"><span class="eyebrow">THE AUTHOR’S DESK</span><h1>{id ? 'Refine your perspective.' : 'Share what you know.'}</h1><p>A practical idea today could be someone’s breakthrough tomorrow.</p></div>
  {#if loading}
    <p role="status">Loading article…</p>
  {:else if loadError}
    <p class="field-errors" role="alert">{loadError}</p><a href="/">Back to articles</a>
  {:else if !canSave}
    <p class="field-errors" role="alert">{saveError || 'You do not have permission to save this article.'}</p><a href="/">Back to articles</a>
  {:else}
    <form class="editor-form form-panel" onsubmit={submit}>
      <div class="field"><label for="title">Title</label><input id="title" name="title" bind:value={title} aria-invalid={!!titleError} />{#if titleError}<div class="field-errors" role="alert"><span>{titleError}</span></div>{/if}</div>
      <div class="field"><label for="content">Content</label><textarea id="content" name="content" rows="12" bind:value={body} aria-invalid={!!bodyError}></textarea>{#if bodyError}<div class="field-errors" role="alert"><span>{bodyError}</span></div>{/if}</div>
      {#if canPublish}<label class="toggle"><input type="checkbox" name="published" bind:checked={published} /><span>Publish now</span></label>{/if}
      {#if saveError}<p class="field-errors" role="alert">{saveError}</p>{/if}
      <div class="editor-actions"><a class="button-link button-secondary" href="/">Back to articles</a><button class="button" type="submit" name="save" disabled={saving}>Save</button></div>
    </form>
  {/if}
</section>
