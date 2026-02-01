<template>
  <div class="container">
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>Lista de Contratos</h2>
      </v-card-title>

      <v-divider />

      <v-card-text class="mt-6">
        <v-row>
          <v-col cols="12" sm="6" md="2">
            <v-btn prepend-icon="mdi-filter" height="54" @click="abrirDialogoFiltros()">
              FILTRAR
            </v-btn>
          </v-col>

          <v-col cols="12" md="10" class="d-flex align-center justify-end">
            <v-btn prepend-icon="mdi-plus-box" height="54" @click="cadastrarContrato()">
              <template v-slot:prepend>
                <v-icon color="success"></v-icon>
              </template>
              CADASTRAR
            </v-btn>
          </v-col>
        </v-row>

        <v-row v-if="chipsFiltro.length > 0" class="mb-4">
          <v-col cols="12">
            <span class="text-subtitle-2 mr-2">Filtros Ativos:</span>

            <v-chip
              v-for="(chip, index) in chipsFiltro"
              :key="index"
              class="mr-2 mb-2"
              closable
              @click:close="removerFiltroPorChip(chip.key)"
            >
              {{ chip.label }}: {{ chip.value }}
            </v-chip>

            <v-btn variant="text" color="error" size="small" @click="limparTodosFiltros()">
              Limpar Todos
            </v-btn>
          </v-col>
        </v-row>

        <v-data-table-server
          ref="tabelaContratos"
          v-model:items-per-page="itensPorPagina"
          :headers="cabecalhos"
          :items-length="totalElementos"
          :items="itensTabela"
          :loading="carregando"
          item-value="id"
          no-data-text="Nenhum item encontrado"
          items-per-page-text="Itens por página"
          :items-per-page-options="opcoesRodape"
          @update:options="obterContratos"
        >
          <template v-slot:top>
            <v-dialog v-model="dialogoExclusao" max-width="590">
              <v-card>
                <v-card-title class="text-h5">Você tem certeza que quer deletar este contrato?</v-card-title>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn color="blue-darken-1" variant="text" @click="fecharExclusao()">Cancelar</v-btn>
                  <v-btn color="red" variant="text" @click="confirmarExclusao()">Confirmar</v-btn>
                  <v-spacer></v-spacer>
                </v-card-actions>
              </v-card>
            </v-dialog>

            <v-dialog v-model="dialogoFiltros" max-width="800">
              <v-card>
                <v-card-title class="text-h5">Filtrar Contratos</v-card-title>

                <v-card-text>
                  <v-row>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="filtrosTemporarios.filtroNumero"
                        label="Dias para Vencimento"
                        clearable
                        dense
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="filtrosTemporarios.filtroTipoContrato"
                        :items="listaTiposContrato"
                        label="Tipo de Contrato"
                        clearable
                        dense
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="filtrosTemporarios.filtroIdImovel"
                        :items="imoveis"
                        item-value="id"
                        item-title="codigoImovel"
                        label="Imóvel"
                        clearable
                        dense
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="filtrosTemporarios.filtroContratante"
                        label="Filtrar por Contratante"
                        clearable
                        dense
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="filtrosTemporarios.filtroNomeProprietario"
                        label="Filtrar por Nome do Proprietário"
                        clearable
                        dense
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="filtrosTemporarios.filtroDataInicio"
                        label="Data Início"
                        type="date"
                        clearable
                        dense
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="filtrosTemporarios.filtroDataTermino"
                        label="Data Fim"
                        type="date"
                        clearable
                        dense
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="filtrosTemporarios.filtroStatus"
                        :items="listaStatusContrato"
                        label="Situação"
                        clearable
                        dense
                      />
                    </v-col>
                  </v-row>
                </v-card-text>

                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn color="error" variant="text" @click="limparFiltrosModal()">Limpar</v-btn>
                  <v-btn color="primary" variant="text" @click="aplicarFiltros()">Aplicar</v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>
          </template>

          <template v-slot:item.imovelCodigo="{ item }">
            {{ item.imovel ? item.imovel.codigoImovel : "N/A" }}
          </template>

          <template v-slot:item.nomeProprietario="{ item }">
            {{ item.imovel?.nomeProprietario ? item.imovel.nomeProprietario : "N/A" }}
          </template>

          <template v-slot:item.dataInicioFormatada="{ item }">
            {{ item.dataInicio ? dataIsoParaBr(item.dataInicio) : "N/A" }}
          </template>

          <template v-slot:item.dataTerminoFormatada="{ item }">
            {{ item.dataTermino ? dataIsoParaBr(item.dataTermino) : "N/A" }}
          </template>

          <template v-slot:item.acoes="{ item }">
            <v-tooltip location="bottom" text="Documentos">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="abrirDocumentos(item)" size="small" color="orange" class="me-2">mdi-paperclip</v-icon>
              </template>
            </v-tooltip>

            <v-tooltip location="bottom" text="Editar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="editarContrato(item)" size="small" color="#42A5F5" class="me-2">
                  mdi-pencil
                </v-icon>
              </template>
            </v-tooltip>

            <v-tooltip location="bottom" text="Deletar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="abrirExclusao(item)" size="small" color="red">
                  mdi-delete
                </v-icon>
              </template>
            </v-tooltip>
          </template>
        </v-data-table-server>
      </v-card-text>
    </v-card>
    <geranciar-documentos
    v-model="mostrarDocs"
      nm-tabela="CONTRATOS"
      :id-tabela="idDoImovelSelecionado"
      :titulo="tituloDocs"
    />
  </div>
