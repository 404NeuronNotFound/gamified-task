<template>
  <div class="p-10">
    <h1 class="text-xl font-bold mb-3">Supabase Connection Test</h1>
    <p v-if="data">✅ Connected! Supabase returned {{ data.length }} rows.</p>
    <p v-else-if="error">❌ Error: {{ error.message }}</p>
    <p v-else>⏳ Loading...</p>
  </div>
</template>

<script setup>
const client = useSupabaseClient()
const data = ref(null)
const error = ref(null)

onMounted(async () => {
  try {
    // Try querying a simple built-in system table
    const { data: test, error: err } = await client.from('profiles').select('*').limit(1)
    if (err) throw err
    data.value = test
  } catch (err) {
    error.value = err
  }
})
</script>
