<template>
  <div class="min-h-[calc(100vh-56px)] bg-slate-50 font-sans">
    
    <!-- Header Especial Inicio -->
    <div class="w-full flex flex-col md:flex-row justify-between items-center bg-white border-b border-slate-200 px-4 py-4 mb-0">
      <div>
        <h1 class="text-4xl md:text-5xl font-black text-slate-900 tracking-tight flex items-center">
          <svg class="w-10 h-10 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
          Portal Estadístico
        </h1>
      </div>

      <!-- Selector de Torneo Premium -->
      <div v-if="torneos.length > 0" class="w-full md:w-auto bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex items-center">
        <span class="pl-4 pr-2 text-slate-400 font-bold uppercase text-xs tracking-wider">LIGA:</span>
        <select v-model="selectedTorneo" class="bg-transparent border-none focus:ring-0 text-slate-800 font-black text-xl cursor-pointer py-2 pr-8 outline-none">
          <option v-for="t in torneos" :key="t.id" :value="t.id">{{ t.nombre }}</option>
        </select>
      </div>
    </div>

    <!-- Tabs Navigation -->
    <div v-if="torneos.length > 0 && selectedTorneo" class="w-full bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div class="max-w-7xl mx-auto flex space-x-2 md:space-x-6 overflow-x-auto px-4 hide-scrollbar">
        <button @click="publicTab = 'resumen'" :class="publicTab === 'resumen' ? 'border-b-2 border-blue-600 text-blue-800 font-black' : 'text-slate-500 font-bold hover:text-slate-800'" class="py-4 px-2 whitespace-nowrap transition-colors uppercase tracking-wider text-xs md:text-sm">Tablero General</button>
        <button @click="publicTab = 'jornadas'" :class="publicTab === 'jornadas' ? 'border-b-2 border-blue-600 text-blue-800 font-black' : 'text-slate-500 font-bold hover:text-slate-800'" class="py-4 px-2 whitespace-nowrap transition-colors uppercase tracking-wider text-xs md:text-sm">Calendario de Jornadas</button>
        <button @click="publicTab = 'equipos'" :class="publicTab === 'equipos' ? 'border-b-2 border-blue-600 text-blue-800 font-black' : 'text-slate-500 font-bold hover:text-slate-800'" class="py-4 px-2 whitespace-nowrap transition-colors uppercase tracking-wider text-xs md:text-sm">Stats Especiales por Equipo</button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="max-w-7xl mx-auto flex flex-col items-center justify-center py-20">
      <div class="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mb-4"></div>
      <p class="text-slate-500 font-bold animate-pulse">Calculando estadísticas oficiales...</p>
    </div>

    <div v-else-if="torneos.length === 0" class="max-w-7xl mx-auto bg-white p-12 rounded-3xl shadow-sm border border-slate-200 text-center">
      <svg class="w-24 h-24 mx-auto text-slate-300 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
      <h2 class="text-3xl font-black text-slate-800 mb-2">Aún no hay torneos</h2>
      <p class="text-slate-500 text-lg">Entra al Panel de Administración para crear tu primera liga.</p>
    </div>

    <!-- Contenedor Base -->
    <div v-else class="w-full">
      
      <!-- TAB 1: RESUMEN GENERAL (Original) -->
      <div v-if="publicTab === 'resumen'" class="space-y-0">

      <!-- Highlights Top 3 Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-0 border-b border-slate-200">
        <!-- Tarjeta Goleador -->
        <div class="bg-gradient-to-br from-yellow-400 to-amber-600 p-6 text-white relative overflow-hidden border-r border-amber-500/30">
          <svg class="absolute -right-6 -bottom-6 w-32 h-32 text-amber-500 opacity-50" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"></path></svg>
          <div class="relative z-10">
            <h4 class="text-yellow-100 font-bold uppercase tracking-wider text-sm mb-1">Máximo Romperredes</h4>
            <div v-if="goleo.length > 0">
              <h2 class="text-3xl font-black truncate">{{ goleo[0].nombre_jugador }}</h2>
              <p class="text-yellow-100 font-medium mb-4">{{ goleo[0].nombre_equipo }}</p>
              <div class="inline-block bg-white text-amber-600 px-4 py-1.5 rounded-full font-black text-xl shadow-sm">
                {{ goleo[0].goles }} Goles
              </div>
            </div>
            <div v-else class="text-yellow-100 mt-4 italic">Sin registros</div>
          </div>
        </div>

        <!-- Tarjeta Ofensiva -->
        <div class="bg-gradient-to-br from-blue-500 to-indigo-700 p-6 text-white relative overflow-hidden border-r border-indigo-500/30">
          <svg class="absolute -right-4 -bottom-4 w-32 h-32 text-indigo-600 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
          <div class="relative z-10">
            <h4 class="text-blue-100 font-bold uppercase tracking-wider text-sm mb-1">Mejor Ofensiva</h4>
            <div v-if="mejorOfensiva.length > 0">
              <h2 class="text-3xl font-black truncate">{{ mejorOfensiva[0].nombre_equipo }}</h2>
              <p class="text-blue-200 font-medium mb-4">Ataque Imparable</p>
              <div class="inline-block bg-white text-indigo-600 px-4 py-1.5 rounded-full font-black text-xl shadow-sm">
                {{ mejorOfensiva[0].goles_a_favor }} GF
              </div>
            </div>
            <div v-else class="text-blue-200 mt-4 italic">Sin registros</div>
          </div>
        </div>

        <!-- Tarjeta Defensiva -->
        <div class="bg-gradient-to-br from-emerald-400 to-teal-600 p-6 text-white relative overflow-hidden">
          <svg class="absolute -right-4 -bottom-4 w-32 h-32 text-teal-500 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
          <div class="relative z-10">
            <h4 class="text-emerald-100 font-bold uppercase tracking-wider text-sm mb-1">Mejor Defensiva (Muro)</h4>
            <div v-if="mejorDefensiva.length > 0 && partidosHistoricos.length > 0">
              <h2 class="text-3xl font-black truncate">{{ mejorDefensiva[0].nombre_equipo }}</h2>
              <p class="text-emerald-100 font-medium mb-4">Defensa de Hierro</p>
              <div class="inline-block bg-white text-teal-600 px-4 py-1.5 rounded-full font-black text-xl shadow-sm">
                {{ mejorDefensiva[0].goles_en_contra }} GC
              </div>
            </div>
            <div v-else class="text-emerald-100 mt-4 italic">Sin registros</div>
          </div>
        </div>
      </div>

      <!-- Main Columns -->
      <div class="flex flex-col xl:flex-row gap-0">
        
        <!-- Left Column: Tables -->
        <div class="xl:w-2/3 space-y-0 border-r border-slate-200">
          
          <!-- TABLA GENERAL -->
          <div class="bg-white overflow-hidden border-b border-slate-200">
            <div class="bg-slate-900 border-b border-slate-800 px-6 py-4 flex justify-between items-center">
              <h3 class="text-xl font-black text-white flex items-center">
                <svg class="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7"></path></svg>
                Tabla General
              </h3>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-center whitespace-nowrap text-sm">
                <thead>
                  <tr class="bg-slate-100 text-slate-500 uppercase text-xs font-black tracking-wider">
                    <th class="p-4 text-left">POS</th>
                    <th class="p-4 text-left">Equipo</th>
                    <th class="p-4" title="Partidos Jugados">PJ</th>
                    <th class="p-4 hidden sm:table-cell" title="Partidos Ganados">G</th>
                    <th class="p-4 hidden sm:table-cell" title="Partidos Empatados">E</th>
                    <th class="p-4 hidden sm:table-cell" title="Partidos Perdidos">P</th>
                    <th class="p-4" title="Goles a Favor">GF</th>
                    <th class="p-4" title="Goles en Contra">GC</th>
                    <th class="p-4 font-bold text-slate-700" title="Diferencia de Goles">DIF</th>
                    <th class="p-4 font-black text-blue-600 text-base">PTS</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="(fila, index) in tablaGeneral" :key="fila.nombre_equipo" class="hover:bg-blue-50/50 transition-colors">
                    <td class="p-4 text-left font-black text-slate-400">
                      <span v-if="index === 0" class="text-yellow-500 text-lg">🥇</span>
                      <span v-else-if="index === 1" class="text-slate-400 text-lg">🥈</span>
                      <span v-else-if="index === 2" class="text-amber-600 text-lg">🥉</span>
                      <span v-else>{{ index + 1 }}</span>
                    </td>
                    <td class="p-4 text-left font-bold text-slate-900">{{ fila.nombre_equipo }}</td>
                    <td class="p-4 font-medium">{{ fila.pj }}</td>
                    <td class="p-4 hidden sm:table-cell text-green-600">{{ fila.pg }}</td>
                    <td class="p-4 hidden sm:table-cell text-amber-500">{{ fila.pe }}</td>
                    <td class="p-4 hidden sm:table-cell text-red-500">{{ fila.pp }}</td>
                    <td class="p-4">{{ fila.gf }}</td>
                    <td class="p-4">{{ fila.gc }}</td>
                    <td class="p-4 font-bold" :class="fila.dif > 0 ? 'text-green-600' : (fila.dif < 0 ? 'text-red-500' : 'text-slate-500')">
                      {{ fila.dif > 0 ? '+' : '' }}{{ fila.dif }}
                    </td>
                    <td class="p-4 font-black text-blue-600 text-lg bg-blue-50/30">{{ fila.pts }}</td>
                  </tr>
                  <tr v-if="tablaGeneral.length === 0">
                    <td colspan="10" class="p-8 text-center text-slate-400 italic">No hay partidos jugados aún.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- GRID 3 COLUMNAS: GOLEADORES, FAIR PLAY Y SUSPENDIDOS -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-0">
            <!-- Tabla Goleadores Larga -->
            <div class="bg-white overflow-hidden flex flex-col h-full border-r border-slate-200">
              <div class="bg-amber-500 px-5 py-3 flex justify-between items-center text-white">
                <h3 class="font-black text-lg">Máximos Goleadores</h3>
                <span class="text-amber-100 text-sm font-bold">Top 10</span>
              </div>
              <ul class="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-96">
                <li v-for="(g, idx) in goleo.slice(0, 10)" :key="g.folio" class="p-4 flex items-center hover:bg-slate-50 transition-colors">
                  <div class="w-8 font-black text-slate-300 text-lg">{{ idx + 1 }}</div>
                  <div class="flex-1">
                    <p class="font-bold text-slate-800">{{ g.nombre_jugador }}</p>
                    <p class="text-xs text-slate-500">{{ g.nombre_equipo }}</p>
                  </div>
                  <div class="bg-amber-100 text-amber-700 font-black px-3 py-1 rounded-full flex items-center">
                    {{ g.goles }} <span class="text-[10px] ml-1 uppercase text-amber-600">Goles</span>
                  </div>
                </li>
                <li v-if="goleo.length === 0" class="p-8 text-center text-slate-400 italic">No hay goles registrados.</li>
              </ul>
            </div>

            <!-- Tabla Fair Play -->
            <div class="bg-white overflow-hidden flex flex-col h-full">
              <div class="bg-emerald-600 px-5 py-3 flex justify-between items-center text-white">
                <h3 class="font-black text-lg">Juego Limpio (Fair Play)</h3>
              </div>
              <ul class="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-96">
                <li v-for="(fp, idx) in fairPlay" :key="fp.nombre_equipo" class="p-4 flex items-center hover:bg-slate-50 transition-colors">
                  <div class="w-8 font-black" :class="idx === 0 ? 'text-emerald-500 text-lg' : 'text-slate-300'">{{ idx + 1 }}</div>
                  <div class="flex-1">
                    <p class="font-bold text-slate-800">{{ fp.nombre_equipo }}</p>
                  </div>
                  <div class="flex gap-2">
                    <div class="bg-yellow-100 text-yellow-800 font-bold px-2 py-0.5 rounded text-xs flex items-center" title="Amarillas">
                      <span class="w-2 h-3 bg-yellow-400 rounded-sm mr-1"></span> {{ fp.tarjetas_amarillas }}
                    </div>
                    <div class="bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded text-xs flex items-center" title="Rojas">
                      <span class="w-2 h-3 bg-red-500 rounded-sm mr-1"></span> {{ fp.tarjetas_rojas }}
                    </div>
                    <div class="bg-slate-100 text-slate-700 font-black px-2 py-0.5 rounded text-xs ml-2 border border-slate-200">
                      {{ fp.puntos_fair_play }} pts
                    </div>
                  </div>
                </li>
                <li v-if="fairPlay.length === 0" class="p-8 text-center text-slate-400 italic">No hay tarjetas registradas.</li>
              </ul>
              <div class="bg-slate-50 p-3 text-xs text-slate-500 text-center border-t border-slate-100">
                <span class="font-bold">Regla:</span> Amarilla = 1 pt | Roja = 3 pts. (Gana el menor puntaje).
              </div>
            </div>

            <!-- Suspendidos Oficialmente -->
            <div class="bg-white overflow-hidden flex flex-col h-full border-l border-slate-200">
              <div class="bg-red-600 px-5 py-3 flex justify-between items-center text-white">
                <h3 class="font-black text-lg">Jugadores Suspendidos</h3>
              </div>
              <ul class="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-96">
                <li v-for="s in suspendidos" :key="s.id" class="p-4 flex items-center hover:bg-slate-50 transition-colors">
                  <span class="text-2xl mr-3">🚫</span>
                  <div class="flex-1">
                    <p class="font-bold text-slate-800">{{ s.nombre_jugador }}</p>
                    <p class="text-xs text-slate-500">{{ s.nombre_equipo }}</p>
                  </div>
                  <div class="bg-red-100 text-red-800 font-bold px-3 py-1 rounded-lg text-xs flex flex-col items-center border border-red-200">
                    <span v-if="s.partidos_suspension === null">PENDIENTE</span>
                    <span v-else>{{ s.partidos_suspension - s.partidos_cumplidos }} PARTIDOS</span>
                  </div>
                </li>
                <li v-if="suspendidos.length === 0" class="p-8 text-center text-slate-400 italic">No hay suspendidos actualmente.</li>
              </ul>
              <div class="bg-slate-50 p-3 text-xs text-slate-500 text-center border-t border-slate-100">
                Resoluciones oficiales de la liga.
              </div>
            </div>

          </div>
          
        </div>

        <!-- Right Column: Resultados por Jornada -->
        <div class="xl:w-1/3">
          <div class="bg-white overflow-hidden sticky top-0">
            <div class="bg-slate-800 px-6 py-4 flex justify-between items-center border-b border-slate-900">
              <h3 class="text-lg font-black text-white flex items-center">
                <svg class="w-5 h-5 mr-2 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                Fase Regular
              </h3>
            </div>
            
            <div class="p-4 space-y-6 max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div v-if="partidosPorJornada.length === 0" class="text-center text-slate-400 italic py-10">
                Aun no se han jugado partidos.
              </div>
              
              <div v-for="grupo in partidosPorJornada" :key="grupo.jornada" class="space-y-3">
                <div class="flex items-center">
                  <span class="text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-widest border border-indigo-100">Jornada {{ grupo.jornada }}</span>
                  <div class="flex-1 h-px bg-slate-100 ml-3"></div>
                </div>
                
                <div v-for="p in grupo.partidos" :key="p.id" class="border border-slate-100 rounded-2xl p-4 hover:border-blue-200 hover:shadow-md transition-all bg-white group cursor-default">
                  <div class="text-[10px] text-slate-400 text-center mb-3 font-medium uppercase tracking-widest">
                    {{ new Date(p.fecha_partido).toLocaleDateString(undefined, {weekday: 'short', month: 'short', day: 'numeric'}) }}
                  </div>
                  <div class="flex justify-between items-center">
                    <div class="w-5/12 text-right">
                      <p class="font-bold text-slate-800 text-sm leading-tight truncate px-1">{{ p.localNombre }}</p>
                    </div>
                    <div class="w-2/12 flex justify-center items-center gap-1">
                      <span class="bg-slate-900 text-white font-black w-7 h-8 flex items-center justify-center rounded shadow-inner text-sm" :class="{'bg-blue-600': p.goles_local > p.goles_visitante}">{{ p.goles_local }}</span>
                      <span class="text-slate-300 font-bold">-</span>
                      <span class="bg-slate-900 text-white font-black w-7 h-8 flex items-center justify-center rounded shadow-inner text-sm" :class="{'bg-blue-600': p.goles_visitante > p.goles_local}">{{ p.goles_visitante }}</span>
                    </div>
                    <div class="w-5/12 text-left">
                      <p class="font-bold text-slate-800 text-sm leading-tight truncate px-1">{{ p.visitanteNombre }}</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>

      </div>
      
      <!-- TAB 2: JORNADAS COMPLETAS -->
      <div v-else-if="publicTab === 'jornadas'" class="bg-white">
        <JornadasAdmin :torneo-id-fijo="selectedTorneo" />
      </div>

      <!-- TAB 3: ESTADISTICAS DE EQUIPOS -->
      <div v-else-if="publicTab === 'equipos'" class="bg-white">
        <EstadisticasEquipos :torneo-id-fijo="selectedTorneo" />
      </div>
      
    </div>

    <!-- MAPA GLOBAL DE CANCHAS (Siempre visible hasta abajo) -->
    <div v-show="!loading" class="mt-12 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div class="bg-slate-800 px-6 py-4 flex justify-between items-center border-b border-slate-900">
        <h3 class="text-lg font-black text-white flex items-center">
          <svg class="w-5 h-5 mr-2 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          Sedes y Campos Deportivos
        </h3>
      </div>
      <div id="mapa-canchas" class="w-full h-96 z-0" style="min-height: 400px;"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed, nextTick } from 'vue'
