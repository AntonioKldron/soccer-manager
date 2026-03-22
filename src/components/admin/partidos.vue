<template>
  <div class="w-full">

    <!-- Mensajes de Error/Exito -->
    <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16z" clip-rule="evenodd" /></svg>
        </div>
        <div class="ml-3">
          <p class="text-sm text-red-700 font-medium">{{ errorMsg }}</p>
        </div>
      </div>
    </div>
    <div v-if="successMsg" class="bg-green-50 border-l-4 border-green-500 p-4 rounded-md shadow-sm flex justify-between items-center">
      <p class="text-sm text-green-700 font-medium">{{ successMsg }}</p>
      <button @click="successMsg=''" class="text-green-700 hover:text-green-900 font-bold">&times;</button>
    </div>

    <!-- Formulario / Cédula -->
    <div class="bg-white border-b border-gray-200 mb-0 relative">
      <div v-if="editandoId" class="absolute -top-3 left-6 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-black shadow-md animate-pulse">
        MODO EDICIÓN ACTIVADO
      </div>
      
      <h3 class="text-xl font-bold mb-6 text-gray-800 border-b border-gray-100 pb-3 flex items-center justify-between">
        <span class="flex items-center">
          <svg class="w-6 h-6 mr-2 text-blue-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          {{ editandoId ? 'Editando Partido' : 'Registrar Nuevo Partido' }}
        </span>
        <button v-if="editandoId" @click="cancelarEdicion" class="bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm px-3 py-1.5 rounded-lg font-bold transition-colors">
          Cancelar Edición
        </button>
      </h3>
      
      <div class="flex flex-col md:flex-row gap-6 mb-6 bg-slate-50 p-6 rounded-2xl border border-slate-200">
        <div class="w-full md:w-1/2">
          <label class="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Torneo Activo</label>
          <select v-model="partido.torneo_id" @change="alCambiarTorneo" :disabled="editandoId !== null" class="w-full border-slate-300 rounded-xl shadow-inner focus:border-indigo-500 focus:ring-indigo-500 p-3 bg-white text-base font-black text-slate-800 border disabled:opacity-50">
            <option :value="null">Selecciona Torneo...</option>
            <option v-for="torneo in torneos" :key="torneo.id" :value="torneo.id">{{ torneo.nombre }}</option>
          </select>
        </div>
        <div class="w-full md:w-1/2">
          <label class="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide text-indigo-700">Selecciona el Encuentro Programado</label>
          <select v-model="partidoSeleccionadoId" @change="alSeleccionarPartidoPendiente" :disabled="!partido.torneo_id || editandoId !== null" class="w-full border-indigo-200 rounded-xl shadow-inner focus:border-indigo-500 focus:ring-indigo-500 p-3 bg-white text-base font-bold text-indigo-900 border disabled:opacity-50">
            <option :value="null">-- Esperando Selección --</option>
            <option v-for="p in partidosPendientes" :key="p.id" :value="p.id">Jornada {{ p.jornada }}: {{ getNombreEquipo(p.equipo_local_id) }} vs {{ getNombreEquipo(p.equipo_visitante_id) }}</option>
            <option v-if="editandoId" :value="editandoId">MODO EDICIÓN ACTIVADO (ID: {{ editandoId.substring(0,8) }})</option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-4 border-t border-slate-100 pt-6">
        <!-- Equipo Local (Solo Lectura) -->
        <div class="bg-blue-50 p-6 rounded-2xl border-2 border-blue-200 relative opacity-95 shadow-sm">
          <span class="absolute -top-3 left-6 bg-blue-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-md tracking-widest">LOCAL</span>
          <div class="flex items-center justify-center mt-2">
            <span class="text-2xl font-black text-blue-900 text-center uppercase tracking-wide">{{ partido.equipo_local ? partido.equipo_local.nombre : 'X' }}</span>
          </div>
        </div>

        <!-- Equipo Visitante (Solo Lectura) -->
        <div class="bg-red-50 p-6 rounded-2xl border-2 border-red-200 relative opacity-95 shadow-sm">
          <span class="absolute -top-3 left-6 bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-md tracking-widest">VISITANTE</span>
          <div class="flex items-center justify-center mt-2">
            <span class="text-2xl font-black text-red-900 text-center uppercase tracking-wide">{{ partido.equipo_visitante ? partido.equipo_visitante.nombre : 'Y' }}</span>
          </div>
        </div>
      </div>
      
      <!-- Marcador Calculado Estilo TV -->
      <div v-if="partido.equipo_local && partido.equipo_visitante" class="flex justify-center items-center my-8 bg-gray-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div class="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
        <div class="text-right z-10 font-black text-2xl w-1/3 truncate">{{ partido.equipo_local.nombre }}</div>
        <div class="w-1/3 flex justify-center items-center z-10">
          <span class="bg-blue-600 text-white text-4xl w-14 h-14 flex justify-center items-center rounded-lg shadow-inner mx-2 font-mono font-black border-2 border-blue-800">{{ golesLocalTotales }}</span>
          <span class="text-gray-400 font-bold px-2 text-xl">-</span>
          <span class="bg-red-600 text-white text-4xl w-14 h-14 flex justify-center items-center rounded-lg shadow-inner mx-2 font-mono font-black border-2 border-red-800">{{ golesVisitanteTotales }}</span>
        </div>
        <div class="text-left z-10 font-black text-2xl w-1/3 truncate">{{ partido.equipo_visitante.nombre }}</div>
      </div>
    </div>

    <!-- Segunda parte: Alineaciones Simultáneas -->
    <div v-if="partido.equipo_local && partido.equipo_visitante" class="grid grid-cols-1 xl:grid-cols-2 gap-6">
      
      <!-- Panel Local -->
      <div class="bg-white rounded-xl shadow-md border hover:border-blue-400 border-blue-200 overflow-hidden transition-colors">
        <div class="bg-blue-600 px-4 py-3 text-white flex justify-between items-center shadow-md">
          <h3 class="font-black tracking-wide text-lg flex items-center">
            <span class="w-3 h-3 rounded-full bg-blue-300 mr-2 animate-pulse"></span>
            {{ partido.equipo_local.nombre }}
          </h3>
          <div class="text-xs font-bold space-x-3 bg-blue-800 px-3 py-1.5 rounded-lg border border-blue-700 shadow-inner">
            <span :class="{'text-blue-200': countLocal.titulares < 11, 'text-green-300': countLocal.titulares === 11, 'text-red-400': countLocal.titulares > 11}">
              Titulares: {{ countLocal.titulares }}/11
            </span>
            <span class="text-blue-300">|</span>
            <span :class="{'text-blue-200': countLocal.cambios < 10, 'text-green-300': countLocal.cambios === 10, 'text-red-400': countLocal.cambios > 10}">
              Cambios: {{ countLocal.cambios }}/10
            </span>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-blue-50 text-blue-900 text-xs uppercase tracking-wider border-b border-blue-100">
                <th class="p-3 font-bold">Jugador</th>
                <th class="p-3 text-center w-16" title="Titular">11 Inicial</th>
                <th class="p-3 text-center w-16" title="Reserva (Cambio)">Cambio</th>
                <th class="p-3 text-center w-16">⚽ Gol</th>
                <th class="p-3 text-center w-16">🟨 TA</th>
                <th class="p-3 text-center w-16">🟥 TR</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-blue-50">
              <tr v-for="j in alineacionesLocal" :key="j.id" :class="{'bg-blue-50/50': j.titular || j.cambio, 'hover:bg-gray-50': !j.titular && !j.cambio}" class="transition-colors">
                <td class="p-3">
                  <span class="font-bold text-gray-800 block flex items-center">
                    {{ j.nombre }}
                    <span v-if="j.suspendido" class="ml-2 text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold border border-red-200" title="Suspendido Oficialmente">🚫 SUSP</span>
                  </span>
                  <span class="text-xs text-gray-400 font-mono">#{{ j.numero_dorsal || '-' }}</span>
                </td>
                <td class="p-3 text-center border-l border-blue-50">
                  <input type="checkbox" v-model="j.titular" :disabled="j.suspendido" @change="alCambiarRol(j, 'titular')" class="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer shadow-sm disabled:opacity-30">
                </td>
                <td class="p-3 text-center">
                  <input type="checkbox" v-model="j.cambio" :disabled="j.suspendido" @change="alCambiarRol(j, 'cambio')" class="w-5 h-5 rounded border-gray-300 text-blue-400 focus:ring-blue-400 cursor-pointer shadow-sm disabled:opacity-30">
                </td>
                <td class="p-3 border-l border-blue-50">
                  <input type="number" v-model="j.goles" min="0" :disabled="!j.titular && !j.cambio" class="w-12 border-gray-300 p-1.5 rounded text-center font-bold focus:ring-blue-500 disabled:opacity-30 mx-auto block shadow-inner text-blue-900 border" />
                </td>
                <td class="p-3">
                  <input type="number" v-model="j.amarillas" min="0" max="2" :disabled="!j.titular && !j.cambio" class="w-12 border-gray-300 p-1.5 rounded text-center font-bold focus:ring-yellow-500 disabled:opacity-30 mx-auto block shadow-inner text-yellow-700 bg-yellow-50 border border-yellow-200" />
                </td>
                <td class="p-3">
                  <input type="number" v-model="j.rojas" min="0" max="1" :disabled="!j.titular && !j.cambio" class="w-12 border-gray-300 p-1.5 rounded text-center font-bold focus:ring-red-500 disabled:opacity-30 mx-auto block shadow-inner text-red-700 bg-red-50 border border-red-200" />
                </td>
              </tr>
              <tr v-if="alineacionesLocal.length === 0">
                <td colspan="6" class="p-6 text-center text-gray-400 italic bg-gray-50">No hay jugadores registrados en el local.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Panel Visitante -->
      <div class="bg-white rounded-xl shadow-md border hover:border-red-400 border-red-200 overflow-hidden transition-colors">
        <div class="bg-red-600 px-4 py-3 text-white flex justify-between items-center shadow-md">
          <h3 class="font-black tracking-wide text-lg flex items-center">
            <span class="w-3 h-3 rounded-full bg-red-300 mr-2 animate-pulse"></span>
            {{ partido.equipo_visitante.nombre }}
          </h3>
          <div class="text-xs font-bold space-x-3 bg-red-800 px-3 py-1.5 rounded-lg border border-red-700 shadow-inner">
            <span :class="{'text-red-200': countVisitante.titulares < 11, 'text-green-300': countVisitante.titulares === 11, 'text-pink-400': countVisitante.titulares > 11}">
              Titulares: {{ countVisitante.titulares }}/11
            </span>
            <span class="text-red-300">|</span>
            <span :class="{'text-red-200': countVisitante.cambios < 10, 'text-green-300': countVisitante.cambios === 10, 'text-pink-400': countVisitante.cambios > 10}">
              Cambios: {{ countVisitante.cambios }}/10
            </span>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-red-50 text-red-900 text-xs uppercase tracking-wider border-b border-red-100">
                <th class="p-3 font-bold">Jugador</th>
                <th class="p-3 text-center w-16" title="Titular">11 Inicial</th>
                <th class="p-3 text-center w-16" title="Reserva (Cambio)">Cambio</th>
                <th class="p-3 text-center w-16">⚽ Gol</th>
                <th class="p-3 text-center w-16">🟨 TA</th>
                <th class="p-3 text-center w-16">🟥 TR</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-red-50">
              <tr v-for="j in alineacionesVisitante" :key="j.id" :class="{'bg-red-50/50': j.titular || j.cambio, 'hover:bg-gray-50': !j.titular && !j.cambio}" class="transition-colors">
                <td class="p-3">
                  <span class="font-bold text-gray-800 block flex items-center">
                    {{ j.nombre }}
                    <span v-if="j.suspendido" class="ml-2 text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold border border-red-200" title="Suspendido Oficialmente">🚫 SUSP</span>
                  </span>
                  <span class="text-xs text-gray-400 font-mono">#{{ j.numero_dorsal || '-' }}</span>
                </td>
                <td class="p-3 text-center border-l border-red-50">
                  <input type="checkbox" v-model="j.titular" :disabled="j.suspendido" @change="alCambiarRol(j, 'titular')" class="w-5 h-5 rounded border-gray-300 text-red-600 focus:ring-red-500 cursor-pointer shadow-sm disabled:opacity-30">
                </td>
                <td class="p-3 text-center">
                  <input type="checkbox" v-model="j.cambio" :disabled="j.suspendido" @change="alCambiarRol(j, 'cambio')" class="w-5 h-5 rounded border-gray-300 text-red-400 focus:ring-red-400 cursor-pointer shadow-sm disabled:opacity-30">
                </td>
                <td class="p-3 border-l border-red-50">
                  <input type="number" v-model="j.goles" min="0" :disabled="!j.titular && !j.cambio" class="w-12 border-gray-300 p-1.5 rounded text-center font-bold focus:ring-red-500 disabled:opacity-30 mx-auto block shadow-inner text-red-900 border" />
                </td>
                <td class="p-3">
                  <input type="number" v-model="j.amarillas" min="0" max="2" :disabled="!j.titular && !j.cambio" class="w-12 border-gray-300 p-1.5 rounded text-center font-bold focus:ring-yellow-500 disabled:opacity-30 mx-auto block shadow-inner text-yellow-700 bg-yellow-50 border border-yellow-200" />
                </td>
                <td class="p-3">
                  <input type="number" v-model="j.rojas" min="0" max="1" :disabled="!j.titular && !j.cambio" class="w-12 border-gray-300 p-1.5 rounded text-center font-bold focus:ring-red-500 disabled:opacity-30 mx-auto block shadow-inner text-red-700 bg-red-50 border border-red-200" />
                </td>
              </tr>
              <tr v-if="alineacionesVisitante.length === 0">
                <td colspan="6" class="p-6 text-center text-gray-400 italic bg-gray-50">No hay jugadores registrados en el visitante.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
    </div>

    <!-- Boton Final de Guardado -->
    <div v-if="partido.equipo_local && partido.equipo_visitante" class="pt-6">
      <button @click="guardarPartido" :disabled="guardando" class="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-2xl hover:bg-slate-800 transition-colors shadow-2xl transform hover:-translate-y-1 disabled:opacity-50 disabled:transform-none flex justify-center items-center">
        <svg v-if="guardando" class="animate-spin -ml-1 mr-3 h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        <svg v-else class="w-8 h-8 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
        {{ guardando ? 'PROCESANDO...' : (editandoId ? 'ACTUALIZAR CÉDULA DE PARTIDO' : 'REGISTRAR PARTIDO COMPLETO') }}
      </button>
    </div>

    <!-- Tabla de Partidos Históricos -->
    <div class="bg-white border-b border-gray-200 overflow-hidden">
      <div class="border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <h3 class="text-lg font-bold text-gray-800">Historial de Partidos Registrados</h3>
        <button @click="cargarPartidosHistoricos" class="text-blue-500 hover:text-blue-700 text-sm flex items-center">
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          Refrescar
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
              <th class="p-4 font-semibold text-center w-16">Jornada</th>
              <th class="p-4 font-semibold">Torneo</th>
              <th class="p-4 font-semibold text-right">Local</th>
              <th class="p-4 font-semibold text-center border-x bg-gray-50">Marcador</th>
              <th class="p-4 font-semibold">Visitante</th>
              <th class="p-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="p in partidosHistoricos" :key="p.id" :class="{'bg-slate-100': editandoId === p.id}" class="hover:bg-gray-50 transition-colors">
              <td class="p-4 text-center font-black text-gray-800 bg-gray-100 border-r border-gray-200 shadow-inner">J{{ p.jornada || 1 }}</td>
              <td class="p-4 text-gray-600 font-medium">{{ p.torneoNombre }}</td>
              <td class="p-4 text-right font-bold text-gray-900">{{ p.localNombre }}</td>
              <td class="p-4 text-center border-x bg-gray-50 font-black text-lg space-x-1">
                <span class="text-blue-700">{{ p.goles_local }}</span>
                <span class="text-gray-400 text-sm">-</span>
                <span class="text-red-700">{{ p.goles_visitante }}</span>
              </td>
              <td class="p-4 font-bold text-gray-900">{{ p.visitanteNombre }}</td>
              <td class="p-4 text-right space-x-2">
                <button @click="cargarPartidoParaEdicion(p)" class="text-blue-600 hover:text-blue-800 font-bold px-3 py-1 bg-blue-50 rounded hover:bg-blue-100 transition-colors shadow-sm cursor-pointer">Revisar/Editar</button>
                <button @click="eliminarPartido(p.id)" class="text-red-500 hover:text-red-700 font-bold px-3 py-1 bg-red-50 rounded hover:bg-red-100 transition-colors shadow-sm cursor-pointer border border-red-100">Eliminar</button>
              </td>
            </tr>
            <tr v-if="partidosHistoricos.length === 0">
              <td colspan="5" class="p-10 text-center text-gray-400">No hay partidos registrados aún.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../../services/supabase'
