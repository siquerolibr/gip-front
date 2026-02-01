<template>
  <v-container fluid class="dashboard-container pa-6">
    <!-- Loading Overlay -->
    <v-overlay
      v-model="loading"
      class="align-center justify-center"
      persistent
      scrim="#f5f7fa"
      opacity="0.6"
    >
      <v-progress-circular
        color="primary"
        indeterminate
        size="64"
      ></v-progress-circular>
    </v-overlay>

    <v-row class="mb-4">
      <v-col cols="12">
        <h1 class="text-h4 font-weight-bold color-primary">Dashboard</h1>
      </v-col>
    </v-row>

    <!-- Filters Section -->
    <v-card class="mb-8 pa-4 rounded-lg shadow-soft border-light">
      <v-row align="center">
        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="filtros.setorPublico"
            :items="setoresPublicos"
            item-title="nome"
            item-value="id"
            label="Setor Público"
            prepend-inner-icon="mdi-bank"
            variant="outlined"
            density="compact"
            hide-details
            clearable
          ></v-select>
        </v-col>
        <v-col cols="12" sm="6" md="2">
          <v-select
            v-model="filtros.statusContrato"
            :items="listaStatusContrato"
            label="Status do Contrato"
            prepend-inner-icon="mdi-file-check"
            variant="outlined"
            density="compact"
            hide-details
            clearable
          ></v-select>
        </v-col>
        <v-col cols="12" sm="6" md="2">
          <v-select
            v-model="filtros.tipoContrato"
            :items="listaTiposContrato"
            label="Tipo de Contrato"
            prepend-inner-icon="mdi-file-tree"
            variant="outlined"
            density="compact"
            hide-details
            clearable
          ></v-select>
        </v-col>
        <v-col cols="12" sm="6" md="2">
          <v-select
            v-model="filtros.statusManutencao"
            :items="listaStatusManutencao"
            label="Status da Manutenção"
            prepend-inner-icon="mdi-hammer-wrench"
            variant="outlined"
            density="compact"
            hide-details
            clearable
          ></v-select>
        </v-col>
        <v-col cols="12" md="3" class="d-flex justify-end gap-2">
          <v-btn
            color="primary"
            prepend-icon="mdi-filter"
            @click="aplicarFiltros"
            class="rounded-pill"
            :disabled="loading"
          >
            Filtrar
          </v-btn>
          <v-btn
            variant="outlined"
            prepend-icon="mdi-filter-off"
            @click="limparFiltros"
            class="rounded-pill"
            :disabled="loading"
          >
            Limpar
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <!-- Summary Cards -->
    <v-row>
      <v-col v-for="card in summaryCards" :key="card.title" cols="12" sm="6" lg="3">
        <v-card
          class="mx-auto card-hover shadow-soft"
          height="140"
          :color="card.color"
          theme="dark"
        >
          <div class="d-flex flex-no-wrap justify-space-between align-center h-100 pa-4">
            <div>
              <div class="text-overline mb-1 opacity-70">{{ card.title }}</div>
              <div class="text-h4 font-weight-bold">{{ card.value }}</div>
            </div>
            <v-icon size="64" class="opacity-30">{{ card.icon }}</v-icon>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Map Section -->
    <v-row class="mt-8">
      <v-col cols="12">
        <v-card class="rounded-lg shadow-soft border-light overflow-hidden">
          <v-card-title class="pa-4 color-primary font-weight-bold d-flex align-center">
            <v-icon start color="primary">mdi-map-marker-radius</v-icon>
            Localização dos Imóveis
          </v-card-title>
          <div ref="mapContainer" class="map-view"></div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Activity/Information Section -->
    <v-row class="mt-8">
      <v-col cols="12">
        <v-card class="elevation-1 pa-4 rounded-lg border-light">
          <v-card-title class="d-flex align-center">
            <v-icon start color="primary">mdi-chart-line</v-icon>
            Visualização de Dados
          </v-card-title>
          <v-card-text>
            <p class="text-body-2 text-medium-emphasis">Use os filtros acima para refinar a visão geral dos imóveis, contratos e manutenções do sistema.</p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import SetorPublicoService from "@/services/SetorPublicoService"
import DashboardService from "@/services/DashboardService"
import { useMessageStore } from "@/store/MessageStore"
import mapboxgl from "mapbox-gl"
import 'mapbox-gl/dist/mapbox-gl.css'

const messageStore = useMessageStore()
const mapContainer = ref(null)
const map = ref(null)
const markers = ref([])
const mapboxAccessToken = 'pk.eyJ1IjoibXNpcXVlcm9saSIsImEiOiJjbWpzaXBmdjc0cDRuM2xweWkzMDF5aHluIn0.B7l8EIeLi5Ok26RaAQLJVA'
const loading = ref(false)

