<template>
  <v-app>
    <AppHeader />
    
    <v-main>
      <v-container fluid>
        <v-row>
          <v-col cols="12" md="8">
            <v-container>
              <v-row>
                <v-col cols="12">
                  <h1 class="text-h4 mb-4">Мои задачи</h1>
                  
                  <TaskFilters
                    :current-filter="currentFilter"
                    :all-count="tasks.length"
                    :active-count="activeCount"
                    :completed-count="completedCount"
                    @update:filter="updateFilter"
                  />
                  
                  <TaskForm @add:task="addTask" />
                  
                  <TaskList
                    :tasks="filteredTasks"
                    :pending-deletions="pendingDeletions"
                    :deletion-timers="deletionTimers"
                    @toggle:task="toggleTask"
                    @start:deletion="startDeletion"
                    @cancel:deletion="cancelDeletion"
                  />
                  
                  <TaskStats :stats="stats" />
                </v-col>
              </v-row>
            </v-container>
          </v-col>
          
          <v-col cols="12" md="4">
            <ActivityFeed :activities="activities" />
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import TaskFilters from '@/components/TaskFilters.vue'
import TaskForm from '@/components/TaskForm.vue'
import TaskList from '@/components/TaskList.vue'
import TaskStats from '@/components/TaskStats.vue'
import ActivityFeed from '@/components/ActivityFeed.vue'
import type { Task, DeletionTimer, ActivityEvent, TaskFilter } from '@/types'

const tasks = ref<Task[]>([])
const activities = ref<ActivityEvent[]>([])
const currentFilter = ref<TaskFilter>('all')
const pendingDeletions = ref<Set<number>>(new Set())
const deletionTimers = ref<Record<number, DeletionTimer>>({})

// Вычисляемые свойства для подсчета задач
const activeCount = computed(() => tasks.value.filter(t => !t.completed).length)
const completedCount = computed(() => tasks.value.filter(t => t.completed).length)

const filteredTasks = computed(() => {
  switch (currentFilter.value) {
    case 'active':
      return tasks.value.filter(t => !t.completed)
    case 'completed':
      return tasks.value.filter(t => t.completed)
    default:
      return tasks.value
  }
})

const stats = computed(() => {
  const total = tasks.value.length
  const active = activeCount.value
  const completed = completedCount.value
  const percentage = total > 0 ? (completed / total * 100).toFixed(1) : '0'
  return { total, active, completed, percentage }
})

// Функция для добавления события в ленту активности
const addActivity = (taskId: number, taskTitle: string, action: ActivityEvent['action']) => {
  const activity: ActivityEvent = {
    id: Date.now(),
    taskId,
    taskTitle: taskTitle.length > 20 ? taskTitle.substring(0, 20) + '...' : taskTitle,
    action,
    timestamp: new Date()
  }
  activities.value.unshift(activity) // Добавляем в начало массива
}

const loadTasks = async () => {
  // Загрузка задач из localStorage
  const storedTasks = localStorage.getItem('tasks')
  if (storedTasks) {
    tasks.value = JSON.parse(storedTasks).map((task: any) => ({
      ...task,
      createdAt: new Date(task.createdAt),
      updatedAt: task.updatedAt ? new Date(task.updatedAt) : null,
      completedAt: task.completedAt ? new Date(task.completedAt) : null
    }))
  } else {
    tasks.value = [
      {
        id: 1,
        title: 'Изучить Vue 3 Composition API',
        completed: true,
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-20'),
        completedAt: new Date('2024-01-20')
      },
      {
        id: 2,
        title: 'Написать тестовое задание',
        completed: false,
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-02-01'),
        completedAt: null
      },
      {
        id: 3,
        title: 'Рефакторинг legacy кода',
        completed: false,
        createdAt: new Date('2024-02-10'),
        updatedAt: new Date('2024-02-10'),
        completedAt: null
      },
      {
        id: 4,
        title: 'Изучить Pinia и лучшие практики',
        completed: true,
        createdAt: new Date('2024-01-25'),
        updatedAt: new Date('2024-01-30'),
        completedAt: new Date('2024-01-30')
      }
    ]
  }
  
  // Загрузка ленты активности из localStorage
  const storedActivities = localStorage.getItem('activities')
  if (storedActivities) {
    activities.value = JSON.parse(storedActivities).map((activity: any) => ({
      ...activity,
      timestamp: new Date(activity.timestamp)
    }))
  }
}

const saveToLocalStorage = () => {
  localStorage.setItem('tasks', JSON.stringify(tasks.value))
  localStorage.setItem('activities', JSON.stringify(activities.value))
}

const updateFilter = (filter: TaskFilter) => {
  currentFilter.value = filter
}

const addTask = (title: string) => {
  const newTask: Task = {
    id: Date.now(),
    title,
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null
  }

  tasks.value.push(newTask)
  addActivity(newTask.id, newTask.title, 'create')
  saveToLocalStorage()
}

const toggleTask = (id: number) => {
  const task = tasks.value.find(t => t.id === id)
  if (task) {
    task.completed = !task.completed
    task.updatedAt = new Date()
    task.completedAt = task.completed ? new Date() : null
    addActivity(task.id, task.title, 'toggle')
    saveToLocalStorage()
  }
}

const startDeletion = (id: number) => {
  const task = tasks.value.find(t => t.id === id)
  if (!task) return
  
  pendingDeletions.value.add(id)

  const timerId = window.setInterval(() => {
    if (deletionTimers.value[id]) {
      deletionTimers.value[id].timeLeft--

      if (deletionTimers.value[id].timeLeft <= 0) {
        const deletedTask = tasks.value.find(t => t.id === id)
        if (deletedTask) {
          addActivity(deletedTask.id, deletedTask.title, 'delete')
        }
        tasks.value = tasks.value.filter(t => t.id !== id)
        pendingDeletions.value.delete(id)

        const timer = deletionTimers.value[id]
        if (timer) {
          clearInterval(timer.timerId)
          delete deletionTimers.value[id]
        }
        saveToLocalStorage()
      }
    }
  }, 1000)

  deletionTimers.value[id] = {
    timerId,
    timeLeft: 10
  }
}

const cancelDeletion = (id: number) => {
  pendingDeletions.value.delete(id)

  const timer = deletionTimers.value[id]
  if (timer) {
    clearInterval(timer.timerId)
    delete deletionTimers.value[id]
  }
}

onMounted(() => {
  loadTasks()
})

onUnmounted(() => {
  // Очищаем таймеры при размонтировании компонента
  Object.values(deletionTimers.value).forEach(timer => {
    clearInterval(timer.timerId)
  })
})
</script>