import { supabase } from '../services/supabase'
import JornadasAdmin from '../components/admin/jornadasAdmin.vue'
import EstadisticasEquipos from '../components/admin/estadisticasEquipos.vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const torneos = ref([])
const selectedTorneo = ref(null)
const loading = ref(true)
const publicTab = ref('resumen')

const tablaGeneral = ref([])
const goleo = ref([])
const mejorOfensiva = ref([])
const mejorDefensiva = ref([])
const fairPlay = ref([])
const partidosHistoricos = ref([])
const suspendidos = ref([])

onMounted(async () => {
  const { data: torneosData } = await supabase.from('torneos').select('*').order('fecha_creacion', { ascending: false })
  torneos.value = torneosData || []
  if (torneos.value.length > 0) {
    selectedTorneo.value = torneos.value[0].id
    await cargarEstadisticas()
  } else {
    loading.value = false
  }

  // Cargar Canchas Globales y dibujar mapa
  const { data: canchasData } = await supabase.from('canchas').select('*')
  const canchasMap = canchasData || []
  
  await nextTick()
  initMap(canchasMap)
})

let mapInstance = null
const initMap = (canchas) => {
  const validCanchas = canchas.filter(c => c.latitud && c.longitud)
  
  if (!document.getElementById('mapa-canchas') || validCanchas.length === 0) return

  // Center on the first one, or somewhere default
  const centerLat = validCanchas[0]?.latitud || 19.4326
  const centerLng = validCanchas[0]?.longitud || -99.1332

  mapInstance = L.map('mapa-canchas').setView([centerLat, centerLng], 13)

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; Libre y Público'
  }).addTo(mapInstance)

  const customIcon = L.divIcon({
    html: `<div class="bg-indigo-600 text-white w-10 h-10 flex items-center justify-center rounded-full shadow-lg border-4 border-white transform -translate-y-4">
             <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
           </div>`,
    className: '',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  })

  const bounds = []
  validCanchas.forEach(c => {
    const lat = parseFloat(c.latitud)
    const lng = parseFloat(c.longitud)
    const marker = L.marker([lat, lng], { icon: customIcon }).addTo(mapInstance)
    marker.bindPopup(`
      <div class="text-center p-1">
        <h4 class="font-black text-indigo-900 text-base mb-1">${c.nombre}</h4>
        <p class="text-xs text-slate-500">${c.ubicacion || 'Ubicación Oficial'}</p>
      </div>
    `)
    bounds.push([lat, lng])
  })

  // Autofit if there are multiple
  if (bounds.length > 1) {
    mapInstance.fitBounds(bounds, { padding: [50, 50] })
  }
}

