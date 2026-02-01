<template>
  <div class="container">
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>Lista de Manutenções</h2>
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
            <v-btn prepend-icon="mdi-plus-box" height="54" @click="cadastrarManutencao()">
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
          ref="tabelaManutencoes"
          v-model:items-per-page="itensPorPagina"
          :headers="cabecalhos"
          :items-length="totalElementos"
          :items="itensTabela"
          :loading="carregando"
          item-value="id"
          no-data-text="Nenhuma manutenção encontrada"
          items-per-page-text="Itens por página"
          :items-per-page-options="opcoesRodape"
          @update:options="obterManutencoes"
        >
          <template v-slot:top>
            <v-dialog v-model="dialogoExclusao" max-width="590">
              <v-card>
                <v-card-title class="text-h6">Você tem certeza que quer deletar esta manutenção?</v-card-title>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn color="blue-darken-1" variant="text" @click="fecharExclusao()">Cancelar</v-btn>
                  <v-btn color="red" variant="text" @click="confirmarExclusao()">Confirmar</v-btn>
                  <v-spacer></v-spacer>
                </v-card-actions>
              </v-card>
            </v-dialog>
            
            <v-dialog v-model="dialogoAprovacao" max-width="590">
              <v-card>
                <v-card-title class="text-h6">
                  Você tem certeza que quer alterar o status para "{{ proximoStatusSelecionado }}"?
                </v-card-title>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn color="blue-darken-1" variant="text" @click="fecharAprovacao()">Cancelar</v-btn>
                  <v-btn color="green" variant="text" @click="confirmarAprovacao()">Confirmar</v-btn>
                  <v-spacer></v-spacer>
                </v-card-actions>
              </v-card>
            </v-dialog>

            <v-dialog v-model="dialogoFiltros" max-width="900">
              <v-card>
                <v-card-title class="text-h5">Filtrar Manutenções</v-card-title>

                <v-card-text>
                  <v-row>
                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="filtrosTemporarios.filtroCodigoImovel"
                        :items="imoveis"
                        item-title="codigoImovel"
                        item-value="codigoImovel"
                        label="Código do Imóvel"
                        clearable
                        outlined
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="filtrosTemporarios.filtroTipoManutencao"
                        :items="listaManutencao"
                        label="Tipo de Manutenção"
                        clearable
                        outlined
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="filtrosTemporarios.filtroResponsavel"
                        label="Responsável"
                        clearable
                        outlined
                      />
                    </v-col>

                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="filtrosTemporarios.filtroStatus"
                        :items="listaStatus"
                        label="Status"
                        clearable
                        outlined
                      />
                    </v-col>

                    <v-col cols="12">
                      <v-select
                        v-model="filtrosTemporarios.filtroIdAprovador"
                        :items="usuariosAprovadores"
                        item-value="id"
                        item-title="nome"
                        label="Aprovador"
                        clearable
                        outlined
                        :loading="carregandoAprovadores"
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
            {{ obterCodigoImovel(item) }}
          </template>

          <template v-slot:item.status="{ item }">
            <v-chip
              :color="obterCorStatus(item.status)"
              :prepend-icon="obterIconeStatus(item.status)"
              size="small"
              variant="flat"
            >
              {{ item.status ?? "Sem Status" }}
            </v-chip>
          </template>

          <template v-slot:item.valorFormatado="{ item }">
            {{ formatarDinheiro(obterValorParaExibir(item)) }}
          </template>

          <template v-slot:item.aprovadorNome="{ item }">
            {{ obterNomeAprovador(item.idUsuarioAprovador) }}
          </template>

          <template v-slot:item.acoes="{ item }">
            <v-tooltip location="bottom" text="Documentos">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="abrirDocumentos(item)" size="small" color="orange" class="me-2">mdi-paperclip</v-icon>
              </template>
            </v-tooltip>
            <v-tooltip location="bottom" text="Editar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="editarManutencao(item)" size="small" color="#42A5F5" class="me-2">
                  mdi-pencil
                </v-icon>
              </template>
            </v-tooltip>

            <v-tooltip location="bottom" text="Deletar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="abrirExclusao(item)" size="small" color="red" class="me-2">
                  mdi-delete
                </v-icon>
              </template>
            </v-tooltip>
            <v-menu v-if="idUsuarioLogado && item.idUsuarioAprovador === idUsuarioLogado" location="bottom">
              <template v-slot:activator="{ props }">
                <v-tooltip location="bottom" text="Alterar Status">
                  <template v-slot:activator="{ props: tooltipProps }">
                    <v-icon v-bind="{ ...props, ...tooltipProps }" size="small" color="success">
                      mdi-list-status
                    </v-icon>
                  </template>
                </v-tooltip>
              </template>
              <v-list>
                <v-list-item
                  v-for="(statusOpcao, index) in obterStatusDisponiveis(item.status)"
                  :key="index"
                  @click="abrirAprovacao(item, statusOpcao.titulo)"
                >
                  <template v-slot:prepend>
                    <v-icon :color="statusOpcao.cor">{{ statusOpcao.icone }}</v-icon>
                  </template>
                  <v-list-item-title>{{ statusOpcao.titulo }}</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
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
import ManutencaoService from "@/services/ManutencaoService"
import ImovelService from "@/services/ImovelService"
import UsuarioService from "@/services/UsuarioService"
import { useLoginStore } from '@/store/LoginStore'

