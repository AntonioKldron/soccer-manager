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

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-0 border-t border-slate-200">
      <!-- Formulario -->
      <div class="lg:col-span-1 border-r border-slate-200 bg-white p-6">
        <div>
          <h3 class="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <svg class="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            Modificar Acceso
          </h3>
          <div v-if="!usuarioEditando" class="text-sm text-slate-500 bg-slate-50 p-4 rounded-lg border border-slate-200 text-center">
            Selecciona "Editar" en un usuario de la tabla para cambiar su rol.
          </div>
          <form v-else @submit.prevent="guardarPerfil" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Correo del Usuario</label>
              <input :value="usuarioEditando.email" type="text" class="w-full border-slate-300 rounded-lg shadow-sm p-2.5 bg-slate-100 text-sm border font-bold text-slate-500" disabled>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Unidad de Negocio / Rol</label>
              <select v-model="formRol.rol" class="w-full border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-white text-sm border font-bold" @change="alCambiarRolForm">
                <option value="ninguno">🔒 Ninguno (Bloqueado)</option>
                <option value="admin">⭐ Administrador</option>
                <option value="delegado">👔 Delegado</option>
                <option value="arbitro">⚖️ Árbitro</option>
              </select>
            </div>
            <div v-if="formRol.rol === 'delegado'">
              <label class="block text-sm font-medium text-slate-700 mb-1">Equipo Propietario</label>
              <select v-model="formRol.equipo" class="w-full border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2.5 bg-white text-sm border" required>
                <option :value="null">Selecciona equipo...</option>
                <option v-for="e in equipos" :key="e.id" :value="e.id">{{ e.nombre }}</option>
              </select>
            </div>
            <div class="flex gap-2 pt-2">
              <button type="submit" class="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm flex justify-center items-center">
                Actualizar Rol
              </button>
              <button @click="cancelarEdicion" type="button" class="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm">
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Tabla de Datos -->
      <div class="lg:col-span-2 bg-white">
        <div class="w-full overflow-hidden">
          <div class="border-b border-slate-100 bg-slate-50 flex justify-between items-center px-6 py-4">
            <div>
              <h3 class="text-lg font-bold text-slate-800">Cuentas Registradas</h3>
              <p class="text-xs text-slate-500">Administra quién puede entrar al panel y qué puede hacer.</p>
            </div>
            <button @click="cargarDatos" class="text-slate-400 hover:text-indigo-600 transition-colors" title="Refrescar lista">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            </button>
          </div>
          <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
              <th class="p-4 font-bold">Correo Electrónico del Usuario</th>
              <th class="p-4 font-bold">Rol en el Sistema</th>
              <th class="p-4 font-bold">Equipo Asignado (Solo Delegados)</th>
              <th class="p-4 font-bold text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="user in listaCombinada" :key="user.id" class="hover:bg-indigo-50/30 transition-colors" :class="{'bg-green-50/30': user.rol === 'admin'}">
              <td class="p-4">
                <div class="flex items-center">
                  <div class="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold mr-3">
                    {{ user.email.charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <p class="font-bold text-slate-800">{{ user.email }}</p>
                    <p class="text-xs text-slate-400 font-mono">{{ user.id.slice(0,8) }}...</p>
                  </div>
                </div>
              </td>
              <td class="p-4">
                <span class="px-2 py-1 rounded-lg text-xs font-bold" :class="obtenerColorSelect(user.rolOriginal)">
                  {{ formatRol(user.rolOriginal) }}
                </span>
              </td>
              <td class="p-4">
                <span v-if="user.rolOriginal === 'delegado'" class="text-sm text-slate-600 font-medium">
                  {{ obtenerNombreEquipo(user.equipoOriginal) }}
                </span>
                <span v-else class="text-xs text-slate-400 italic">No requiere</span>
              </td>
              <td class="p-4 text-right space-x-2">
                <button @click="editarUsuario(user)" class="text-indigo-500 hover:text-indigo-700 font-medium text-sm px-2 py-1 bg-indigo-50 rounded hover:bg-indigo-100 transition-colors">Editar</button>
                <button @click="revocarAcceso(user.id)" v-if="user.rolOriginal !== 'ninguno'" class="text-red-500 hover:text-red-700 font-medium text-sm px-2 py-1 bg-red-50 rounded hover:bg-red-100 transition-colors">Eliminar rol</button>
              </td>
            </tr>
            <tr v-if="listaCombinada.length === 0">
              <td colspan="4" class="p-12 text-center text-slate-400">
                <svg class="w-16 h-16 mx-auto text-slate-200 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                <div class="text-lg font-bold text-slate-600">Nadie se ha registrado en el sistema.</div>
                <div class="mt-1">Pídeles que vayan a la página de login, usen la opción "Sign Up" o que tú los invites.</div>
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
import { ref, onMounted, computed } from 'vue'
import { supabase } from '../../services/supabase'
import Swal from 'sweetalert2'

const errorMsg = ref('')

const cuentasDB = ref([])
const perfilesDB = ref([])
const equipos = ref([])

onMounted(async () => {
  await cargarDatos()
})

const cargarDatos = async () => {
  errorMsg.value = ''
  const [resCuentas, resPerfiles, resEq] = await Promise.all([
    supabase.from('usuarios_registrados').select('*').order('fecha_registro', { ascending: false }),
    supabase.from('perfiles').select('*'),
    supabase.from('equipos').select('id, nombre').order('nombre')
  ])
  
  // Guardados estables
  cuentasDB.value = resCuentas.data || []
  perfilesDB.value = resPerfiles.data || []
  equipos.value = resEq.data || []
}

// Mapeos Dinámicos
const listaCombinada = computed(() => {
  return cuentasDB.value.map(cuenta => {
    const perfil = perfilesDB.value.find(p => p.id === cuenta.id)
    return {
      id: cuenta.id,
      email: cuenta.email,
      rolOriginal: perfil ? perfil.rol : 'ninguno',
      equipoOriginal: perfil ? perfil.equipo_id : null,
      
      // Variables bindeables reactivas a la vista
      rolTemporal: perfil ? perfil.rol : 'ninguno',
      equipoTemporal: perfil ? perfil.equipo_id : null,
      guardando: false
    }
  })
})

const usuarioEditando = ref(null)
const formRol = ref({ rol: 'ninguno', equipo: null })

const editarUsuario = (user) => {
  usuarioEditando.value = user
  formRol.value = { 
    rol: user.rolOriginal, 
    equipo: user.equipoOriginal 
  }
}

const cancelarEdicion = () => {
  usuarioEditando.value = null
  formRol.value = { rol: 'ninguno', equipo: null }
}

const formatRol = (rol) => {
  if (rol === 'admin') return '⭐ Administrador'
  if (rol === 'delegado') return '👔 Delegado'
  if (rol === 'arbitro') return '⚖️ Árbitro'
  return '🔒 Ninguno'
}

const obtenerNombreEquipo = (id) => {
  const e = equipos.value.find(x => x.id === id)
  return e ? e.nombre : 'Desconocido'
}

const alCambiarRolForm = () => {
  if (formRol.value.rol !== 'delegado') {
    formRol.value.equipo = null
  }
}

const revocarAcceso = async (userId) => {
  const conf = await Swal.fire({
    title: '¿Revocar a este usuario?',
    text: "Se eliminará su Rol y perderá acceso al sistema. Quedará como 'Ninguno'.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonText: 'Cancelar'
  })
  if (!conf.isConfirmed) return

  const { error } = await supabase.from('perfiles').delete().eq('id', userId)
  if (error) { Swal.fire('Error', error.message, 'error'); return }
  Swal.fire('Bloqueado', `Acceso revocado, no podrá entrar más.`, 'success')
  if (usuarioEditando.value && usuarioEditando.value.id === userId) cancelarEdicion()
  await cargarDatos()
}

const obtenerColorSelect = (rol) => {
  if (rol === 'admin') return 'text-green-700 bg-green-50'
  if (rol === 'delegado') return 'text-indigo-700 bg-indigo-50'
  if (rol === 'arbitro') return 'text-yellow-700 bg-yellow-50'
  return 'text-slate-500 bg-slate-100'
}

const guardarPerfil = async () => {
  const user = usuarioEditando.value
  
  if (formRol.value.rol === 'ninguno') {
    // Borrar el perfil para bloquearlo
    const { error } = await supabase.from('perfiles').delete().eq('id', user.id)
    if (error) { Swal.fire('Error', error.message, 'error'); return }
    Swal.fire('Bloqueado', `Le quitaste el acceso por completo a ${user.email}`, 'success')
  } else {
    // Upsert (Insert/Update)
    const insert = {
      id: user.id,
      rol: formRol.value.rol,
      equipo_id: formRol.value.rol === 'delegado' ? formRol.value.equipo : null
    }
    const { error } = await supabase.from('perfiles').upsert(insert)
    if (error) { Swal.fire('Error', error.message, 'error'); return }
    Swal.fire('Otorgado', `Se actualizaron los permisos de ${user.email}`, 'success')
  }
  
  cancelarEdicion()
  await cargarDatos()
}
</script>
