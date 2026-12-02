<script lang="ts">
  import { goto } from '$app/navigation';
  import { errorMessage } from '$lib/http';
  import { login } from '$lib/session';

  let email = $state('');
  let password = $state('');
  let emailError = $state('');
  let passwordError = $state('');
  let error = $state('');
  let submitting = $state(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (submitting) return;

    emailError = email.trim() ? '' : 'Enter your email address.';
    passwordError = password.trim().length >= 6 ? '' : 'Enter a password of at least six characters.';
    error = '';
    if (emailError || passwordError) return;

    submitting = true;
    try {
      await login(email.trim(), password);
      await goto('/');
    } catch (cause) {
      error = errorMessage(cause);
    } finally {
      submitting = false;
    }
  }
</script>

<svelte:head><title>Login | CASL Journal</title></svelte:head>

<h1>Log in</h1>
<form class="form-panel" onsubmit={submit}>
  <div class="field">
    <label for="email">Email</label>
    <input id="email" name="email" type="email" autocomplete="email" bind:value={email} aria-invalid={!!emailError} />
    {#if emailError}<p class="field-errors" role="alert">{emailError}</p>{/if}
  </div>
  <div class="field">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" bind:value={password} aria-invalid={!!passwordError} />
    {#if passwordError}<p class="field-errors" role="alert">{passwordError}</p>{/if}
  </div>
  {#if error}<p class="error" role="alert">{error}</p>{/if}
  <button type="submit" name="login" disabled={submitting}>Login</button>
</form>
