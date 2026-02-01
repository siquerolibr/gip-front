<template>
  <div class="container">
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>Lista de Usuários</h2>
      </v-card-title>
      <v-divider />
      <v-card-text class="mt-6">
        <v-row>


          <v-col cols="8">
            <v-text-field
              v-model="search"
              label="Pesquisar"
              outline
              dense
            ></v-text-field>
          </v-col>

          <v-col cols="2" class="ml-n4">
            <v-btn
              prepend-icon="mdi-plus-box"
              height="54"
              class="ml-5"
              @click="cadastrar()"
            >
              <template v-slot:prepend>
                <v-icon color="success"></v-icon>
              </template>

              CADASTRAR

            </v-btn>
          </v-col>

        </v-row>

        <v-data-table-server
          ref="dataTable"
          v-model:items-per-page="itemsPerPage"
          :headers="headers"
          :items-length="totalElements"
          :items="tableItems"
          :loading="loading"
          :search="search"
          item-value="name"
          no-data-text="Nenhum item encontrado"
          items-per-page-text="Itens por página"
          :items-per-page-options="footerOptions"
          @update:options="getItems"
        >

          <template v-slot:top>
            <v-dialog v-model="dialogDelete" max-width="590">
              <v-card>
                <v-card-title class="text-h5">Você tem certeza que quer deletar esta venda?</v-card-title>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn color="blue-darken-1" variant="text" @click="closeDelete()">Cancelar</v-btn>
                  <v-btn color="red" variant="text" @click="deleteConfirm()">Confirmar</v-btn>
                  <v-spacer></v-spacer>
                </v-card-actions>
              </v-card>
            </v-dialog>
          </template>

          <template v-slot:item.acoes="{ item }">
            <v-tooltip location="bottom" text="Alterar Senha">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="abrirEditarSenha(item)" size="small" color="orange" class="me-2"
                >mdi-key</v-icon
                >
              </template>
            </v-tooltip>
          </template>

        </v-data-table-server>
      </v-card-text>
      <v-card-actions>
      </v-card-actions>
    </v-card>

    <v-dialog v-model="dialogTrocarSenha" max-width="590">
      <v-card >
        <v-card-title>
          Alterar Senha
        </v-card-title>
        <v-card-text>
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
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn class="mt-10" variant="tonal" @click="alterarSenha()" :disabled="senhasMatch">Atualizar senha</v-btn>
        </v-card-actions>

      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>

import UsuarioService from "@/services/UsuarioService";

import { useRouter } from "vue-router"

import {computed, reactive, ref, watch} from "vue"
import { useMessageStore } from "@/store/MessageStore"
import HttpService from "@/services/configuracao/HttpService";

const router = useRouter()
const itemsPerPage = ref(5)
const totalElements = ref(5)
const loading = ref(false)
const dialogDelete = ref(false)
const itemParaSerDeletado = ref(null)
const senhaAtual = ref("")
const novaSenha = ref("")
const senhaRepetida = ref("")
const mostrarSenhaAtual = ref(false)
const mostrarNovaSenha = ref(false)
const mostrarSenhaRepetida = ref(false)


const usuarioTrocarSenha = ref(null)
const dialogTrocarSenha = ref(false)

const response = ref()
const data = ref()
const search = ref(null)

const tableItems = ref([
  {}
])
const options = ref([])

const footerOptions = [
  { value: 5, title: "5" }
]

const headers = [
  {
    key: "id",
    title: "Código",
    align: "start",
    sortable: true,
  },
  {
    key: "perfil",
    title: "Perfil",
    align: "start",
    sortable: true,
  },
  {
    key: "nome",
    title: "Nome",
    align: "start",
    sortable: true,
  },
  {
    key: "email",
    title: "Email",
    align: "start",
    sortable: true,
  },
  {
    key: "acoes",
    title: "Ações",
    align: "start",
    sortable: false,
  },
]

async function getItems({ page, itemPerPage, sortBy }) {
  let sort = "";
  sortBy.forEach((item) => {
    sort += item.key + ',' + item.order
  })
  options.value = {
    page: page,
    itemsPerPage: itemsPerPage,
    sortBy: sortBy,
  }
  loading.value = true
  if (search.value === null) {
    search.value = ""
  }

  try {
    response.value = await UsuarioService.getUsuarios(itemsPerPage.value, page - 1, search.value, sort)
    data.value = response.value.data
    tableItems.value.splice(0, tableItems.value.length, ...data.value.content)
    totalElements.value = data.value.totalElements
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

function cadastrar() {
  router.push("/cadastro/usuario")
}

function deletarItem(item) {
  itemParaSerDeletado.value = item.id
  dialogDelete.value = true
}

function closeDelete() {
  dialogDelete.value = false
}

async function deleteConfirm() {
  try {
    await VendaService.deletarVenda(itemParaSerDeletado.value)
    useMessageStore().success("A Usuário foi deletado com sucesso!")
  } catch (error) {
    useMessageStore().error("Erro ao deletar venda.")
  }
  dialogDelete.value = false
  search.value = ""
  getItems({ page: 0, itemPerPage: itemsPerPage.value, sortBy: [] })
}

function abrirEditarSenha(item) {
  novaSenha.value = '';
  senhaRepetida.value = '';
  usuarioTrocarSenha.value = item
  dialogTrocarSenha.value = true;
}

async function alterarSenha() {

  let senha = {
    idUsuario: usuarioTrocarSenha.value.id,
    novaSenha: novaSenha.value,
    senhaRepetida: senhaRepetida.value,
  }
  try {
    await HttpService.backApi.put("/usuario/atualizar-senha-forcado", senha).then((response) => {
      if (response.status === 200) {
        useMessageStore().success("A senha foi atualizada com sucesso!")
        senhaAtual.value = null
        novaSenha.value = null
        senhaRepetida.value = null
      }
    })
  } catch (error) {
    console.error(error)
    useMessageStore().error("Erro ao trocar a senha")
  } finally {
    novaSenha.value = '';
    senhaRepetida.value = '';
    dialogTrocarSenha.value = false;
  }
}

const senhasMatch = computed(() => {
  let test = !(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+/])[a-zA-Z\d!@#$%^&*()_+/]{8,}$/.test(novaSenha.value));
  return !novaSenha.value || !senhaRepetida.value || novaSenha.value !== senhaRepetida.value
    || !(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+/])[a-zA-Z\d!@#$%^&*()_+/]{8,}$/.test(novaSenha.value))
})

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
