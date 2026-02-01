<template>
  <v-container fluid class="pa-4">
    
    <h1 class="text-h4 mb-6">Perfil do Usuário</h1>

    <v-card class="mb-8" elevation="2">
      <v-card-title>Dados Pessoais</v-card-title>
      <v-card-text>
        <v-form ref="personalForm" @submit.prevent="savePersonalData">
          <v-text-field
            v-model="nomeCompleto"
            label="Nome Completo"
            :rules="[v => !!v || 'Nome completo é obrigatório']"
            required
            outlined
            class="mb-4"
          ></v-text-field>
          <v-text-field
            v-model="email"
            label="Email"
            :rules="emailRules"
            required
            outlined
            disabled
            class="mb-4"
          ></v-text-field>
          <v-btn color="primary" type="submit" :loading="loadingPersonal">Salvar Alterações</v-btn>
        </v-form>
      </v-card-text>
    </v-card>

    <v-card elevation="2">
      <v-card-title>Alterar Senha</v-card-title>
      <v-card-text>
        <v-form ref="passwordForm" @submit.prevent="changePassword">
          <v-text-field
            v-model="senhaAtual"
            label="Senha Atual"
            :type="showsenhaAtual ? 'text' : 'password'"
            :append-icon="showsenhaAtual ? 'mdi-eye' : 'mdi-eye-off'"
            :rules="[v => !!v || 'Senha atual é obrigatória']"
            required
            outlined
            class="mb-4"
            @click:append="showsenhaAtual = !showsenhaAtual"
          ></v-text-field>
          <v-text-field
            v-model="novaSenha"
            label="Nova Senha"
            :type="shownovaSenha ? 'text' : 'password'"
            :append-icon="shownovaSenha ? 'mdi-eye' : 'mdi-eye-off'"
            :rules="passwordRules"
            required
            outlined
            class="mb-4"
            @click:append="shownovaSenha = !shownovaSenha"
          ></v-text-field>
          <v-text-field
            v-model="senhaRepetida"
            label="Confirmar Nova Senha"
            :type="showConfirmPassword ? 'text' : 'password'"
            :append-icon="showConfirmPassword ? 'mdi-eye' : 'mdi-eye-off'"
            :rules="confirmPasswordRules"
            required
            outlined
            class="mb-4"
            @click:append="showConfirmPassword = !showConfirmPassword"
          ></v-text-field>
          <v-btn color="primary" type="submit" :loading="loadingPassword">Alterar Senha</v-btn>
        </v-form>
      </v-card-text>
    </v-card>

    <v-alert v-if="successMessage" type="success" class="mt-4">{{ successMessage }}</v-alert>
    <v-alert v-if="errorMessage" type="error" class="mt-4">{{ errorMessage }}</v-alert>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useUserStore } from "@/store/UserStore"
import { useMessageStore } from "@/store/MessageStore"

import { storeToRefs } from 'pinia'
import UsuarioService from '@/services/UsuarioService';
const userStore = useUserStore()
const { usuario } = storeToRefs(userStore)

const nomeCompleto = ref('');
const email = ref('');

const senhaAtual = ref('');
const novaSenha = ref('');
const senhaRepetida = ref('');

const showsenhaAtual = ref(false);
const shownovaSenha = ref(false);
const showConfirmPassword = ref(false);

const loadingPersonal = ref(false);
const loadingPassword = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

const personalForm = ref(null);
const passwordForm = ref(null);

const emailRules = [
  v => !!v || 'Email é obrigatório',
  v => /.+@.+\..+/.test(v) || 'Email deve ser válido',
];
const passwordRules = [
  v => !!v || 'Nova senha é obrigatória',
  v => v.length >= 8 || 'Senha deve ter pelo menos 8 caracteres',
];
const confirmPasswordRules = [
  v => !!v || 'Confirmação é obrigatória',
  v => v === novaSenha.value || 'As senhas não coincidem',
];

const savePersonalData = async () => {
  const { valid } = await personalForm.value.validate();
  if (!valid) return;

  loadingPersonal.value = true;
  try {
    await userStore.salvarAlteracoes(nomeCompleto.value, email.value)
    loadingPersonal.value = false
  } catch (error) {
    useMessageStore().success("Erro ao atualizar dados")
    successMessage.value = '';
  }
};

const changePassword = async () => {
  const { valid } = await passwordForm.value.validate();
  if (!valid) return;

  loadingPassword.value = true;
  try {
    
    const senha = {
      senhaAtual: senhaAtual.value,
      novaSenha: novaSenha.value,
      senhaRepetida: senhaRepetida.value
    }

    await UsuarioService.alterarSenha(senha)
    useMessageStore().success("Senha alterada com sucesso")
    senhaAtual.value = ''
    novaSenha.value = ''
    senhaRepetida.value = ''
  } catch (error) {
    useMessageStore().success("Senha atual incorreta")

  } finally {
    loadingPassword.value = false;
  }
};

const fetchData = async () => {
  const userData = await userStore.getUsuario()
  nomeCompleto.value = userData.nome;
  email.value = userData.email;
  return usuario
}

onMounted(async () => {
  await fetchData()
})
</script>

<style scoped>
.v-container {
  max-width: 100%;
}
.v-card {
  width: 100%;
}
</style>