<template>
  <v-card class="mt-2 ml-2 mr-2">
    <v-card-title style="background-color: #ededed" v-if="!id">
      <h2>Cadastrar Usuário</h2>
    </v-card-title>
    <v-card-title style="background-color: #ededed" v-if="id">
      <h2>Editar Usuário</h2>
    </v-card-title>
    <v-divider/>
    <v-card-text class="mt-6">
      <form @submit.prevent>
        <v-row>
          <v-col cols="4">

            <v-text-field
              class="descricao"
              v-model="nomeInput"
              label="Nome"
              required
              @keyup.enter="salvar()"
              outlined
            ></v-text-field>
          </v-col>

          <v-col cols="4">
            <v-text-field
              class="descricao"
              v-model="emailInput"
              label="Email"
              required
              @keyup.enter="salvar()"
              outlined
            ></v-text-field>
          </v-col>

          <v-col cols="4">
            <v-select label="Perfil" v-model="perfil" :items='["Lançadoria", "Gestor", "Administrador"]'></v-select>
          </v-col>

        </v-row>

        <v-row>
          
          <v-col cols="6">
            <v-text-field
              id="novaSenha"
              class="descricao"
              :type="mostrarNovaSenha ? 'text' : 'password'"
              v-model="novaSenha"
              clearable
              placeholder="Digite a sua nova senha"
              :append-inner-icon="mostrarNovaSenha ? 'mdi-eye' : 'mdi-eye-off'"
              @click:append-inner="mostrarNovaSenha = !mostrarNovaSenha"
              hide-details="auto"
              :rules="senhaRules"
              @keyup.enter="alterarSenha(), blurInput('novaSenha')"
            />
          </v-col>
          <v-col cols="6">
            <v-text-field
              autocomplete="off"
              id="senhaRepetida"
              :type="mostrarSenhaRepetida ? 'text' : 'password'"
              v-model="senhaRepetida"
              clearable
              placeholder="Repita a sua nova senha"
              :append-inner-icon="mostrarSenhaRepetida ? 'mdi-eye' : 'mdi-eye-off'"
              @click:append-inner="mostrarSenhaRepetida = !mostrarSenhaRepetida"
              hide-details="auto"
              :rules="senhaRules"
              @keyup.enter="alterarSenha(), blurInput('senhaRepetida')"
            />
          </v-col>
        </v-row>
      </form>
    </v-card-text>
    <v-divider/>
    <v-card-actions>
      <v-spacer/>
      <v-btn color="blue" variant="flat" class="ml-6" max-width="250" height="50" @click="voltar()">
        Voltar
      </v-btn>
      <v-btn
        @click="salvar()"
        color="green"
        :disabled="!validInput()"
        variant="flat"
        class="ml-6"
        max-width="250"
        height="50"
      >
        SALVAR
      </v-btn>
    </v-card-actions>
  </v-card>

</template>

<script setup>
import UsuarioService from "@/services/UsuarioService"
import {ref, reactive, onMounted} from "vue"
import {useRouter, useRoute} from "vue-router"
import { useMessageStore } from "@/store/MessageStore"

const router = useRouter()
const route = useRoute()

const nomeInput = ref("")
const emailInput = ref("")
const usuarioInput = ref("")
const perfil = ref("")

const mostrarNovaSenha = ref(false)
const mostrarSenhaRepetida = ref(false)
const novaSenha = ref("")
const senhaRepetida = ref("")

const id = route.params.id

const activeButton = ref(false)

const senhaRules = [
  (value) => {
    const isValid = ref(false)
    isValid.value = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+/])[a-zA-Z\d!@#$%^&*()_+/]{8,}$/.test(value)
    return isValid.value
      ? true
      : "A senha deve conter pelo menos 8 caracteres, uma letra maiúscula, uma letra minúscula e um caractere especial"
  },
  (value) => {
    const isValid = ref(false)
    isValid.value = novaSenha.value == senhaRepetida.value;
    console.log(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+/])[a-zA-Z\d!@#$%^&*()_+/]{8,}$/.test(value))
    return isValid.value ? true : "As senhas não coincidem."
  },
]

function validInput() {
  console.log(senhaRules)
  if (nomeInput.value.length !== "" && nomeInput.value.length !== "") {
    activeButton.value = nomeInput.value && nomeInput.value.length !== 0 && senhaRepetida.value !== "" && novaSenha.value !== ""
    return activeButton.value
  }
}

function voltar() {
  router.push({
    path: "/usuarios",
    name: "usuarios",
  })
}

async function salvar() {
  try {

    let novoUsuario = {
      "id": id,
      "nome": nomeInput.value,
      "email": emailInput.value,
      "usuario": usuarioInput.value,
      "perfil": perfil.value,
      "senha": novaSenha.value,
    }

    await UsuarioService.salvarUsuario(novoUsuario)
    useMessageStore().success("O usuário foi cadastrado com sucesso!")

    router.push({
      path: "/usuarios",
    })

  } catch (error) {
    console.error(error)
  }
}

onMounted(async () => {
  if (id) {
    let response = await UsuarioService.getUser(id)
    let data = response.data
  }
})
</script>

<style lang="scss" scoped></style>