</template>

<script setup>
import GeranciarDocumentos from "../documento/GeranciarDocumentos.vue";
import { ref, computed, onMounted } from "vue"
import { useRouter } from "vue-router"
import { useMessageStore } from "@/store/MessageStore"
import ContratoService from "@/services/ContratoService"
import ImovelService from "@/services/ImovelService"

const router = useRouter()

const tabelaContratos = ref(null)

const idDoImovelSelecionado = ref(10);
const mostrarDocs = ref(false);
const tituloDocs = ref("");

const itensPorPagina = ref(5)
const totalElementos = ref(0)
const carregando = ref(false)
const itensTabela = ref([])
const opcoesTabela = ref({ page: 1, itemsPerPage: 5, sortBy: [] })

const dialogoExclusao = ref(false)
const idParaExcluir = ref(null)

const dialogoFiltros = ref(false)

const filtrosAtivos = ref({
  filtroNumero: "",
  filtroTipoContrato: null,
  filtroIdImovel: null,
  filtroContratante: "",
  filtroNomeProprietario: "",
  filtroDataInicio: "",
  filtroDataTermino: "",
  filtroStatus: null,
})

const filtrosTemporarios = ref({ ...filtrosAtivos.value })

const imoveis = ref([])

const opcoesRodape = [
  { value: 5, title: "5" },
  { value: 10, title: "10" },
  { value: 25, title: "25" },
  { value: 50, title: "50" },
  { value: 100, title: "100" },
]

const listaTiposContrato = [
  "Contrato de Prestação de Serviços",
  "Contrato de Fornecimento",
  "Contrato de Locação",
  "Contrato de Obra",
  "Convênio",
  "Termo de Colaboração",
  "Outros",
]

const listaStatusContrato = ["Ativo", "Cancelado", "Vencido"]

const cabecalhos = [
  { key: "tipoContrato", title: "Tipo de Contrato", align: "start", sortable: true },
  { key: "imovelCodigo", title: "Imóvel", align: "start", sortable: false },
  { key: "nomeProprietario", title: "Nome Proprietário", align: "start", sortable: false },
  { key: "contratante", title: "Contratante", align: "start", sortable: true },
  { key: "dataInicioFormatada", title: "Data Início", align: "start", sortable: true },
  { key: "dataTerminoFormatada", title: "Data Fim", align: "start", sortable: true },
  { key: "status", title: "Situação", align: "start", sortable: true },
  { key: "acoes", title: "Ações", align: "start", sortable: false },
]

function abrirDocumentos (item) {
  tituloDocs.value = `Documentos do Ativo ${item.codigoPatrimonio}`
  idDoImovelSelecionado.value = item.id
  mostrarDocs.value = true;
}


function dataIsoParaBr(dataIso) {
  if (!dataIso || String(dataIso).length < 10) return ""
  const [ano, mes, dia] = String(dataIso).slice(0, 10).split("-")
  return `${dia.padStart(2, "0")}/${mes.padStart(2, "0")}/${ano}`
}