import Swal from 'sweetalert2'

const torneos = ref([])
const canchas = ref([])
const equipos = ref([])
const partidosHistoricos = ref([])
const partidosPendientes = ref([])
const partidoSeleccionadoId = ref(null)

const alineacionesLocal = ref([])
const alineacionesVisitante = ref([])
const guardando = ref(false)
const editandoId = ref(null)

const partido = ref({
  jornada: 1,
  torneo_id: null,
  cancha_id: null,
  equipo_local: null,
  equipo_visitante: null
})

const errorMsg = ref('')
const successMsg = ref('')

onMounted(async () => {
  const [resEquipos, resTorneos, resCanchas] = await Promise.all([
    supabase.from('equipos').select('*'),
    supabase.from('torneos').select('*'),
    supabase.from('canchas').select('*')
  ])
  
  equipos.value = resEquipos.data || []
  torneos.value = resTorneos.data || []
  canchas.value = resCanchas.data || []
  
  await cargarPartidosHistoricos()
})

const cargarPartidosHistoricos = async () => {
  const { data, error } = await supabase.from('partidos').select('*').order('fecha_creacion', { ascending: false })
  if (error) { console.error(error); return }
  
  partidosHistoricos.value = data.map(p => {
    const t = torneos.value.find(x => x.id === p.torneo_id)
    const el = equipos.value.find(x => x.id === p.equipo_local_id)
    const ev = equipos.value.find(x => x.id === p.equipo_visitante_id)
    return {
      ...p,
      torneoNombre: t ? t.nombre : 'Torneo Desconocido',
      localNombre: el ? el.nombre : '???',
      visitanteNombre: ev ? ev.nombre : '???'
    }
  })
}

