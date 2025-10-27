<template>
  <div class="card p-6">
    <Toast />
    <ConfirmDialog />

    <div class="flex items-center justify-between mb-4">
      <h2 class="text-2xl font-bold mb-4 text-center">🎁 Rewards Redemption</h2>
      <Button label="Add Reward" icon="pi pi-plus" @click="showAddDialog = true" />
    </div>

    <!-- Rewards Table -->
    <DataTable
      :value="rewards"
      editMode="row"
      dataKey="id"
      v-model:editingRows="editingRows"
      tableStyle="min-width: 60rem"
      stripedRows
      @rowEditSave="onRowEditSave"
    >
      <Column field="date_redeemed" header="Date Redeemed" style="width: 180px">
        <template #body="slotProps">
          {{ formatDate(slotProps.data.date_redeemed) }}
        </template>
        <template #editor="slotProps">
          <Calendar v-model="slotProps.data.date_redeemed" dateFormat="yy-mm-dd" />
        </template>
      </Column>

      <Column field="reward_name" header="Reward" style="width: 250px">
        <template #editor="slotProps">
          <InputText v-model="slotProps.data.reward_name" />
        </template>
      </Column>

      <Column field="cost" header="Cost" style="width: 120px">
        <template #editor="slotProps">
          <InputNumber v-model="slotProps.data.cost" />
        </template>
      </Column>

      <Column field="redeemed" header="Redeemed" style="width: 120px">
        <template #body="slotProps">
          <span :class="slotProps.data.redeemed ? 'text-green-600 font-semibold' : 'text-gray-400'">
            {{ slotProps.data.redeemed ? 'Yes' : 'No' }}
          </span>
        </template>
        <template #editor="slotProps">
          <Dropdown
            v-model="slotProps.data.redeemed"
            :options="[
              { label: 'Yes', value: true },
              { label: 'No', value: false }
            ]"
            optionLabel="label"
            optionValue="value"
          />
        </template>
      </Column>

      <Column :rowEditor="true" style="width: 120px" bodyStyle="text-align:center" />
      <Column
        header="Delete"
        style="width: 100px"
        bodyStyle="text-align:center"
      >
        <template #body="slotProps">
          <Button
            icon="pi pi-trash"
            severity="danger"
            text
            rounded
            @click="confirmDelete(slotProps.data)"
          />
        </template>
      </Column>
    </DataTable>

    <!-- Add Reward Dialog -->
    <Dialog v-model:visible="showAddDialog" header="Add New Reward" modal class="w-[90vw] md:w-[30rem]">
      <div class="flex flex-col gap-3">
        <div>
          <label class="font-semibold">Reward Name</label>
          <InputText v-model="newReward.reward_name" class="w-full" />
        </div>

        <div>
          <label class="font-semibold">Cost</label>
          <InputNumber v-model="newReward.cost" class="w-full" />
        </div>

        <div class="flex items-center gap-2">
          <Checkbox v-model="newReward.redeemed" :binary="true" />
          <label>Mark as Redeemed</label>
        </div>
      </div>

      <template #footer>
        <Button label="Cancel" text @click="showAddDialog = false" />
        <Button label="Add" icon="pi pi-check" @click="addReward" />
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useSupabaseClient } from '#imports'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import Checkbox from 'primevue/checkbox'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'

const supabase = useSupabaseClient()
const toast = useToast()
const confirm = useConfirm()

const rewards = ref([])
const editingRows = ref([])
const showAddDialog = ref(false)
const newReward = ref({
  reward_name: '',
  cost: 0,
  redeemed: false,
})

onMounted(() => {
  loadRewards()
})

const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
}

const loadRewards = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data, error } = await supabase
    .from('rewards')
    .select('*')
    .eq('user_id', user.id)
    .order('date_redeemed', { ascending: false })

  if (error) {
    console.error(error)
    toast.add({ severity: 'error', summary: 'Load Failed', detail: error.message, life: 3000 })
    return
  }
  rewards.value = data
}

const addReward = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const newData = {
    user_id: user.id,
    date_redeemed: new Date().toISOString().split('T')[0],
    reward_name: newReward.value.reward_name,
    cost: newReward.value.cost,
    redeemed: newReward.value.redeemed,
  }

  const { error } = await supabase.from('rewards').insert(newData)
  if (error) {
    toast.add({ severity: 'error', summary: 'Add Failed', detail: error.message, life: 3000 })
    return
  }

  // Deduct coins if redeemed
  if (newReward.value.redeemed) await deductCoins(user.id, newReward.value.cost)

  showAddDialog.value = false
  newReward.value = { reward_name: '', cost: 0, redeemed: false }
  loadRewards()
  toast.add({ severity: 'success', summary: 'Reward Added', life: 2000 })
}

const onRowEditSave = async (event) => {
  const { newData } = event
  const { error } = await supabase
    .from('rewards')
    .update({
      reward_name: newData.reward_name,
      cost: newData.cost,
      date_redeemed: newData.date_redeemed,
      redeemed: newData.redeemed,
    })
    .eq('id', newData.id)

  if (error) {
    toast.add({ severity: 'error', summary: 'Update Failed', detail: error.message, life: 3000 })
    return
  }

  // Deduct coins if marked redeemed
  if (newData.redeemed) await deductCoins(newData.user_id, newData.cost)

  loadRewards()
  toast.add({ severity: 'success', summary: 'Reward Updated', life: 2000 })
}

const confirmDelete = (reward) => {
  confirm.require({
    message: `Delete "${reward.reward_name}"?`,
    header: 'Confirm Delete',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      const { error } = await supabase.from('rewards').delete().eq('id', reward.id)
      if (error) {
        toast.add({ severity: 'error', summary: 'Delete Failed', detail: error.message, life: 3000 })
        return
      }
      loadRewards()
      toast.add({ severity: 'success', summary: 'Reward Deleted', life: 2000 })
    },
  })
}

const deductCoins = async (userId, amount) => {
  // Log spending in wallet_spent for wallet tracking
  const { error } = await supabase.from('wallet_spent').insert({
    user_id: userId,
    date: new Date().toISOString().split('T')[0],
    amount,
  })

  if (error) {
    console.error('Deduct failed:', error)
  }
}
</script>