const idDoImovelSelecionado = ref(10);
const mostrarDocs = ref(false);
const tituloDocs = ref("");

const router = useRouter()
const loginStore = useLoginStore()
const usuarioLogado = ref(null)

const tabelaManutencoes = ref(null)

const itensPorPagina = ref(5)
const totalElementos = ref(0)
const carregando = ref(false)
const itensTabela = ref([])
const opcoesTabela = ref({ page: 1, itemsPerPage: 5, sortBy: [] })

const dialogoExclusao = ref(false)
const idParaExcluir = ref(null)

const dialogoAprovacao = ref(false)
const itemParaAprovar = ref(null)
const proximoStatusSelecionado = ref("")

const dialogoFiltros = ref(false)

const filtrosAtivos = ref({
  filtroCodigoImovel: "",
  filtroTipoManutencao: null,
  filtroResponsavel: "",
  filtroStatus: null,
  filtroIdAprovador: null,
})

const filtrosTemporarios = ref({ ...filtrosAtivos.value })

const imoveis = ref([])
const mapaImoveisPorId = ref({})

const usuariosAprovadores = ref([])
const carregandoAprovadores = ref(false)
const mapaUsuariosPorId = ref({})

const idUsuarioLogado = computed(() => {
  if (!usuarioLogado.value || !usuariosAprovadores.value.length) return null
  const usuarioEncontrado = usuariosAprovadores.value.find((u) => u.email === usuarioLogado.value.email)
  return usuarioEncontrado ? usuarioEncontrado.id : null
})

const listaManutencao = ["Manutenção Corretiva", "Manutenção Preventiva", "Manutenção Preditiva"]
const listaStatus = ["Pendente", "Em Andamento", "Finalizada", "Parada", "Cancelada"]

const opcoesRodape = [
  { value: 5, title: "5" },
  { value: 10, title: "10" },
  { value: 25, title: "25" },
  { value: 50, title: "50" },
  { value: 100, title: "100" },
]

const cabecalhos = [
  { key: "imovelCodigo", title: "Imóvel", align: "start", sortable: false },
  { key: "tipoManutencoes", title: "Tipo de Manutenção", align: "start", sortable: true },
  { key: "responsavel", title: "Responsável", align: "start", sortable: false },
  { key: "status", title: "Status", align: "start", sortable: false },
  { key: "valorFormatado", title: "Valor", align: "start", sortable: false },
  { key: "aprovadorNome", title: "Aprovador", align: "start", sortable: false },
  { key: "acoes", title: "Ações", align: "start", sortable: false },
]

function abrirDocumentos (item) {
  tituloDocs.value = `Documentos da ${item.tipoManutencoes} em ${obterCodigoImovel(item)}`
  idDoImovelSelecionado.value = item.id
  mostrarDocs.value = true;
}

