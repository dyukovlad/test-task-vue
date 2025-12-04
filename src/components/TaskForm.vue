<template>
  <v-form @submit.prevent="submitTask" class="mb-6">
    <v-text-field
      v-model="taskTitle"
      label="Новая задача"
      :rules="[value => !!value || 'Введите текст задачи']"
      variant="outlined"
      density="comfortable"
      @keyup.enter="submitTask"
    />
    <v-btn type="submit" color="primary" class="mt-2">Добавить</v-btn>
  </v-form>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Emits {
  (e: 'add:task', title: string): void;
}

const emit = defineEmits<Emits>()

const taskTitle = ref('')

const submitTask = () => {
  if (taskTitle.value.trim()) {
    emit('add:task', taskTitle.value.trim())
    taskTitle.value = ''
  }
}
</script>