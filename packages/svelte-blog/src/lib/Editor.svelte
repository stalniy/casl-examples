<script lang="ts">
  import { goto } from '$app/navigation';
  import { useAbility } from '@casl/svelte';
  import { onMount } from 'svelte';
  import type { AppAbility, ArticleSubject } from './ability';
  import { loadArticle, saveArticle } from './articles';
  import { errorMessage } from './http';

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

<h1>{id ? 'Edit article' : 'New article'}</h1>
{#if loading}
  <p role="status">Loading article…</p>
{:else if loadError}
  <p class="error" role="alert">{loadError}</p>
  <a href="/">Back to articles</a>
{:else if !canSave}
  <p class="error" role="alert">{saveError || 'You do not have permission to save this article.'}</p>
  <a href="/">Back to articles</a>
{:else}
  <form class="form-panel" onsubmit={submit}>
    <div class="field">
      <label for="title">Title</label>
      <input id="title" name="title" bind:value={title} aria-invalid={!!titleError} />
      {#if titleError}<p class="field-errors" role="alert">{titleError}</p>{/if}
    </div>
    <div class="field">
      <label for="content">Content</label>
      <textarea id="content" name="content" rows="12" bind:value={body} aria-invalid={!!bodyError}></textarea>
      {#if bodyError}<p class="field-errors" role="alert">{bodyError}</p>{/if}
    </div>
    {#if canPublish}
      <label class="publish-toggle"><input type="checkbox" name="published" bind:checked={published} /> Publish now</label>
    {/if}
    {#if saveError}<p class="error" role="alert">{saveError}</p>{/if}
    <div class="form-actions">
      <a class="button secondary" href="/">Back to articles</a>
      <button type="submit" name="save" disabled={saving}>Save</button>
    </div>
  </form>
{/if}
