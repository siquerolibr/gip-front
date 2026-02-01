<template>
  <div class="container">
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>Lista de Documentos</h2>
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
          v-model:items-per-page="itemsPerPage"
          :headers="headers"
          :items-length="totalElements"
          :items="tableItems"
          :loading="loading"
          :search="search"
          item-value="id"
          no-data-text="Nenhum documento encontrado"
          items-per-page-text="Itens por página"
          :items-per-page-options="footerOptions"
          @update:options="getDocumentos"
        >
        <template v-slot:top>
            <v-dialog v-model="dialogDelete" max-width="590">
              <v-card>
                <v-card-title class="text-h6">Você tem certeza que quer deletar este documento?</v-card-title>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn color="blue-darken-1" variant="text" @click="closeDelete()">Cancelar</v-btn>
                  <v-btn color="red" variant="text" @click="deleteConfirm()">Confirmar</v-btn>
                  <v-spacer></v-spacer>
                </v-card-actions>
              </v-card>
            </v-dialog>
          </template>

          <template v-slot:item.dataEmissao="{ item }">
            {{ dataISOparaBR(item.dataEmissao) }}
          </template>

          <template v-slot:item.dataValidade="{ item }">
            {{ dataISOparaBR(item.dataValidade) }}
          </template>

          <template v-slot:item.acoes="{ item }">
            <v-tooltip location="bottom" text="Editar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="editarDocumento(item)" size="small" color="#42A5F5" class="me-2"
                >mdi-pencil</v-icon
                >
              </template>
            </v-tooltip>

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
import DocumentoService from "@/services/DocumentoService";
import { useRouter } from "vue-router"
import { useMessageStore } from "@/store/MessageStore"

const router = useRouter()
const itemsPerPage = ref(5)
const totalElements = ref(5)
const loading = ref(false)
const tableItems = ref([])
const search = ref(null)

const options = ref([])
const response = ref()

const dialogDelete = ref(false)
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
    key: "imovel.codigoImovel",
    title: "Imóvel",
    align: "start",
    sortable: true,
  },
  {
    key: "tipoDocumento",
    title: "Tipo de Documento",
    align: "start",
    sortable: true,
  },
  {
    key: "nomeArquivo",
    title: "Nome de Arquivo",
    align: "start",
    sortable: true,
  },
  {
    key: "dataEmissao",
    title: "Data de Emissão",
    align: "start",
    sortable: true,
  },
  {
    key: "dataValidade",
    title: "Data de Validade",
    align: "start",
    sortable: false,
  },
  {
    key: "observacoes",
    title: "Observações",
    align: "start",
    sortable: false,
  },
  {
    key: "acoes",
    title: "Ações",
    align: "start",
    sortable: false,
  },
]

function dataBRparaISO(dataBR) {
  const [dia, mes, ano] = dataBR.split('/');
  return `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
}

function dataISOparaBR(dataISO) {
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia.padStart(2, '0')}/${mes.padStart(2, '0')}/${ano}`;
}


async function getDocumentos({ page, size, sortBy }) {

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
  if(search.value === null) {
    search.value = ""
  }

  try {
  
    response.value = await DocumentoService.listarDocumento(itemsPerPage.value, page - 1, search.value, sort)
    data.value = response.value.data
    tableItems.value.splice(0, tableItems.value.length, ...data.value.content)
    totalElements.value = data.value.totalElements
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

function cadastrar() {
  router.push("/cadastro-documento")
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
    await DocumentoService.deletarDocumento(itemParaSerDeletado.value)
    useMessageStore().success("O documento foi deletado com sucesso!")
  } catch (error) {
    useMessageStore().error("Erro ao deletar documento.")
  }
  dialogDelete.value = false
  search.value = ""
  console.log(itemsPerPage.value)
  getDocumentos({ page: 0, itemPerPage: itemsPerPage.value, sortBy: [] })
}

function editarDocumento(documento) {
  const id = documento.id
  router.push(`/cadastro-documento/${id}`)
}
</script>

