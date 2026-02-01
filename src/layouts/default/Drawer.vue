<template>
  <div>
    <v-navigation-drawer
      v-model="drawer"
      permanent
      :rail="rail"
      color="#e3f2fd"
      theme="light"
    >
      <v-list density="compact" nav class="pa-2">
        <v-list-item
          v-for="menu in menus"
          :key="menu.nome"
          :prepend-icon="menu.icone"
          :title="menu.titulo"
          @click="chamarRota(menu)"
          rounded="lg"
          class="mb-1 text-primary"
          color="primary"
        />
      </v-list>
    </v-navigation-drawer>
  </div>
</template>

<script setup>
import { onMounted, ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useLoginStore } from '@/store/LoginStore'
import { storeToRefs } from 'pinia'

const router = useRouter()
const loginStore = useLoginStore()
const { usuario } = storeToRefs(loginStore)
const drawer = true
const rail = false

const listaMenus = [
  { titulo: 'Dashboard', icone: 'mdi-view-dashboard', rota: '/', perfil: ['Lançadoria', 'Gestor', 'Administrador'] },
  { titulo: 'Setor Público', icone: 'mdi-bank', rota: '/setorpublico', perfil: ['Lançadoria', 'Gestor', 'Administrador'] },
  { titulo: 'Gestão de Imóveis', icone: 'mdi-home-city', rota: '/imovel', perfil: ['Lançadoria', 'Gestor', 'Administrador'] },
  { titulo: 'Gestão de Contratos', icone: 'mdi-file-document-edit', rota: '/contratos', perfil: ['Lançadoria', 'Gestor', 'Administrador'] },
  { titulo: 'Gestão de Ativos', icone: 'mdi-laptop-account', rota: '/ativo', perfil: ['Lançadoria', 'Gestor', 'Administrador'] },
  { titulo: 'Gestão de Manutenções', icone: 'mdi-hammer-wrench', rota: '/manutencao', perfil: ['Lançadoria', 'Gestor', 'Administrador'] },
  { titulo: 'Usuários', icone: 'mdi-account-group', rota: '/usuarios', perfil: ['Administrador'] }
]

const menus = computed(() => {
  if (!usuario.value || !usuario.value.perfil) return []
  return listaMenus.filter((m) => {
    return m.perfil.includes(usuario.value.perfil)
  })
})

function chamarRota(menu) {
  router.push(menu.rota)
}

onMounted(async () => {
  if (!usuario.value) {
    await loginStore.getUsuario()
  }
})
</script>
