<template>
  <div class="card">
    <Toast />

    <DataTable
  v-model:editingRows="editingRows"
  :value="products"
  editMode="row"
  dataKey="id"
  tableStyle="min-width: 50rem"
  @rowEditSave="onRowEditSave"
  @rowEditCancel="onRowEditCancel"
>
  <template #header>
    <div class="flex flex-wrap items-center justify-between w-full">
      <Button label="Import" icon="pi pi-file-import" @click="onImportTask" />
      <Button label="Add" icon="pi pi-plus" class="ml-2" @click="showAddModal = true" />

      <div class="flex flex-col items-center flex-1">
        <span class="text-xl font-bold text-center">Tasks for</span>
        <span class="text-lg font-semibold text-gray-600">{{ currentDate }}</span>
      </div>

      <div class="flex items-center gap-2">
        <Button
          label="Previous"
          icon="pi pi-calendar"
          severity="secondary"
          rounded
          raised
          @click="showPreviousModal = true"
        />
      <Button icon="pi pi-refresh" rounded raised @click="loadTasks" />
      </div>
    </div>
  </template>

  <!-- ✅ Editable Time -->
  <Column field="is_template" header="Template" style="width: 120px">
    <template #body="slotProps">
      <Checkbox v-model="slotProps.data.is_template" binary @change="toggleTemplate(slotProps.data)" />
    </template>
  </Column>
  <Column field="time" header="Time" style="width: 150px" editor>
    <template #editor="slotProps">
      <InputText
        v-model="slotProps.data.time"
        class="w-full"
        placeholder="e.g. 9:00 AM - 12:30 PM"
        @blur="validateTime(slotProps.data)"
      />

    </template>
  </Column>

  <!-- ✅ Editable Task -->
  <Column field="task" header="Task" style="width: 200px" editor>
    <template #editor="slotProps">
      <InputText v-model="slotProps.data.task" class="w-full" />
    </template>
  </Column>

  <!-- ✅ Editable Coin Rewards -->
  <Column field="coin_rewards" header="Coin Rewards" style="width: 150px" editor>
    <template #editor="slotProps">
      <InputNumber v-model="slotProps.data.coin_rewards" mode="decimal" :min="0" class="w-full" />
    </template>
  </Column>

  <!-- ✅ Editable Status -->
  <Column field="status" header="Status" style="width: 150px" editor>
    <template #body="slotProps">
      <Tag :value="slotProps.data.status" :severity="getSeverity(slotProps.data)" />
    </template>
    <template #editor="slotProps">
      <Dropdown
        v-model="slotProps.data.status"
        :options="statusOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Select"
        class="w-full"
      />
    </template>
  </Column>

  <!-- ✅ Edit / Save / Cancel / Delete Buttons -->
  <Column style="width: 180px; text-align: center">
    <template #body="slotProps">
      <div class="flex justify-center gap-2">
        <!-- PrimeVue row editor automatically toggles between Edit & Save/Cancel -->
        <Button
          icon="pi pi-pencil"
          class="p-button-rounded p-button-outlined p-button-info"
          @click="editingRows = [slotProps.data]"
          v-if="!isEditing(slotProps.data)"
        />
        <div v-else class="flex gap-2">
          <Button icon="pi pi-check" class="p-button-rounded p-button-success" @click="saveRow(slotProps.data)" />
          <Button icon="pi pi-times" class="p-button-rounded p-button-danger" @click="cancelEdit(slotProps.data)" />
        </div>

        <!-- 🗑️ Delete -->
        <Button
          icon="pi pi-trash"
          rounded
          outlined
          severity="danger"
          @click="confirmDelete(slotProps.data)"
          v-if="!isEditing(slotProps.data)"
        />
      </div>
    </template>
  </Column>
