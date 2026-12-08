<script setup lang="ts">
const { answerAffiliationRequest, isPending, run, todos } = useDashboardTodos()

// one row open at a time
const expandedKey = ref<string>()
</script>

<template>
  <section :aria-busy="isPending" data-testid="todo-list">
    <SectionHeader data-testid="todo-list-title">
      {{ $t('label.toDo') }}
      <span v-if="!isPending">({{ todos.length }})</span>
    </SectionHeader>
    <div
      v-if="isPending"
      class="space-y-3 rounded-sm bg-shade-inverted px-6 py-4"
      data-testid="todo-list-loading"
    >
      <USkeleton class="h-5 w-1/3 rounded" />
      <USkeleton class="h-4 w-1/2 rounded" />
    </div>
    <div
      v-else-if="todos.length"
      class="divide-y divide-line-muted overflow-hidden rounded-sm bg-shade-inverted"
      data-testid="todo-list-items"
    >
      <TodoItem
        v-for="todo in todos"
        :key="todo.key"
        :expanded="expandedKey === todo.key"
        :todo="todo"
        @answer="answerAffiliationRequest(todo, $event)"
        @run="run(todo, $event)"
        @toggle="expandedKey = expandedKey === todo.key ? undefined : todo.key"
      />
    </div>
    <template v-else>
      <TodoLegalObligations class="mx-24 mb-4" />
      <div class="rounded-sm bg-shade-inverted px-6 py-5 text-center" data-testid="todo-list-empty">
        <p class="font-bold">
          {{ $t('todo.empty.title') }}
        </p>
        <p>{{ $t('todo.empty.description') }}</p>
      </div>
    </template>
  </section>
</template>
