<template>
  <v-list lines="two" class="elevation-1 rounded">
    <v-list-item v-for="task in tasks" :key="task.id">
      <template v-slot:prepend>
        <v-checkbox
          :model-value="task.completed"
          @update:model-value="toggleTask(task.id)"
          density="comfortable"
        />
      </template>

      <v-list-item-title
        :class="{ 'text-decoration-line-through text-grey': task.completed }"
        class="font-weight-medium"
      >
        {{ task.title }}
      </v-list-item-title>
      <v-list-item-subtitle>
        Создано: {{ formatDate(task.createdAt) }}
        | Обновлено: {{ formatDate(task.updatedAt) }}
        <span v-if="task.completed">
          | Завершено: {{ formatDate(task.completedAt) }}
        </span>
      </v-list-item-subtitle>

      <template v-slot:append>
        <div v-if="pendingDeletions.has(task.id)" class="deletion-pending">
          <v-chip color="error" size="small" class="mr-2">
            Удаление через {{ deletionTimers[task.id]?.timeLeft || 10 }}
          </v-chip>
          <v-btn
            @click="cancelDeletion(task.id)"
            variant="text"
            color="warning"
            size="small"
          >
            Отмена
          </v-btn>
        </div>
        <v-btn
          v-else
          icon
          @click="startDeletion(task.id)"
          variant="text"
          color="error"
          size="small"
        >
          <v-icon>mdi-delete</v-icon>
        </v-btn>
      </template>
    </v-list-item>
  </v-list>
</template>

<script setup lang="ts">
import type { Task, DeletionTimer } from '@/types'

interface Props {
  tasks: Task[];
  pendingDeletions: Set<number>;
  deletionTimers: Record<number, DeletionTimer>;
}

interface Emits {
  (e: 'toggle:task', id: number): void;
  (e: 'start:deletion', id: number): void;
  (e: 'cancel:deletion', id: number): void;
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const formatDate = (date: Date | null) => {
  if (!date) return '—'
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date))
}

const toggleTask = (id: number) => {
  emit('toggle:task', id)
}

const startDeletion = (id: number) => {
  emit('start:deletion', id)
}

const cancelDeletion = (id: number) => {
  emit('cancel:deletion', id)
}
</script>

<style scoped>
.deletion-pending {
  display: flex;
  align-items: center;
}

.text-decoration-line-through {
  text-decoration: line-through;
}
</style>