<template>
  <div class="w-full">

    <div v-if="errorMsg" class="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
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
            <svg class="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
            Nuevo Torneo
          </h3>
          <form @submit.prevent="guardarTorneo" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre del Torneo</label>
              <input v-model="nuevoTorneo.nombre" type="text" placeholder="Ej: Liga Verano 2026" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2.5 bg-gray-50 text-sm border" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Fecha de Inicio</label>
              <input v-model="nuevoTorneo.fecha_inicio" type="date" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2.5 bg-gray-50 text-sm border" required>
            </div>
            <div class="flex gap-2 pt-2">
              <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm flex justify-center items-center">
                {{ editandoId ? 'Actualizar' : 'Registrar' }} Torneo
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
            <h3 class="text-lg font-bold text-gray-800">Torneos Registrados</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                  <th class="p-4 font-semibold">Nombre</th>
                  <th class="p-4 font-semibold">Fecha Inicio</th>
                  <th class="p-4 font-semibold">Registrado el</th>
                  <th class="p-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                <tr v-for="torneo in torneos" :key="torneo.id" :class="{'bg-blue-50': editandoId === torneo.id, 'hover:bg-gray-50': editandoId !== torneo.id}" class="transition-colors">
                  <td class="p-4 font-medium text-gray-900">{{ torneo.nombre }}</td>
                  <td class="p-4 text-gray-600">{{ new Date(torneo.fecha_inicio).toLocaleDateString() }}</td>
                  <td class="p-4 text-gray-500 text-sm">{{ new Date(torneo.fecha_creacion).toLocaleDateString() }}</td>
                  <td class="p-4 text-right space-x-2">
                    <button @click="editarTorneo(torneo)" class="text-blue-500 hover:text-blue-700 font-medium text-sm px-2 py-1 bg-blue-50 rounded hover:bg-blue-100 transition-colors">Editar</button>
                    <button @click="eliminarTorneo(torneo.id)" class="text-red-500 hover:text-red-700 font-medium text-sm px-2 py-1 bg-red-50 rounded hover:bg-red-100 transition-colors">Eliminar</button>
                  </td>
                </tr>
                <tr v-if="torneos.length === 0">
                  <td colspan="4" class="p-8 text-center text-gray-400">
                    <svg class="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    Aún no hay torneos registrados.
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

const torneos = ref([])
const nuevoTorneo = ref({ nombre: '', fecha_inicio: '' })
const errorMsg = ref('')
const editandoId = ref(null)

onMounted(async () => {
  await cargarTorneos()
})

const cargarTorneos = async () => {
  const { data, error } = await supabase.from('torneos').select('*').order('fecha_creacion', { ascending: false })
  if (error) console.error(error)
  torneos.value = data || []
}

const guardarTorneo = async () => {
  errorMsg.value = ''
  
  if (editandoId.value) {
    const { error } = await supabase.from('torneos').update(nuevoTorneo.value).eq('id', editandoId.value)
    if (error) { errorMsg.value = `Error al actualizar: ${error.message}`; return }
  } else {
    const { error } = await supabase.from('torneos').insert([nuevoTorneo.value])
    if (error) { errorMsg.value = `Error al guardar: ${error.message}`; return }
  }
  
  cancelarEdicion()
  await cargarTorneos()
}

const editarTorneo = (torneo) => {
  nuevoTorneo.value = { nombre: torneo.nombre, fecha_inicio: torneo.fecha_inicio }
  editandoId.value = torneo.id
}

const cancelarEdicion = () => {
  nuevoTorneo.value = { nombre: '', fecha_inicio: '' }
  editandoId.value = null
  errorMsg.value = ''
}

const eliminarTorneo = async (id) => {
  const result = await Swal.fire({
    title: '¿Seguro que deseas eliminar este torneo?',
    text: "Se borrarán en cascada todos sus equipos, jugadores y partidos asociados.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  })
  
  if (!result.isConfirmed) return
  
  const { error, data } = await supabase.from('torneos').delete().eq('id', id).select()
  
  if (error) {
    Swal.fire('No se pudo eliminar', error.message, 'error')
  } else if (!data || data.length === 0) {
    Swal.fire('Error de Permisos', 'Supabase bloqueó la eliminación (RLS) silently.', 'error')
  } else {
    Swal.fire('¡Eliminado!', 'El torneo ha sido borrado.', 'success')
    if (editandoId.value === id) cancelarEdicion()
    await cargarTorneos()
  }
}
</script>
