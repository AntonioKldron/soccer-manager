<template>
  <div class="w-full">
    <div v-if="!torneoIdFijo" class="flex flex-col md:flex-row gap-4 mb-6 pt-4 border-b border-gray-200 pb-4">
      <div class="w-full md:w-1/3">
        <label class="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Seleccionar Torneo</label>
        <select v-model="torneoSeleccionado" @change="cargarJornadas" class="w-full border-gray-300 bg-white text-gray-800 text-sm font-bold p-2 border">
          <option :value="null">Elige un torneo...</option>
          <option v-for="t in torneos" :key="t.id" :value="t.id">{{ t.nombre }}</option>
        </select>
      </div>
    </div>

    <!-- Cargando -->
    <div v-if="cargando" class="flex justify-center p-10">
      <svg class="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
    </div>

    <!-- Grupos por Jornada -->
    <div v-else-if="torneoSeleccionado && partidosPorJornada.length > 0" class="space-y-8">
      <div v-for="grupo in partidosPorJornada" :key="grupo.jornada" class="bg-white border border-gray-200">
        <div class="bg-slate-900 px-4 py-2 flex items-center justify-between">
          <h3 class="text-white font-black tracking-widest uppercase text-sm">
            Jornada {{ grupo.jornada }}
          </h3>
          <span class="text-xs bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded">{{ grupo.partidos.length }} Partidos</span>
        </div>
        
        <table class="w-full text-left border-collapse text-sm">
          <tbody class="divide-y divide-gray-100">
             <tr v-for="p in grupo.partidos" :key="p.id" class="hover:bg-slate-50 transition-colors">
              <td class="p-3 w-1/3 text-right font-bold text-gray-900 border-r border-gray-100">{{ p.localNombre }}</td>
              <td class="p-3 w-24 text-center bg-slate-50 font-black text-lg font-mono">
                <span class="text-blue-700">{{ p.goles_local }}</span>
                <span class="text-gray-300 mx-1">-</span>
                <span class="text-red-700">{{ p.goles_visitante }}</span>
              </td>
              <td class="p-3 w-1/3 font-bold text-gray-900 border-l border-gray-100">{{ p.visitanteNombre }}</td>
              <td class="p-3 text-xs text-gray-400 text-right">{{ p.canchaNombre }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Estado vacío -->
    <div v-else-if="torneoSeleccionado && partidosPorJornada.length === 0" class="p-10 text-center text-gray-500 border border-gray-200 bg-gray-50">
      <p class="font-bold">No hay partidos registrados para este torneo aún.</p>
    </div>
    
    <div v-else class="p-10 text-center text-gray-400">
      Selecciona un torneo para visualizar su calendario completo de jornadas.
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
const torneoSeleccionado = ref(null)
const partidosPorJornada = ref([])
const cargando = ref(false)

onMounted(async () => {
  if (props.torneoIdFijo) {
    torneoSeleccionado.value = props.torneoIdFijo
    await cargarJornadas()
    return
  }
  
  const { data } = await supabase.from('torneos').select('*').order('fecha_creacion', { ascending: false })
  torneos.value = data || []
  if (torneos.value.length > 0) {
    torneoSeleccionado.value = torneos.value[0].id
    await cargarJornadas()
  }
})

watch(() => props.torneoIdFijo, async (newVal) => {
  if (newVal) {
    torneoSeleccionado.value = newVal
    await cargarJornadas()
  }
})

const cargarJornadas = async () => {
  if (!torneoSeleccionado.value) return
  
  cargando.value = true
  
  // Obtener equipos y canchas para Mapeo
  const [resEquipos, resCanchas, resPartidos] = await Promise.all([
    supabase.from('equipos').select('id, nombre').eq('torneo_id', torneoSeleccionado.value),
    supabase.from('canchas').select('id, nombre'),
    supabase.from('partidos').select('*').eq('torneo_id', torneoSeleccionado.value).order('jornada', { ascending: true })
  ])
  
  const mapEquipos = new Map((resEquipos.data || []).map(e => [e.id, e.nombre]))
  const mapCanchas = new Map((resCanchas.data || []).map(c => [c.id, c.nombre]))
  
  const partidos = (resPartidos.data || []).map(p => ({
    ...p,
    localNombre: mapEquipos.get(p.equipo_local_id) || '???',
    visitanteNombre: mapEquipos.get(p.equipo_visitante_id) || '???',
    canchaNombre: mapCanchas.get(p.cancha_id) || 'Asignada'
  }))

  // Agrupar por jornada
  const agrupado = partidos.reduce((acc, partido) => {
    const j = partido.jornada || 1
    if (!acc[j]) acc[j] = []
    acc[j].push(partido)
    return acc
  }, {})

  // Convertir a array ordenado
  partidosPorJornada.value = Object.keys(agrupado)
    .sort((a,b) => Number(a) - Number(b))
    .map(j => ({
      jornada: j,
      partidos: agrupado[j]
    }))
    
  cargando.value = false
}
</script>
