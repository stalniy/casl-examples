<script lang="ts">
  import { goto } from '$app/navigation';
  import { errorMessage } from '$lib/services/http';
  import { login } from '$lib/stores/session';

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

<section class="login-page">
  <div class="login-card">
    <div class="page-intro"><span class="eyebrow">YOUR NEXT CHAPTER</span><h1>Welcome back.</h1><p>Sign in to share your perspective and see CASL permissions in action.</p></div>
    <form class="login-form form-panel" onsubmit={submit}>
      <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" bind:value={email} aria-invalid={!!emailError} />{#if emailError}<div class="field-errors" role="alert"><span>{emailError}</span></div>{/if}</div>
      <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" bind:value={password} aria-invalid={!!passwordError} />{#if passwordError}<div class="field-errors" role="alert"><span>{passwordError}</span></div>{/if}</div>
      {#if error}<p class="field-errors" role="alert">{error}</p>{/if}
      <button class="button" type="submit" name="login" disabled={submitting}>Login</button>
    </form>
  </div>
</section>
