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
            <svg class="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            Nuevo Equipo
          </h3>
          <form @submit.prevent="guardarEquipo" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
              <input v-model="nuevoEquipo.nombre" type="text" placeholder="Ej: Tigres, Chivas" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-gray-50 text-sm border" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Torneo</label>
              <select v-model="nuevoEquipo.torneo_id" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-gray-50 text-sm border" required>
                <option :value="null">Selecciona Torneo...</option>
                <option v-for="torneo in torneos" :key="torneo.id" :value="torneo.id">{{ torneo.nombre }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Cancha Local</label>
              <select v-model="nuevoEquipo.cancha_local_id" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-gray-50 text-sm border">
                <option :value="null">Sin cancha fija</option>
                <option v-for="cancha in canchas" :key="cancha.id" :value="cancha.id">{{ cancha.nombre }}</option>
              </select>
            </div>
            <div class="flex gap-2 pt-2">
              <button type="submit" class="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm flex justify-center items-center">
                {{ editandoId ? 'Actualizar' : 'Registrar' }} Equipo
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
        <div class="w-full overflow-hidden flex flex-col h-full">
          <div class="border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h3 class="text-lg font-bold text-gray-800">Equipos Registrados</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                  <th class="p-4 font-semibold">Equipo</th>
                  <th class="p-4 font-semibold">Torneo</th>
                  <th class="p-4 font-semibold">Cancha Local</th>
                  <th class="p-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                <tr v-for="equipo in equipos" :key="equipo.id" :class="{'bg-indigo-50': editandoId === equipo.id, 'hover:bg-gray-50': editandoId !== equipo.id}" class="transition-colors">
                  <td class="p-4 font-bold text-gray-900">{{ equipo.nombre }}</td>
                  <td class="p-4 text-gray-600">{{ obtenerNombreTorneo(equipo.torneo_id) }}</td>
                  <td class="p-4 text-gray-600">{{ obtenerNombreCancha(equipo.cancha_local_id) }}</td>
                  <td class="p-4 text-right space-x-2">
                    <button @click="editarEquipo(equipo)" class="text-indigo-500 hover:text-indigo-700 font-medium text-sm px-2 py-1 bg-indigo-50 rounded hover:bg-indigo-100 transition-colors">Editar</button>
                    <button @click="eliminarEquipo(equipo.id)" class="text-red-500 hover:text-red-700 font-medium text-sm px-2 py-1 bg-red-50 rounded hover:bg-red-100 transition-colors">Eliminar</button>
                  </td>
                </tr>
                <tr v-if="equipos.length === 0">
                  <td colspan="4" class="p-8 text-center text-gray-400">
                    Aún no hay equipos registrados.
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

const equipos = ref([])
const torneos = ref([])
const canchas = ref([])

const nuevoEquipo = ref({ nombre: '', torneo_id: null, cancha_local_id: null })
const errorMsg = ref('')
const editandoId = ref(null)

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

const cargarEquipos = async () => {
  const { data } = await supabase.from('equipos').select('*')
  equipos.value = data || []
}

const obtenerNombreTorneo = (id) => {
  const t = torneos.value.find(x => x.id === id)
  return t ? t.nombre : 'Desconocido'
}

const obtenerNombreCancha = (id) => {
  const c = canchas.value.find(x => x.id === id)
  return c ? c.nombre : 'Sin Cancha Fija'
}

const guardarEquipo = async () => {
  errorMsg.value = ''
  
  if (editandoId.value) {
    const { error } = await supabase.from('equipos').update(nuevoEquipo.value).eq('id', editandoId.value)
    if (error) { errorMsg.value = `Error al actualizar: ${error.message}`; return }
  } else {
    const { error } = await supabase.from('equipos').insert([nuevoEquipo.value])
    if (error) { errorMsg.value = `Error al guardar: ${error.message}`; return }
  }
  
  cancelarEdicion()
  await cargarEquipos()
}

const editarEquipo = (equipo) => {
  nuevoEquipo.value = { nombre: equipo.nombre, torneo_id: equipo.torneo_id, cancha_local_id: equipo.cancha_local_id }
  editandoId.value = equipo.id
}

const cancelarEdicion = () => {
  nuevoEquipo.value = { nombre: '', torneo_id: null, cancha_local_id: null }
  editandoId.value = null
  errorMsg.value = ''
}

const eliminarEquipo = async (id) => {
  const result = await Swal.fire({
    title: '¿Eliminar equipo?',
    text: "Se borrarán en cascada todos sus jugadores y partidos asociados.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  })
  
  if (!result.isConfirmed) return
  
  const { error, data } = await supabase.from('equipos').delete().eq('id', id).select()
  
  if (error) {
    Swal.fire('Error en la Eliminación', error.message, 'error')
  } else if (!data || data.length === 0) {
    Swal.fire('Eliminación Bloqueada', 'Supabase bloqueó silenciosamente la petición por falta de permisos RLS o la tabla está corrompida.', 'warning')
  } else {
    Swal.fire('Listo', 'Equipo eliminado correctamente.', 'success')
    if (editandoId.value === id) cancelarEdicion()
    await cargarEquipos()
  }
}
</script>
