<template>
  <div class="container">
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>Lista de Ativos</h2>
      </v-card-title>

      <v-divider />

      <v-card-text class="mt-6">
        <!-- Barra de Ações Superior -->
        <v-row>
          <v-col cols="12" sm="6" md="2">
            <v-btn prepend-icon="mdi-filter" height="54" @click="abrirDialogoFiltros()">
              FILTRAR
            </v-btn>
          </v-col>

          <v-col cols="12" md="10" class="d-flex align-center justify-end">
            <v-btn prepend-icon="mdi-plus-box" height="54" @click="cadastrarAtivo()">
              CADASTRAR
            </v-btn>
          </v-col>
        </v-row>

        <!-- Chips de Filtros -->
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

        <!-- Tabela Principal -->
        <v-data-table-server
          ref="tabelaAtivos"
          v-model:items-per-page="itensPorPagina"
          :headers="cabecalhos"
          :items-length="totalElementos"
          :items="itensTabela"
          :loading="carregando"
          item-value="id"
          @update:options="obterAtivos"
        >
          <!-- Slots de Formatação da Tabela -->
          <template v-slot:item.imovelCodigo="{ item }">
            {{ obterCodigoImovel(item.idImovel) }}
          </template>

          <template v-slot:item.dataAquisicaoFormatada="{ item }">
            {{ item.dataAquisicao ? dataIsoParaBr(item.dataAquisicao) : "N/A" }}
          </template>

          <template v-slot:item.valorAquisicaoFormatado="{ item }">
            {{ formatarDinheiro(item.valorAquisicao) }}
          </template>

          <!-- Slot de Ações -->
          <template v-slot:item.acoes="{ item }">

            <v-tooltip location="bottom" text="Documentos">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="abrirDocumentos(item)" size="small" color="orange" class="me-2">mdi-paperclip</v-icon>
              </template>
            </v-tooltip>

            <v-tooltip location="bottom" text="Movimentações">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="abrirMovimentacoes(item)" size="small" color="success" class="me-2">
                  mdi-history
                </v-icon>
              </template>
            </v-tooltip>

            <v-tooltip location="bottom" text="Editar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="editarAtivo(item)" size="small" color="#42A5F5" class="me-2">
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

          <!-- Modais (Top Slot) -->
          <template v-slot:top>
            <!-- Modal de Exclusão de Ativo -->
            <v-dialog v-model="dialogoExclusao" max-width="500">
              <v-card>
                <v-card-title>Confirmar exclusão do ativo?</v-card-title>
                <v-card-actions>
                  <v-spacer />
                  <v-btn color="blue-darken-1" variant="text" @click="fecharExclusao()">Cancelar</v-btn>
                  <v-btn color="red" variant="text" @click="confirmarExclusao()">Confirmar</v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>

            <!-- Modal de Filtros -->
            <v-dialog v-model="dialogoFiltros" max-width="800">
              <v-card title="Filtrar Ativos">
                <v-card-text>
                  <v-row>
                    <v-col cols="12" sm="6"><v-select v-model="filtrosTemporarios.idImovel" :items="imoveis" item-value="id" item-title="codigoImovel" label="Imóvel" clearable dense /></v-col>
                    <v-col cols="12" sm="6"><v-text-field v-model="filtrosTemporarios.codigoPatrimonio" label="Código Patrimônio" clearable dense /></v-col>
                    <v-col cols="12" sm="6"><v-text-field v-model="filtrosTemporarios.descricao" label="Descrição" clearable dense /></v-col>
                    <v-col cols="12" sm="6"><v-select v-model="filtrosTemporarios.estadoConservacao" :items="listaEstadosConservacao" label="Estado de Conservação" clearable dense /></v-col>
                  </v-row>
                </v-card-text>
                <v-card-actions>
                  <v-spacer />
                  <v-btn color="error" variant="text" @click="limparFiltrosModal()">Limpar</v-btn>
                  <v-btn color="primary" variant="text" @click="aplicarFiltros()">Aplicar</v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>

            <!-- Modal de Listagem de Movimentações -->
            <v-dialog v-model="dialogoMovimentacoes" max-width="900">
              <v-card>
                <v-card-title class="d-flex justify-space-between align-center">
                  <span>Movimentações: {{ ativoSelecionado?.codigoPatrimonio }}</span>
                  <v-btn color="primary" prepend-icon="mdi-plus" @click="abrirNovaMovimentacao()">Nova Movimentação</v-btn>
                </v-card-title>
                <v-card-text>
                  <v-alert
                    v-if="listaMovimentacoes.length === 1"
                    type="info"
                    variant="tonal"
                    density="compact"
                    class="mb-4"
                    icon="mdi-information"
                  >
                    O ativo deve possuir ao menos uma movimentação registrada.
                  </v-alert>

                  <v-table>
                    <thead>
                      <tr>
                        <th>Data</th>
                        <th>Imóvel Destino</th>
                        <th>Descrição</th>
                        <th class="text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="mov in listaMovimentacoes" :key="mov.id">
                        <td>{{ dataIsoParaBr(mov.dataMovimentacao) }}</td>
                        <td>{{ obterCodigoImovel(mov.idImovel) }}</td>
                        <td>{{ mov.descricao }}</td>
                        <td class="text-center">
                          <v-tooltip :disabled="listaMovimentacoes.length > 1" text="Não é possível excluir a única movimentação" location="top">
                            <template v-slot:activator="{ props }">
                              <span v-bind="props">
                                <v-btn
                                  icon="mdi-delete"
                                  variant="text"
                                  color="red"
                                  size="small"
                                  :disabled="listaMovimentacoes.length === 1"
                                  @click="abrirExclusaoMovimentacao(mov.id)"
                                />
                              </span>
                            </template>
                          </v-tooltip>
                        </td>
                      </tr>
                      <tr v-if="listaMovimentacoes.length === 0">
                        <td colspan="4" class="text-center">Nenhuma movimentação registrada.</td>
                      </tr>
                    </tbody>
                  </v-table>
                </v-card-text>
                <v-card-actions>
                  <v-spacer />
                  <v-btn color="grey" variant="text" @click="dialogoMovimentacoes = false">Fechar</v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>

            <!-- Modal de Cadastro de Movimentação (ATUALIZADO) -->
            <v-dialog v-model="dialogoNovaMovimentacao" max-width="600" persistent>
              <v-card title="Registrar Nova Movimentação">
                <v-card-text>
                  <v-row>
                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="formMovimentacao.idImovel"
                        :items="imoveis"
                        item-value="id"
                        item-title="codigoImovel"
                        label="Imóvel Destino *"
                        dense
                        required
                      />
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="formMovimentacao.dataMovimentacao"
                        type="date"
                        label="Data da Movimentação *"
                        dense
                        required
                      />
                    </v-col>
                    <v-col cols="12">
                      <v-textarea
                        v-model="formMovimentacao.descricao"
                        label="Descrição/Motivo"
                        dense
                        rows="3"
                        hide-details
                      />
                    </v-col>
                  </v-row>
                </v-card-text>
                <v-card-actions>
                  <v-spacer />
                  <v-btn color="error" variant="text" @click="dialogoNovaMovimentacao = false">Cancelar</v-btn>
                  <v-btn color="success" variant="text" @click="confirmarNovaMovimentacao()">Salvar</v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>

            <!-- Modal de Confirmação de Exclusão de Movimentação -->
            <v-dialog v-model="dialogoExclusaoMovimentacao" max-width="450">
              <v-card>
                <v-card-title>Excluir esta movimentação?</v-card-title>
                <v-card-text>Esta ação não poderá ser desfeita.</v-card-text>
                <v-card-actions>
                  <v-spacer />
                  <v-btn color="grey" variant="text" @click="fecharExclusaoMovimentacao()">Cancelar</v-btn>
                  <v-btn color="red" variant="text" @click="confirmarExclusaoMovimentacao()">Excluir</v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>
          </template>
        </v-data-table-server>
      </v-card-text>
    </v-card>
    <geranciar-documentos
    v-model="mostrarDocs"
      nm-tabela="ATIVO"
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
import AtivoService from "@/services/AtivoService"
import ImovelService from "@/services/ImovelService"

