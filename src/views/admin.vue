<template>
  <div class="flex flex-col md:flex-row min-h-[calc(100vh-56px)] bg-slate-50 border-t border-slate-200">
    
    <!-- Flat Enterprise Sidebar -->
    <aside class="w-full md:w-56 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
      
      <div class="p-4 border-b border-slate-100 hidden md:block">
        <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Administración</p>
      </div>
      
      <nav class="p-3 space-y-0.5 flex-col flex-1 overflow-y-auto">
        <button 
          v-for="item in menu" 
          :key="item.id"
          @click="vistaActiva = item.id"
          :class="['w-full flex items-center px-3 py-2 rounded-md transition-colors text-sm font-medium', 
                   vistaActiva === item.id 
                     ? 'bg-blue-50 text-blue-700 font-semibold' 
                     : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900']"
        >
          <div :class="['w-5 h-5 mr-2.5 flex items-center justify-center', 
             vistaActiva === item.id ? 'text-blue-600' : 'text-slate-400']" v-html="item.svg">
          </div>
          {{ item.label }}
        </button>
      </nav>

      <div class="p-4 border-t border-slate-100 mt-auto bg-slate-50">
        <div class="flex items-center">
          <div class="w-2 h-2 rounded-full bg-emerald-500 mr-2"></div>
          <span class="text-xs font-medium text-slate-500">Sistema en línea</span>
        </div>
      </div>
    </aside>

    <!-- Main Content Area: Flat and continuous -->
    <div class="flex-1 bg-slate-50">
      <!-- Top header para la sección activa -->
      <div class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <h2 class="text-lg font-semibold text-slate-800">{{ tituloSeccion }}</h2>
      </div>

      <div class="overflow-x-hidden w-full">
        <!-- Alertas -->
        <div v-if="!sesionInfo && revisandoSesion === false" class="mb-6 p-4 rounded-md border border-amber-200 bg-amber-50 text-amber-800 flex items-start gap-3">
          <svg class="w-5 h-5 mt-0.5 text-amber-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          <div>
            <h4 class="text-sm font-bold">Sesión no detectada</h4>
            <p class="text-xs mt-1">Has perdido tu autenticación RLS. Los cambios podrían fallar. Vuelve a Iniciar Sesión.</p>
          </div>
        </div>

        <!-- Renderizado de la vista CRUDS. Notar que se removió el contenedor blanco masivo. -->
        <transition name="fade" mode="out-in">
          <div v-if="userRole === 'ninguno'" class="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div class="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-md w-full">
              <svg class="w-20 h-20 text-slate-300 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              <h3 class="text-2xl font-black text-slate-800 mb-2">Acceso Denegado</h3>
              <p class="text-slate-500 font-medium">Tu cuenta no tiene un rol asignado en el sistema.</p>
              <p class="text-slate-400 text-sm mt-4 italic">Contacta al administrador para que asocie tu correo a un perfil (Admin, Delegado o Árbitro) en Supabase.</p>
            </div>
          </div>
          <Torneos v-else-if="vistaActiva === 'torneos'" />
          <Canchas v-else-if="vistaActiva === 'canchas'" />
          <Equipos v-else-if="vistaActiva === 'equipos'" />
          <Jugadores v-else-if="vistaActiva === 'jugadores'" />
          <Partidos v-else-if="vistaActiva === 'partidos'" />
          <JornadasAdmin v-else-if="vistaActiva === 'jornadas'" />
          <EstadisticasEquipos v-else-if="vistaActiva === 'estadisticas'" />
          <CastigosAdmin v-else-if="vistaActiva === 'castigos'" />
          <UsuariosAdmin v-else-if="vistaActiva === 'usuarios'" />
          <ProgramarAdmin v-else-if="vistaActiva === 'programacion'" />
        </transition>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../services/supabase'

import Torneos from '../components/admin/torneos.vue'
import Canchas from '../components/admin/canchas.vue'
import Equipos from '../components/admin/equipos.vue'
import Jugadores from '../components/admin/jugadores.vue'
import Partidos from '../components/admin/partidos.vue'
import JornadasAdmin from '../components/admin/jornadasAdmin.vue'
import EstadisticasEquipos from '../components/admin/estadisticasEquipos.vue'
import CastigosAdmin from '../components/admin/castigosAdmin.vue'
import UsuariosAdmin from '../components/admin/usuariosAdmin.vue'
import ProgramarAdmin from '../components/admin/programarAdmin.vue'

const userRole = ref(localStorage.getItem('userRole') || 'ninguno')

const vistaActiva = ref('torneos')
if (userRole.value === 'delegado') vistaActiva.value = 'jugadores'
if (userRole.value === 'arbitro') vistaActiva.value = 'partidos'
if (userRole.value === 'ninguno') vistaActiva.value = 'ninguno'

const sesionInfo = ref(null)
const revisandoSesion = ref(true)

const todosLosMenus = [
  { id: 'torneos', label: 'Torneos', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>', roles: ['admin'] },
  { id: 'canchas', label: 'Campos', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>', roles: ['admin'] },
  { id: 'equipos', label: 'Equipos', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>', roles: ['admin'] },
  { id: 'jugadores', label: 'Jugadores', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>', roles: ['admin', 'delegado'] },
  { id: 'programacion', label: 'Programar Partidos', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>', roles: ['admin'] },
  { id: 'partidos', label: 'Llenar Cédulas', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>', roles: ['admin', 'arbitro'] },
  { id: 'jornadas', label: 'Calendario y Resumen', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>', roles: ['admin', 'arbitro', 'delegado'] },
  { id: 'estadisticas', label: 'Stats del Equipo', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>', roles: ['admin', 'delegado'] },
  { id: 'castigos', label: 'Castigos / Sanciones', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>', roles: ['admin'] },
  { id: 'usuarios', label: 'Seguridad y Accesos', svg: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>', roles: ['admin'] }
]

const menu = computed(() => todosLosMenus.filter(m => m.roles.includes(userRole.value)))

const tituloSeccion = computed(() => {
  const activo = todosLosMenus.find(m => m.id === vistaActiva.value)
  return activo ? activo.label : ''
})

onMounted(async () => {
  const { data } = await supabase.auth.getSession()
  sesionInfo.value = data.session
  revisandoSesion.value = false
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
</style>