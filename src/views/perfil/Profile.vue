<template>
  <v-card flat class="about">
    <form autocomplete="off" @submit.prevent>
      <div class="info">
        <div class="name mb-10">
          <v-text-field
            id="nomeInput"
            v-model="usuario.nome"
            @input="userStore.activeButton = true"
            label="Nome Completo"
            variant="outlined"
            hide-details="auto"
            :rules="nameRules"
            @keyup.enter="
              userStore.salvarAlteracoes(usuario.nome, usuario.email, usuario.telefone),
                salvarNome(),
                blurInput('nomeInput')
            "
          ></v-text-field>
        </div>
        <div class="email mb-10">
          <v-text-field
            id="emailInput"
            v-model="usuario.email"
            @input="userStore.activeButton = true"
            label="E-mail"
            variant="outlined"
            placeholder="exemplo@email.com"
            type="email"
            hide-details="auto"
            :rules="emailRules"
            @keyup.enter="
              userStore.salvarAlteracoes(usuario.nome, usuario.email, usuario.telefone), blurInput('emailInput')
            "
          ></v-text-field>
        </div>
        <div style="color: #009657">
          {{ userStore.message }}
        </div>
        <v-btn
          class="button mt-6"
          variant="tonal"
          @click="userStore.salvarAlteracoes(usuario.nome, usuario.email, usuario.telefone), salvarNome()"
          :disabled="!userStore.activeButton || !isValidName || !isValidEmail"
          >Salvar alterações</v-btn
        >
      </div>
    </form>
  </v-card>
</template>

<script setup>
import { useUserStore } from "@/store/UserStore"
import { reactive, onMounted, ref } from "vue"

const userStore = useUserStore()
const usuario = reactive({})

const isValidName = ref(false)
const isValidEmail = ref(false)
const isComponentMounted = ref(false)

const fetchData = async () => {
  const userData = await userStore.getUsuario()
  Object.assign(usuario, userData)
  return usuario
}

const blurInput = (inputId) => {
  const inputElement = document.getElementById(inputId)
  if (inputElement) {
    inputElement.blur()
  }
}

const salvarNome = () => {
  userStore.salvarNome(usuario.nome)
}

function handleActiveButton(event) {
  let inputValue = event.target.value

  if (isComponentMounted.value && inputValue.length === 15) {
    userStore.activeButton = true
  } else {
    userStore.activeButton = false
  }
}

const photoRules = [
  (value) => !value || !value.length || value[0].size < 2000000 || "A imagem deve pesar menos que 2 MB!",
]

const nameRules = [
  (value) => {
    isValidName.value = /^(?!\s)[a-zA-Z.]{5,}(?:\s[a-zA-Z.]+)*$/.test(value)
    return isValidName.value ? true : "O nome deve ter no mínimo 5 caracteres!"
  },
]

const emailRules = [
  (value) => {
    isValidEmail.value = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value)
    return isValidEmail.value ? true : "O E-mail deve ser válido. Modelo: exemplo@email.com"
  },
]

const phoneRules = [
  (value) => {
    isValidPhone.value = value && value.length === 15
    return isValidPhone.value ? true : "O telefone deve ter 11 caracteres!"
  },
]

onMounted(async () => {
  await fetchData()
  isComponentMounted.value = true
})
</script>

<style lang="scss" scoped>
.about {
  display: flex;
  padding-block: 60px;
  padding-left: 100px;
  gap: 200px;

  .iconProfile {
    width: 280px;
    height: 310px;
    position: relative;
    justify-content: center;

    .v-file-input {
      position: absolute;
      bottom: 0;
      left: 10px;
      width: 215px;
    }
  }

  .info {
    display: flex;
    flex-direction: column;
    width: 400px;

    div {
      .button {
        font-size: 12px;
        padding: 6px;
      }
    }

    div.email {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
  }
}
</style>
