<template>
  <div class="bg-white shadow border rounded-lg p-6">
    <h3 class="text-2xl font-bold mb-6 text-blue-900 border-b pb-2">Cédula del Partido</h3>
    
    <div class="flex flex-col md:flex-row gap-4 mb-6">
      <div class="w-full md:w-1/2">
        <label class="block font-bold mb-2">Torneo</label>
        <select v-model="partido.torneo_id" class="w-full border p-2 rounded">
          <option :value="null">Selecciona Torneo...</option>
          <option v-for="torneo in torneos" :key="torneo.id" :value="torneo.id">{{ torneo.nombre }}</option>
        </select>
      </div>
      <div class="w-full md:w-1/2">
        <label class="block font-bold mb-2">Cancha</label>
        <select v-model="partido.cancha_id" class="w-full border p-2 rounded">
          <option :value="null">Selecciona Cancha...</option>
          <option v-for="cancha in canchas" :key="cancha.id" :value="cancha.id">{{ cancha.nombre }}</option>
        </select>
      </div>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      <div class="bg-gray-50 p-4 rounded border">
        <label class="block font-black mb-2 text-lg">Local</label>
        <select v-model="partido.equipo_local" @change="cargarJugadores('local')" class="w-full border p-2 rounded mb-3">
          <option :value="null">Selecciona equipo...</option>
          <option v-for="equipo in equipos" :key="equipo.id" :value="equipo">{{ equipo.nombre }}</option>
        </select>
        <div class="flex items-center justify-between">
          <span class="font-bold">Goles:</span>
          <input type="number" v-model="partido.goles_local" min="0" class="w-20 border p-2 rounded text-center text-xl font-bold">
        </div>
      </div>

      <div class="bg-gray-50 p-4 rounded border">
        <label class="block font-black mb-2 text-lg">Visitante</label>
        <select v-model="partido.equipo_visitante" @change="cargarJugadores('visitante')" class="w-full border p-2 rounded mb-3">
          <option :value="null">Selecciona equipo...</option>
          <option v-for="equipo in equipos" :key="equipo.id" :value="equipo">{{ equipo.nombre }}</option>
        </select>
        <div class="flex items-center justify-between">
          <span class="font-bold">Goles:</span>
          <input type="number" v-model="partido.goles_visitante" min="0" class="w-20 border p-2 rounded text-center text-xl font-bold">
        </div>
      </div>
    </div>

    <div v-if="partido.equipo_local && partido.equipo_visitante" class="mb-8 border-t pt-6">
      <h4 class="text-xl font-bold mb-4">Agregar Suceso</h4>
      <div class="flex flex-wrap gap-2 mb-4">
        <select v-model="nuevoEvento.jugador" class="border p-2 rounded flex-grow min-w-[200px]">
          <option value="">Selecciona Jugador...</option>
          <optgroup :label="partido.equipo_local.nombre">
            <option v-for="j in jugadoresLocal" :key="j.id" :value="j">{{ j.nombre }} ({{j.numero_dorsal}})</option>
          </optgroup>
          <optgroup :label="partido.equipo_visitante.nombre">
            <option v-for="j in jugadoresVisitante" :key="j.id" :value="j">{{ j.nombre }} ({{j.numero_dorsal}})</option>
          </optgroup>
        </select>
        
        <select v-model="nuevoEvento.tipo" class="border p-2 rounded">
          <option value="gol">Gol ⚽</option>
          <option value="tarjeta_amarilla">Amarilla 🟨</option>
          <option value="tarjeta_roja">Roja 🟥</option>
        </select>
        
        <input type="number" v-model="nuevoEvento.minuto" placeholder="Min" class="border p-2 rounded w-20 text-center">
        <button @click="agregarEvento" class="bg-gray-800 text-white px-4 py-2 rounded font-bold hover:bg-black">Añadir</button>
      </div>

      <ul class="space-y-1">
        <li v-for="(evento, i) in eventos" :key="i" class="bg-gray-100 px-3 py-2 rounded flex justify-between">
          <span>Min {{ evento.minuto }}' - <strong>{{ evento.jugador.nombre }}</strong></span>
          <span>{{ evento.tipo === 'gol' ? '⚽' : evento.tipo === 'tarjeta_amarilla' ? '🟨' : '🟥' }}</span>
        </li>
      </ul>
    </div>

    <button @click="guardarPartido" class="w-full bg-blue-600 text-white py-4 rounded font-black text-xl hover:bg-blue-700 transition shadow-lg">
      GUARDAR PARTIDO OFICIAL
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../../services/supabase'

const torneos = ref([])
const canchas = ref([])
const equipos = ref([])
const partido = ref({ torneo_id: null, cancha_id: null, equipo_local: null, equipo_visitante: null, goles_local: 0, goles_visitante: 0 })
const jugadoresLocal = ref([])
const jugadoresVisitante = ref([])

const eventos = ref([])
const nuevoEvento = ref({ jugador: '', tipo: 'gol', minuto: '' })

onMounted(async () => {
  const [resEquipos, resTorneos, resCanchas] = await Promise.all([
    supabase.from('equipos').select('*'),
    supabase.from('torneos').select('*'),
    supabase.from('canchas').select('*')
  ])
  equipos.value = resEquipos.data || []
  torneos.value = resTorneos.data || []
  canchas.value = resCanchas.data || []
})

const cargarJugadores = async (lado) => {
  const equipoId = lado === 'local' ? partido.value.equipo_local?.id : partido.value.equipo_visitante?.id
  if (!equipoId) return

  const { data } = await supabase.from('jugadores').select('*').eq('equipo_id', equipoId)
  if (lado === 'local') jugadoresLocal.value = data
  else jugadoresVisitante.value = data
}

const agregarEvento = () => {
  if (!nuevoEvento.value.jugador || !nuevoEvento.value.minuto) return
  eventos.value.push({ ...nuevoEvento.value })
  nuevoEvento.value = { jugador: '', tipo: 'gol', minuto: '' }
}

const guardarPartido = async () => {
  if (!partido.value.torneo_id || !partido.value.cancha_id || !partido.value.equipo_local || !partido.value.equipo_visitante) {
    return alert("Faltan datos obligatorios del partido (Torneo, Cancha o Equipos).")
  }

  // 1. Guardar partido
  const { data: dataPartido, error: errorPartido } = await supabase
    .from('partidos')
    .insert([{
      torneo_id: partido.value.torneo_id,
      cancha_id: partido.value.cancha_id,
      equipo_local_id: partido.value.equipo_local.id,
      equipo_visitante_id: partido.value.equipo_visitante.id,
      goles_local: partido.value.goles_local,
      goles_visitante: partido.value.goles_visitante,
      fecha_partido: new Date(),
      jugado: true
    }])
    .select()
    .single()

  if (errorPartido) return alert("Error al guardar partido: " + errorPartido.message)

  // 2. Guardar eventos (goles, tarjetas)
  if (eventos.value.length > 0) {
    const eventosInsert = eventos.value.map(e => ({
      partido_id: dataPartido.id,
      jugador_id: e.jugador.id,
      equipo_id: e.jugador.equipo_id,
      tipo_evento: e.tipo,
      minuto: e.minuto
    }))
    await supabase.from('eventos_partido').insert(eventosInsert)
  }

  alert('¡Partido guardado! La tabla general se ha actualizado.')
  // Limpiar form
  partido.value = { torneo_id: null, cancha_id: null, equipo_local: null, equipo_visitante: null, goles_local: 0, goles_visitante: 0 }
  eventos.value = []
}
</script>