<template>
  <div class="form-container">
    <div class="form-header">
      <div class="input-group">
        <label for="date">Date:</label>
        <input type="date" id="date" name="date" v-model="date" />
      </div>
      <div class="input-group">
        <label for="time">Time:</label>
        <input type="time" id="time" name="time" v-model="time" />
      </div>
      <div class="input-group">
        <label for="subject">Subject:</label>
        <input type="text" id="subject" name="subject" v-model="subject" />
      </div>
      <div class="input-group">
        <label for="customer_id">Customer ID:</label>
        <input type="text" id="customer_id" name="customer_id" v-model="customerId" />
      </div>
      <div class="input-group">
        <label for="text">Text (Description):</label>
        <input type="text" id="text" name="description" v-model="text" />
      </div>
      <button class="fetch-button" @click="fetchData">Fetch Data and Send to OpenAI</button>
    </div>

    <div class="response-section" v-if="response">
      <p><strong>ID:</strong> {{ response.id }}</p>
      <p><strong>Customer ID:</strong> {{ response.customerId }}</p>
      <p><strong>Subject:</strong> {{ response.subject }}</p>
      <p><strong>Description:</strong> {{ response.description }}</p>
    </div>

    <div class="response-footer">
      <div class="input-group">
        <label for="instruction">Instruction for OpenAI:</label>
        <input type="text" id="instruction" v-model="instruction" />
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      text: "",
      date: "",
      time: "",
      customerId: "",
      subject: "",  // Add subject here
      response: null,
      instruction: "",
    };
  },
  mounted() {
    // No login functionality required here
  },
  methods: {
    async fetchData() {
      // Validate required fields before making the request
      if (!this.text || !this.date || !this.time || !this.customerId || !this.subject) {
        console.error("All fields are required.");
        return;
      }
      const dateTime = `${this.date}T${this.time}`;
      try {
        const result = await axios.post("http://127.0.0.1:8000/api/tickets", {
          description: this.text,
          time: dateTime,
          subject: this.subject,  
          customer_id: this.customerId,
        });

        this.response = result.data;
        console.log("Ticket created successfully:", result.data);
      } catch (error) {
        console.error("Error fetching data", error.response?.data || error.message);
      }
    },
  },
};
</script>

<style>
.form-container {
  font-family: Arial, sans-serif;
  padding: 20px;
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 8px;
  max-width: 800px;
  margin: 20px auto;
  box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
  direction: ltr;
}

.form-header {
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  align-items: center;
  justify-content: flex-start;
}

.input-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

input[type="date"],
input[type="time"],
input[type="text"] {
  padding: 10px 15px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 16px;
  width: 250px;
}
</style>
