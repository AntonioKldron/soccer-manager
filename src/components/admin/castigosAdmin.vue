<template>
  <div class="w-full">
    <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md mb-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm text-red-700 font-medium">{{ errorMsg }}</p>
        </div>
      </div>
    </div>

    <!-- Pestañas Rápidas -->
    <div class="flex space-x-2 mb-6">
      <button @click="vistaSanciones = 'pendientes'" :class="{'bg-red-600 text-white shadow': vistaSanciones === 'pendientes', 'bg-white text-gray-600 border border-gray-200 hover:bg-red-50 hover:text-red-600': vistaSanciones !== 'pendientes'}" class="px-5 py-2 rounded-xl font-bold transition-all flex items-center">
        <span class="mr-2">⚠️</span> Expulsiones en Revisión ({{ castigosPendientes.length }})
      </button>
      <button @click="vistaSanciones = 'activos'" :class="{'bg-blue-600 text-white shadow': vistaSanciones === 'activos', 'bg-white text-gray-600 border border-gray-200 hover:bg-blue-50 hover:text-blue-600': vistaSanciones !== 'activos'}" class="px-5 py-2 rounded-xl font-bold transition-all flex items-center">
        <span class="mr-2">🔴</span> Cumpliendo Sanción ({{ castigosActivos.length }})
      </button>
      <button @click="vistaSanciones = 'nuevo'" :class="{'bg-green-600 text-white shadow': vistaSanciones === 'nuevo', 'bg-white text-gray-600 border border-gray-200 hover:bg-green-50 hover:text-green-600': vistaSanciones !== 'nuevo'}" class="px-5 py-2 rounded-xl font-bold transition-all flex items-center">
        <span class="mr-2">➕</span> Castigo Manual
      </button>
    </div>

    <!-- 1. PENDIENTES DE REVISIÓN -->
    <div v-if="vistaSanciones === 'pendientes'" class="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
      <div class="bg-red-50 border-b border-red-100 px-6 py-4">
        <h3 class="font-black text-red-800 text-lg flex items-center">
          Jugadores Esperando Resolución del Administrador
        </h3>
        <p class="text-sm text-red-600 mt-1">Estos jugadores fueron expulsados y el sistema los bloqueó. Define sus partidos de suspensión.</p>
      </div>
      <div class="p-0">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-white text-gray-400 text-xs uppercase tracking-wider border-b">
              <th class="p-4 font-semibold">Fecha / Motivo</th>
              <th class="p-4 font-semibold">Jugador</th>
              <th class="p-4 font-semibold">Equipo</th>
              <th class="p-4 font-semibold text-center">Partidos de Sanción</th>
              <th class="p-4 font-semibold text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="c in castigosPendientes" :key="c.id" class="hover:bg-red-50/30 transition-colors">
              <td class="p-4">
                <span class="block font-bold text-gray-900">{{ new Date(c.fecha_castigo).toLocaleDateString() }}</span>
                <span class="text-xs text-red-600 font-bold bg-red-100 px-2 py-0.5 rounded">{{ c.motivo }}</span>
              </td>
              <td class="p-4 font-bold text-gray-800">
                {{ jugadorNombre(c.jugador_id) }} <span class="text-xs text-gray-400 font-mono">#{{ jugadorDorsal(c.jugador_id) }}</span>
              </td>
              <td class="p-4 text-gray-600">{{ equipoNombrePorJugador(c.jugador_id) }}</td>
              <td class="p-4 text-center">
                <input type="number" v-model="c.tempCant" min="1" class="w-20 border-gray-300 p-2 rounded text-center font-bold focus:ring-red-500 shadow-inner bg-red-50 border border-red-200 text-red-900" placeholder="Ej: 2">
              </td>
              <td class="p-4 text-right space-x-2">
                <button @click="aplicarSancion(c)" class="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-3 rounded text-sm transition-colors shadow-sm">
                  Confirmar Castigo
                </button>
                <button @click="perdonarSancion(c.id)" class="text-gray-400 hover:text-green-600 font-bold text-xs underline mt-2 block w-full text-right" title="Eliminar este bloqueo sin sancionar">
                  Perdonar
                </button>
              </td>
            </tr>
            <tr v-if="castigosPendientes.length === 0">
              <td colspan="5" class="p-8 text-center text-gray-400">
                ✔️ No hay tarjetas rojas ni expulsiones pendientes de revisión.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 2. ACTIVOS (CUMPLIENDO) -->
    <div v-if="vistaSanciones === 'activos'" class="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
      <div class="bg-blue-50 border-b border-blue-100 px-6 py-4 flex justify-between items-center">
        <div>
          <h3 class="font-black text-blue-800 text-lg flex items-center">
            Suspensiones Activas
          </h3>
          <p class="text-sm text-blue-600 mt-1">Jugadores que actualmente están imposibilitados de jugar.</p>
        </div>
      </div>
      <div class="p-0">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-white text-gray-400 text-xs uppercase tracking-wider border-b">
              <th class="p-4 font-semibold">Jugador</th>
              <th class="p-4 font-semibold">Equipo</th>
              <th class="p-4 font-semibold">Motivo</th>
              <th class="p-4 font-semibold text-center">Status</th>
              <th class="p-4 font-semibold text-center">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="c in castigosActivos" :key="c.id" class="hover:bg-blue-50/50 transition-colors">
              <td class="p-4 font-bold text-gray-800">
                {{ jugadorNombre(c.jugador_id) }}
              </td>
              <td class="p-4 text-gray-600">{{ equipoNombrePorJugador(c.jugador_id) }}</td>
              <td class="p-4 text-sm text-gray-600">
                {{ c.motivo }}
              </td>
              <td class="p-4 text-center">
                <span class="text-xs font-black bg-blue-100 text-blue-800 px-2 py-1 rounded-lg border border-blue-200">
                  {{ c.partidos_cumplidos }} / {{ c.partidos_suspension }} CUMPLIDOS
                </span>
              </td>
              <td class="p-4 text-center space-x-2">
                <button @click="sumarCumplido(c)" title="Marcar que ya cumplió +1 partido" class="text-white bg-blue-600 hover:bg-blue-700 font-bold text-xs px-2 py-1.5 rounded shadow">+1 Partido Purgado</button>
                <button @click="perdonarSancion(c.id)" class="text-red-500 hover:text-red-700 font-bold text-xs px-2 py-1 bg-red-50 rounded hover:bg-red-100">Eliminar</button>
              </td>
            </tr>
            <tr v-if="castigosActivos.length === 0">
              <td colspan="5" class="p-8 text-center text-gray-400">
                No hay suspensiones activas en este momento.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 3. NUEVO CASTIGO MANUAL -->
    <div v-if="vistaSanciones === 'nuevo'" class="bg-white rounded-xl shadow-sm border border-green-100 overflow-hidden w-full lg:w-2/3 mx-auto">
      <div class="bg-green-50 border-b border-green-100 px-6 py-4">
        <h3 class="font-black text-green-800 text-lg flex items-center">
          Imponer Castigo de Forma Manual
        </h3>
        <p class="text-sm text-green-600 mt-1">Usa esto para disciplinar faltas administrativas, peleas fuera de cancha, etc.</p>
      </div>
      <div class="p-6">
        <form @submit.prevent="guardarManual" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">Equipo</label>
              <select v-model="formManual.equipo_id" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-500 p-2.5 bg-gray-50 text-sm border" required>
                <option :value="null">Selecciona...</option>
                <option v-for="e in equipos" :key="e.id" :value="e.id">{{ e.nombre }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">Jugador</label>
              <select v-model="formManual.jugador_id" :disabled="!formManual.equipo_id" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-500 p-2.5 bg-gray-50 text-sm border disabled:opacity-50" required>
                <option :value="null">Selecciona...</option>
                <option v-for="j in jugadoresFiltrados" :key="j.id" :value="j.id">{{ j.nombre }}</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-1">Motivo (Público)</label>
            <input v-model="formManual.motivo" type="text" placeholder="Ej: Agresión a árbitro al finalizar el partido" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-500 p-2.5 bg-gray-50 text-sm border" required>
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-700 mb-1">Total de Partidos de Suspensión</label>
            <input v-model="formManual.partidos_suspension" type="number" min="1" class="w-1/3 border-gray-300 rounded-lg shadow-sm focus:border-green-500 p-2.5 bg-gray-50 text-sm border font-bold text-green-700" required>
          </div>
          <div class="pt-4 border-t border-gray-100">
            <button type="submit" class="w-full bg-green-600 hover:bg-green-700 text-white font-black py-3 px-4 rounded-xl transition-all shadow-md transform hover:-translate-y-0.5">
              Aplicar Sanción Inmediata
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { supabase } from '../../services/supabase'
import Swal from 'sweetalert2'

const vistaSanciones = ref('pendientes')
const errorMsg = ref('')

const castigos = ref([])
const jugadores = ref([])
const equipos = ref([])

const formManual = ref({ equipo_id: null, jugador_id: null, motivo: '', partidos_suspension: 1 })

onMounted(async () => {
  await cargarDatos()
})

const cargarDatos = async () => {
  const [resCas, resJug, resEq] = await Promise.all([
    supabase.from('castigos').select('*').order('fecha_castigo', { ascending: false }),
    supabase.from('jugadores').select('*'),
    supabase.from('equipos').select('*')
  ])
  castigos.value = resCas.data || []
  jugadores.value = resJug.data || []
  equipos.value = resEq.data || []
}

// Computados
const castigosPendientes = computed(() => {
  return castigos.value.filter(c => c.partidos_suspension === null).map(c => ({...c, tempCant: null}))
})

// Activos (Que ya tienen cuota y no la han cumplido)
const castigosActivos = computed(() => {
  return castigos.value.filter(c => c.activo === true && c.partidos_suspension !== null)
})

const jugadoresFiltrados = computed(() => {
  if (!formManual.value.equipo_id) return []
  return jugadores.value.filter(j => j.equipo_id === formManual.value.equipo_id)
})

watch(() => formManual.value.equipo_id, () => {
  formManual.value.jugador_id = null
})

// Helpers Visibles
const jugadorNombre = (id) => {
  const j = jugadores.value.find(x => x.id === id)
  return j ? j.nombre : '?'
}

const jugadorDorsal = (id) => {
  const j = jugadores.value.find(x => x.id === id)
  return j ? (j.numero_dorsal || '-') : '-'
}

const equipoNombrePorJugador = (jid) => {
  const j = jugadores.value.find(x => x.id === jid)
  if (!j) return '?'
  const e = equipos.value.find(x => x.id === j.equipo_id)
  return e ? e.nombre : '?'
}

// Acciones
const aplicarSancion = async (c) => {
  if (!c.tempCant || c.tempCant < 1) {
    Swal.fire('Error', 'Debes escribir cuántos partidos de castigo tendrá.', 'warning')
    return
  }
  
  const { error } = await supabase.from('castigos')
    .update({ partidos_suspension: c.tempCant })
    .eq('id', c.id)
    
  if (error) { Swal.fire('Error', error.message, 'error'); return }
  Swal.fire('Confirmado', 'La sanción entró en vigor.', 'success')
  await cargarDatos()
}

const sumarCumplido = async (c) => {
  const nuevosCumplidos = c.partidos_cumplidos + 1
  
  const { error } = await supabase.from('castigos')
    .update({ partidos_cumplidos: nuevosCumplidos })
    .eq('id', c.id)
    
  if (error) { Swal.fire('Error', error.message, 'error'); return }
  
  if (nuevosCumplidos >= c.partidos_suspension) {
    Swal.fire('Sanción Cumplida', 'El jugador ha purgado su castigo automáticamente y ya está libre para jugar.', 'success')
  } else {
    Swal.fire('Actualizado', `Partidos purgados: ${nuevosCumplidos} de ${c.partidos_suspension}`, 'success')
  }
  await cargarDatos()
}

const perdonarSancion = async (id) => {
  const { isConfirmed } = await Swal.fire({
    title: '¿Perdonar castigo?',
    text: "Se borrará del historial y el jugador quedará limpio inmediatamente.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonText: 'Cancelar'
  })
  if (!isConfirmed) return
  
  const { error } = await supabase.from('castigos').delete().eq('id', id)
  if (error) { Swal.fire('Error', error.message, 'error'); return }
  Swal.fire('Removido', 'Se ha eliminado el castigo.', 'success')
  await cargarDatos()
}

const guardarManual = async () => {
  const insert = {
    jugador_id: formManual.value.jugador_id,
    motivo: formManual.value.motivo,
    partidos_suspension: formManual.value.partidos_suspension,
    partidos_cumplidos: 0
  }
  
  const { error } = await supabase.from('castigos').insert([insert])
  if (error) { Swal.fire('Error', error.message, 'error'); return }
  
  Swal.fire('Listo', 'Castigo manual publicado exitosamente.', 'success')
  formManual.value = { equipo_id: null, jugador_id: null, motivo: '', partidos_suspension: 1 }
  vistaSanciones.value = 'activos'
  await cargarDatos()
}
</script>
