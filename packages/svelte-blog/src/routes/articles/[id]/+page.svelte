<script lang="ts">
  import ArticlePage from '$lib/components/ArticlePage.svelte';
  import type { PageProps } from './$types';

  let { params }: PageProps = $props();
</script>

{#key params.id}
  <ArticlePage id={params.id} />
{/key}
