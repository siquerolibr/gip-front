<template>

  <div>

    <v-card class="mt-2 ml-2 mr-2">

      <v-card-title style="background-color: #ededed" v-if="!id">
        <h2>Setor Público</h2>
      </v-card-title>

      <v-card-text class="mt-6">

        <v-row>

          <v-col cols="6">
            <v-text-field v-model="nome" label="Nome *" required outlined></v-text-field>
          </v-col>

        </v-row>

      </v-card-text>

      <v-card-actions>

        <v-spacer />

        <v-btn color="blue" variant="flat" class="ml-6" max-width="250" height="50" @click="voltar()">
          VOLTAR
        </v-btn>

        <v-btn @click="salvar()" color="green" :loading="salvando" :disabled="!validInput()" variant="flat" class="ml-6" max-width="250"
          height="50">
          SALVAR
        </v-btn>

      </v-card-actions>

    </v-card>
  </div>
</template>

<script setup>
import SetorPublicoService from "@/services/SetorPublicoService";
import { useMessageStore } from "@/store/MessageStore"
import { ref } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()

const id = ref("")
const nome = ref("")

const salvando = ref(false);

function validInput() {

  if(salvando.value == true)
    return false;

  return nome.value != null && nome.value != "";
}

function voltar() {
  router.push({
    path: "/SetorPublico",
    name: "SetorPublico",
  })
}

async function salvar() {

  salvando.value = true;

  let setorPublico = {
    "id": id.value,
    "nome": nome.value
  }

  await SetorPublicoService.salvarSetorPublico(setorPublico)
      .then(() => {
        useMessageStore().success("O setor público foi salvo com sucesso!")
        voltar();
      })
      .catch(() => {
        useMessageStore().error("Erro ao salvar setor público")
      })
      .finally(() => {
        salvando.value = false;
      })
}

</script>
