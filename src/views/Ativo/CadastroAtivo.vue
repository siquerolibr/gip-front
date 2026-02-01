<template>
  <div>
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>{{ idAtivo ? 'Editar Ativo' : 'Novo Ativo' }}</h2>
      </v-card-title>

      <v-card-text class="mt-6">
        <v-card class="mb-4" flat>
          <v-card-title class="text-h6">Identificação do Ativo</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="idImovel"
                  :items="imoveis"
                  item-value="id"
                  item-title="codigoImovel"
                  label="Imóvel *"
                  required
                  outlined
                  :clearable="true"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field v-model="codigoPatrimonio" label="Código Patrimônio *" required outlined />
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
          <v-card-title class="text-h6">Aquisição</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field
                  prefix="R$"
                  v-model="valorAquisicao"
                  label="Valor Aquisição *"
                  required
                  outlined
                  @keyup="formatarValorAquisicao"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field v-model="dataAquisicao" label="Data Aquisição *" type="date" required outlined />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <v-card class="mb-2" flat>
          <v-card-title class="text-h6">Conservação e Localização</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="estadoConservacao"
                  :items="listaEstadosConservacao"
                  label="Estado Conservação *"
                  required
                  outlined
                  :clearable="true"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field v-model="localizacaoAtual" label="Localização Atual *" required outlined />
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
          :disabled="!entradasValidas()"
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
import { useMessageStore } from "@/store/MessageStore"
import { ref, reactive, onMounted } from "vue"
import { useRouter, useRoute } from "vue-router"
import AtivoService from "@/services/AtivoService"
import ImovelService from "@/services/ImovelService"
import { format } from "v-money3"

const router = useRouter()
const route = useRoute()

const idAtivo = ref(route.params.id || null)

const imoveis = ref([])

const descricao = ref("")
const idImovel = ref(null)
const codigoPatrimonio = ref("")
const valorAquisicao = ref("")
const dataAquisicao = ref("")
const estadoConservacao = ref("")
const localizacaoAtual = ref("")

const salvando = ref(false)

const listaEstadosConservacao = ["Novo", "Bom", "Regular", "Ruim"]

const configuracaoDinheiro = reactive({
  decimal: ",",
  thousands: ".",
  prefix: "",
  suffix: "",
  precision: 2,
  masked: false,
})

function formatarValorAquisicao() {
  valorAquisicao.value = format(valorAquisicao.value, configuracaoDinheiro)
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

function entradasValidas() {
  if (salvando.value === true) return false

  return (
    descricao.value != null &&
    descricao.value != "" &&
    idImovel.value != null &&
    idImovel.value != "" &&
    codigoPatrimonio.value != null &&
    codigoPatrimonio.value != "" &&
    converterDinheiroParaNumero(valorAquisicao.value) > 0 &&
    dataAquisicao.value != null &&
    dataAquisicao.value != "" &&
    estadoConservacao.value != null &&
    estadoConservacao.value != "" &&
    localizacaoAtual.value != null &&
    localizacaoAtual.value != ""
  )
}

function voltar() {
  router.push({
    path: "/Ativo",
    name: "Ativo",
  })
}

async function buscarImoveis() {
  try {
    const resposta = await ImovelService.listaCompletaImoveis()
    imoveis.value = resposta.data
  } catch (erro) {
    useMessageStore().error("Erro ao buscar imóveis.")
  }
}

async function buscarAtivo() {
  try {
    const resposta = await AtivoService.getAtivo(idAtivo.value)
    const dados = resposta.data

    descricao.value = dados.descricao ?? ""
    codigoPatrimonio.value = dados.codigoPatrimonio ?? dados.codigo_patrimonio ?? ""
    estadoConservacao.value = dados.estadoConservacao ?? dados.estado_conservacao ?? ""
    localizacaoAtual.value = dados.localizacaoAtual ?? dados.localizacao_atual ?? ""
    idImovel.value = dados?.imovel?.id ?? dados.idImovel ?? dados.id_imovel ?? null

    const valorApi = dados.valorAquisicao ?? dados.valor_aquisicao ?? 0
    valorAquisicao.value = format(valorApi, configuracaoDinheiro)

    dataAquisicao.value = normalizarDataParaCampoDate(dados.dataAquisicao ?? dados.data_aquisicao)
  } catch (erro) {
    useMessageStore().error("Erro ao buscar ativo.")
  }
}

async function salvar() {
  salvando.value = true

  let ativo = {
    id: idAtivo.value,
    idImovel: idImovel.value,
    codigoPatrimonio: codigoPatrimonio.value,
    descricao: descricao.value,
    valorAquisicao: converterDinheiroParaNumero(valorAquisicao.value),
    dataAquisicao: dataAquisicao.value,
    estadoConservacao: estadoConservacao.value,
    localizacaoAtual: localizacaoAtual.value,
  }

  await AtivoService.salvarAtivo(ativo)
    .then(() => {
      useMessageStore().success("O ativo foi salvo com sucesso!")
      voltar()
    })
    .catch(() => {
      useMessageStore().error("Erro ao salvar ativo")
    })
    .finally(() => {
      salvando.value = false
    })
}

onMounted(async () => {
  await buscarImoveis()
  if (idAtivo.value) await buscarAtivo()
})
</script>