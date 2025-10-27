<template>
  <div class="flex flex-col lg:flex-row justify-center items-start gap-6 w-full mx-auto p-4">
    <!-- 📊 Bar Chart Card -->
    <div class="card p-6 shadow-lg rounded-2xl bg-white w-full lg:flex-1">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800 mb-3 sm:mb-0">Coin Statistics</h2>

        <!-- Tabs -->
        <div class="flex space-x-2">
          <button
            v-for="range in ['Weekly', 'Monthly', 'Yearly']"
            :key="range"
            @click="changeRange(range)"
            class="px-4 py-2 text-sm font-medium rounded-xl transition-all"
            :class="selectedRange === range
              ? 'bg-green-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
          >
            {{ range }}
          </button>
        </div>
      </div>

      <!-- Bar Chart -->
      <Chart type="bar" :data="chartData" :options="chartOptions" class="h-[28rem]" />
    </div>

    <!-- 🍩 Doughnut Chart Card -->
    <div class="card flex justify-center items-center p-6 bg-white shadow-lg rounded-2xl w-full lg:w-[26rem] mx-auto">
      <Chart
        type="doughnut"
        :data="doughnutData"
        :options="doughnutOptions"
        class="w-full h-[20rem]"
      />
    </div>
      <div
      class="w-full lg:w-80 h-auto lg:sticky lg:top-6 shadow-xl rounded-2xl bg-gradient-to-br from-green-500 to-green-700 text-white p-6 flex flex-col justify-between self-start"
    >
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
import Chart from 'primevue/chart'
import { useSupabaseClient } from '#imports'
import { startOfWeek } from 'date-fns'

const supabase = useSupabaseClient()
const selectedRange = ref('Weekly')
const chartData = ref({})
const chartOptions = ref({})
const doughnutData = ref({})
const doughnutOptions = ref({})
const user = ref(null)
const totalBalance = ref(0)
const lastUpdated = ref(null)

onMounted(async () => {
  const { data: userData } = await supabase.auth.getUser()
  user.value = userData.user
  await updateChart()
})

const changeRange = async (range) => {
  selectedRange.value = range
  await updateChart()
}

const updateChart = async () => {
  if (!user.value) return

  // Fetch task and reward data
  const { data: tasks } = await supabase
    .from('tasks')
    .select('date, coin_rewards, status')
    .eq('user_id', user.value.id)

  const { data: rewards } = await supabase
    .from('rewards')
    .select('date_redeemed, cost, redeemed')
    .eq('user_id', user.value.id)

  const now = new Date()
  let labels = []
  let rewardsData = []
  let spendsData = []

  // 🧠 Weekly
  if (selectedRange.value === 'Weekly') {
    const weekStart = startOfWeek(now, { weekStartsOn: 1 })
    labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const earnedByDay = Object.fromEntries(labels.map((_, i) => [i, 0]))
    const spentByDay = Object.fromEntries(labels.map((_, i) => [i, 0]))

    tasks?.forEach((t) => {
      if (t.status === 'Done') {
        const dayIndex = (new Date(t.date).getDay() + 6) % 7
        earnedByDay[dayIndex] += t.coin_rewards || 0
      }
    })

    rewards?.forEach((r) => {
      if (r.redeemed) {
        const dayIndex = (new Date(r.date_redeemed).getDay() + 6) % 7
        spentByDay[dayIndex] += r.cost || 0
      }
    })

    rewardsData = Object.values(earnedByDay)
    spendsData = Object.values(spentByDay)
  }

  // 🧠 Monthly
  else if (selectedRange.value === 'Monthly') {
    labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4']
    const earnedByWeek = [0, 0, 0, 0]
    const spentByWeek = [0, 0, 0, 0]

    tasks?.forEach((t) => {
      if (t.status === 'Done') {
        const day = new Date(t.date).getDate()
        const weekIndex = Math.min(Math.floor((day - 1) / 7), 3)
        earnedByWeek[weekIndex] += t.coin_rewards || 0
      }
    })

    rewards?.forEach((r) => {
      if (r.redeemed) {
        const day = new Date(r.date_redeemed).getDate()
        const weekIndex = Math.min(Math.floor((day - 1) / 7), 3)
        spentByWeek[weekIndex] += r.cost || 0
      }
    })

    rewardsData = earnedByWeek
    spendsData = spentByWeek
  }

  // 🧠 Yearly
  else if (selectedRange.value === 'Yearly') {
    labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    const earnedByMonth = Array(12).fill(0)
    const spentByMonth = Array(12).fill(0)

    tasks?.forEach((t) => {
      if (t.status === 'Done') {
        const m = new Date(t.date).getMonth()
        earnedByMonth[m] += t.coin_rewards || 0
      }
    })

    rewards?.forEach((r) => {
      if (r.redeemed) {
        const m = new Date(r.date_redeemed).getMonth()
        spentByMonth[m] += r.cost || 0
      }
    })

    rewardsData = earnedByMonth
    spendsData = spentByMonth
  }

  // ✅ Bar Chart Data
  chartData.value = {
    labels,
    datasets: [
      {
        label: 'Coin Rewards',
        backgroundColor: '#22C55E',
        data: rewardsData,
        borderRadius: 6,
      },
      {
        label: 'Coin Spends',
        backgroundColor: '#EF4444',
        data: spendsData,
        borderRadius: 6,
      },
    ],
  }

  chartOptions.value = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#374151',
          font: { weight: 600 },
        },
      },
      title: {
        display: true,
        text: `${selectedRange.value} Summary`,
        color: '#111827',
        font: { size: 18, weight: 'bold' },
      },
    },
    scales: {
      x: {
        ticks: { color: '#6B7280', font: { weight: 500 } },
        grid: { display: false },
      },
      y: {
        ticks: { color: '#6B7280' },
        grid: { color: '#E5E7EB' },
      },
    },
  }

  // ✅ Doughnut Chart Data
  const totalRewards = rewardsData.reduce((a, b) => a + b, 0)
  const totalSpends = spendsData.reduce((a, b) => a + b, 0)
  const totalEarned = rewardsData.reduce((a, b) => a + b, 0)
  const totalSpent = spendsData.reduce((a, b) => a + b, 0)
  totalBalance.value = totalEarned - totalSpent
  lastUpdated.value = new Date().toLocaleDateString()


  doughnutData.value = {
    labels: ['Total Rewards', 'Total Spends'],
    datasets: [
      {
        data: [totalRewards, totalSpends],
        backgroundColor: ['#22C55E', '#EF4444'],
        hoverBackgroundColor: ['#16A34A', '#DC2626'],
      },
    ],
  }

  doughnutOptions.value = {
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#374151',
          font: { weight: 600 },
        },
      },
    },
  }
}
</script>

<style scoped>
.card {
  transition: all 0.3s ease;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.08);
}
</style>