function formatarDinheiro(valor) {
  if (valor === null || valor === undefined || valor === "") return ""
  const numero = typeof valor === "number" ? valor : Number(valor)
  if (Number.isNaN(numero)) return ""
  return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

function obterValorParaExibir(item) {
  const valorGasto = item?.valorGasto
  const valorOrcado = item?.valorOrcado

  if (valorGasto !== null && valorGasto !== undefined && String(valorGasto) !== "" && Number(valorGasto) > 0) {
    return valorGasto
  }

  return valorOrcado ?? ""
}

function obterCodigoImovel(item) {
  const codigoDireto = item?.imovel?.codigoImovel
  if (codigoDireto) return codigoDireto

  const idImovel = item?.idImovel ?? item?.imovel?.id
  if (idImovel && mapaImoveisPorId.value[idImovel]) return mapaImoveisPorId.value[idImovel]

  if (item?.codigoImovel) return item.codigoImovel
  if (idImovel) return String(idImovel)

  return ""
}

function obterNomeAprovador(idUsuarioAprovador) {
  if (!idUsuarioAprovador) return ""
  return mapaUsuariosPorId.value[idUsuarioAprovador] ?? String(idUsuarioAprovador)
}

const chipsFiltro = computed(() => {
  const chips = []

  if (filtrosAtivos.value.filtroCodigoImovel) {
    chips.push({ key: "filtroCodigoImovel", label: "Imóvel", value: filtrosAtivos.value.filtroCodigoImovel })
  }

  if (filtrosAtivos.value.filtroTipoManutencao) {
    chips.push({ key: "filtroTipoManutencao", label: "Tipo", value: filtrosAtivos.value.filtroTipoManutencao })
  }

  if (filtrosAtivos.value.filtroResponsavel) {
    chips.push({ key: "filtroResponsavel", label: "Responsável", value: filtrosAtivos.value.filtroResponsavel })
  }

  if (filtrosAtivos.value.filtroStatus) {
    chips.push({ key: "filtroStatus", label: "Status", value: filtrosAtivos.value.filtroStatus })
  }

  if (filtrosAtivos.value.filtroIdAprovador) {
    chips.push({
      key: "filtroIdAprovador",
      label: "Aprovador",
      value: obterNomeAprovador(filtrosAtivos.value.filtroIdAprovador),
    })
  }

  return chips
})

async function buscarImoveis() {
  try {
    const resposta = await ImovelService.listaCompletaImoveis()
    imoveis.value = resposta.data ?? []
    mapaImoveisPorId.value = (imoveis.value || []).reduce((acc, item) => {
      acc[item.id] = item.codigoImovel
      return acc
    }, {})
  } catch (erro) {
    useMessageStore().error("Erro ao buscar imóveis.")
  }
}

async function buscarAprovadores() {
  carregandoAprovadores.value = true
  try {
    const resposta = await UsuarioService.buscarUsuariosPorPerfil("GESTOR")
    usuariosAprovadores.value = (resposta.data ?? []).filter((u) => u?.ativo === true)

    mapaUsuariosPorId.value = (usuariosAprovadores.value || []).reduce((acc, item) => {
      acc[item.id] = item.nome
      return acc
    }, {})
  } catch (erro) {
    useMessageStore().error("Erro ao buscar aprovadores.")
  } finally {
    carregandoAprovadores.value = false
  }
}

async function obterManutencoes({ page, itemsPerPage, sortBy }) {
  const ordenacao = (sortBy || []).map((s) => `${s.key},${s.order}`).join(",")

  opcoesTabela.value = {
    page: page ?? 1,
    itemsPerPage: itemsPerPage ?? itensPorPagina.value,
    sortBy: sortBy ?? [],
  }

  carregando.value = true

  try {
    const resposta = await ManutencaoService.listarManutencoes(
      itensPorPagina.value,
      (page ?? 1) - 1,
      ordenacao,
      filtrosAtivos.value
    )

    const dados = resposta.data ?? {}
    itensTabela.value = dados.content ?? []
    totalElementos.value = dados.totalElements ?? 0
  } catch (erro) {
    useMessageStore().error("Erro ao buscar manutenções.")
  } finally {
    carregando.value = false
  }
}

function cadastrarManutencao() {
  router.push("/cadastro-manutencao")
}

function editarManutencao(item) {
  router.push(`/cadastro-manutencao/${item.id}`)
}

function abrirDialogoFiltros() {
  filtrosTemporarios.value = { ...filtrosAtivos.value }
  dialogoFiltros.value = true
}

function aplicarFiltros() {
  filtrosAtivos.value = { ...filtrosTemporarios.value }
  dialogoFiltros.value = false
  obterManutencoes({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: opcoesTabela.value.sortBy || [] })
}

function limparFiltrosModal() {
  filtrosTemporarios.value = {
    filtroCodigoImovel: "",
    filtroTipoManutencao: null,
    filtroResponsavel: "",
    filtroStatus: null,
    filtroIdAprovador: null,
  }
}

function limparTodosFiltros() {
  filtrosAtivos.value = {
    filtroCodigoImovel: "",
    filtroTipoManutencao: null,
    filtroResponsavel: "",
    filtroStatus: null,
    filtroIdAprovador: null,
  }
  filtrosTemporarios.value = { ...filtrosAtivos.value }
  obterManutencoes({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: [] })
}

function removerFiltroPorChip(chave) {
  if (chave === "filtroCodigoImovel") filtrosAtivos.value.filtroCodigoImovel = ""
  if (chave === "filtroTipoManutencao") filtrosAtivos.value.filtroTipoManutencao = null
  if (chave === "filtroResponsavel") filtrosAtivos.value.filtroResponsavel = ""
  if (chave === "filtroStatus") filtrosAtivos.value.filtroStatus = null
  if (chave === "filtroIdAprovador") filtrosAtivos.value.filtroIdAprovador = null

  filtrosTemporarios.value = { ...filtrosAtivos.value }
  obterManutencoes({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: opcoesTabela.value.sortBy || [] })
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
    await ManutencaoService.deletarManutencao(idParaExcluir.value)
    useMessageStore().success("A manutenção foi deletada com sucesso!")
  } catch (erro) {
    useMessageStore().error("Erro ao deletar manutenção.")
  } finally {
    dialogoExclusao.value = false
    idParaExcluir.value = null
    obterManutencoes({
      page: opcoesTabela.value.page || 1,
      itemsPerPage: itensPorPagina.value,
      sortBy: opcoesTabela.value.sortBy || [],
    })
  }
}

