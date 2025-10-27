<template>
  <div class="min-h-screen flex bg-gray-50">
    <!-- Sidebar Menu -->
    <aside class="shadow-md h-screen fixed left-0 top-0 flex flex-col">
      <MenuBar />
    </aside>

    <!-- Main Content -->
    <main class="flex-1 ml-64 p-6">
      <slot />
    </main>
  </div>
</template>

<script setup>
import MenuBar from '~/components/MenuBar.vue'
</script>
