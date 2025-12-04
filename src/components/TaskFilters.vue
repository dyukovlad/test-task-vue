<template>
  <div class="filter-section mb-4">
    <v-btn
      @click="updateFilter('all')"
      :class="{ 'bg-primary': currentFilter === 'all' }"
      variant="tonal"
      class="mr-2"
    >
      Все ({{ allCount }})
    </v-btn>
    <v-btn
      @click="updateFilter('active')"
      :class="{ 'bg-primary': currentFilter === 'active' }"
      variant="tonal"
      class="mr-2"
    >
      Активные ({{ activeCount }})
    </v-btn>
    <v-btn
      @click="updateFilter('completed')"
      :class="{ 'bg-primary': currentFilter === 'completed' }"
      variant="tonal"
      class="mr-2"
    >
      Завершенные ({{ completedCount }})
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import type { TaskFilter } from '@/types'

interface Props {
  currentFilter: TaskFilter;
  allCount: number;
  activeCount: number;
  completedCount: number;
}

interface Emits {
  (e: 'update:filter', value: TaskFilter): void;
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const updateFilter = (filter: TaskFilter) => {
  emit('update:filter', filter)
}
</script>

<style scoped>
.filter-section {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 960px) {
  .filter-section {
    flex-direction: column;
    align-items: flex-start;
  }

  .filter-section button {
    width: 100%;
    margin-bottom: 8px;
  }
}
</style>