<template>
  <div class="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 relative overflow-hidden">
    
    <!-- Decorative background elements -->
    <div class="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 z-0"></div>
    <div class="absolute -top-24 -left-24 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
    <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style="animation-delay: 2s;"></div>

    <div class="relative z-10 w-full max-w-md bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl shadow-indigo-200/50 overflow-hidden border border-white">
      <div class="px-10 py-12">
        <div class="text-center mb-10">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 mb-6 shadow-lg shadow-blue-500/30 transform -rotate-6">
            <svg class="w-8 h-8 text-white transform rotate-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          </div>
          <h2 class="text-3xl font-black text-slate-900 tracking-tight">Acceso Exclusivo</h2>
          <p class="text-slate-500 mt-2 font-medium">Panel de administración de Ligas</p>
        </div>

        <form @submit.prevent="iniciarSesion" class="space-y-6">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Correo Electrónico</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg class="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path></svg>
                </div>
                <input v-model="email" type="email" placeholder="admin@liga.com" required 
                  class="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl bg-white/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm font-medium transition-all" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Contraseña</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg class="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
                <input v-model="password" type="password" placeholder="••••••••" required 
                  class="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl bg-white/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm font-medium transition-all" />
              </div>
            </div>
          </div>

          <div>
            <button :disabled="loading" type="submit" 
              class="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg shadow-indigo-500/30 text-sm font-black text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-all transform hover:-translate-y-0.5">
              <svg v-if="loading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ loading ? 'Ingresando...' : 'Iniciar Sesión' }}
            </button>
          </div>
        </form>
        
        <div v-if="errorMsg" class="mt-6 bg-red-50 border border-red-100 rounded-xl p-4 flex items-start">
          <svg class="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <p class="text-sm text-red-700 font-bold leading-tight">{{ errorMsg }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { supabase } from '../../services/supabase'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const errorMsg = ref('')
const loading = ref(false)
const router = useRouter()

const iniciarSesion = async () => {
  loading.value = true
  errorMsg.value = ''
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.value, password: password.value })
  
  if (error) {
    loading.value = false
    if (error.message.includes('Invalid login credentials')) {
      errorMsg.value = "Correo o contraseña incorrectos."
    } else {
      errorMsg.value = error.message
    }
  } else if (data.user) {
    // Obtener Perfil (Rol y Equipo)
    const { data: perfil } = await supabase.from('perfiles').select('rol, equipo_id').eq('id', data.user.id).single()
    
    if (perfil) {
      localStorage.setItem('userRole', perfil.rol)
      if (perfil.equipo_id) {
        localStorage.setItem('userEquipoId', perfil.equipo_id)
      } else {
        localStorage.removeItem('userEquipoId')
      }
    } else {
      // Bloqueo Estricto: Si no hay perfil en la DB, no eres admin.
      localStorage.setItem('userRole', 'ninguno')
      localStorage.removeItem('userEquipoId')
    }
    
    loading.value = false
    router.push('/admin')
  }
}
</script>