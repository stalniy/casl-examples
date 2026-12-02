<script lang="ts">
  import Editor from '$lib/Editor.svelte';
  import type { PageProps } from './$types';

  let { params }: PageProps = $props();
</script>

{#key params.id}
  <Editor id={params.id} />
{/key}