// Filter states
const filtros = ref({
  setorPublico: null,
  statusContrato: null,
  tipoContrato: null,
  statusManutencao: null
})

const setoresPublicos = ref([])

// Option Lists
const listaStatusContrato = ["Ativo", "Cancelado", "Vencido"]
const listaTiposContrato = ["Contrato de Prestação de Serviços", "Contrato de Fornecimento", "Contrato de Locação", "Contrato de Obra", "Convênio", "Termo de Colaboração", "Outros"]
const listaStatusManutencao = ["Pendente", "Em Andamento", "Finalizada", "Parada", "Cancelada"]

const summaryCards = ref([
  { title: 'Total de Imóveis', value: '0', icon: 'mdi-home-city', color: '#1a237e', key: 'totalImoveis' },
  { title: 'Manutenção em Andamento', value: '0', icon: 'mdi-hammer-wrench', color: '#fb8c00', key: 'manutencoesAndamento' },
  { title: 'Contratos Ativos', value: '0', icon: 'mdi-file-document-edit', color: '#2e7d32', key: 'contratosAtivos' },
  { title: 'Gastos com Manutenção', value: 'R$ 0,00', icon: 'mdi-currency-usd', color: '#c62828', key: 'gastosManutencao' }
])

const properties = ref([])

async function buscarSetoresPublicos() {
  try {
    const response = await SetorPublicoService.listaCompletaDeSetoresPublicos()
    setoresPublicos.value = response.data
  } catch (error) {
    messageStore.error("Erro ao carregar setores públicos.")
  }
}

async function carregarDadosDashboard() {
  loading.value = true
  try {
    const response = await DashboardService.getMetrics(filtros.value)
    const data = response.data

    // Atualiza os cards
    summaryCards.value.forEach(card => {
      if (card.key === 'gastosManutencao') {
        card.value = formatarDinheiro(data[card.key])
      } else {
        card.value = String(data[card.key] || 0)
      }
    })

    // Atualiza a lista de imóveis para o mapa
    properties.value = data.imoveisMapa || []
    
    // Atualiza os pins no mapa
    atualizarMarcadoresMapa()

  } catch (error) {
    messageStore.error("Erro ao carregar dados do dashboard.")
  } finally {
    loading.value = false
  }
}

function formatarDinheiro(valor) {
  if (valor === null || valor === undefined || valor === "") return "R$ 0,00"
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function initMap() {
  mapboxgl.accessToken = mapboxAccessToken
  map.value = new mapboxgl.Map({
    container: mapContainer.value,
    style: 'mapbox://styles/mapbox/satellite-v9',
    center: [-50.4801586, -21.400809],
    zoom: 13
  })

  map.value.on('load', () => {
    carregarDadosDashboard()
  })
}

function atualizarMarcadoresMapa() {
  if (!map.value) return

  // Remove marcadores antigos
  markers.value.forEach(marker => marker.remove())
  markers.value = []

  // Adiciona novos marcadores
  properties.value.forEach(prop => {
    if (prop.latitude && prop.longitude) {
      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
        <div style="font-family: Roboto, sans-serif; padding: 5px;">
          <h4 style="color: #1a237e; margin-bottom: 5px;">${prop.codigo}</h4>
          <p style="margin: 0; font-size: 12px;"><b>Endereço:</b> ${prop.endereco}</p>
          <p style="margin: 0; font-size: 12px;"><b>Situação:</b> ${prop.situacao}</p>
        </div>
      `)

      const marker = new mapboxgl.Marker({ color: '#1a237e' })
        .setLngLat([prop.longitude, prop.latitude])
        .setPopup(popup)
        .addTo(map.value)
      
      markers.value.push(marker)
    }
  })
}

function aplicarFiltros() {
  carregarDadosDashboard()
}

function limparFiltros() {
  filtros.value = { setorPublico: null, statusContrato: null, tipoContrato: null, statusManutencao: null }
  aplicarFiltros()
}

onMounted(() => {
  buscarSetoresPublicos()
  initMap()
})

onBeforeUnmount(() => {
  if (map.value) map.value.remove()
})
</script>

<style scoped>
.dashboard-container {
  background-color: #f5f7fa;
  min-height: 100%;
}

.map-view {
  width: 100%;
  height: 500px;
}

.color-primary {
  color: #1a237e;
}

.card-hover {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
  border-radius: 16px !important;
}

.card-hover:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.15) !important;
}

.shadow-soft {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05) !important;
}

.opacity-70 {
  opacity: 0.7;
}

.opacity-30 {
  opacity: 0.3;
}

.border-light {
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.gap-2 {
  gap: 8px;
}
</style>