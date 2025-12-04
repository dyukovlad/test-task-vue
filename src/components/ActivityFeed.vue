<template>
  <v-card>
    <v-card-title class="text-h6">Лента активности</v-card-title>
    <v-list lines="three" class="overflow-y-auto" max-height="500">
      <v-list-item v-for="activity in activities" :key="activity.id">
        <template v-slot:prepend>
          <v-icon 
            :color="getActivityIconColor(activity.action)"
            :icon="getActivityIcon(activity.action)"
          />
        </template>

        <v-list-item-title>
          <span :class="'text-' + getActivityActionColor(activity.action)">
            {{ getActivityActionText(activity.action) }}
          </span>
          задачу "{{ activity.taskTitle }}"
        </v-list-item-title>
        
        <v-list-item-subtitle>
          {{ formatDate(activity.timestamp) }}
        </v-list-item-subtitle>
      </v-list-item>
      
      <v-list-item v-if="activities.length === 0">
        <v-list-item-title>Нет активности</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-card>
</template>

<script setup lang="ts">
import type { ActivityEvent } from '@/types'

interface Props {
  activities: ActivityEvent[];
}

defineProps<Props>()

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

const getActivityIcon = (action: ActivityEvent['action']) => {
  switch (action) {
    case 'create': return 'mdi-plus-circle'
    case 'delete': return 'mdi-delete'
    case 'toggle': return 'mdi-checkbox-marked-circle'
    default: return 'mdi-information'
  }
}

const getActivityIconColor = (action: ActivityEvent['action']) => {
  switch (action) {
    case 'create': return 'success'
    case 'delete': return 'error'
    case 'toggle': return 'primary'
    default: return 'grey'
  }
}

const getActivityActionText = (action: ActivityEvent['action']) => {
  switch (action) {
    case 'create': return 'Создал(а)'
    case 'delete': return 'Удалил(а)'
    case 'toggle': return 'Изменил(а)'
    default: return 'Выполнил(а)'
  }
}

const getActivityActionColor = (action: ActivityEvent['action']) => {
  switch (action) {
    case 'create': return 'success'
    case 'delete': return 'error'
    case 'toggle': return 'primary'
    default: return 'grey'
  }
}
</script>