const getNombreEquipo = (id) => {
  const e = equipos.value.find(x => x.id === id)
  return e ? e.nombre : 'Equipo Desconocido'
}

const alCambiarTorneo = async () => {
  partidoSeleccionadoId.value = null
  partido.value.equipo_local = null
  partido.value.equipo_visitante = null
  alineacionesLocal.value = []
  alineacionesVisitante.value = []

  if (!partido.value.torneo_id) {
    partidosPendientes.value = []
    return
  }
  
  const { data } = await supabase.from('partidos')
    .select('*')
    .eq('torneo_id', partido.value.torneo_id)
    .eq('jugado', false)
    .order('jornada')
    .order('fecha_partido')
    
  partidosPendientes.value = data || []
}

const alSeleccionarPartidoPendiente = async () => {
  if (!partidoSeleccionadoId.value) {
    partido.value.equipo_local = null
    partido.value.equipo_visitante = null
    alineacionesLocal.value = []
    alineacionesVisitante.value = []
    return
  }

  const mat = partidosPendientes.value.find(p => p.id === partidoSeleccionadoId.value)
  if (!mat) return

  partido.value.jornada = mat.jornada
  partido.value.cancha_id = mat.cancha_id
  partido.value.equipo_local = equipos.value.find(e => e.id === mat.equipo_local_id)
  partido.value.equipo_visitante = equipos.value.find(e => e.id === mat.equipo_visitante_id)

  await cargarJugadores('local')
  await cargarJugadores('visitante')
}