const chipsFiltro = computed(() => {
  const chips = []

  if (filtrosAtivos.value.filtroNumero) {
    chips.push({ key: "filtroNumero", label: "Dias para Vencimento", value: filtrosAtivos.value.filtroNumero })
  }

  if (filtrosAtivos.value.filtroTipoContrato) {
    chips.push({ key: "filtroTipoContrato", label: "Tipo", value: filtrosAtivos.value.filtroTipoContrato })
  }

  if (filtrosAtivos.value.filtroIdImovel) {
    const imovel = imoveis.value.find((i) => i.id === filtrosAtivos.value.filtroIdImovel)
    if (imovel) {
      chips.push({ key: "filtroIdImovel", label: "Imóvel", value: imovel.codigoImovel })
    }
  }

  if (filtrosAtivos.value.filtroContratante) {
    chips.push({ key: "filtroContratante", label: "Contratante", value: filtrosAtivos.value.filtroContratante })
  }

  if (filtrosAtivos.value.filtroNomeProprietario) {
    chips.push({
      key: "filtroNomeProprietario",
      label: "Nome Proprietário",
      value: filtrosAtivos.value.filtroNomeProprietario,
    })
  }

  if (filtrosAtivos.value.filtroDataInicio) {
    chips.push({ key: "filtroDataInicio", label: "Data Início", value: dataIsoParaBr(filtrosAtivos.value.filtroDataInicio) })
  }

  if (filtrosAtivos.value.filtroDataTermino) {
    chips.push({ key: "filtroDataTermino", label: "Data Fim", value: dataIsoParaBr(filtrosAtivos.value.filtroDataTermino) })
  }

  if (filtrosAtivos.value.filtroStatus) {
    chips.push({ key: "filtroStatus", label: "Situação", value: filtrosAtivos.value.filtroStatus })
  }

  return chips
})

async function obterContratos({ page, itemsPerPage, sortBy }) {
  const ordenacao = (sortBy || []).map((s) => `${s.key},${s.order}`).join(",")

  opcoesTabela.value = {
    page: page ?? 1,
    itemsPerPage: itemsPerPage ?? itensPorPagina.value,
    sortBy: sortBy ?? [],
  }

  carregando.value = true

  try {
    const resultado = await ContratoService.listarContratos(
      itemsPerPage ?? itensPorPagina.value,
      (page ?? 1) - 1,
      ordenacao,
      filtrosAtivos.value
    )

    itensTabela.value = resultado.data?.content ?? []
    totalElementos.value = resultado.data?.totalElements ?? 0
  } catch (erro) {
    useMessageStore().error("Erro ao buscar contratos.")
  } finally {
    carregando.value = false
  }
}

async function buscarImoveisParaFiltro() {
  try {
    const resposta = await ImovelService.listaCompletaImoveis()
    imoveis.value = resposta.data ?? []
  } catch (erro) {
    useMessageStore().error("Erro ao buscar imóveis para o filtro.")
  }
}

function cadastrarContrato() {
  router.push("/cadastro-contrato")
}

function editarContrato(item) {
  router.push(`/cadastro-contrato/${item.id}`)
}

function abrirExclusao(item) {
  idParaExcluir.value = item.id
  dialogoExclusao.value = true
}

function fecharExclusao() {
  dialogoExclusao.value = false
  idParaExcluir.value = null
}

async function confirmarExclusao() {
  try {
    await ContratoService.deletarContrato(idParaExcluir.value)
    useMessageStore().success("O contrato foi deletado com sucesso!")
  } catch (erro) {
    useMessageStore().error("Erro ao deletar contrato.")
  } finally {
    dialogoExclusao.value = false
    idParaExcluir.value = null
    obterContratos({
      page: opcoesTabela.value.page || 1,
      itemsPerPage: itensPorPagina.value,
      sortBy: opcoesTabela.value.sortBy || [],
    })
  }
}

function abrirDialogoFiltros() {
  filtrosTemporarios.value = { ...filtrosAtivos.value }
  dialogoFiltros.value = true
}

function aplicarFiltros() {
  filtrosAtivos.value = { ...filtrosTemporarios.value }
  dialogoFiltros.value = false
  obterContratos({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: opcoesTabela.value.sortBy || [] })
}

function limparFiltrosModal() {
  filtrosTemporarios.value = {
    filtroNumero: "",
    filtroTipoContrato: null,
    filtroIdImovel: null,
    filtroContratante: "",
    filtroNomeProprietario: "",
    filtroDataInicio: "",
    filtroDataTermino: "",
    filtroStatus: null,
  }
}

function limparTodosFiltros() {
  filtrosAtivos.value = {
    filtroNumero: "",
    filtroTipoContrato: null,
    filtroIdImovel: null,
    filtroContratante: "",
    filtroNomeProprietario: "",
    filtroDataInicio: "",
    filtroDataTermino: "",
    filtroStatus: null,
  }

  filtrosTemporarios.value = { ...filtrosAtivos.value }
  obterContratos({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: [] })
}

function removerFiltroPorChip(chave) {
  if (filtrosAtivos.value[chave] === undefined) return

  if (typeof filtrosAtivos.value[chave] === "string") {
    filtrosAtivos.value[chave] = ""
  } else {
    filtrosAtivos.value[chave] = null
  }

  filtrosTemporarios.value = { ...filtrosAtivos.value }
  obterContratos({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: opcoesTabela.value.sortBy || [] })
}

onMounted(async () => {
  await buscarImoveisParaFiltro()
})
</script>