watch(selectedTorneo, async () => {
  await cargarEstadisticas()
})

const cargarEstadisticas = async () => {
  if (!selectedTorneo.value) return
  loading.value = true
  
  try {
    const [resTabla, resOfensiva, resDefensiva, resFairPlay, resGoleo, resSuspendidos, resPartidos, resEquipos] = await Promise.all([
      supabase.from('vw_tabla_general').select('*').eq('torneo_id', selectedTorneo.value),
      supabase.from('vw_mejor_ofensiva').select('*').eq('torneo_id', selectedTorneo.value),
      supabase.from('vw_mejor_defensiva').select('*').eq('torneo_id', selectedTorneo.value),
      supabase.from('vw_fair_play').select('*').eq('torneo_id', selectedTorneo.value),
      supabase.from('vw_goleo').select('*').eq('torneo_id', selectedTorneo.value),
      supabase.from('vw_jugadores_suspendidos').select('*').eq('torneo_id', selectedTorneo.value),
      supabase.from('partidos').select('*').eq('torneo_id', selectedTorneo.value).eq('jugado', true).order('fecha_partido', { ascending: false }),
      supabase.from('equipos').select('*').eq('torneo_id', selectedTorneo.value)
    ])
    
    tablaGeneral.value = (resTabla.data || []).sort((a, b) => b.pts - a.pts || b.dif - a.dif || b.gf - a.gf)
    mejorOfensiva.value = (resOfensiva.data || []).sort((a, b) => b.goles_a_favor - a.goles_a_favor)
    mejorDefensiva.value = (resDefensiva.data || []).sort((a, b) => a.goles_en_contra - b.goles_en_contra)
    fairPlay.value = (resFairPlay.data || []).sort((a, b) => a.puntos_fair_play - b.puntos_fair_play)
    goleo.value = (resGoleo.data || []).sort((a, b) => b.goles - a.goles)
    suspendidos.value = resSuspendidos.data || []
    
    // Partidos
    const eqs = resEquipos.data || []
    partidosHistoricos.value = (resPartidos.data || []).map(p => {
      return {
        ...p,
        localNombre: (eqs.find(e => e.id === p.equipo_local_id) || {}).nombre || 'Equipo Eliminado',
        visitanteNombre: (eqs.find(e => e.id === p.equipo_visitante_id) || {}).nombre || 'Equipo Eliminado'
      }
    })
  } catch (err) {
    console.error("Error cargando estadísticas", err)
  } finally {
    loading.value = false
  }
}

// Agrupar Partidos Históricos por Jornada
const partidosPorJornada = computed(() => {
  const agrupados = {}
  for (const p of partidosHistoricos.value) {
    const j = p.jornada || 1
    if (!agrupados[j]) agrupados[j] = []
    agrupados[j].push(p)
  }
  
  // Convert object to sorted array (Jornada más reciente primero)
  return Object.keys(agrupados).sort((a, b) => b - a).map(j => ({
    jornada: j,
    partidos: agrupados[j]
  }))
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 20px;
}
</style>