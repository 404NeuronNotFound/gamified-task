<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-100 via-white to-green-50 transition-all">
    <div class="card w-full max-w-md shadow-2xl rounded-2xl p-8 bg-white relative overflow-hidden">
      <Toast />
      
      <!-- LOGIN FORM -->
      <Transition name="fade" mode="out-in">
        <div v-if="showLogin" key="login" class="flex flex-col items-center">
          <!-- Header -->
          <div class="flex flex-col items-center mb-6">
            <img src="/logo.png" alt="GamifiedTask Logo" class="h-12 w-12 object-contain" />
            <h1 class="text-2xl font-bold text-gray-800">Welcome Back</h1>
            <p class="text-gray-500 text-sm">Sign in to your account</p>
          </div>

          <!-- Form -->
          <div class="w-full flex flex-col gap-4">
            <div class="flex flex-col gap-2">
              <label for="email" class="text-gray-700 font-medium">Email</label>
              <InputText id="email" v-model="email" type="text" placeholder="Enter your email" class="w-full" />
            </div>
            <div class="flex flex-col gap-2">
              <label for="password" class="text-gray-700 font-medium">Password</label>
              <InputText id="password" v-model="password" type="password" placeholder="••••••••" class="w-full" />
            </div>
            <Button
              label="Login"
              icon="pi pi-sign-in"
              @click="handleLogin"
              :loading="loading"
              class="w-full mt-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition duration-200"
            />
          </div>

          <!-- Footer -->
          <p class="text-sm text-gray-500 mt-6">
            Don’t have an account?
            <button @click="toggleForm" class="text-blue-600 hover:underline font-medium">
              Sign up
            </button>
          </p>
        </div>

        <!-- SIGNUP FORM -->
        <div v-else key="signup" class="flex flex-col items-center">
          <div class="flex flex-col items-center mb-6">
            <h1 class="text-2xl font-bold text-gray-800">Create Account</h1>
            <p class="text-gray-500 text-sm">Join us and start your gamified journey!</p>
          </div>

          <div class="w-full flex flex-col gap-4">
            <div class="flex flex-col gap-2">
              <label for="new-username" class="text-gray-700 font-medium">Username</label>
              <InputText id="new-username" v-model="username" type="text" placeholder="Choose a username" class="w-full" />
            </div>
            <div class="flex flex-col gap-2">
              <label for="email" class="text-gray-700 font-medium">Email</label>
              <InputText id="email" v-model="email" type="email" placeholder="Enter your email" class="w-full" />
            </div>
            <div class="flex flex-col gap-2">
              <label for="new-password" class="text-gray-700 font-medium">Password</label>
              <InputText id="new-password" v-model="password" type="password" placeholder="Create a password" class="w-full" />
            </div>
            <Button
              label="Sign Up"
              icon="pi pi-user-plus"
              @click="handleSignup"
              :loading="loading"
              class="w-full mt-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition duration-200"
            />
          </div>

          <p class="text-sm text-gray-500 mt-6">
            Already have an account?
            <button @click="toggleForm" class="text-blue-600 hover:underline font-medium">
              Login
            </button>
          </p>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useSupabaseClient } from "#imports";
import InputText from "primevue/inputtext";
import Button from "primevue/button";
import Toast from "primevue/toast";
import { useToast } from "primevue/usetoast";

definePageMeta({ layout: false });

const supabase = useSupabaseClient();
const toast = useToast();

// Reactive form data
const showLogin = ref(true);
const email = ref("");
const password = ref("");
const username = ref("");
const loading = ref(false);

const toggleForm = () => {
  showLogin.value = !showLogin.value;
};

// ✅ Signup handler
const handleSignup = async () => {
  if (!email.value || !password.value || !username.value) {
    toast.add({ severity: "warn", summary: "Missing fields", detail: "Please fill all fields.", life: 3000 });
    return;
  }

  loading.value = true;
  const { data, error } = await supabase.auth.signUp({
    email: email.value,
    password: password.value,
    options: { data: { username: username.value } },
  });

  if (error) {
    toast.add({ severity: "error", summary: "Sign Up Failed", detail: error.message, life: 4000 });
  } else {
    toast.add({ severity: "success", summary: "Sign Up Success", detail: "Check your email to confirm your account.", life: 4000 });
  }

  loading.value = false;
};

// ✅ Login handler
const handleLogin = async () => {
  if (!email.value || !password.value) {
    toast.add({ severity: "warn", summary: "Missing fields", detail: "Email and password are required.", life: 3000 });
    return;
  }

  loading.value = true;
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  });

  if (error) {
    // Check common auth errors for user-friendly messages
    const message =
      error.message.includes("Invalid login credentials") 
        ? "Incorrect email or password." 
        : error.message;

    toast.add({ severity: "error", summary: "Login Failed", detail: message, life: 4000 });
  } else {
    toast.add({ severity: "success", summary: "Login Successful", detail: "Welcome back!", life: 2000 });
    navigateTo("/");
  }

  loading.value = false;
};
</script>
