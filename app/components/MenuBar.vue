<template>
  <div class="card flex justify-center h-screen">
    <div class="flex flex-col justify-between w-full md:w-60 bg-white shadow h-full">
      <!-- 🧭 Top: Menu -->
      <Menu :model="items" class="flex-1 overflow-y-auto">
        <template #start>
          <span class="inline-flex items-center gap-2 px-2 py-4">
            <img src="/logo.png" alt="GamifiedTask Logo" class="h-8 w-8 object-contain" />
            <span class="text-xl font-semibold">
              Gamified<span class="text-primary">Task</span>
            </span>
          </span>

        </template>

        <template #item="{ item, props }">
          <NuxtLink
            v-ripple
            :to="item.to"
            class="flex items-center gap-2 p-2 hover:bg-surface-100 dark:hover:bg-surface-800 rounded transition-colors duration-200"
            v-bind="props.action"
          >
            <span :class="item.icon" />
            <span>{{ item.label }}</span>
          </NuxtLink>
        </template>
      </Menu>

      <!-- 👤 Bottom: Avatar / Logout -->
      <div class="border-t border-gray-200 p-4 relative">
        <button
          v-ripple
          @click="toggleUserMenu"
          class="w-full flex items-center p-2 hover:bg-surface-100 dark:hover:bg-surface-800 rounded-lg transition-colors duration-200"
        >
          <Avatar
            image="https://primefaces.org/cdn/primevue/images/avatar/amyelsner.png"
            class="mr-2"
            shape="circle"
          />
          <div class="flex flex-col items-start">
            <span class="font-bold">{{ username }}</span>

            <span class="text-sm text-gray-500">Profile</span>
          </div>
          <i class="pi pi-chevron-up ml-auto" v-if="showUserMenu"></i>
          <i class="pi pi-chevron-down ml-auto" v-else></i>
        </button>

        <!-- Dropdown -->
        <div
          v-if="showUserMenu"
          class="absolute bottom-20 left-4 right-4 bg-white shadow-sm rounded-lg z-50"
        >
          <ul class="flex flex-col">
            <li
              class="px-4 py-2 text-black-500 hover:bg-gray-50 cursor-pointer rounded-b-lg transition-colors"
              @click="goToProfile"
            >
              <i class="pi pi-user mr-2"></i> Profile
            </li>
            <li
              class="px-4 py-2 text-red-500 hover:bg-red-50 cursor-pointer rounded-b-lg transition-colors"
              @click="logoutUser"
            >
              <i class="pi pi-sign-out mr-2"></i> Logout
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import Menu from 'primevue/menu'
import Avatar from 'primevue/avatar'
import { ref, onMounted } from 'vue'
import { useSupabaseClient, useSupabaseUser } from '#imports'
import { useRouter } from 'vue-router'

const router = useRouter()
const supabase = useSupabaseClient()
const user = useSupabaseUser()

// Local reactive states
const showUserMenu = ref(false)
const username = ref('Loading...')
const avatarUrl = ref('https://primefaces.org/cdn/primevue/images/avatar/amyelsner.png')

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

// ✅ Load user profile from Supabase
onMounted(async () => {
  const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser()

  if (userError || !currentUser) {
    username.value = 'Guest'
    return
  }

  const userId = currentUser.id

  const { data, error } = await supabase
    .from('profiles')
    .select('username')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('Error fetching profile:', error.message)
    username.value = currentUser.email || 'User'
  } else {
    username.value = data?.username || currentUser.email || 'User'
  }
})

// ✅ Logout function
const logoutUser = async () => {
  await supabase.auth.signOut()
  router.push('/login')
}

// ✅ Navigate to Profile page
const goToProfile = () => {
  router.push('/profile')
}

// Menu items
const items = ref([
  {
    label: '',
    items: [
      { label: 'Dashboard', icon: 'pi pi-home', to: '/' },
      { label: 'Tasks', icon: 'pi pi-list', to: '/tasks' },
      { label: 'Wallet', icon: 'pi pi-wallet', to: '/wallet' },
      { label: 'Rewards', icon: 'pi pi-gift', to: '/rewards' }
    ]
  }
])
</script>


<style scoped>
img:hover {
  transform: scale(1.05);
  transition: transform 0.2s ease;
}

</style>
