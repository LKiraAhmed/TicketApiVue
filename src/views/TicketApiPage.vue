<script setup>
import { onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useTickets } from '@/composables/useTickets'

const router = useRouter()
const { user, hydrate, logout } = useAuth()
const {
  tickets,
  filters,
  loading,
  submitting,
  error,
  successMessage,
  fetchTickets,
  createTicket,
  updateTicket,
  deleteTicket,
} = useTickets()

const form = reactive({
  customer_id: '',
  subject: '',
  description: '',
  instruction: '',
  priority: 'medium',
  time: '',
})

onMounted(async () => {
  await hydrate()
  await fetchTickets()
})

async function handleCreate() {
  const payload = {
    customer_id: Number(form.customer_id),
    subject: form.subject,
    description: form.description,
    instruction: form.instruction || null,
    priority: form.priority,
    time: form.time || null,
  }

  const created = await createTicket(payload)
  if (created) {
    form.customer_id = ''
    form.subject = ''
    form.description = ''
    form.instruction = ''
    form.priority = 'medium'
    form.time = ''
  }
}

async function handleResolve(ticket) {
  await updateTicket(ticket.id, { status: 'resolved' })
}

async function handleRate(ticket, rating) {
  await updateTicket(ticket.id, { rating })
}

async function handleDelete(ticketId) {
  await deleteTicket(ticketId)
}

async function handleLogout() {
  await logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="dashboard">
    <header class="topbar">
      <div>
        <h1>AI Support Ticket Desk</h1>
        <p class="subtitle">Laravel 12 SOLID API · Vue 3 Composition API</p>
      </div>
      <div class="topbar-actions">
        <span v-if="user" class="user-pill">{{ user.name }} ({{ user.role }})</span>
        <button type="button" class="btn-outline" @click="handleLogout">Logout</button>
      </div>
    </header>

    <main class="grid">
      <section class="card">
        <h2>New Support Ticket</h2>

        <p v-if="error" class="alert alert-error">{{ error }}</p>
        <p v-if="successMessage" class="alert alert-success">{{ successMessage }}</p>

        <form class="ticket-form" @submit.prevent="handleCreate">
          <div class="row">
            <label class="field">
              <span>Customer ID</span>
              <input v-model="form.customer_id" type="number" min="1" required placeholder="e.g. 101" />
            </label>

            <label class="field">
              <span>Priority</span>
              <select v-model="form.priority">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>
          </div>

          <label class="field">
            <span>Subject</span>
            <input v-model.trim="form.subject" type="text" required minlength="3" placeholder="Payment webhook timeout" />
          </label>

          <label class="field">
            <span>Issue Description</span>
            <textarea
              v-model.trim="form.description"
              rows="4"
              required
              minlength="5"
              placeholder="Describe the customer issue in detail..."
            />
          </label>

          <label class="field">
            <span>AI Guidance / Instruction (optional)</span>
            <input
              v-model.trim="form.instruction"
              type="text"
              placeholder="e.g. Reply with concise troubleshooting steps"
            />
          </label>

          <label class="field">
            <span>Incident Timestamp (optional)</span>
            <input v-model="form.time" type="datetime-local" />
          </label>

          <button type="submit" class="btn-primary" :disabled="submitting">
            {{ submitting ? 'Generating AI Resolution...' : 'Create Ticket & Generate AI Response' }}
          </button>
        </form>
      </section>

      <section class="card">
        <div class="list-header">
          <h2>Tickets ({{ tickets.length }})</h2>
          <div class="filters">
            <input
              v-model.trim="filters.search"
              type="search"
              placeholder="Search subject..."
              @keyup.enter="fetchTickets"
            />
            <select v-model="filters.status" @change="fetchTickets">
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <select v-model="filters.priority" @change="fetchTickets">
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <button type="button" class="btn-outline" @click="fetchTickets">Refresh</button>
          </div>
        </div>

        <p v-if="loading" class="muted">Loading tickets...</p>
        <p v-else-if="tickets.length === 0" class="muted">No tickets yet. Submit your first ticket on the left.</p>

        <div v-else class="ticket-list">
          <article v-for="ticket in tickets" :key="ticket.id" class="ticket-item">
            <div class="ticket-top">
              <div>
                <strong>#{{ ticket.id }} · {{ ticket.subject }}</strong>
                <span class="meta">Customer #{{ ticket.customer_id }}</span>
              </div>
              <div class="badges">
                <span class="pill" :class="`priority-${ticket.priority}`">{{ ticket.priority }}</span>
                <span class="pill" :class="`status-${ticket.status}`">{{ ticket.status }}</span>
              </div>
            </div>

            <p class="desc">{{ ticket.description }}</p>

            <div class="ai-box">
              <span class="ai-label">AI Resolution</span>
              <p>{{ ticket.ai_response }}</p>
            </div>

            <div class="ticket-footer">
              <div class="rating">
                <span>Rate:</span>
                <button
                  v-for="star in 5"
                  :key="star"
                  type="button"
                  class="star-btn"
                  :class="{ filled: (ticket.rating || 0) >= star }"
                  @click="handleRate(ticket, star)"
                >
                  ★
                </button>
              </div>
              <div class="actions">
                <button
                  v-if="ticket.status !== 'resolved'"
                  type="button"
                  class="btn-sm btn-success"
                  @click="handleResolve(ticket)"
                >
                  Mark Resolved
                </button>
                <button type="button" class="btn-sm btn-danger" @click="handleDelete(ticket.id)">Delete</button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.dashboard {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px;
}

.topbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.topbar h1 {
  margin: 0;
  font-size: 1.55rem;
}

.subtitle {
  margin: 2px 0 0;
  color: var(--muted);
  font-size: 0.9rem;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-pill {
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--surface-alt);
  border: 1px solid var(--border);
  font-size: 0.85rem;
}

.grid {
  display: grid;
  grid-template-columns: minmax(320px, 420px) 1fr;
  gap: 20px;
  align-items: start;
}

@media (max-width: 960px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 20px;
}

.card h2 {
  margin: 0 0 16px;
  font-size: 1.15rem;
}

.ticket-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 0.85rem;
  color: var(--muted);
}

