<template>
  <div>
    <div
      class="w-full mx-auto bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
    >
      <!-- Header Section -->
      <div
        class="bg-gradient-to-r from-green-50 to-green-100 p-8 flex items-center justify-between"
      >
        <div class="flex items-center space-x-4">
          <div
            class="w-20 h-20 rounded-full overflow-hidden bg-gray-200 border border-white shadow"
          >
            <img
              v-if="avatarUrl"
              :src="avatarUrl"
              alt="Profile"
              class="object-cover w-full h-full"
            />
            <div
              v-else
              class="flex items-center justify-center h-full text-gray-400 text-3xl bg-gray-100"
            >
              <i class="pi pi-user"></i>
            </div>
          </div>
          <div>
            <h2 class="text-xl font-semibold text-gray-800">
              {{ username || 'Your Name' }}
            </h2>
            <p class="text-gray-500 text-sm">{{ email }}</p>
          </div>
        </div>

        <Button
          label="Edit"
          icon="pi pi-user-edit"
          class="bg-blue-500 hover:bg-blue-600 border-none mt-6 sm:mt-0 px-5 py-2 text-sm"
          @click="editMode = !editMode"
        />
      </div>

      <!-- Profile Form -->
      <div class="p-8">
        <form class="space-y-8">
          <!-- Account Info -->
          <div>
            <h3 class="text-lg font-semibold text-gray-700 mb-4">
              Account Information
            </h3>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label class="block text-gray-600 text-sm mb-1">Email</label>
                <input
                  type="text"
                  v-model="email"
                  disabled
                  class="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
                />
              </div>
              <div>
                <label class="block text-gray-600 text-sm mb-1">Username</label>
                <input
                  type="text"
                  v-model="username"
                  :disabled="!editMode"
                  class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 disabled:bg-gray-100 disabled:text-gray-500"
                />
              </div>
            </div>

            <div class="flex justify-end mt-4" v-if="editMode">
              <Button
                label="Save Changes"
                icon="pi pi-check"
                class="bg-green-500 hover:bg-green-600 border-none px-5 py-2 text-sm"
                @click.prevent="updateUsername"
                :loading="saving"
              />
            </div>
          </div>

          <hr class="border-gray-200" />

          <!-- Password Section -->
          <div>
            <h3 class="text-lg font-semibold text-gray-700 mb-4">Security</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label class="block text-gray-600 text-sm mb-1">New Password</label>
                <input
                  type="password"
                  v-model="newPassword"
                  placeholder="Enter new password"
                  class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400"
                />
              </div>
              <div>
                <label class="block text-gray-600 text-sm mb-1">Confirm Password</label>
                <input
                  type="password"
                  v-model="confirmPassword"
                  placeholder="Confirm password"
                  class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400"
                />
              </div>
            </div>

            <div class="flex justify-end mt-4">
              <Button
                label="Change Password"
                icon="pi pi-lock"
                class="bg-green-500 hover:bg-green-600 border-none px-5 py-2 text-sm"
                @click.prevent="updatePassword"
                :loading="changingPassword"
              />
            </div>
          </div>
        </form>
      </div>
    </div>

    <Toast />

    <div v-if="loading" class="text-center mt-6 text-gray-500">
      <i class="pi pi-spin pi-spinner mr-2"></i> Loading profile...
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useSupabaseClient, useSupabaseUser } from "#imports";
import Button from "primevue/button";
import Toast from "primevue/toast";
import { useToast } from "primevue/usetoast";

const supabase = useSupabaseClient();
const user = useSupabaseUser();
const toast = useToast();

const email = ref("");
const username = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const avatarUrl = ref("");
const editMode = ref(false);
const loading = ref(true);
const saving = ref(false);
const changingPassword = ref(false);

onMounted(async () => {
  // ✅ Get current user session directly from Supabase Auth
  const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();

  if (userError || !currentUser) {
    toast.add({ severity: "error", summary: "Error", detail: "User not found or not logged in.", life: 3000 });
    loading.value = false;
    return;
  }

  // ✅ Now we have a valid user ID
  const userId = currentUser.id;

  const { data, error } = await supabase
    .from("profiles")
    .select("username, email")
    .eq("id", userId)
    .single();

  if (error) {
    toast.add({ severity: "error", summary: "Error", detail: error.message, life: 3000 });
  } else if (data) {
    username.value = data.username;
    email.value = data.email;
  }

  loading.value = false;
});

const updateUsername = async () => {
  if (!username.value.trim()) {
    toast.add({ severity: "warn", summary: "Warning", detail: "Username cannot be empty", life: 3000 });
    return;
  }

  const { data: { user: currentUser } } = await supabase.auth.getUser();
  if (!currentUser) return;

  saving.value = true;
  const { error } = await supabase
    .from("profiles")
    .update({ username: username.value })
    .eq("id", currentUser.id);

  if (error) {
    toast.add({ severity: "error", summary: "Error", detail: error.message, life: 3000 });
  } else {
    toast.add({ severity: "success", summary: "Updated", detail: "Username updated successfully", life: 3000 });
    editMode.value = false;
  }
  saving.value = false;
};

const updatePassword = async () => {
  if (newPassword.value !== confirmPassword.value) {
    toast.add({ severity: "warn", summary: "Mismatch", detail: "Passwords do not match", life: 3000 });
    return;
  }

  if (newPassword.value.length < 6) {
    toast.add({ severity: "warn", summary: "Too Short", detail: "Password must be at least 6 characters", life: 3000 });
    return;
  }

  changingPassword.value = true;
  const { error } = await supabase.auth.updateUser({ password: newPassword.value });

  if (error) {
    toast.add({ severity: "error", summary: "Error", detail: error.message, life: 3000 });
  } else {
    toast.add({ severity: "success", summary: "Password Changed", detail: "Password updated successfully", life: 3000 });
    newPassword.value = "";
    confirmPassword.value = "";
  }

  changingPassword.value = false;
};
</script>

