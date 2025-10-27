<template> 
  <div class="flex flex-col md:flex-row gap-6 items-start">
    <!-- Left: Wallet Table -->
    <div class="flex-1 shadow-lg rounded-2xl bg-white p-6">
      <h2 class="text-2xl font-bold mb-4 text-center">💰 Daily Wallet Summary</h2>

      <DataTable
        :value="walletData"
        paginator
        :rows="10"
        :rowsPerPageOptions="[10, 20, 50]"
        class="w-full"
        tableStyle="min-width: 50rem"
        stripedRows
      >
        <Column field="date" header="Date" style="width: 180px" />
        <Column field="coinsEarned" header="Coins Earned" style="width: 150px">
          <template #body="slotProps">
            <span class="text-green-600 font-semibold">+{{ slotProps.data.coinsEarned }}</span>
          </template>
        </Column>
        <Column field="coinsSpent" header="Coins Spent" style="width: 150px">
          <template #body="slotProps">
            <span class="text-red-500 font-semibold">-{{ slotProps.data.coinsSpent }}</span>
          </template>
        </Column>
        <Column field="balance" header="Total Balance" style="width: 150px">
          <template #body="slotProps">
            <span class="text-blue-700 font-bold">{{ slotProps.data.balance }}</span>
          </template>
        </Column>
      </DataTable>

      <div v-if="walletData.length === 0" class="text-center text-gray-500 mt-4">
        No wallet data available yet.
      </div>
    </div>

    <!-- Right: Compact Wallet Card -->
    <div class="w-full md:w-80 h-auto md:sticky md:top-6 shadow-xl rounded-2xl bg-gradient-to-br from-green-500 to-green-700 text-white p-6 flex flex-col justify-between self-start">
      <div>
        <h3 class="text-lg font-semibold mb-2">Current Total Balance</h3>
        <p class="text-4xl font-extrabold mb-6">{{ totalBalance }}</p>
      </div>

      <div class="mt-auto">
        <p class="text-sm opacity-80">
          Last Updated:
          <span class="font-semibold">{{ lastUpdated || 'N/A' }}</span>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { useSupabaseClient } from '#imports'
import { useToast } from 'primevue/usetoast'

const supabase = useSupabaseClient()
const toast = useToast()

const walletData = ref([])
const totalBalance = ref(0)
const lastUpdated = ref(null)

onMounted(async () => {
  await loadWalletData()
})

const loadWalletData = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  try {
    // ✅ Fetch earned coins (from completed tasks)
    const { data: tasks, error: taskError } = await supabase
      .from('tasks')
      .select('date, coin_rewards, status')
      .eq('user_id', user.id)
      .order('date', { ascending: true })

    if (taskError) throw taskError

    // ✅ Fetch spent coins (from redeemed rewards)
    const { data: rewards, error: rewardError } = await supabase
      .from('rewards')
      .select('date_redeemed, cost, redeemed')
      .eq('user_id', user.id)
      .eq('redeemed', true)
      .order('date_redeemed', { ascending: true })

    if (rewardError) throw rewardError

    // ✅ Combine data into daily summary
    const dailySummary = {}

    // Earned
    for (const t of tasks) {
      const day = t.date
      if (!day) continue
      if (!dailySummary[day]) dailySummary[day] = { coinsEarned: 0, coinsSpent: 0 }
      if (t.status === 'Done') {
        dailySummary[day].coinsEarned += t.coin_rewards || 0
      }
    }

    // Spent
    for (const r of rewards) {
      const day = r.date_redeemed
      if (!day) continue
      if (!dailySummary[day]) dailySummary[day] = { coinsEarned: 0, coinsSpent: 0 }
      dailySummary[day].coinsSpent += r.cost || 0
    }

    // ✅ Compute balances (oldest → newest)
    let runningBalance = 0
    const sortedEntries = Object.entries(dailySummary)
      .sort(([a], [b]) => new Date(a) - new Date(b))
      .map(([date, { coinsEarned, coinsSpent }]) => {
        runningBalance += coinsEarned - coinsSpent
        return { date, coinsEarned, coinsSpent, balance: runningBalance }
      })

    walletData.value = [...sortedEntries].reverse() // newest first

    totalBalance.value = sortedEntries.length
      ? sortedEntries[sortedEntries.length - 1].balance
      : 0

    lastUpdated.value = sortedEntries.length
      ? sortedEntries[sortedEntries.length - 1].date
      : null
  } catch (err) {
    console.error('Wallet Load Error:', err)
    toast.add({
      severity: 'error',
      summary: 'Load Failed',
      detail: err.message,
      life: 3000
    })
  }
}
</script>

<style scoped>
@media (max-width: 768px) {
  .flex {
    flex-direction: column;
  }
}

/* Make right card fixed height and prevent stretching */
.md\:w-80 {
  flex-shrink: 0;
}
</style>
