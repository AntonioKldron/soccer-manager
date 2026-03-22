<template>
  <div class="w-full">

    <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm text-red-700 font-medium">{{ errorMsg }}</p>
          <p class="text-xs text-red-500 mt-1">Asegúrate de haber iniciado sesión como administrador.</p>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-0 border-t border-slate-200">
      <!-- Formulario -->
      <div class="lg:col-span-1 border-r border-slate-200 bg-white">
        <div>
          <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <svg class="w-5 h-5 mr-2 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            Nuevo Jugador
          </h3>
          <form @submit.prevent="guardarJugador" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Folio (Credencial)</label>
              <input v-model="nuevoJugador.folio" type="text" placeholder="Ej: JUG-001" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-yellow-500 focus:ring-yellow-500 p-2.5 bg-gray-50 text-sm border" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
              <input v-model="nuevoJugador.nombre" type="text" placeholder="Nombre completo" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-yellow-500 focus:ring-yellow-500 p-2.5 bg-gray-50 text-sm border" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Número Dorsal</label>
              <input v-model="nuevoJugador.numero_dorsal" type="number" placeholder="Ej: 10" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-yellow-500 focus:ring-yellow-500 p-2.5 bg-gray-50 text-sm border">
            </div>
            <div v-if="userRole === 'admin'">
              <label class="block text-sm font-medium text-gray-700 mb-1">Equipo</label>
              <select v-model="nuevoJugador.equipo_id" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-yellow-500 focus:ring-yellow-500 p-2.5 bg-gray-50 text-sm border" required>
                <option :value="null">Selecciona Equipo...</option>
                <option v-for="equipo in equipos" :key="equipo.id" :value="equipo.id">{{ equipo.nombre }}</option>
              </select>
            </div>
            <div v-else class="p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-800 font-bold flex items-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              Jugador será asignado automáticamente a tu equipo.
            </div>
            <div class="flex gap-2 pt-2">
              <button type="submit" class="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm flex justify-center items-center">
                {{ editandoId ? 'Actualizar' : 'Registrar' }} Jugador
              </button>
              <button v-if="editandoId" @click="cancelarEdicion" type="button" class="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm">
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Tabla de Datos -->
      <div class="lg:col-span-2 bg-white">
        <div class="w-full overflow-hidden">
          <div class="border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h3 class="text-lg font-bold text-gray-800">Jugadores Registrados</h3>
            
            <select v-if="userRole === 'admin'" v-model="equipoFiltro" class="border-gray-300 rounded-md text-sm border p-1" @change="filtrarJugadores">
              <option :value="null">Todos los equipos</option>
              <option v-for="equipo in equipos" :key="equipo.id" :value="equipo.id">{{ equipo.nombre }}</option>
            </select>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                  <th class="p-4 font-semibold">Folio</th>
                  <th class="p-4 font-semibold">Jugador</th>
                  <th class="p-4 font-semibold text-center">Dorsal</th>
                  <th class="p-4 font-semibold">Equipo</th>
                  <th class="p-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                <tr v-for="jugador in jugadoresFiltrados" :key="jugador.id" :class="{'bg-yellow-50': editandoId === jugador.id, 'hover:bg-gray-50': editandoId !== jugador.id}" class="transition-colors">
                  <td class="p-4 text-gray-500 font-mono text-sm">{{ jugador.folio }}</td>
                  <td class="p-4 font-bold text-gray-900">{{ jugador.nombre }}</td>
                  <td class="p-4 text-center font-bold text-gray-600">{{ jugador.numero_dorsal || '-' }}</td>
                  <td class="p-4 text-gray-600">{{ obtenerNombreEquipo(jugador.equipo_id) }}</td>
                  <td class="p-4 text-right space-x-2">
                    <button @click="editarJugador(jugador)" class="text-yellow-600 hover:text-yellow-700 font-medium text-sm px-2 py-1 bg-yellow-100 rounded hover:bg-yellow-200 transition-colors">Editar</button>
                    <button @click="eliminarJugador(jugador.id)" class="text-red-500 hover:text-red-700 font-medium text-sm px-2 py-1 bg-red-50 rounded hover:bg-red-100 transition-colors">Eliminar</button>
                  </td>
                </tr>
                <tr v-if="jugadoresFiltrados.length === 0">
                  <td colspan="5" class="p-8 text-center text-gray-400">
                    No se encontraron jugadores.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../../services/supabase'
