<template>

  <div class="container">

    <v-card class="mt-2 ml-2 mr-2">

      <v-card-title style="background-color: #ededed">
        <h2>Lista de Setores Públicos</h2>
      </v-card-title>

      <v-divider />

      <v-card-text class="mt-6">
        <v-row>
          <v-col cols="10">
            <v-text-field v-model="search" label="Pesquisar" outlined dense />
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
          item-value="id"
          no-data-text="Nenhum setor público encontrado"
          items-per-page-text="Itens por página"
          :items-per-page-options="footerOptions"
          @update:options="getSetores"
        >

        <template v-slot:top>
            <v-dialog v-model="dialogDelete" max-width="590">
              <v-card>
                <v-card-title class="text-h5">Você tem certeza que quer deletar este Setor Público?</v-card-title>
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
            <v-tooltip location="bottom" text="Editar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="editarSetorPublico(item)" size="small" color="#42A5F5" class="me-2"
                >mdi-pencil</v-icon
                >
              </template>
            </v-tooltip>

            <v-menu location="bottom">
              <template v-slot:activator="{ props }">
                <v-icon
                  v-bind="props"
                  size="small"
                  color="#795548"
                  class="me-2"
                  title="Relatórios"
                >
                  mdi-file-chart
                </v-icon>
              </template>
              <v-list density="compact">
                <v-list-item @click="baixarRelatorioManutencoes(item)" value="manutencao">
                  <template v-slot:prepend>
                    <v-icon icon="mdi-hammer-wrench" color="primary" size="small"></v-icon>
                  </template>
                  <v-list-item-title class="text-caption">Relatório de Manutenções</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>

            <v-tooltip location="bottom" text="Deletar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="deletarItem(item)" size="small" color="red">mdi-delete</v-icon>
              </template>
            </v-tooltip>
          </template>
          </v-data-table-server>

      </v-card-text>
      
    </v-card>

  </div>
</template>

<script setup>

import { ref } from "vue";
import { useRouter } from "vue-router"
import SetorPublicoService from "@/services/SetorPublicoService";
import { useMessageStore } from "@/store/MessageStore"
import RelatorioService from "@/services/RelatorioService";

const router = useRouter()
const itemsPerPage = ref(5)
const totalElements = ref(5)
const loading = ref(false)
const tableItems = ref([])
const search = ref(null)
const dialogDelete = ref(false)
const options = ref([])
const response = ref()
const itemParaSerDeletado = ref(null)

const data = ref()

const footerOptions = [
  { value: 5, title: "5" },
  { value: 10, title: "10" },
  { value: 25, title: "25" },
  { value: 50, title: "50" },
  { value: 100, title: "100" },
];

const headers = [
  {
    key: "id",
    title: "Código",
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
    key: "acoes",
    title: "Ações",
    align: "start",
    sortable: false,
  },
]

async function getSetores({ page, itemPerPage, sortBy }) {

  let sort = "";
  sortBy.forEach((item) => (sort += item.key + "," + item.order));

   options.value = {
    page: page,
    itemsPerPage: itemsPerPage,
    sortBy: sortBy,
  }

  loading.value = true
  if(search.value === null) {
    search.value = ""
  }

  try {
    response.value = await SetorPublicoService.listarSetorPublicos(itemsPerPage.value, page - 1, search.value, sort)
    data.value = response.value.data
    tableItems.value.splice(0, tableItems.value.length, ...data.value.content)
    totalElements.value = data.value.totalElements;
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

function cadastrar() {
  router.push("/cadastro-setor-publico")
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
    await SetorPublicoService.deletarSetorPublico(itemParaSerDeletado.value)
    useMessageStore().success("O storpublico foi deletado com sucesso!")
  } catch (error) {
    useMessageStore().error("Erro ao deletar setorpublico.")
  }
  dialogDelete.value = false
  search.value = ""
  getSetores({ page: 0, itemPerPage: itemsPerPage.value, sortBy: [] })
}

function editarSetorPublico(setorPublico) {
  const id = setorPublico.id
  router.push(`/cadastro-setor-publico/${id}`)
}

async function baixarRelatorioManutencoes(item) {
  try {
    loading.value = true;
    const resposta = await RelatorioService.gastosPorSetorPublico(item.id);
    const stringBase64 = resposta.data;

    if (!stringBase64) throw new Error("Conteúdo do arquivo vazio");

    const base64Limpo = stringBase64.includes(',') 
      ? stringBase64.split(',')[1] 
      : stringBase64;

    const stringBinaria = window.atob(base64Limpo);
    const tamanho = stringBinaria.length;
    const bytes = new Uint8Array(tamanho);
    
    for (let i = 0; i < tamanho; i++) {
      bytes[i] = stringBinaria.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Relatorio_Manutencao_Setor_${item.nome}.pdf`);
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    useMessageStore().success("Relatório gerado com sucesso!");
  } catch (erro) {
    console.error('Erro ao baixar relatório:', erro);
    useMessageStore().error("Erro ao gerar relatório.");
  } finally {
    loading.value = false;
  }
}
</script>

