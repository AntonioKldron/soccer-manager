<template>
  <div class="min-h-screen bg-slate-50 font-sans text-slate-900">
    <!-- Slim SaaS Topbar -->
    <nav class="bg-slate-900 text-slate-300 border-b border-slate-800">
      <div class="mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-14 items-center">
          <div class="flex items-center gap-2">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            <h1 class="font-bold tracking-tight text-white text-sm">SoccerManager</h1>
          </div>
          <div class="flex items-center space-x-1 text-xs font-medium">
            <router-link to="/" class="px-3 py-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors" active-class="bg-slate-800 text-white">Inicio</router-link>
            
            <router-link v-if="sesion" to="/admin" class="px-3 py-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors" active-class="bg-slate-800 text-white">Dashboard</router-link>
            
            <router-link v-else to="/login" class="px-3 py-1.5 rounded hover:bg-slate-800 hover:text-white transition-colors" active-class="bg-slate-800 text-white">Login</router-link>

            <button v-if="sesion" @click="cerrarSesion" class="ml-2 px-3 py-1.5 flex items-center gap-1 text-slate-400 hover:text-red-400 transition-colors">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
              <span>Salir</span>
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Edge-to-edge view container -->
    <main class="w-full">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from './services/supabase'
import { useRouter } from 'vue-router'

const sesion = ref(null)
const router = useRouter()

onMounted(() => {
  supabase.auth.getSession().then(({ data }) => { sesion.value = data.session })
  supabase.auth.onAuthStateChange((_event, _sesion) => { sesion.value = _sesion })
})

const cerrarSesion = async () => {
  await supabase.auth.signOut()
  router.push('/login')
}
</script>