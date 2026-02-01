<template>
  <v-app-bar scroll-behavior="elevate" flat style="border-bottom: 1px solid rgba(255,255,255,0.1); background-color: #004A7C;">
    <div class="d-flex align-center ml-4 cursor-pointer" @click="router.push('/')">
      <img src="@/assets/Logo.png" style="width: 40px; height: auto; filter: brightness(0) invert(1);" class="mr-3" alt="Logo">
      <v-app-bar-title>
        <b style="color: #ffffff; font-size: 1.2rem;">Gerenciamento de Imóveis Públicos</b>
      </v-app-bar-title>
    </div>

    <v-spacer></v-spacer>

    <v-menu>
      <template v-slot:activator="{ props: menu }">
        <v-tooltip location="bottom">
          <template v-slot:activator="{ props: tooltip }">
            <v-btn
              v-bind="mergeProps(menu, tooltip)"
              prepend-icon="mdi-account-circle"
              class="mr-4 text-none font-weight-medium"
              style="color: #ffffff; background-color: rgba(255,255,255,0.1);"
              elevation="0"
            >
              <template v-slot:prepend>
                <v-icon color="#ffffff"></v-icon>
              </template>
              {{ usuario.nome }}
            </v-btn>
          </template>
          <span style="color: #ffffff;">Menu</span>
        </v-tooltip>
      </template>
      <v-list class="pa-2 rounded-lg elevation-4">
        <v-list-item
          v-for="(item, index) in items"
          :key="index"
          :value="item"
          @click="item.funcao"
          rounded="lg"
          class="mb-1"
        >
          <template v-slot:prepend>
             <v-icon :icon="item.icone" :color="item.cor" class="mr-2"></v-icon>
          </template>
          <v-list-item-title class="text-body-2 font-weight-medium">
             {{ item.titulo }}
          </v-list-item-title>
        </v-list-item>
      </v-list>
    </v-menu>
  </v-app-bar>
</template>

<script setup>

import { mergeProps, reactive, onMounted, ref } from 'vue'
import { useLoginStore } from '@/store/LoginStore'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useUserStore } from '@/store/UserStore'

const userStore = useUserStore()
const { usuario } = storeToRefs(userStore)

const router = useRouter()
const loginStore = useLoginStore()

const usuarioTeste = ref({})
let items = reactive([])

const logout = () => {
  loginStore.logout()
}

const fetchData = async () => {
  await userStore.getUsuario()
}

function toProfile() {
  router.push('/perfil')
}

onMounted(async () => {
  items = [
    { titulo: 'Perfil', icone: 'mdi-account', cor: '#1de9b6', funcao: toProfile },
    { titulo: 'Sair', icone: 'mdi-exit-to-app', cor: '#e53935', funcao: logout }
  ]

  await fetchData()
})
</script>