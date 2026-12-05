<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const { login, register, loading, error } = useAuth()

const mode = ref('login')
const form = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
})

async function handleSubmit() {
  const ok =
    mode.value === 'login'
      ? await login({ email: form.email, password: form.password })
      : await register({
          name: form.name,
          email: form.email,
          password: form.password,
          password_confirmation: form.password_confirmation,
        })

  if (ok) {
    router.push({ name: 'tickets' })
  }
}

function switchMode(nextMode) {
  mode.value = nextMode
  error.value = ''
}
</script>

<template>
  <main class="auth-shell">
    <section class="auth-card">
      <header class="auth-header">
        <span class="badge">TicketApi · Vue 3 + Laravel 12</span>
        <h1>{{ mode === 'login' ? 'Sign in to Support Desk' : 'Create Support Agent Account' }}</h1>
        <p>AI-assisted ticket resolution with Sanctum authentication.</p>
      </header>

      <div class="tab-row">
        <button type="button" :class="{ active: mode === 'login' }" @click="switchMode('login')">
          Sign In
        </button>
        <button type="button" :class="{ active: mode === 'register' }" @click="switchMode('register')">
          Register
        </button>
      </div>

      <p v-if="error" class="alert-error">{{ error }}</p>

      <form class="auth-form" @submit.prevent="handleSubmit">
        <label v-if="mode === 'register'" class="field">
          <span>Full Name</span>
          <input v-model.trim="form.name" type="text" required minlength="2" placeholder="Ahmed Attia" />
        </label>

        <label class="field">
          <span>Email Address</span>
          <input v-model.trim="form.email" type="email" required placeholder="agent@company.com" />
        </label>

        <label class="field">
          <span>Password</span>
          <input v-model="form.password" type="password" required minlength="8" placeholder="Minimum 8 chars + numbers" />
        </label>

        <label v-if="mode === 'register'" class="field">
          <span>Confirm Password</span>
          <input v-model="form.password_confirmation" type="password" required minlength="8" placeholder="Repeat password" />
        </label>

        <button class="btn-primary" type="submit" :disabled="loading">
          {{ loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account' }}
        </button>
      </form>
    </section>
  </main>
</template>

<style scoped>
.auth-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.auth-card {
  width: 100%;
  max-width: 440px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
}

.auth-header h1 {
  margin: 12px 0 4px;
  font-size: 1.45rem;
}

.auth-header p {
  margin: 0 0 20px;
  color: var(--muted);
  font-size: 0.92rem;
}

.badge {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  color: #93c5fd;
  background: rgba(59, 130, 246, 0.15);
  border: 1px solid rgba(59, 130, 246, 0.35);
  padding: 4px 10px;
  border-radius: 999px;
}

.tab-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  background: var(--bg);
  padding: 4px;
  border-radius: 10px;
  margin-bottom: 18px;
}

.tab-row button {
  background: transparent;
  border: none;
  color: var(--muted);
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.tab-row button.active {
  background: var(--surface-alt);
  color: var(--text);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.88rem;
  color: var(--muted);
}

.field input {
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--text);
  padding: 10px 12px;
  border-radius: 8px;
}

.field input:focus {
  outline: none;
  border-color: var(--primary);
}

.btn-primary {
  margin-top: 6px;
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 11px 16px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-hover);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.alert-error {
  margin: 0 0 14px;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #fecaca;
  font-size: 0.88rem;
}
</style>
