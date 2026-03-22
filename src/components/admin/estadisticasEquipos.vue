<template>
  <div class="w-full">
    <!-- Filtros Superiores -->
    <div class="flex flex-col md:flex-row gap-4 mb-6 pt-4 border-b border-gray-200 pb-4">
      <div v-if="!torneoIdFijo" class="w-full md:w-1/3">
        <label class="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Torneo</label>
        <select v-model="torneoSeleccionado" @change="alCambiarTorneo" class="w-full border-gray-300 bg-white text-gray-800 text-sm font-bold p-2 border">
          <option :value="null">Elige un torneo...</option>
          <option v-for="t in torneos" :key="t.id" :value="t.id">{{ t.nombre }}</option>
        </select>
      </div>
      <div class="w-full md:w-1/3" v-if="torneoSeleccionado">
        <label class="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Equipo</label>
        <select v-model="equipoSeleccionado" @change="cargarEstadisticasEquipo" class="w-full border-gray-300 bg-white text-gray-800 text-sm font-bold p-2 border">
          <option :value="null">Elige un equipo...</option>
          <option v-for="e in equiposDelTorneo" :key="e.id" :value="e.id">{{ e.nombre }}</option>
        </select>
      </div>
    </div>

    <!-- Cargando -->
    <div v-if="cargando" class="flex justify-center p-10">
      <svg class="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
    </div>

    <!-- Resultados -->
    <div v-else-if="equipoSeleccionado && statsJugadores.length > 0" class="bg-white border border-gray-200">
      <div class="bg-gray-50 px-4 py-3 flex justify-between items-center border-b border-gray-200">
        <h3 class="font-black text-gray-800">Rendimiento Individual (Plantilla)</h3>
      </div>
      <table class="w-full text-left border-collapse text-sm">
        <thead>
          <tr class="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
            <th class="p-3 font-semibold border-r border-gray-100">Jugador</th>
            <th class="p-3 font-semibold text-center border-r border-gray-100" title="Partidos Jugados">PJ</th>
            <th class="p-3 font-semibold text-center border-r border-gray-100">Goles ⚽</th>
            <th class="p-3 font-semibold text-center border-r border-gray-100 text-yellow-600">TA 🟨</th>
            <th class="p-3 font-semibold text-center text-red-600">TR 🟥</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="j in statsJugadores" :key="j.id" class="hover:bg-slate-50 transition-colors">
            <td class="p-3 border-r border-gray-100">
              <span class="font-bold text-gray-900 block">{{ j.nombre }}</span>
              <span class="text-xs text-gray-400 font-mono">Dorsal: {{ j.numero_dorsal || 'N/A' }} | Folio: {{ j.folio }}</span>
            </td>
            <td class="p-3 text-center border-r border-gray-100 font-black text-gray-700 bg-gray-50">{{ j.pj }}</td>
            <td class="p-3 text-center border-r border-gray-100 font-black text-blue-700">{{ j.goles }}</td>
            <td class="p-3 text-center border-r border-gray-100 font-black text-yellow-700 bg-yellow-50/30">{{ j.amarillas }}</td>
            <td class="p-3 text-center font-black text-red-700 bg-red-50/30">{{ j.rojas }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else-if="equipoSeleccionado && statsJugadores.length === 0" class="p-10 text-center text-gray-500 border border-gray-200 bg-gray-50">
      <p class="font-bold">No hay jugadores registrados ni estadísticas para este equipo.</p>
    </div>

    <div v-else class="p-10 text-center text-gray-400 font-medium">
      Selecciona un Torneo y un Equipo para visualizar las estadísticas detalladas de su plantilla.
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { supabase } from '../../services/supabase'

const props = defineProps({
  torneoIdFijo: {
    type: String,
    default: null
  }
})

const torneos = ref([])
const equipos = ref([])
const torneoSeleccionado = ref(null)
const equipoSeleccionado = ref(null)
const statsJugadores = ref([])
const cargando = ref(false)

const equiposDelTorneo = ref([])

onMounted(async () => {
  const [resTorneos, resEquipos] = await Promise.all([
    supabase.from('torneos').select('*').order('fecha_creacion', { ascending: false }),
    supabase.from('equipos').select('*')
  ])
  torneos.value = resTorneos.data || []
  equipos.value = resEquipos.data || []

  if (props.torneoIdFijo) {
    torneoSeleccionado.value = props.torneoIdFijo
    alCambiarTorneo()
  }
})

watch(() => props.torneoIdFijo, (newVal) => {
  if (newVal) {
    torneoSeleccionado.value = newVal
    alCambiarTorneo()
  }
})

const alCambiarTorneo = () => {
  equipoSeleccionado.value = null
  statsJugadores.value = []
  if (torneoSeleccionado.value) {
    equiposDelTorneo.value = equipos.value.filter(e => e.torneo_id === torneoSeleccionado.value)
  } else {
    equiposDelTorneo.value = []
  }
}

const cargarEstadisticasEquipo = async () => {
  if (!equipoSeleccionado.value) return
  
  cargando.value = true
  
  // 1. Obtener la plantilla de este equipo
  const { data: jugadoresRaw } = await supabase.from('jugadores')
    .select('*')
    .eq('equipo_id', equipoSeleccionado.value)
    
  if (!jugadoresRaw || jugadoresRaw.length === 0) {
    statsJugadores.value = []
    cargando.value = false
    return
  }

  // 2. Obtener todas las apariciones (alineaciones_partido) para estos jugadores
  const idsJugadores = jugadoresRaw.map(j => j.id)
  const { data: apariciones } = await supabase.from('alineaciones_partido')
    .select('jugador_id, es_titular, entro_de_cambio, goles, tarjetas_amarillas, tarjetas_rojas')
    .in('jugador_id', idsJugadores)
    
  // 3. Procesar y agrupar estadísticas localmente
  const mapaStats = {}
  jugadoresRaw.forEach(j => {
    mapaStats[j.id] = {
      ...j,
      pj: 0,
      goles: 0,
      amarillas: 0,
      rojas: 0
    }
  })

  ;(apariciones || []).forEach(ap => {
    if (mapaStats[ap.jugador_id]) {
      // Un partido jugado cuenta si fue titular o si entró de cambio
      if (ap.es_titular || ap.entro_de_cambio) {
        mapaStats[ap.jugador_id].pj += 1
      }
      mapaStats[ap.jugador_id].goles += (ap.goles || 0)
      mapaStats[ap.jugador_id].amarillas += (ap.tarjetas_amarillas || 0)
      mapaStats[ap.jugador_id].rojas += (ap.tarjetas_rojas || 0)
    }
  })

  // Convertir a Array y ordenar por goles, luego por PJ
  statsJugadores.value = Object.values(mapaStats).sort((a,b) => {
    if (b.goles !== a.goles) return b.goles - a.goles
    return b.pj - a.pj
  })
  
  cargando.value = false
}
</script>
