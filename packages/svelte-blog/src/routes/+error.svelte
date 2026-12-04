<script lang="ts">
  import { page } from '$app/state';
</script>

<svelte:head><title>{page.status === 404 ? 'Page not found' : 'Error'} | CASL Journal</title></svelte:head>

<h1>{page.status === 404 ? 'Page not found' : page.error?.message}</h1>
<a href="/">Back to articles</a>
