<template>
  <div class="login-page">
    <Message />
    <v-row no-gutters class="fill-height ma-0">
      <!-- Left side: Branding and Logo -->
      <v-col
        cols="12"
        md="6"
        lg="7"
        class="branding-side d-none d-md-flex align-center justify-center"
      >
        <div class="branding-content text-center">
          <v-img
            src="../assets/Logo.png"
            max-width="400"
            class="mx-auto mb-8 animate-fade-in-up"
          ></v-img>
          <h1 class="text-h3 font-weight-bold mb-4 text-white animate-fade-in-up delay-1">
            Gestão de Patrimônio
          </h1>
          <p class="text-h6 text-white opacity-80 animate-fade-in-up delay-2">
            Eficiência e transparência no gerenciamento de imóveis públicos.
          </p>
        </div>
        <div class="branding-overlay"></div>
      </v-col>

      <!-- Right side: Login Form -->
      <v-col
        cols="12"
        md="6"
        lg="5"
        class="form-side d-flex align-center justify-center pa-6"
      >
        <v-card class="login-card pa-8 pa-sm-12 elevation-12 animate-fade-in">
          <div class="d-md-none text-center mb-8">
            <v-img
              src="../assets/Logo.png"
              max-width="180"
              class="mx-auto mb-4"
            ></v-img>
          </div>

          <v-card-title class="text-h4 font-weight-bold mb-2 pa-0 color-brand">
            Bem-vindo
          </v-card-title>
          <v-card-subtitle class="mb-8 pa-0 text-body-1 opacity-70">
            Acesse sua conta para continuar
          </v-card-subtitle>

          <v-form
            v-model="form"
            @submit.prevent="doLogin"
          >
            <v-text-field
              v-model="usuario"
              :readonly="carregando"
              :rules="[required]"
              label="E-mail ou Usuário"
              variant="outlined"
              prepend-inner-icon="mdi-account-outline"
              class="mb-4 custom-field"
              color="primary"
            ></v-text-field>

            <v-text-field
              v-model="senha"
              :type="mostrarSenha ? 'text' : 'password'"
              :readonly="carregando"
              :rules="[required]"
              label="Senha"
              variant="outlined"
              prepend-inner-icon="mdi-lock-outline"
              :append-inner-icon="mostrarSenha ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
              @click:append-inner="mostrarSenha = !mostrarSenha"
              class="mb-6 custom-field"
              color="primary"
              @keyup.enter="doLogin"
            ></v-text-field>

            <v-btn
              :disabled="!form"
              :loading="carregando"
              block
              color="brand-blue"
              size="x-large"
              type="submit"
              class="login-btn text-white font-weight-bold"
              elevation="4"
            >
              ENTRAR
            </v-btn>
          </v-form>

          <div class="mt-8 text-center">
            <a href="#" class="text-caption text-decoration-none color-brand-light">
              Esqueceu sua senha?
            </a>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { useLoginStore } from "@/store/LoginStore";
import Message from "@/layouts/default/Message.vue";
import { useRouter } from 'vue-router'
import { ref } from 'vue'

const form = ref(false)
const carregando = ref(false)
const loginStore = useLoginStore()
const router = useRouter()
const usuario = ref("")
const senha = ref("")
const mostrarSenha = ref(false)

function required(v) {
  return !!v || 'Este campo é obrigatório!'
}

function doLogin() {
  if (!form.value) return;
  
  carregando.value = true;
  loginStore.doLogin(usuario.value, senha.value)
    .then(() => {
      router.push("/");
    })
    .catch((error) => {
      console.error("Erro no login:", error);
    })
    .finally(() => {
      carregando.value = false;
    });
}
</script>

<style scoped>
.login-page {
  height: 100vh;
  overflow: hidden;
  background-color: #f5f7fa;
}

.branding-side {
  position: relative;
  background: linear-gradient(135deg, #F0F4F8 0%, #002d4d 100%);
  overflow: hidden;
}

.branding-content {
  position: relative;
  z-index: 2;
  max-width: 80%;
}

.branding-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('https://www.transparenttextures.com/patterns/cubes.png');
  opacity: 0.1;
  z-index: 1;
}

.form-side {
  background-color: #ffffff;
}

.login-card {
  width: 100%;
  max-width: 480px;
  border-radius: 24px !important;
  border: 1px solid rgba(0, 74, 124, 0.05);
}

.color-brand {
  color: #004a7c;
}

.color-brand-light {
  color: #0060a0;
}

.custom-field :deep(.v-field__outline) {
  --v-field-border-opacity: 0.15;
  border-radius: 12px;
}

.custom-field :deep(.v-field--focused .v-field__outline) {
  --v-field-border-opacity: 1;
}

.v-btn--variant-elevated.v-btn--color-brand-blue {
  background-color: #004a7c;
}

.login-btn {
  border-radius: 12px !important;
  letter-spacing: 1px;
  transition: all 0.3s ease;
}

.login-btn:hover:not(:disabled) {
  transform: scale(1.02);
  background-color: #0060a0 !important;
}

.opacity-80 {
  opacity: 0.8;
}

.opacity-70 {
  opacity: 0.7;
}

/* Animations */
.animate-fade-in {
  animation: fadeIn 0.8s ease-out;
}

.animate-fade-in-up {
  animation: fadeInUp 1s ease-out;
}

.delay-1 {
  animation-delay: 0.2s;
}

.delay-2 {
  animation-delay: 0.4s;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 960px) {
  .login-card {
    box-shadow: none !important;
    border: none;
  }
}
</style>
