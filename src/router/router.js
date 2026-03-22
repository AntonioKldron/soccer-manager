import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../services/supabase' // ¡Importante para verificar la sesión!

import Inicio from '../views/inicio.vue'
import Login from '../components/auth/login.vue'
import Admin from '../views/admin.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Inicio', component: Inicio },
    { path: '/login', name: 'Login', component: Login },
    {
      path: '/admin',
      name: 'Admin',
      component: Admin,
      meta: { requiresAuth: true } // 🔒 Etiqueta secreta: Solo logueados
    }
  ]
})

// Escudo protector: Se ejecuta antes de entrar a CUALQUIER página
router.beforeEach(async (to, from, next) => {
  // Verificamos si la ruta a la que quiere ir exige autenticación
  const requiereAutenticacion = to.matched.some(record => record.meta.requiresAuth)

  // Le preguntamos a Supabase si el usuario tiene una sesión activa en el navegador
  const { data: { session } } = await supabase.auth.getSession()

  // Si requiere auth y NO hay sesión, lo pateamos a la pantalla de login
  if (requiereAutenticacion && !session) {
    next('/login')
  } else {
    // En caso contrario (ya sea que hay sesión, o no es una ruta protegida), déjalo pasar
    next()
  }
})

export default router
