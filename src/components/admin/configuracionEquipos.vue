<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <!-- Registrar Torneo -->
    <div class="bg-white p-6 rounded-lg shadow border">
      <h3 class="text-xl font-bold mb-4 text-blue-900">Registrar Torneo</h3>
      <form @submit.prevent="guardarTorneo" class="space-y-3">
        <input v-model="nuevoTorneo.nombre" placeholder="Nombre del Torneo" class="w-full border p-2 rounded" required>
        <input type="date" v-model="nuevoTorneo.fecha_inicio" class="w-full border p-2 rounded" required>
        <button type="submit" class="w-full bg-blue-900 text-white py-2 rounded font-bold">Guardar Torneo</button>
      </form>
    </div>

    <!-- Registrar Cancha -->
    <div class="bg-white p-6 rounded-lg shadow border">
      <h3 class="text-xl font-bold mb-4 text-blue-900">Registrar Cancha</h3>
      <form @submit.prevent="guardarCancha" class="space-y-3">
        <input v-model="nuevaCancha.nombre" placeholder="Nombre (Ej: Cancha Principal)" class="w-full border p-2 rounded" required>
        <input v-model="nuevaCancha.ubicacion" placeholder="Ubicación" class="w-full border p-2 rounded">
        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded font-bold">Guardar Cancha</button>
      </form>
    </div>

    <!-- Registrar Equipo -->
    <div class="bg-white p-6 rounded-lg shadow border">
      <h3 class="text-xl font-bold mb-4 text-blue-900">Registrar Equipo</h3>
      <form @submit.prevent="guardarEquipo" class="space-y-3">
        <input v-model="nuevoEquipo.nombre" placeholder="Nombre (Ej: Tigres, Chivas)" class="w-full border p-2 rounded" required>
        <select v-model="nuevoEquipo.torneo_id" class="w-full border p-2 rounded" required>
          <option :value="null">Selecciona Torneo...</option>
          <option v-for="torneo in torneos" :key="torneo.id" :value="torneo.id">{{ torneo.nombre }}</option>
        </select>
        <select v-model="nuevoEquipo.cancha_local_id" class="w-full border p-2 rounded">
          <option :value="null">Sin cancha fija</option>
          <option v-for="cancha in canchas" :key="cancha.id" :value="cancha.id">{{ cancha.nombre }}</option>
        </select>
        <button type="submit" class="w-full bg-green-600 text-white py-2 rounded font-bold">Guardar Equipo</button>
      </form>
    </div>

    <!-- Registrar Jugador -->
    <div class="bg-white p-6 rounded-lg shadow border">
      <h3 class="text-xl font-bold mb-4 text-blue-900">Registrar Jugador</h3>
      <form @submit.prevent="guardarJugador" class="space-y-3">
        <input v-model="nuevoJugador.folio" placeholder="Folio (Credencial)" class="w-full border p-2 rounded" required>
        <input v-model="nuevoJugador.nombre" placeholder="Nombre del Jugador" class="w-full border p-2 rounded" required>
        <input type="number" v-model="nuevoJugador.numero_dorsal" placeholder="Número Dorsal" class="w-full border p-2 rounded">
        <select v-model="nuevoJugador.equipo_id" class="w-full border p-2 rounded" required>
          <option :value="null">Selecciona Equipo...</option>
          <option v-for="equipo in equipos" :key="equipo.id" :value="equipo.id">{{ equipo.nombre }}</option>
        </select>
        <button type="submit" class="w-full bg-yellow-600 text-white py-2 rounded font-bold">Guardar Jugador</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../../services/supabase'

const torneos = ref([])
const canchas = ref([])
const equipos = ref([])

const nuevoTorneo = ref({ nombre: '', fecha_inicio: '' })
const nuevaCancha = ref({ nombre: '', ubicacion: '' })
const nuevoEquipo = ref({ nombre: '', torneo_id: null, cancha_local_id: null })
const nuevoJugador = ref({ folio: '', nombre: '', numero_dorsal: null, equipo_id: null })

onMounted(async () => {
  await cargarTorneos()
  await cargarCanchas()
  await cargarEquipos()
})

const cargarTorneos = async () => {
  const { data } = await supabase.from('torneos').select('*')
  torneos.value = data || []
}

const cargarCanchas = async () => {
  const { data } = await supabase.from('canchas').select('*')
  canchas.value = data || []
}

const cargarEquipos = async () => {
  const { data } = await supabase.from('equipos').select('*')
  equipos.value = data || []
}

const guardarTorneo = async () => {
  await supabase.from('torneos').insert([nuevoTorneo.value])
  nuevoTorneo.value = { nombre: '', fecha_inicio: '' }
  cargarTorneos()
  alert('Torneo registrado.')
}

const guardarCancha = async () => {
  await supabase.from('canchas').insert([nuevaCancha.value])
  nuevaCancha.value = { nombre: '', ubicacion: '' }
  cargarCanchas()
  alert('Cancha registrada.')
}

const guardarEquipo = async () => {
  await supabase.from('equipos').insert([nuevoEquipo.value])
  nuevoEquipo.value = { nombre: '', torneo_id: null, cancha_local_id: null }
  cargarEquipos()
  alert('Equipo registrado.')
}

const guardarJugador = async () => {
  await supabase.from('jugadores').insert([nuevoJugador.value])
  nuevoJugador.value = { folio: '', nombre: '', numero_dorsal: null, equipo_id: null }
  alert('Jugador registrado.')
}
</script>