const router = useRouter()
const messageStore = useMessageStore()

const idDoImovelSelecionado = ref(10);
const mostrarDocs = ref(false);
const tituloDocs = ref("");

// Estados da Tabela Principal
const itensPorPagina = ref(5)
const totalElementos = ref(0)
const carregando = ref(false)
const itensTabela = ref([])
const opcoesTabela = ref({ page: 1, itemsPerPage: 5, sortBy: [] })

// Estados de Modais
const dialogoExclusao = ref(false)
const idParaExcluir = ref(null)
const dialogoFiltros = ref(false)

// ESTADOS DE MOVIMENTAÇÃO
const dialogoMovimentacoes = ref(false)
const dialogoNovaMovimentacao = ref(false)
const dialogoExclusaoMovimentacao = ref(false)
const idMovimentacaoParaExcluir = ref(null)
const ativoSelecionado = ref(null)
const listaMovimentacoes = ref([])
const formMovimentacao = ref({
  idAtivo: null,
  idImovel: null,
  dataMovimentacao: new Date().toISOString().substr(0, 10),
  descricao: ""
})

// Filtros e Dados Auxiliares
const filtrosAtivos = ref({ idImovel: null, codigoPatrimonio: "", descricao: "", estadoConservacao: null, localizacaoAtual: "" })
const filtrosTemporarios = ref({ ...filtrosAtivos.value })
const imoveis = ref([])
const mapaImoveisPorId = ref({})
const listaEstadosConservacao = ["Novo", "Bom", "Regular", "Ruim"]

