<template>
  <div class="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-md border mt-6">
    <h2 class="text-2xl font-bold mb-4">Registro de Jugadores</h2>
    
    <div class="mb-4">
      <label class="block font-bold text-gray-700 mb-2">Selecciona un Equipo</label>
      <select v-model="equipoSeleccionado" @change="cargarJugadores" class="w-full border p-2 rounded">
        <option value="">-- Elige un equipo --</option>
        <option v-for="equipo in equipos" :key="equipo.id" :value="equipo.id">
          {{ equipo.nombre }}
        </option>
      </select>
    </div>

    <form v-if="equipoSeleccionado" @submit.prevent="guardarJugador" class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 bg-gray-50 p-4 rounded border">
      <div>
        <label class="block text-sm font-bold">Folio (Credencial)</label>
        <input v-model="nuevoJugador.folio" type="text" placeholder="Ej: CRED-1029" class="w-full border p-2 rounded" required>
      </div>
      <div>
        <label class="block text-sm font-bold">Nombre Completo</label>
        <input v-model="nuevoJugador.nombre" type="text" placeholder="Nombre del jugador" class="w-full border p-2 rounded" required>
      </div>
      <div>
        <label class="block text-sm font-bold">Número de Dorsal</label>
        <input v-model="nuevoJugador.numero_dorsal" type="number" placeholder="Ej: 10" class="w-full border p-2 rounded" required>
      </div>
      <div class="md:col-span-3">
        <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-bold">
          Registrar Jugador
        </button>
      </div>
    </form>

    <div v-if="equipoSeleccionado && jugadores.length > 0">
      <h3 class="text-lg font-bold mb-2 border-b pb-2">Plantilla Actual</h3>
      <ul class="space-y-2">
        <li v-for="jugador in jugadores" :key="jugador.id" class="flex justify-between items-center bg-gray-100 p-3 rounded">
          <span><strong>{{ jugador.folio }}</strong> - {{ jugador.nombre }}</span>
          <span class="bg-gray-800 text-white px-3 py-1 rounded-full text-sm">Dorsal: {{ jugador.numero_dorsal }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../services/supabase'

const equipos = ref([])
const equipoSeleccionado = ref('')
const jugadores = ref([])

const nuevoJugador = ref({
  folio: '',
  nombre: '',
  numero_dorsal: ''
})

onMounted(async () => {
  // Cargar equipos disponibles
  const { data } = await supabase.from('equipos').select('*')
  equipos.value = data || []
})

const cargarJugadores = async () => {
  if (!equipoSeleccionado.value) return
  const { data } = await supabase
    .from('jugadores')
    .select('*')
    .eq('equipo_id', equipoSeleccionado.value)
    .order('nombre', { ascending: true })
  
  jugadores.value = data || []
}

const guardarJugador = async () => {
  const { error } = await supabase.from('jugadores').insert([{
    equipo_id: equipoSeleccionado.value,
    folio: nuevoJugador.value.folio,
    nombre: nuevoJugador.value.nombre,
    numero_dorsal: nuevoJugador.value.numero_dorsal
  }])

  if (error) {
    if (error.code === '23505') {
      alert('Error: Ese folio ya está registrado en el sistema.')
    } else {
      console.error(error)
      alert('Hubo un error al registrar al jugador.')
    }
  } else {
    alert('Jugador registrado con éxito.')
    nuevoJugador.value = { folio: '', nombre: '', numero_dorsal: '' }
    cargarJugadores() // Recargar la lista
  }
}
</script>