import { reactive, ref } from 'vue'
import { ticketService } from '@/services/ticketService'

function extractError(err) {
  const errors = err.response?.data?.errors
  if (errors) {
    const firstKey = Object.keys(errors)[0]
    if (firstKey && Array.isArray(errors[firstKey])) {
      return errors[firstKey][0]
    }
  }
  return err.response?.data?.message || err.message || 'Request failed. Please try again.'
}

export function useTickets() {
  const tickets = ref([])
  const loading = ref(false)
  const submitting = ref(false)
  const error = ref('')
  const successMessage = ref('')

  const filters = reactive({
    search: '',
    status: '',
    priority: '',
  })

  async function fetchTickets() {
    loading.value = true
    error.value = ''
    try {
      const result = await ticketService.list(filters)
      tickets.value = Array.isArray(result.data) ? result.data : []
    } catch (err) {
      error.value = extractError(err)
    } finally {
      loading.value = false
    }
  }

  async function createTicket(payload) {
    submitting.value = true
    error.value = ''
    successMessage.value = ''
    try {
      const result = await ticketService.create(payload)
      if (result.data) {
        tickets.value.unshift(result.data)
      }
      successMessage.value = result.message || 'Ticket created and AI response generated.'
      return result.data
    } catch (err) {
      error.value = extractError(err)
      return null
    } finally {
      submitting.value = false
    }
  }

  async function updateTicket(ticketId, payload) {
    error.value = ''
    try {
      const result = await ticketService.update(ticketId, payload)
      const index = tickets.value.findIndex((item) => item.id === ticketId)
      if (index !== -1 && result.data) {
        tickets.value[index] = result.data
      }
      return result.data
    } catch (err) {
      error.value = extractError(err)
      return null
    }
  }

  async function deleteTicket(ticketId) {
    error.value = ''
    try {
      await ticketService.remove(ticketId)
      tickets.value = tickets.value.filter((item) => item.id !== ticketId)
      return true
    } catch (err) {
      error.value = extractError(err)
      return false
    }
  }

  return {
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
  }
}