const cabecalhos = [
  { key: "codigoPatrimonio", title: "Código Patrimônio", align: "start", sortable: true },
  { key: "descricao", title: "Descrição", align: "start", sortable: true },
  { key: "imovelCodigo", title: "Imóvel", align: "start", sortable: false },
  { key: "localizacaoAtual", title: "Localização Atual", align: "start", sortable: true },
  { key: "estadoConservacao", title: "Estado Conservação", align: "start", sortable: true },
  { key: "dataAquisicaoFormatada", title: "Data Aquisição", align: "start", sortable: true },
  { key: "valorAquisicaoFormatado", title: "Valor Aquisição", align: "start", sortable: false },
  { key: "acoes", title: "Ações", align: "end", sortable: false },
]

function abrirDocumentos (item) {
  tituloDocs.value = `Documentos do Ativo ${item.codigoPatrimonio}`
  idDoImovelSelecionado.value = item.id
  mostrarDocs.value = true;
}

function dataIsoParaBr(dataIso) {
  if (!dataIso) return ""
  const [ano, mes, dia] = String(dataIso).slice(0, 10).split("-")
  return `${dia}/${mes}/${ano}`
}

function formatarDinheiro(valor) {
  if (!valor) return ""
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function obterCodigoImovel(idImovel) {
  return mapaImoveisPorId.value[idImovel] ?? "N/A"
}

// LÓGICA DE MOVIMENTAÇÃO
async function abrirMovimentacoes(item) {
  ativoSelecionado.value = item
  try {
    const res = await AtivoService.listarMovimentacao(item.id)
    listaMovimentacoes.value = res.data ?? []
    dialogoMovimentacoes.value = true
  } catch (e) {
    messageStore.error("Erro ao carregar movimentações.")
  }
}

function abrirNovaMovimentacao() {
  formMovimentacao.value = {
    idAtivo: ativoSelecionado.value.id,
    idImovel: null,
    dataMovimentacao: new Date().toISOString().substr(0, 10),
    descricao: ""
  }
  dialogoNovaMovimentacao.value = true
}

async function confirmarNovaMovimentacao() {
  // VALIDAÇÃO DE CAMPOS OBRIGATÓRIOS
  if (!formMovimentacao.value.idImovel || !formMovimentacao.value.dataMovimentacao) {
    messageStore.error("Os campos Imóvel Destino e Data são obrigatórios.")
    return
  }

  try {
    await AtivoService.salvarMovimentacao(formMovimentacao.value)
    messageStore.success("Movimentação registrada!")
    dialogoNovaMovimentacao.value = false
    await abrirMovimentacoes(ativoSelecionado.value)
    obterAtivos(opcoesTabela.value)
  } catch (e) {
    messageStore.error("Erro ao salvar movimentação.")
  }
}

function abrirExclusaoMovimentacao(id) {
  if (listaMovimentacoes.value.length <= 1) {
    messageStore.error("O ativo deve ter ao menos uma movimentação.")
    return
  }
  idMovimentacaoParaExcluir.value = id
  dialogoExclusaoMovimentacao.value = true
}

function fecharExclusaoMovimentacao() {
  dialogoExclusaoMovimentacao.value = false
  idMovimentacaoParaExcluir.value = null
}

async function confirmarExclusaoMovimentacao() {
  try {
    await AtivoService.deletarMovimentacao(idMovimentacaoParaExcluir.value)
    messageStore.success("Movimentação excluída!")
    fecharExclusaoMovimentacao()
    await abrirMovimentacoes(ativoSelecionado.value)
    obterAtivos(opcoesTabela.value)
  } catch (e) {
    messageStore.error("Erro ao excluir movimentação.")
  }
}

// Lógica de Ativos (CRUD & Filtros)
async function obterAtivos({ page, itemsPerPage, sortBy }) {
  opcoesTabela.value = { page: page || 1, itemsPerPage: itemsPerPage || itensPorPagina.value, sortBy: sortBy || [] }
  carregando.value = true
  try {
    const ordenacao = (sortBy || []).map(s => `${s.key},${s.order}`).join(",")
    const res = await AtivoService.listarAtivos(opcoesTabela.value.itemsPerPage, opcoesTabela.value.page - 1, ordenacao, filtrosAtivos.value)
    itensTabela.value = res.data?.content ?? []
    totalElementos.value = res.data?.totalElements ?? 0
  } finally {
    carregando.value = false
  }
}

async function buscarImoveis() {
  const res = await ImovelService.listaCompletaImoveis()
  imoveis.value = res.data ?? []
  mapaImoveisPorId.value = imoveis.value.reduce((acc, i) => ({ ...acc, [i.id]: i.codigoImovel }), {})
}

// Funções de Controle de UI
const chipsFiltro = computed(() => {
  const chips = []
  if (filtrosAtivos.value.idImovel) chips.push({ key: "idImovel", label: "Imóvel", value: obterCodigoImovel(filtrosAtivos.value.idImovel) })
  if (filtrosAtivos.value.codigoPatrimonio) chips.push({ key: "codigoPatrimonio", label: "Código", value: filtrosAtivos.value.codigoPatrimonio })
  if (filtrosAtivos.value.descricao) chips.push({ key: "descricao", label: "Descrição", value: filtrosAtivos.value.descricao })
  if (filtrosAtivos.value.estadoConservacao) chips.push({ key: "estadoConservacao", label: "Conservação", value: filtrosAtivos.value.estadoConservacao })
  return chips
})

function aplicarFiltros() { filtrosAtivos.value = { ...filtrosTemporarios.value }; dialogoFiltros.value = false; obterAtivos({ page: 1 }) }
function limparTodosFiltros() { filtrosAtivos.value = { idImovel: null, codigoPatrimonio: "", descricao: "", estadoConservacao: null }; obterAtivos({ page: 1 }) }
function removerFiltroPorChip(k) { filtrosAtivos.value[k] = typeof filtrosAtivos.value[k] === 'string' ? "" : null; obterAtivos({ page: 1 }) }
function abrirDialogoFiltros() { filtrosTemporarios.value = { ...filtrosAtivos.value }; dialogoFiltros.value = true }
function cadastrarAtivo() { router.push("/cadastro-ativo") }
function editarAtivo(item) { router.push(`/cadastro-ativo/${item.id}`) }
function abrirExclusao(item) { idParaExcluir.value = item.id; dialogoExclusao.value = true }
function fecharExclusao() { dialogoExclusao.value = false }

async function confirmarExclusao() {
  try {
    await AtivoService.deletarAtivo(idParaExcluir.value)
    messageStore.success("Ativo deletado!")
    fecharExclusao()
    obterAtivos(opcoesTabela.value)
  } catch (e) {
    messageStore.error("Erro ao deletar ativo.")
  }
}

onMounted(buscarImoveis)
</script>