.field input,
.field select,
.field textarea,
.filters input,
.filters select {
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--text);
  padding: 9px 11px;
  border-radius: 8px;
}

.btn-primary {
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 11px 14px;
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

.btn-outline {
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
}

.list-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.list-header h2 {
  margin: 0;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ticket-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ticket-item {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px;
}

.ticket-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

.meta {
  display: block;
  font-size: 0.8rem;
  color: var(--muted);
}

.badges {
  display: flex;
  gap: 6px;
}

.pill {
  font-size: 0.72rem;
  text-transform: uppercase;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--surface-alt);
}

.priority-urgent,
.priority-high {
  color: #fca5a5;
}

.status-resolved {
  color: #6ee7b7;
}

.desc {
  margin: 10px 0;
  color: #cbd5e1;
  font-size: 0.92rem;
}

.ai-box {
  background: rgba(59, 130, 246, 0.1);
  border-left: 3px solid var(--primary);
  padding: 10px 12px;
  border-radius: 6px;
  margin-bottom: 12px;
}

.ai-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #93c5fd;
}

.ai-box p {
  margin: 4px 0 0;
  font-size: 0.88rem;
  white-space: pre-line;
}

.ticket-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.rating {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.85rem;
  color: var(--muted);
}

.star-btn {
  background: none;
  border: none;
  color: #475569;
  cursor: pointer;
  font-size: 1rem;
  padding: 0 2px;
}

.star-btn.filled {
  color: var(--warning);
}

.actions {
  display: flex;
  gap: 8px;
}

.btn-sm {
  border: none;
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-success {
  background: rgba(16, 185, 129, 0.2);
  color: #6ee7b7;
}

.btn-danger {
  background: rgba(239, 68, 68, 0.2);
  color: #fca5a5;
}

.alert {
  margin: 0 0 12px;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.88rem;
}

.alert-error {
  background: rgba(239, 68, 68, 0.15);
  color: #fecaca;
}

.alert-success {
  background: rgba(16, 185, 129, 0.15);
  color: #a7f3d0;
}

.muted {
  color: var(--muted);
}
</style>