function fecharAprovacao() {
  dialogoAprovacao.value = false
  itemParaAprovar.value = null
  proximoStatusSelecionado.value = ""
}

async function confirmarAprovacao() {
  try {
    await ManutencaoService.atualizarStatus(itemParaAprovar.value.id, proximoStatusSelecionado.value)
    useMessageStore().success(`Status alterado para "${proximoStatusSelecionado.value}" com sucesso!`)
  } catch (erro) {
    useMessageStore().error("Erro ao alterar status.")
  } finally {
    fecharAprovacao()
    obterManutencoes({
      page: opcoesTabela.value.page || 1,
      itemsPerPage: itensPorPagina.value,
      sortBy: opcoesTabela.value.sortBy || [],
    })
  }
}

function abrirAprovacao(item, novoStatus) {
  itemParaAprovar.value = item
  proximoStatusSelecionado.value = novoStatus
  dialogoAprovacao.value = true
}

function obterStatusDisponiveis(statusAtual) {
  switch (statusAtual) {
    case "Pendente":
      return [
        { titulo: "Em Andamento", icone: "mdi-play-circle", cor: "info" },
        { titulo: "Cancelada", icone: "mdi-cancel", cor: "error" }
      ]
    case "Em Andamento":
      return [
        { titulo: "Cancelada", icone: "mdi-cancel", cor: "error" },
        { titulo: "Parada", icone: "mdi-pause-circle", cor: "warning" },
        { titulo: "Finalizada", icone: "mdi-check-circle", cor: "success" }
      ]
    case "Cancelada":
      return [
        { titulo: "Em Andamento", icone: "mdi-play-circle", cor: "info" },
        { titulo: "Parada", icone: "mdi-pause-circle", cor: "warning" }
      ]
    case "Parada":
      return [
        { titulo: "Em Andamento", icone: "mdi-play-circle", cor: "info" },
        { titulo: "Cancelada", icone: "mdi-cancel", cor: "error" }
      ]
    default:
      return []
  }
}

function obterCorStatus(status) {
  switch (status) {
    case "Pendente": return "secondary"
    case "Em Andamento": return "info"
    case "Finalizada": return "success"
    case "Parada": return "warning"
    case "Cancelada": return "error"
    default: return "grey"
  }
}

function obterIconeStatus(status) {
  switch (status) {
    case "Pendente": return "mdi-clock-outline"
    case "Em Andamento": return "mdi-play-circle"
    case "Finalizada": return "mdi-check-circle"
    case "Parada": return "mdi-pause-circle"
    case "Cancelada": return "mdi-cancel"
    default: return "mdi-help-circle"
  }
}

onMounted(async () => {
  usuarioLogado.value = await loginStore.getUsuario()
  await buscarImoveis()
  await buscarAprovadores()
})
</script>