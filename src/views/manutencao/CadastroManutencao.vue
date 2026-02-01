<template>
  <div>
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>{{ idManutencao ? "Editar Manutenção" : "Nova Manutenção" }}</h2>
      </v-card-title>

      <v-card-text class="mt-6">
        <v-card class="mb-4" flat>
          <v-card-title class="text-h6">Dados da Manutenção</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="idImovel"
                  :items="imoveis"
                  item-value="id"
                  item-title="codigoImovel"
                  label="Imóvel*"
                  required
                  outlined
                  :clearable="true"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="tipoManutencoes"
                  :items="listaManutencao"
                  label="Tipo de Manutenção*"
                  required
                  outlined
                  :clearable="true"
                />
              </v-col>
            </v-row>

            <v-row>
              <v-col cols="12" sm="4">
                <v-text-field v-model="dataSolicitacao" label="Data Solicitação *" type="date" required outlined />
              </v-col>

              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="dataInicioExecucao"
                  label="Data Início Execução"
                  type="date"
                  outlined
                />
              </v-col>

              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="dataFinalizacaoExecucao"
                  label="Data Finalização Execução"
                  type="date"
                  outlined
                />
              </v-col>
            </v-row>

            <v-row>
              <v-col cols="12">
                <v-text-field v-model="descricao" label="Descrição *" required outlined />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <v-card class="mb-4" flat>
          <v-card-title class="text-h6">Valores e Fornecedor</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field
                  prefix="R$"
                  v-model="valorOrcado"
                  label="Valor Orçado *"
                  required
                  outlined
                  @keyup.enter="salvar()"
                  @blur="formatarValorOrcado"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field
                  prefix="R$"
                  v-model="valorGasto"
                  label="Valor Gasto"
                  outlined
                  @keyup.enter="salvar()"
                  @blur="formatarValorGasto"
                />
              </v-col>
            </v-row>

            <v-row>
              <v-col cols="12">
                <v-text-field v-model="nomeFornecedor" label="Nome do Fornecedor" outlined />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <v-card class="mb-2" flat>
          <v-card-title class="text-h6">Aprovação e Responsáveis</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="4">
                <v-select
                  v-model="status"
                  :items="listaStatus"
                  label="Status*"
                  required
                  outlined
                  :clearable="false"
                  :disabled="true"
                />
              </v-col>

              <v-col cols="12" sm="4">
                <v-text-field v-model="responsavel" label="Responsável *" required outlined />
              </v-col>

              <v-col cols="12" sm="4">
                <v-select
                  v-model="idUsuarioAprovador"
                  :items="usuariosAprovadores"
                  item-value="id"
                  item-title="nome"
                  label="Aprovador (Gestor)*"
                  required
                  outlined
                  :clearable="true"
                  :loading="carregandoAprovadores"
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card-text>

      <v-card-actions>
        <v-spacer />

        <v-btn color="blue" variant="flat" class="ml-6" max-width="250" height="50" @click="voltar()">
          VOLTAR
        </v-btn>

        <v-btn
          @click="salvar()"
          color="green"
          :disabled="!entradasValidas"
          variant="flat"
          class="ml-6"
          max-width="250"
          height="50"
        >
          SALVAR
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue"
import { useRouter, useRoute } from "vue-router"
import ManutencaoService from "@/services/ManutencaoService"
import UsuarioService from "@/services/UsuarioService"
import { useMessageStore } from "@/store/MessageStore"
import ImovelService from "@/services/ImovelService"
import { format } from "v-money3"

const router = useRouter()
const route = useRoute()

const idManutencao = ref(null)

const imoveis = ref([])
const idImovel = ref(null)

const tipoManutencoes = ref(null)
const dataSolicitacao = ref("")
const dataInicioExecucao = ref("")
const dataFinalizacaoExecucao = ref("")
const idUsuarioAprovador = ref(null)
const descricao = ref("")
const valorOrcado = ref("")
const valorGasto = ref("")
const nomeFornecedor = ref("")
const status = ref("Pendente")
const responsavel = ref("")

const usuariosAprovadores = ref([])
const carregandoAprovadores = ref(false)

const salvando = ref(false)

const listaManutencao = ["Manutenção Corretiva", "Manutenção Preventiva", "Manutenção Preditiva"]
const listaStatus = ["Pendente", "Em Andamento", "Finalizada", "Parada", "Cancelada"]

const configuracaoDinheiro = reactive({
  decimal: ",",
  thousands: ".",
  prefix: "R$ ",
  suffix: "",
  precision: 2,
  masked: false,
})

function formatarValorOrcado() {
  valorOrcado.value = format(valorOrcado.value, configuracaoDinheiro)
}