// Computados de Validación y UX
const countLocal = computed(() => {
  return {
    titulares: alineacionesLocal.value.filter(j => j.titular).length,
    cambios: alineacionesLocal.value.filter(j => j.cambio).length
  }
})

const countVisitante = computed(() => {
  return {
    titulares: alineacionesVisitante.value.filter(j => j.titular).length,
    cambios: alineacionesVisitante.value.filter(j => j.cambio).length
  }
})

const golesLocalTotales = computed(() => {
  return alineacionesLocal.value.reduce((sum, j) => sum + (j.goles || 0), 0)
})

const golesVisitanteTotales = computed(() => {
  return alineacionesVisitante.value.reduce((sum, j) => sum + (j.goles || 0), 0)
})

const cargarJugadores = async (lado) => {
  const equipo = lado === 'local' ? partido.value.equipo_local : partido.value.equipo_visitante
  if (!equipo) {
    if (lado === 'local') alineacionesLocal.value = []
    else alineacionesVisitante.value = []
    return
  }

  const { data } = await supabase.from('jugadores').select('*').eq('equipo_id', equipo.id)
  
  const mapeo = (data || []).map(j => ({
    ...j,
    titular: false,
    cambio: false,
    goles: 0,
    amarillas: 0,
    rojas: 0
  }))
  
  if (lado === 'local') alineacionesLocal.value = mapeo
  else alineacionesVisitante.value = mapeo
}