import Swal from 'sweetalert2'

const jugadores = ref([])
const jugadoresFiltrados = ref([])
const equipos = ref([])

const nuevoJugador = ref({ folio: '', nombre: '', numero_dorsal: null, equipo_id: null })
const errorMsg = ref('')
const equipoFiltro = ref(null)
const editandoId = ref(null)

const userRole = ref(localStorage.getItem('userRole') || 'admin')
const userEquipoId = ref(localStorage.getItem('userEquipoId'))

onMounted(async () => {
  const { data: dataEquipos } = await supabase.from('equipos').select('*')
  equipos.value = dataEquipos || []
  
  await cargarJugadores()
})

const cargarJugadores = async () => {
  const { data } = await supabase.from('jugadores').select('*')
  jugadores.value = data || []
  filtrarJugadores()
}

const filtrarJugadores = () => {
  if (userRole.value === 'delegado' && userEquipoId.value) {
    jugadoresFiltrados.value = jugadores.value.filter(j => j.equipo_id === userEquipoId.value)
    return
  }
  if (equipoFiltro.value) {
    jugadoresFiltrados.value = jugadores.value.filter(j => j.equipo_id === equipoFiltro.value)
  } else {
    jugadoresFiltrados.value = jugadores.value
  }
}

const obtenerNombreEquipo = (id) => {
  const e = equipos.value.find(x => x.id === id)
  return e ? e.nombre : 'Desconocido'
}

const guardarJugador = async () => {
  errorMsg.value = ''
  
  if (userRole.value === 'delegado' && userEquipoId.value) {
    nuevoJugador.value.equipo_id = userEquipoId.value
  }

  
  if (editandoId.value) {
    const { error } = await supabase.from('jugadores').update(nuevoJugador.value).eq('id', editandoId.value)
    if (error) { errorMsg.value = `Error al actualizar: ${error.message}`; return }
  } else {
    const { error } = await supabase.from('jugadores').insert([nuevoJugador.value])
    if (error) { errorMsg.value = `Error al guardar: ${error.message}`; return }
  }
  
  cancelarEdicion()
  await cargarJugadores()
}

const editarJugador = (jugador) => {
  nuevoJugador.value = { folio: jugador.folio, nombre: jugador.nombre, numero_dorsal: jugador.numero_dorsal, equipo_id: jugador.equipo_id }
  editandoId.value = jugador.id
}

const cancelarEdicion = () => {
  nuevoJugador.value = { folio: '', nombre: '', numero_dorsal: null, equipo_id: null }
  editandoId.value = null
  errorMsg.value = ''
}

const eliminarJugador = async (id) => {
  const result = await Swal.fire({
    title: '¿Eliminar jugador?',
    text: "Perderá todas sus estadísticas históricas en partidos.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  })
  
  if (!result.isConfirmed) return
  
  const { error, data } = await supabase.from('jugadores').delete().eq('id', id).select()
  
  if (error) {
    Swal.fire('Error en la Eliminación', error.message, 'error')
  } else if (!data || data.length === 0) {
    Swal.fire('Eliminación Bloqueada', 'No tienes permisos RLS suficientes o ocurrió un error silencioso.', 'warning')
  } else {
    Swal.fire('Listo', 'Jugador borrado con éxito.', 'success')
    if (editandoId.value === id) cancelarEdicion()
    await cargarJugadores()
  }
}
</script>