</DataTable>




    <!-- ✅ ADD TASK MODAL -->
    <Dialog v-model:visible="showAddModal" modal header="Add New Task" :style="{ width: '25rem' }">
      <div class="flex flex-col gap-4">
        <div>
          <label class="block text-sm font-semibold mb-1">Time</label>
          <InputText
            v-model="newTask.time"
            placeholder="e.g. 9:00 AM - 12:30 PM"
            class="w-full"
            @blur="validateTime(newTask)"
          />

        </div>

        <div>
          <label class="block text-sm font-semibold mb-1">Task</label>
          <InputText v-model="newTask.task" placeholder="e.g. Morning Exercise" class="w-full" />
        </div>

        <div>
          <label class="block text-sm font-semibold mb-1">Coin Rewards</label>
          <InputNumber v-model="newTask.coinRewards" mode="decimal" :min="0" placeholder="e.g. 10" class="w-full" />
        </div>

        <div class="flex justify-end gap-2 mt-4">
          <Button label="Cancel" icon="pi pi-times" severity="secondary" @click="showAddModal = false" />
          <Button label="Save" icon="pi pi-check" @click="saveTask" />
        </div>
      </div>
    </Dialog>


    <!-- ✅ PREVIOUS TASKS MODAL -->
    <Dialog
      v-model:visible="showPreviousModal"
      modal
      header="Previous Tasks"
      :style="{ width: '60rem' }"
    >
      <div class="flex justify-between items-center mb-4">
        <label class="text-sm font-semibold">Select Date:</label>
        <input
          type="date"
          v-model="selectedDate"
          @change="loadPreviousTasks"
          class="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        />
      </div>

      <DataTable
        :value="previousTasks"
        tableStyle="min-width: 50rem"
        class="text-sm"
      >
        <Column field="time" header="Time" style="width: 150px" />
        <Column field="task" header="Task" style="width: 250px" />
        <Column field="coin_rewards" header="Coins" style="width: 120px" />
        <Column field="status" header="Status" style="width: 150px">
          <template #body="slotProps">
            <Tag :value="slotProps.data.status" :severity="getSeverity(slotProps.data)" />
          </template>
        </Column>
      </DataTable>
    </Dialog>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Dropdown from 'primevue/dropdown'
import Tag from 'primevue/tag'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import { useSupabaseClient } from '#imports' // ✅ Nuxt Supabase composable
import 'primeicons/primeicons.css'

const toast = useToast()
const supabase = useSupabaseClient()

// ✅ Table Data
const products = ref([])

// ✅ Editing state
const editingRows = ref([])

// ✅ Modal visibility
const showAddModal = ref(false)

// ✅ New task data (form)
const newTask = ref({
  time: '',
  task: '',
  coinRewards: null
})

const statusOptions = [
  { label: 'Done', value: 'Done' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Failed', value: 'Failed' }
]

const currentDate = ref('')
onMounted(async () => {
  const today = new Date()
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  currentDate.value = today.toLocaleDateString('en-US', options)

  await checkDailyReset()

  await loadTasks()
})

const showPreviousModal = ref(false)
const previousTasks = ref([])
const selectedDate = ref(new Date().toISOString().split('T')[0])



const getSeverity = (task) => {
  switch (task.status) {
    case 'Done':
      return 'success'
    case 'In Progress':
      return 'warn'
    case 'Failed':
      return 'danger'
    default:
      return null
  }
}

// 🕒 Convert "9:00 AM - 12:30 PM" → minutes since midnight (for sorting)
const parseStartTime = (timeString) => {
  if (!timeString) return 0
  const match = timeString.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)/i)
  if (!match) return 0

  let [_, hour, minute, meridian] = match
  hour = parseInt(hour)
  minute = parseInt(minute)

  if (meridian.toUpperCase() === 'PM' && hour !== 12) hour += 12
  if (meridian.toUpperCase() === 'AM' && hour === 12) hour = 0

  return hour * 60 + minute // return total minutes since midnight
}


const loadTasks = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const today = new Date().toISOString().split('T')[0]

  // ✅ Get today's tasks
  const { data: todayTasks, error: todayError } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .eq('task_date', today)
    .order('time', { ascending: true })

  if (todayError) {
    toast.add({ severity: 'error', summary: 'Error', detail: todayError.message, life: 3000 })
    return
  }

  // ✅ If no tasks for today, clone from `task_templates`
  if (!todayTasks || todayTasks.length === 0) {
    const { data: templates, error: tmplError } = await supabase
      .from('task_templates')
      .select('*')
      .eq('user_id', user.id)
      .eq('active', true)

    if (tmplError) {
      console.error('Template fetch error:', tmplError)
      return
    }

    if (templates?.length > 0) {
      const newTasks = templates.map(t => ({
        user_id: user.id,
        date: today,
        task_date: today,
        time: t.default_time,
        task: t.task_name,
        coin_rewards: t.coin_reward,
        status: 'In Progress',
        is_template: false
      }))

      const { error: insertError } = await supabase.from('tasks').insert(newTasks)
      if (insertError) {
        console.error('Clone error:', insertError)
        toast.add({
          severity: 'error',
          summary: 'Clone Failed',
          detail: insertError.message,
          life: 3000
        })
      } else {
        toast.add({
          severity: 'success',
          summary: 'Tasks Created',
          detail: 'Daily tasks cloned from templates.',
          life: 2000
        })
      }
    }
  }

  // ✅ Finally, reload all today's tasks
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .eq('task_date', today)
    .order('time', { ascending: true })

  if (error) {
    toast.add({ severity: 'error', summary: 'Error', detail: error.message, life: 3000 })
    return
  }

  // 🕒 Sort by time
  data.sort((a, b) => parseStartTime(a.time) - parseStartTime(b.time))
  products.value = data || []
}