// Lógica Exclusiva: Titular O Cambio, no ambos. Y reset de stats si se desactiva.
const alCambiarRol = (jugador, rolModificado) => {
  if (rolModificado === 'titular' && jugador.titular) {
    jugador.cambio = false
  } else if (rolModificado === 'cambio' && jugador.cambio) {
    jugador.titular = false
  }
  
  if (!jugador.titular && !jugador.cambio) {
    jugador.goles = 0
    jugador.amarillas = 0
    jugador.rojas = 0
  }
}

const cancelarEdicion = async () => {
  editandoId.value = null
  partido.value = { jornada: 1, torneo_id: null, cancha_id: null, equipo_local: null, equipo_visitante: null }
  alineacionesLocal.value = []
  alineacionesVisitante.value = []
  // Si cancela edición, reseteamos el combo a null
  partidoSeleccionadoId.value = null
  await alCambiarTorneo()
}

const cargarPartidoParaEdicion = async (p) => {
  errorMsg.value = ''
  editandoId.value = p.id
  partidoSeleccionadoId.value = p.id
  window.scrollTo({ top: 0, behavior: 'smooth' })
  
  partido.value.jornada = p.jornada || 1
  partido.value.torneo_id = p.torneo_id
  partido.value.cancha_id = p.cancha_id
  partido.value.equipo_local = equipos.value.find(e => e.id === p.equipo_local_id)
  partido.value.equipo_visitante = equipos.value.find(e => e.id === p.equipo_visitante_id)
  
  await cargarJugadores('local')
  await cargarJugadores('visitante')
  
  // Rellenar desde base de datos
  const { data: alins } = await supabase.from('alineaciones_partido').select('*').eq('partido_id', p.id)
  if (alins) {
    for (let j of alineacionesLocal.value) {
      const a = alins.find(x => x.jugador_id === j.id)
      if (a) {
        j.titular = a.es_titular
        j.cambio = a.entro_de_cambio
        j.goles = a.goles
        j.amarillas = a.tarjetas_amarillas
        j.rojas = a.tarjetas_rojas
      }
    }
    for (let j of alineacionesVisitante.value) {
      const a = alins.find(x => x.jugador_id === j.id)
      if (a) {
        j.titular = a.es_titular
        j.cambio = a.entro_de_cambio
        j.goles = a.goles
        j.amarillas = a.tarjetas_amarillas
        j.rojas = a.tarjetas_rojas
      }
    }
  }
}

