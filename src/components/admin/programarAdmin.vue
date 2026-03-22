<template>
  <div class="w-full">
    <!-- Header General -->
    <div class="bg-indigo-600 rounded-xl shadow-lg p-6 mb-6 text-white flex flex-col md:flex-row justify-between items-center relative overflow-hidden">
      <div class="absolute -right-10 -top-10 opacity-10">
        <svg class="w-48 h-48" fill="currentColor" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
      </div>
      <div class="relative z-10 w-full">
        <h2 class="text-2xl font-black mb-2 flex items-center">
          <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          Mesa de Programación
        </h2>
        <p class="text-indigo-100 font-medium">Define los cruces, horarios y sedes oficiales para el torneo seleccionado.</p>
        
        <div class="mt-4 flex items-center mt-4">
          <label class="font-bold mr-3">Campeonato/Liga:</label>
          <select v-model="selectedTorneo" class="bg-indigo-700 border border-indigo-500 rounded-lg px-3 py-2 text-white font-bold outline-none focus:ring-2 focus:ring-white">
            <option v-for="t in torneos" :key="t.id" :value="t.id">{{ t.nombre }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Error/Alerta -->
    <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md mb-6 shadow-sm">
      <div class="flex items-center">
        <svg class="h-5 w-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" /></svg>
        <p class="text-sm text-red-700 font-medium">{{ errorMsg }}</p>
      </div>
    </div>

    <div v-if="selectedTorneo" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Creador de Fixtures -->
      <div class="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden self-start sticky top-6">
        <div class="bg-slate-50 border-b border-slate-200 px-6 py-4">
          <h3 class="text-lg font-bold text-slate-800 flex items-center">
            Pactar Encuentro
          </h3>
        </div>
        <form @submit.prevent="guardarPartido" class="p-6 space-y-4">
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Jornada</label>
              <input v-model.number="nuevoPartido.jornada" type="number" min="1" max="50" class="w-full border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-slate-50 text-base font-bold text-center border" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Fecha y Hora</label>
              <input v-model="nuevoPartido.fechaHora" type="datetime-local" class="w-full border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-slate-50 text-xs font-medium border" required>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Equipo Local</label>
            <select v-model="nuevoPartido.local_id" class="w-full border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-white font-bold border" required>
              <option :value="null">Selecciona Local...</option>
              <option v-for="e in equipos" :key="e.id" :value="e.id">{{ e.nombre }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Equipo Visitante</label>
            <select v-model="nuevoPartido.visitante_id" class="w-full border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-white font-bold border" required>
              <option :value="null">Selecciona Visitante...</option>
              <option v-for="e in equipos" :key="e.id" :value="e.id" :disabled="e.id === nuevoPartido.local_id">{{ e.nombre }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Sede / Cancha Oficial</label>
            <select v-model="nuevoPartido.cancha_id" class="w-full border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-white text-sm border font-medium" required>
              <option :value="null">Selecciona campo deportivo...</option>
              <option v-for="c in canchas" :key="c.id" :value="c.id">{{ c.nombre }} ({{c.ubicacion}})</option>
            </select>
          </div>

          <button type="submit" class="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-md flex justify-center items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
            Agregar al Calendario
          </button>
        </form>
      </div>

      <!-- Lista de Partidos Pendientes -->
      <div class="lg:col-span-2 space-y-4">
        
        <div v-for="grupo in partidosAgrupados" :key="grupo.jornada" class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-slate-100 border-b border-slate-200 px-6 py-3 flex justify-between items-center">
            <h3 class="font-black text-slate-800 text-lg uppercase tracking-wider">Jornada {{ grupo.jornada }}</h3>
            <span class="text-xs font-bold bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full">{{ grupo.partidos.length }} Pactados</span>
          </div>
          <div class="divide-y divide-slate-100">
            <div v-for="p in grupo.partidos" :key="p.id" class="p-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row items-center justify-between gap-4">
              
              <!-- Match Info -->
              <div class="flex-1 flex flex-col justify-center">
                <div class="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1 flex items-center">
                  <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  {{ new Date(p.fecha_partido).toLocaleString(undefined, {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute:'2-digit'}) }}
                  <span class="ml-auto flex items-center text-indigo-400">
                    <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    {{ getCanchaNombre(p.cancha_id) }}
                  </span>
                </div>
                
                <div class="flex items-center justify-between mt-2">
                  <div class="w-5/12 text-right">
                    <span class="font-black text-lg text-slate-800">{{ getEquipoNombre(p.equipo_local_id) }}</span>
                  </div>
                  <div class="w-2/12 flex justify-center text-slate-300 font-bold px-2 text-sm bg-slate-100 rounded-lg mx-2">
                    VS
                  </div>
                  <div class="w-5/12 text-left">
                    <span class="font-black text-lg text-slate-800">{{ getEquipoNombre(p.equipo_visitante_id) }}</span>
                  </div>
                </div>
              </div>

              <!-- Actions -->
              <div class="shrink-0 flex sm:flex-col gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 pt-3 sm:pt-0 sm:pl-4 mt-2 sm:mt-0 w-full sm:w-auto justify-end">
                <button @click="eliminarPartido(p.id)" class="text-slate-400 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-200 p-2 rounded-lg transition-colors flex justify-center items-center group" title="Anular Partido">
                  <svg class="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="partidosAgrupados.length === 0" class="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center text-slate-400">
          <svg class="mx-auto h-16 w-16 text-slate-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          <p class="text-lg font-bold text-slate-600">No hay partidos pendientes</p>
          <p class="text-sm">Inicia programando la primera jornada a tu izquierda.</p>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { supabase } from '../../services/supabase'
import Swal from 'sweetalert2'

const torneos = ref([])
const equipos = ref([])
const canchas = ref([])
const partidosPendientes = ref([])

const selectedTorneo = ref(null)
const errorMsg = ref('')

const nuevoPartido = ref({
  jornada: 1,
  fechaHora: '',
  local_id: null,
  visitante_id: null,
  cancha_id: null
})

onMounted(async () => {
  // Cargar Torneos y Canchas Globales
  const [resT, resC] = await Promise.all([
    supabase.from('torneos').select('*').order('fecha_creacion', { ascending: false }),
    supabase.from('canchas').select('*').order('nombre')
  ])
  torneos.value = resT.data || []
  canchas.value = resC.data || []
  
  if (torneos.value.length > 0) {
    selectedTorneo.value = torneos.value[0].id
  }
})

watch(selectedTorneo, async (newVal) => {
  if (newVal) {
    await cargarDatosTorneo()
  } else {
    equipos.value = []
    partidosPendientes.value = []
  }
})

const cargarDatosTorneo = async () => {
  // Cargar Equipos del Torneo
  const { data: eqData } = await supabase.from('equipos').select('*').eq('torneo_id', selectedTorneo.value)
  equipos.value = eqData || []

  // Cargar Partidos No Jugados
  const { data: pData } = await supabase.from('partidos')
    .select('*')
    .eq('torneo_id', selectedTorneo.value)
    .eq('jugado', false)
    .order('jornada')
    .order('fecha_partido')
  partidosPendientes.value = pData || []
}

const guardarPartido = async () => {
  errorMsg.value = ''
  if (nuevoPartido.value.local_id === nuevoPartido.value.visitante_id) {
    errorMsg.value = "Un equipo no puede jugar contra sí mismo."
    return
  }
  
  const payload = {
    torneo_id: selectedTorneo.value,
    jornada: nuevoPartido.value.jornada,
    equipo_local_id: nuevoPartido.value.local_id,
    equipo_visitante_id: nuevoPartido.value.visitante_id,
    cancha_id: nuevoPartido.value.cancha_id,
    fecha_partido: new Date(nuevoPartido.value.fechaHora).toISOString(),
    goles_local: 0,
    goles_visitante: 0,
    jugado: false
  }

  const { error } = await supabase.from('partidos').insert([payload])
  if (error) {
    errorMsg.value = `Error en base de datos: ${error.message}`
  } else {
    Swal.fire({
      icon: 'success',
      title: 'Pactado',
      text: 'El encuentro ha sido agregado al calendario',
      timer: 1500,
      showConfirmButton: false
    })
    
    // Resetear formulario exceptuando la jornada (por usabilidad)
    nuevoPartido.value.local_id = null
    nuevoPartido.value.visitante_id = null
    // nuevoPartido.value.fechaHora = '' // Conservar fecha aproximada agiliza la carga manual
    
    await cargarDatosTorneo()
  }
}

const eliminarPartido = async (id) => {
  const c = await Swal.fire({
    title: '¿Anular Encuentro?',
    text: "Esta acción borrará este partido del calendario.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonText: 'No'
  })
  if (!c.isConfirmed) return

  const { error } = await supabase.from('partidos').delete().eq('id', id)
  if (error) { errorMsg.value = error.message; return }
  
  Swal.fire('Eliminado', 'Partido anulado.', 'success')
  await cargarDatosTorneo()
}

// Helpers
const getEquipoNombre = (id) => {
  const e = equipos.value.find(x => x.id === id)
  return e ? e.nombre : 'Equipo Desconocido'
}

const getCanchaNombre = (id) => {
  const c = canchas.value.find(x => x.id === id)
  return c ? c.nombre : 'Sede Sin Definir'
}

// Computeds
const partidosAgrupados = computed(() => {
  const agrupacion = {}
  partidosPendientes.value.forEach(p => {
    if (!agrupacion[p.jornada]) agrupacion[p.jornada] = []
    agrupacion[p.jornada].push(p)
  })
  
  return Object.keys(agrupacion).sort((a,b) => parseInt(a)-parseInt(b)).map(j => ({
    jornada: parseInt(j),
    partidos: agrupacion[j]
  }))
})
</script>
