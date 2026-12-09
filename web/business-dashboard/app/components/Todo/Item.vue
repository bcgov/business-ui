<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

const props = defineProps<{
  expanded: boolean
  todo: DashboardTodo
}>()

const emit = defineEmits<{
  answer: [isAuthorized: boolean]
  run: [action: TodoAction]
  toggle: []
}>()

const isChecked = ref(false)

const name = computed(() => props.todo.name || 'affiliation')

// a row with only a title is centred on its button
const hasSecondaryContent = computed(() => {
  const { checkbox, content, description, nameRequestLine, statusParts } = props.todo
  return !!(checkbox || content || description || nameRequestLine || statusParts.length)
})

const menuItems = computed<DropdownMenuItem[]>(() => {
  const { menu } = props.todo
  return menu
    ? [{
      'data-testid': `todo-item-menu-${menu.action}`,
      'icon': menu.action === 'delete' ? 'i-mdi-delete-forever' : undefined,
      'label': menu.label,
      'onSelect': () => emit('run', menu.action),
      'ui': { itemLeadingIcon: 'text-primary' }
    }]
    : []
})
</script>

<template>
  <div
    class="overflow-hidden rounded-sm bg-shade-inverted px-6 py-4"
    :class="{ 'border-t-2 border-t-error': todo.hasError }"
    :data-testid="`todo-item-${name}`"
  >
    <div
      class="flex flex-col gap-4 sm:flex-row sm:justify-between"
      :class="hasSecondaryContent ? 'sm:items-start' : 'sm:items-center'"
    >
      <div class="min-w-0 flex-1 space-y-1">
        <div class="flex flex-wrap items-center gap-x-2">
          <UIcon
            v-if="todo.titleIcon"
            class="size-5 shrink-0 text-error"
            data-testid="todo-item-title-icon"
            name="i-mdi-alert"
          />
          <strong data-testid="todo-item-title">{{ todo.title }}</strong>
          <template v-if="todo.dueDate">
            <span aria-hidden="true" class="mx-1 h-5 border-l border-line-muted" />
            <span data-testid="todo-item-due-date">{{ $t('todo.due', { date: todo.dueDate }) }}</span>
          </template>
          <UButton
            v-if="todo.expansion"
            :aria-expanded="expanded"
            class="px-2"
            :color="todo.hasError ? 'error' : 'primary'"
            data-testid="todo-item-toggle"
            :label="expanded ? $t('label.hideDetails') : $t('label.viewDetails')"
            leading-icon="i-mdi-information-outline"
            variant="ghost"
            @click="emit('toggle')"
          />
        </div>

        <!-- confirmed before the filing can be started -->
        <template v-if="todo.checkbox">
          <ConnectI18nHelper
            as="p"
            class="text-sm"
            data-testid="todo-item-checkbox-text"
            :translation-path="todo.checkbox.textPath"
          />
          <UCheckbox
            v-model="isChecked"
            data-testid="todo-item-checkbox"
            :disabled="todo.checkbox.disabled"
            :label="todo.checkbox.label"
            :ui="{ container: 'pt-px', label: 'text-sm' }"
          />
        </template>
        <div
          v-else-if="hasSecondaryContent"
          class="space-y-1 text-sm"
          data-testid="todo-item-status"
        >
          <div v-if="todo.statusParts.length" class="flex items-center gap-1">
            <UIcon
              v-if="todo.statusIcon"
              class="size-4.5 shrink-0 text-warning"
              name="i-mdi-clock-outline"
            />
            <Divide>
              <span
                v-for="(part, index) in todo.statusParts"
                :key="part"
                :class="{ 'font-bold text-warning': todo.statusWarning && index === 0 }"
              >
                {{ part }}
              </span>
              <span v-if="todo.submission">
                {{ $t('text.SubmittedBySubmitterOn', { submitter: todo.submission.submitter }) }}
                <DateTooltip v-if="todo.submission.date" :date="todo.submission.date" />
              </span>
            </Divide>
          </div>
          <p v-if="todo.description" data-testid="todo-item-description">
            {{ todo.description }}
          </p>
          <p v-if="todo.nameRequestLine">
            {{ todo.nameRequestLine }}
          </p>
          <div
            v-if="todo.content === 'reviewImportedData'"
            class="space-y-3 pt-1"
            data-testid="todo-item-review-imported-data"
          >
            <p>{{ $t('todo.reviewImportedData.subtitle') }}</p>
            <TodoWarnings text-path="todo.reviewImportedData.text" :warnings="todo.warnings" />
          </div>
        </div>
      </div>

      <div
        v-if="todo.affiliation"
        class="flex shrink-0 flex-wrap gap-2"
        data-testid="todo-item-actions"
      >
        <UButton
          class="min-w-32 justify-center"
          data-testid="todo-item-refuse-btn"
          :label="$t('todo.button.doNotAuthorize')"
          variant="outline"
          @click="emit('answer', false)"
        />
        <UButton
          class="min-w-32 justify-center"
          data-testid="todo-item-authorize-btn"
          :label="$t('todo.button.authorize')"
          @click="emit('answer', true)"
        />
      </div>
      <div
        v-else
        class="flex shrink-0 flex-col items-end gap-3"
        data-testid="todo-item-actions"
      >
        <UFieldGroup v-if="todo.button">
          <UButton
            class="min-w-32 justify-center"
            data-testid="todo-item-btn"
            :disabled="todo.button.disabled || (!!todo.checkbox && !isChecked)"
            :label="todo.button.label"
            @click="emit('run', todo.button.action)"
          />
          <UDropdownMenu
            v-if="menuItems.length"
            :content="{ align: 'end' }"
            :items="menuItems"
            :ui="{ item: 'text-primary' }"
          >
            <UButton
              :aria-label="$t('label.moreActions')"
              class="border-l border-white/40"
              data-testid="todo-item-menu-btn"
              :disabled="!todo.enabled"
              icon="i-mdi-menu-down"
            />
          </UDropdownMenu>
        </UFieldGroup>
      </div>
    </div>

    <ConnectTransitionCollapse>
      <TodoExpansion
        v-if="todo.expansion && expanded"
        class="mt-3 border-t border-line-muted pt-3 text-sm"
        :todo="todo"
      />
    </ConnectTransitionCollapse>
  </div>
</template>