function formatarValorGasto() {
  valorGasto.value = format(valorGasto.value, configuracaoDinheiro)
}

function converterDinheiroParaNumero(valorString) {
  if (typeof valorString !== "string" || !valorString.trim()) return 0
  const semPrefixo = valorString.replace(configuracaoDinheiro.prefix, "")
  const semPonto = semPrefixo.replace(/\./g, "")
  const comPontoDecimal = semPonto.replace(",", ".")
  const valorNumero = parseFloat(comPontoDecimal)
  return isNaN(valorNumero) ? 0 : valorNumero
}

function normalizarDataParaCampoDate(valor) {
  if (!valor) return ""
  if (typeof valor === "string") return valor.length >= 10 ? valor.slice(0, 10) : valor
  return ""
}

const entradasValidas = computed(() => {
  if (salvando.value === true) return false

  return (
    !!idImovel.value &&
    !!tipoManutencoes.value &&
    !!dataSolicitacao.value &&
    !!descricao.value &&
    converterDinheiroParaNumero(valorOrcado.value) > 0 &&
    !!status.value &&
    !!responsavel.value &&
    !!idUsuarioAprovador.value
  )
})

function voltar() {
  router.push({
    path: "/Manutencao",
    name: "Manutencao",
  })
}

async function salvar() {
  salvando.value = true

  const manutencao = {
    id: idManutencao.value,
    idImovel: idImovel.value,
    tipoManutencoes: tipoManutencoes.value,
    dataSolicitacao: dataSolicitacao.value,
    dataInicioExecucao: dataInicioExecucao.value || null,
    dataFinalizacaoExecucao: dataFinalizacaoExecucao.value || null,
    idUsuarioAprovador: idUsuarioAprovador.value,
    descricao: descricao.value,
    valorOrcado: converterDinheiroParaNumero(valorOrcado.value),
    valorGasto: converterDinheiroParaNumero(valorGasto.value),
    nomeFornecedor: nomeFornecedor.value,
    status: status.value,
    responsavel: responsavel.value,
  }

  await ManutencaoService.salvarManutencao(manutencao)
    .then(() => {
      useMessageStore().success("A manutenção foi salva com sucesso!")
      voltar()
    })
    .catch(() => {
      useMessageStore().error("Erro ao salvar manutenção")
    })
    .finally(() => {
      salvando.value = false
    })
}

async function buscarImoveis() {
  try {
    const resposta = await ImovelService.listaCompletaImoveis()
    imoveis.value = resposta.data ?? []
  } catch (erro) {
    useMessageStore().error("Erro ao buscar imóveis.")
  }
}

async function buscarUsuariosAprovadores() {
  carregandoAprovadores.value = true
  try {
    const resposta = await UsuarioService.buscarUsuariosPorPerfil("GESTOR")
    usuariosAprovadores.value = (resposta.data ?? []).filter((u) => u?.ativo === true)
  } catch (erro) {
    useMessageStore().error("Erro ao buscar aprovadores (Gestores).")
  } finally {
    carregandoAprovadores.value = false
  }
}

async function buscarManutencao() {
  try {
    const resposta = await ManutencaoService.getManutencao(idManutencao.value)
    const dados = resposta.data

    idImovel.value = dados?.imovel?.id ?? dados?.idImovel ?? null
    tipoManutencoes.value = dados?.tipoManutencoes ?? null
    dataSolicitacao.value = normalizarDataParaCampoDate(dados?.dataSolicitacao)
    dataInicioExecucao.value = normalizarDataParaCampoDate(dados?.dataInicioExecucao)
    dataFinalizacaoExecucao.value = normalizarDataParaCampoDate(dados?.dataFinalizacaoExecucao)
    idUsuarioAprovador.value = dados?.idUsuarioAprovador ?? null
    descricao.value = dados?.descricao ?? ""

    const valorOrcadoApi = dados?.valorOrcado ?? 0
    valorOrcado.value = format(valorOrcadoApi, configuracaoDinheiro)

    const valorGastoApi = dados?.valorGasto ?? 0
    valorGasto.value = valorGastoApi ? format(valorGastoApi, configuracaoDinheiro) : ""

    nomeFornecedor.value = dados?.nomeFornecedor ?? ""
    status.value = dados?.status ?? null
    responsavel.value = dados?.responsavel ?? ""
  } catch (erro) {
    useMessageStore().error("Erro ao buscar manutenção.")
  }
}

onMounted(async () => {
  idManutencao.value = route.params.id || null

  await buscarImoveis()
  await buscarUsuariosAprovadores()

  if (idManutencao.value) {
    await buscarManutencao()
  }
})
</script>