const today = new Date()
const dateString = today.toISOString().split('T')[0] // e.g. "2025-10-20"

const saveTask = async () => {
  if (!newTask.value.time || !newTask.value.task || !newTask.value.coinRewards) {
    toast.add({
      severity: 'warn',
      summary: 'Incomplete Form',
      detail: 'Please fill all fields.',
      life: 3000
    })
    return
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    toast.add({
      severity: 'error',
      summary: 'Unauthorized',
      detail: 'You must be logged in to add a task.',
      life: 3000
    })
    return
  }

  const { error } = await supabase.from('tasks').insert({
    user_id: user.id,
    date: dateString,
    task_date: dateString,
    time: newTask.value.time,
    task: newTask.value.task,
    coin_rewards: newTask.value.coinRewards,
    status: 'In Progress',
    is_template: newTask.value.isTemplate || false
  })

  if (error) {
    toast.add({
      severity: 'error',
      summary: 'Error Adding Task',
      detail: error.message,
      life: 3000
    })
    return
  }

  await loadTasks()
  newTask.value = { time: '', task: '', coinRewards: null }
  showAddModal.value = false

  toast.add({
    severity: 'success',
    summary: 'Task Added',
    detail: 'Your task has been added successfully!',
    life: 3000
  })
}

const onStatusChange = async (task) => {
  const { error } = await supabase
    .from('tasks')
    .update({ status: task.status })
    .eq('id', task.id)

  if (error) {
    toast.add({ severity: 'error', summary: 'Update Failed', detail: error.message, life: 2500 })
    return
  }

  toast.add({
    severity: 'info',
    summary: 'Status Updated',
    detail: `Task "${task.task}" marked as ${task.status}.`,
    life: 2500
  })
}

const onImportTask = () => {
  toast.add({
    severity: 'info',
    summary: 'Coming Soon',
    detail: 'Import feature not yet implemented.',
    life: 2000
  })
}



// 🟢 Track which row is being edited
const isEditing = (row) => {
  return editingRows.value.some((r) => r.id === row.id)
}

// ✅ Trigger save (same as clicking PrimeVue's row edit save)
const saveRow = async (row) => {
  const { error } = await supabase
    .from('tasks')
    .update({
      time: row.time,
      task: row.task,
      coin_rewards: row.coin_rewards,
      status: row.status
    })
    .eq('id', row.id)

  if (error) {
    toast.add({
      severity: 'error',
      summary: 'Update Failed',
      detail: error.message,
      life: 3000
    })
    return
  }

  toast.add({
    severity: 'success',
    summary: 'Task Updated',
    detail: `"${row.task}" saved successfully.`,
    life: 2500
  })

  // ✅ Exit edit mode
  editingRows.value = editingRows.value.filter((r) => r.id !== row.id)
}

// ❌ Cancel edit
const cancelEdit = (row) => {
  // Reload data to reset changes
  loadTasks()
  editingRows.value = editingRows.value.filter((r) => r.id !== row.id)
}

// Optional event handlers for DataTable (not strictly needed but nice for consistency)
const onRowEditCancel = () => {
  toast.add({
    severity: 'info',
    summary: 'Edit Cancelled',
    life: 1500
  })
}



const confirmDelete = async (task) => {
  const confirmed = confirm(`Are you sure you want to delete "${task.task}"?`)
  if (!confirmed) return

  console.log('Deleting task with ID:', task.id)

  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', task.id) 

  if (error) {
    console.error('Delete error:', error)
    toast.add({
      severity: 'error',
      summary: 'Delete Failed',
      detail: error.message,
      life: 3000
    })
    return
  }

  products.value = products.value.filter((t) => t.id !== task.id)

  toast.add({
    severity: 'success',
    summary: 'Task Deleted',
    detail: `"${task.task}" has been deleted.`,
    life: 2500
  })
}

