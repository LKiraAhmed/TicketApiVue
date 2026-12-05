import apiClient from './api'

export const ticketService = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined),
    )
    const { data } = await apiClient.get('/tickets', { params: cleanParams })
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post('/tickets', payload)
    return data
  },

  async update(ticketId, payload) {
    const { data } = await apiClient.patch(`/tickets/${ticketId}`, payload)
    return data
  },

  async respond(ticketId, payload) {
    const { data } = await apiClient.post(`/tickets/${ticketId}/respond`, payload)
    return data
  },

  async remove(ticketId) {
    const { data } = await apiClient.delete(`/tickets/${ticketId}`)
    return data
  },
}
