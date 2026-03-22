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
            <svg class="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            Nueva Cancha
          </h3>
          <form @submit.prevent="guardarCancha" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
              <input v-model="nuevaCancha.nombre" type="text" placeholder="Ej: Cancha Principal" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-500 focus:ring-green-500 p-2.5 bg-gray-50 text-sm border" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
              <input v-model="nuevaCancha.ubicacion" type="text" placeholder="Ej: Zona Norte" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-500 focus:ring-green-500 p-2.5 bg-gray-50 text-sm border">
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Latitud (GPS)</label>
                <input v-model="nuevaCancha.latitud" type="number" step="any" placeholder="Ej: 19.4326" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-500 focus:ring-green-500 p-2.5 bg-gray-50 text-sm border">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Longitud (GPS)</label>
                <input v-model="nuevaCancha.longitud" type="number" step="any" placeholder="Ej: -99.1332" class="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-500 focus:ring-green-500 p-2.5 bg-gray-50 text-sm border">
              </div>
            </div>
            <div class="flex gap-2 pt-2">
              <button type="submit" class="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm flex justify-center items-center">
                {{ editandoId ? 'Actualizar' : 'Registrar' }} Cancha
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
            <h3 class="text-lg font-bold text-gray-800">Canchas Registradas</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                  <th class="p-4 font-semibold">Nombre</th>
                  <th class="p-4 font-semibold">Ubicación</th>
                  <th class="p-4 font-semibold">Coordenadas GPS</th>
                  <th class="p-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                <tr v-for="cancha in canchas" :key="cancha.id" :class="{'bg-green-50': editandoId === cancha.id, 'hover:bg-gray-50': editandoId !== cancha.id}" class="transition-colors">
                  <td class="p-4 font-medium text-gray-900">{{ cancha.nombre }}</td>
                  <td class="p-4 text-gray-600">{{ cancha.ubicacion || 'N/A' }}</td>
                  <td class="p-4">
                    <div class="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded inline-block font-mono" v-if="cancha.latitud">
                      {{ cancha.latitud }}, {{ cancha.longitud }}
                    </div>
                    <span v-else class="text-xs text-gray-400 italic">No asignado</span>
                  </td>
                  <td class="p-4 text-right space-x-2">
                    <button @click="editarCancha(cancha)" class="text-green-500 hover:text-green-700 font-medium text-sm px-2 py-1 bg-green-50 rounded hover:bg-green-100 transition-colors">Editar</button>
                    <button @click="eliminarCancha(cancha.id)" class="text-red-500 hover:text-red-700 font-medium text-sm px-2 py-1 bg-red-50 rounded hover:bg-red-100 transition-colors">Eliminar</button>
                  </td>
                </tr>
                <tr v-if="canchas.length === 0">
                  <td colspan="4" class="p-8 text-center text-gray-400">
                    <svg class="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    Aún no hay canchas registradas.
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

const canchas = ref([])
const nuevaCancha = ref({ nombre: '', ubicacion: '', latitud: null, longitud: null })
const errorMsg = ref('')
const editandoId = ref(null)

onMounted(async () => {
  await cargarCanchas()
})

const cargarCanchas = async () => {
  const { data, error } = await supabase.from('canchas').select('*')
  if (error) console.error(error)
  canchas.value = data || []
}

const guardarCancha = async () => {
  errorMsg.value = ''
  
  const payload = { ...nuevaCancha.value }

  // 1. Limpiar strings vacíos y validar Latitud
  if (payload.latitud === '' || payload.latitud === null || payload.latitud === undefined) {
    payload.latitud = null
  } else {
    payload.latitud = parseFloat(payload.latitud)
    if (isNaN(payload.latitud) || payload.latitud < -90 || payload.latitud > 90) {
      errorMsg.value = 'Latitud inválida. Revisa el punto decimal (Debe estar entre -90 y 90).'
      return
    }
  }

  // 2. Limpiar strings vacíos y validar Longitud
  if (payload.longitud === '' || payload.longitud === null || payload.longitud === undefined) {
    payload.longitud = null
  } else {
    payload.longitud = parseFloat(payload.longitud)
    if (isNaN(payload.longitud) || payload.longitud < -180 || payload.longitud > 180) {
      errorMsg.value = 'Longitud inválida. Revisa el punto decimal (Debe estar entre -180 y 180).'
      return
    }
  }
  
  if (editandoId.value) {
    const { error } = await supabase.from('canchas').update(payload).eq('id', editandoId.value)
    if (error) { errorMsg.value = `Error al actualizar: ${error.message}`; return }
  } else {
    const { error } = await supabase.from('canchas').insert([payload])
    if (error) { errorMsg.value = `Error al guardar: ${error.message}`; return }
  }
  
  cancelarEdicion()
  await cargarCanchas()
}

const editarCancha = (cancha) => {
  nuevaCancha.value = { nombre: cancha.nombre, ubicacion: cancha.ubicacion, latitud: cancha.latitud, longitud: cancha.longitud }
  editandoId.value = cancha.id
}

const cancelarEdicion = () => {
  nuevaCancha.value = { nombre: '', ubicacion: '', latitud: null, longitud: null }
  editandoId.value = null
  errorMsg.value = ''
}

const eliminarCancha = async (id) => {
  const result = await Swal.fire({
    title: '¿Seguro que deseas eliminar esta cancha?',
    text: "Piénsalo dos veces.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  })
  
  if (!result.isConfirmed) return
  
  const { error, data } = await supabase.from('canchas').delete().eq('id', id).select()
  
  if (error) {
    Swal.fire('Error', `La base de datos rechazó la eliminación: ${error.message}`, 'error')
  } else if (!data || data.length === 0) {
    Swal.fire('Bloqueado', 'El registro no se pudo eliminar (probablemente por falta de permisos UPDATE/DELETE en RLS).', 'error')
  } else {
    Swal.fire('¡Eliminada!', 'La cancha ha sido borrada.', 'success')
    if (editandoId.value === id) cancelarEdicion()
    await cargarCanchas()
  }
}
</script>