// Validate time format like "9:00 AM - 12:30 PM"
const validateTime = (task) => {
  const pattern = /^([1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)\s?-\s?([1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i
  if (task.time && !pattern.test(task.time)) {
    toast.add({
      severity: 'warn',
      summary: 'Invalid Time Format',
      detail: 'Please use format like "9:00 AM - 12:30 PM".',
      life: 4000
    })
  }
}


const toggleTemplate = async (task) => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  try {
    if (task.is_template) {
      // ✅ When checked → add to `task_templates`
      const { data: existingTemplate } = await supabase
        .from('task_templates')
        .select('id')
        .eq('user_id', user.id)
        .eq('task_name', task.task)
        .maybeSingle()

      if (existingTemplate) {
        // If template already exists, reactivate it
        await supabase
          .from('task_templates')
          .update({ active: true })
          .eq('id', existingTemplate.id)
      } else {
        // Otherwise create new template
        await supabase.from('task_templates').insert({
          user_id: user.id,
          task_name: task.task,
          default_time: task.time,
          coin_reward: task.coin_rewards,
          active: true
        })
      }

      // Update the task record
      await supabase
        .from('tasks')
        .update({ is_template: true })
        .eq('id', task.id)

      toast.add({
        severity: 'success',
        summary: 'Template Saved',
        detail: `"${task.task}" will now repeat automatically every day/month/year.`,
        life: 3000
      })
    } else {
      // ❌ When unchecked → deactivate the template
      await supabase
        .from('task_templates')
        .update({ active: false })
        .eq('user_id', user.id)
        .eq('task_name', task.task)

      await supabase
        .from('tasks')
        .update({ is_template: false })
        .eq('id', task.id)

      toast.add({
        severity: 'warn',
        summary: 'Template Disabled',
        detail: `"${task.task}" will no longer auto-repeat.`,
        life: 3000
      })
    }
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Template Toggle Failed',
      detail: error.message || 'An unknown error occurred.',
      life: 3000
    })
  }
}


const checkDailyReset = async () => {
  const lastReset = localStorage.getItem('lastReset')
  const now = new Date()
  const currentTime = now.getHours() * 60 + now.getMinutes() // minutes since midnight

  // If it's past 3:00AM and not yet reset today
  if (currentTime >= 180 && (!lastReset || new Date(lastReset).toDateString() !== now.toDateString())) {
    console.log('⏰ Performing daily reset...')
    await resetDailyTasks()
    localStorage.setItem('lastReset', now.toISOString())
  }
}

const resetDailyTasks = async () => {
  const today = new Date().toISOString().split('T')[0]
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  // ✅ Mark old in-progress tasks as failed
  await supabase
    .from('tasks')
    .update({ status: 'Failed' })
    .eq('user_id', user.id)
    .eq('status', 'In Progress')
    .lt('task_date', today)

  // ✅ Clone new tasks from templates for today
  const { data: templates, error: tmplError } = await supabase
    .from('task_templates')
    .select('*')
    .eq('user_id', user.id)
    .eq('active', true)

  if (tmplError) {
    console.error('Template fetch error:', tmplError)
    return
  }

  if (templates?.length > 0) {
    const newTasks = templates.map(t => ({
      user_id: user.id,
      date: today,
      time: t.default_time,
      task: t.task_name,
      coin_rewards: t.coin_reward,
      status: 'In Progress',
      is_template: false
    }))

    const { error: insertError } = await supabase.from('tasks').insert(newTasks)
    if (insertError) console.error('Clone error:', insertError)
  }

  await loadTasks()
}
const loadPreviousTasks = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  if (!selectedDate.value) return

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .eq('task_date', selectedDate.value)
    .order('time', { ascending: true })

  if (error) {
    toast.add({
      severity: 'error',
      summary: 'Error Loading Tasks',
      detail: error.message,
      life: 3000
    })
    return
  }

  previousTasks.value = data || []

  if (data.length === 0) {
    toast.add({
      severity: 'info',
      summary: 'No Tasks Found',
      detail: `No tasks were recorded for ${selectedDate.value}.`,
      life: 3000
    })
  }
}


</script>
