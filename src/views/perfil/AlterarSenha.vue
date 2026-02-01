<template>
  <v-card>
    <v-form ref="inputForm">
      <label class="mb-2" for="senhaAtual" style="font-size: 18px">Senha atual</label>
      <v-text-field
        id="senhaAtual"
        class="mb-10"
        :type="mostrarSenhaAtual ? 'text' : 'password'"
        variant="outlined"
        clearable
        v-model="senhaAtual"
        placeholder="Digite sua senha antiga"
        :append-inner-icon="mostrarSenhaAtual ? 'mdi-eye' : 'mdi-eye-off'"
        @click:append-inner="mostrarSenhaAtual = !mostrarSenhaAtual"
        hide-details="auto"
        @keyup.enter="alterarSenha(), blurInput('senhaAtual')"
      >
      </v-text-field>
      <label class="mb-2" for="novaSenha" style="font-size: 18px">Nova senha</label>
      <v-text-field
        id="novaSenha"
        class="mb-10"
        :type="mostrarNovaSenha ? 'text' : 'password'"
        variant="outlined"
        v-model="novaSenha"
        clearable
        placeholder="Digite a sua nova senha"
        :append-inner-icon="mostrarNovaSenha ? 'mdi-eye' : 'mdi-eye-off'"
        @click:append-inner="mostrarNovaSenha = !mostrarNovaSenha"
        hide-details="auto"
        :rules="senhaRules"
        @keyup.enter="alterarSenha(), blurInput('novaSenha')"
      >
      </v-text-field>
      <label class="mb-2" for="senhaRepetida" style="font-size: 18px">Repita a senha</label>
      <v-text-field
        id="senhaRepetida"
        :type="mostrarSenhaRepetida ? 'text' : 'password'"
        variant="outlined"
        v-model="senhaRepetida"
        clearable
        placeholder="Repita a sua nova senha"
        :append-inner-icon="mostrarSenhaRepetida ? 'mdi-eye' : 'mdi-eye-off'"
        @click:append-inner="mostrarSenhaRepetida = !mostrarSenhaRepetida"
        hide-details="auto"
        :rules="senhaRules"
        @keyup.enter="alterarSenha(), blurInput('senhaRepetida')"
      >
      </v-text-field>
      <v-btn class="mt-10" variant="tonal" @click="alterarSenha()" :disabled="senhasMatch">Atualizar senha</v-btn>
    </v-form>
  </v-card>
</template>

<script setup>
import HttpService from "@/services/configuracao/HttpService"
import { useMessageStore } from "@/store/MessageStore"
import { ref, watch, computed } from "vue"

const inputForm = ref(null)
const senhaAtual = ref("")
const novaSenha = ref("")
const senhaRepetida = ref("")
const mostrarSenhaAtual = ref(false)
const mostrarNovaSenha = ref(false)
const mostrarSenhaRepetida = ref(false)

const senhasMatch = computed(() => {
  return !senhaAtual.value || !novaSenha.value || !senhaRepetida.value || novaSenha.value !== senhaRepetida.value;
})

watch(novaSenha, () => {
  if (novaSenha.value && senhaRepetida.value) {
    inputForm.value.validate()
  }
})

watch(senhaRepetida, () => {
  if (senhaRepetida.value && novaSenha.value) {
    inputForm.value.validate()
  }
})

async function alterarSenha() {
  let senha = {
    senhaAtual: senhaAtual.value,
    novaSenha: novaSenha.value,
    senhaRepetida: senhaRepetida.value,
  }
  try {
    await HttpService.backApi.put("/usuario/atualizar-senha", senha).then((response) => {
      if (response.status === 200) {
        useMessageStore().success("A senha foi atualizada com sucesso!")
        senhaAtual.value = null
        novaSenha.value = null
        senhaRepetida.value = null
      }
    })
  } catch (error) {
    console.error(error)
  }
}

const blurInput = (inputId) => {
  const inputElement = document.getElementById(inputId)
  if (inputElement) {
    inputElement.blur()
  }
}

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
    isValid.value = novaSenha.value == senhaRepetida.value
    return isValid.value ? true : "As senhas não coincidem."
  },
]
</script>

<style lang="scss" scoped>
.v-card {
  display: flex;
  flex-direction: column;
  padding-block: 40px;
  padding-left: 100px;

  .v-text-field {
    width: 400px;
  }

  .v-btn {
    width: 400px;
  }
}
</style>