const eliminarPartido = async (id) => {
  const result = await Swal.fire({
    title: '¿Eliminar todo este partido?',
    text: "Se perderán goles, amarillas y resultados asociados de todos los jugadores permanentemente.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  })
  
  if (!result.isConfirmed) return
  
  guardando.value = true
  const { error, data } = await supabase.from('partidos').delete().eq('id', id).select()
  guardando.value = false
  
  if (error) {
    Swal.fire('Error al eliminar', error.message, 'error')
  } else if (!data || data.length === 0) {
    Swal.fire('Atención', 'El partido no pudo ser eliminado por falta de permisos RLS o violación de integridad referencial.', 'error')
  } else {
    Swal.fire('Eliminado', 'Partido eliminado permanentemente.', 'success')
    if (editandoId.value === id) cancelarEdicion()
    await cargarPartidosHistoricos()
  }
}

const guardarPartido = async () => {
  errorMsg.value = ''
  successMsg.value = ''
  guardando.value = true
  
  // Validaciones
  if (!partidoSeleccionadoId.value || !partido.value.equipo_local || !partido.value.equipo_visitante) {
    errorMsg.value = "Debes seleccionar un partido de la lista o completar los equipos requeridos."
    guardando.value = false
    return
  }

  if (countLocal.value.titulares > 11 || countVisitante.value.titulares > 11) {
    errorMsg.value = "Error: Un equipo no puede tener más de 11 titulares."
    guardando.value = false
    return
  }
  
  if (countLocal.value.cambios > 10 || countVisitante.value.cambios > 10) {
    errorMsg.value = "Error: Ha seleccionado más de 10 cambios (reservas) permitidos."
    guardando.value = false
    return
  }
  
  const jugadoresAlineadosLocal = alineacionesLocal.value.filter(j => j.titular || j.cambio)
  const jugadoresAlineadosVisitante = alineacionesVisitante.value.filter(j => j.titular || j.cambio)

  if (jugadoresAlineadosLocal.length === 0 || jugadoresAlineadosVisitante.length === 0) {
    errorMsg.value = "Error: Es obligatorio alinear jugadores (Titulares o Cambios) para ambos equipos."
    guardando.value = false
    return
  }

    try {
    const partidoUpdate = {
      goles_local: golesLocalTotales.value,
      goles_visitante: golesVisitanteTotales.value,
      jugado: true
      // Nota: jornada, torneo, cancha y equipos YA ESTAN guardados desde la fase de calendarización.
    }

    let dataPartido;

    // UPDATE: Cambiamos de jugado=false a jugado=true y actualizamos goles. (Mismo comportamiento si estamos editando)
    const { data, error: errorUpdate } = await supabase.from('partidos').update(partidoUpdate).eq('id', partidoSeleccionadoId.value).select().single()
    if (errorUpdate) throw new Error(errorUpdate.message)
    dataPartido = data
    
    // Si la cédula ya existía (editandoId), borramos los eventos previos y castigos asociados si los hay
    await Promise.all([
      supabase.from('alineaciones_partido').delete().eq('partido_id', partidoSeleccionadoId.value),
      supabase.from('eventos_partido').delete().eq('partido_id', partidoSeleccionadoId.value)
    ])

    // 2. Componer filas masivas nuevas
    const alineacionesMasivas = []
    const eventosMasivos = []
    const castigosMasivos = []

    const todosAlineados = [
      ...jugadoresAlineadosLocal.map(j => ({ ...j, equipoAux: partido.value.equipo_local.id })), 
      ...jugadoresAlineadosVisitante.map(j => ({ ...j, equipoAux: partido.value.equipo_visitante.id }))
    ]

    for (let j of todosAlineados) {
      alineacionesMasivas.push({
        partido_id: dataPartido.id,
        equipo_id: j.equipoAux,
        jugador_id: j.id,
        es_titular: j.titular,
        entro_de_cambio: j.cambio,
        goles: j.goles || 0,
        tarjetas_amarillas: j.amarillas || 0,
        tarjetas_rojas: j.rojas || 0
      })

      // Retrocompatibilidad
      for(let i=0; i < (j.goles || 0); i++) eventosMasivos.push({ partido_id: dataPartido.id, equipo_id: j.equipoAux, jugador_id: j.id, tipo_evento: 'gol' })
      for(let i=0; i < (j.amarillas || 0); i++) eventosMasivos.push({ partido_id: dataPartido.id, equipo_id: j.equipoAux, jugador_id: j.id, tipo_evento: 'tarjeta_amarilla' })
      for(let i=0; i < (j.rojas || 0); i++) {
        eventosMasivos.push({ partido_id: dataPartido.id, equipo_id: j.equipoAux, jugador_id: j.id, tipo_evento: 'tarjeta_roja' })
        
        // SUSPENSIÓN AUTOMÁTICA
        if (!editandoId.value) {
          castigosMasivos.push({
            jugador_id: j.id,
            motivo: 'Tarjeta Roja (Pendiente de revisión del Administrador)',
            partidos_suspension: null,
            partidos_cumplidos: 0
          })
        }
      }
    }

    // 3. Ejecutar inserts paralelamente
    const queries = [ supabase.from('alineaciones_partido').insert(alineacionesMasivas) ]
    if (eventosMasivos.length > 0) queries.push(supabase.from('eventos_partido').insert(eventosMasivos))
    if (castigosMasivos.length > 0) queries.push(supabase.from('castigos').insert(castigosMasivos))

    const resultados = await Promise.all(queries)
    for (const res of resultados) {
      if (res.error) throw new Error(res.error.message)
    }

    successMsg.value = editandoId.value ? '¡Partido actualizado correctamente!' : '¡Cédula Oficial guardada! Se registró todo correctamente.'
    
    // Si era nuevo, retenemos el torneo para cargar más rápido el siguiente partido. Si editábamos, salimos.
    if (editandoId.value) {
      cancelarEdicion()
    } else {
      partido.value.equipo_local = null
      partido.value.equipo_visitante = null
      partidoSeleccionadoId.value = null
      alineacionesLocal.value = []
      alineacionesVisitante.value = []
      await alCambiarTorneo()
    }
    
    await cargarPartidosHistoricos()
    
  } catch (err) {
    errorMsg.value = `Hubo un error al guardar: ${err.message}`
  } finally {
    guardando.value = false
  }
}
</script>
