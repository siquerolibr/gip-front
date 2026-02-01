<template>
  <div>
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>{{ id ? 'Editar Contrato' : 'Novo Contrato' }}</h2>
      </v-card-title>

      <v-card-text class="mt-6">
        <!-- Card: Dados do Contrato -->
        <v-card class="mb-4" flat>
          <v-card-title class="text-h6">Dados do Contrato</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <v-select v-model="tipoContrato" :items="listaTiposContrato" label="Tipo de Contrato*" required outlined></v-select>
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="idImovel" :items="imoveis" item-value="id" item-title="codigoImovel" label="Imóvel*"
                  required outlined :clearable="true"></v-select>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field
                  prefix="R$"
                  class="descricao"
                  v-model="valorMensal"
                  label="Valor Mensal*"
                  required
                  outlined
                  @keyup="formatarValorMensal"
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-select v-model="statusContrato" :items="listaStatusContrato" label="Situação*" required outlined></v-select>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- Card: Dados do Proprietário e Ocupação -->
        <v-card class="mb-4" flat>
          <v-card-title class="text-h6">Dados do Contratante e Ocupação</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field v-model="contratante" label="Nome do Contratante*" required outlined></v-text-field>
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="cpfCnpj" label="CPF/CNPJ*" required outlined></v-text-field>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field v-model="telefone" label="Telefone" outlined></v-text-field>
              </v-col>
              <v-col cols="12" sm="3">
                <v-text-field v-model="dataInicioContrato" label="Data de Início*" type="date" required outlined></v-text-field>
              </v-col>
              <v-col cols="12" sm="3">
                <v-text-field v-model="dataTerminoContrato" label="Data de Término*" type="date" required outlined></v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- Observações (mantido separadamente) -->
        <v-row>
          <v-col cols="12">
            <v-text-field v-model="observacoes" label="Observações" outlined></v-text-field>
          </v-col>
        </v-row>

      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn color="blue" variant="flat" class="ml-6" max-width="250" height="50" @click="voltar()">
          VOLTAR
        </v-btn>
        <v-btn @click="salvar()" color="green" :disabled="!entradasValidas" variant="flat" class="ml-6" max-width="250"
          height="50">
          SALVAR
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, reactive } from "vue"
import { useRouter, useRoute } from "vue-router"
import ContratoService from "@/services/ContratoService";
import ImovelService from "@/services/ImovelService";
import { useMessageStore } from "@/store/MessageStore"
import { format, unformat } from 'v-money3';

const router = useRouter()
const rota = useRoute()

// Variáveis de estado para os campos do formulário
const id = ref(null)
const idImovel = ref(null)
const tipoContrato = ref(null)
const valorMensal = ref("")
const statusContrato = ref(null)

const contratante = ref("")
const cpfCnpj = ref("")
const telefone = ref("")
const dataInicioContrato = ref("")
const dataTerminoContrato = ref("")

const observacoes = ref("")

const salvando = ref(false);

// Configuração para v-money3
const configuracaoDinheiro = reactive({
  decimal: ",",
  thousands: ".",
  prefix: "", // Adicionado prefixo para exibição
  suffix: "",
  precision: 2,
  masked: false,
});

// Listas para os v-select
const imoveis = ref([])
const listaTiposContrato = [
  "Contrato de Prestação de Serviços",
  "Contrato de Fornecimento",
  "Contrato de Locação",
  "Contrato de Obra",
  "Convênio",
  "Termo de Colaboração",
  "Outros"
];
const listaStatusContrato = ["Ativo", "Cancelado", "Vencido"]

// Funções de formatação e conversão de dinheiro
function formatarValorMensal() {
  valorMensal.value = format(valorMensal.value, configuracaoDinheiro);
}

function converterDinheiroParaFloat(valorString) {
  if (typeof valorString !== 'string' || valorString === null || valorString === undefined || valorString.trim() === '') {
    return 0;
  }
  const semPrefixo = valorString.replace(configuracaoDinheiro.prefix, '');
  const semPonto = semPrefixo.replace(/\./g, '');
  const comPontoDecimal = semPonto.replace(',', '.');
  const valorFloat = parseFloat(comPontoDecimal);
  return isNaN(valorFloat) ? 0 : valorFloat;
}

// Funções de conversão de data - REMOVIDAS
// function dataBRparaISO(dataBR) { ... }
// function dataISOparaBR(dataISO) { ... }

// Propriedade computada para validação do formulário
const entradasValidas = computed(() => {
  if (salvando.value === true) return false;

  return (
    !!tipoContrato.value &&
    !!idImovel.value &&
    !!converterDinheiroParaFloat(valorMensal.value) > 0 &&
    !!statusContrato.value &&
    !!contratante.value &&
    !!cpfCnpj.value &&
    !!dataInicioContrato.value &&
    !!dataTerminoContrato.value
  );
});

// Funções de navegação e CRUD
function voltar() {
  router.push({
    path: "/Contrato",
    name: "Contrato",
  })
}

async function salvar() {
  salvando.value = true;

  let contrato = {
    "id": id.value,
    "idImovel": idImovel.value,
    "tipoContrato": tipoContrato.value,
    "valorMensal": converterDinheiroParaFloat(valorMensal.value),
    "status": statusContrato.value,
    "contratante": contratante.value,
    "cpfCnpj": cpfCnpj.value,
    "telefone": telefone.value,
    "dataInicio": dataInicioContrato.value, // Já estará no formato YYYY-MM-DD
    "dataTermino": dataTerminoContrato.value,       // Já estará no formato YYYY-MM-DD
    "observacoes": observacoes.value
  }

  await ContratoService.salvarContrato(contrato)
    .then(() => {
      useMessageStore().success("O contrato foi salvo com sucesso!")
      voltar();
    })
    .catch(() => {
      useMessageStore().error("Erro ao salvar contrato")
    })
    .finally(() => {
      salvando.value = false;
    })
}

async function buscarImoveis() {
  try {
    const resposta = await ImovelService.listaCompletaImoveis();
    imoveis.value = resposta.data;
  } catch (erro) {
    useMessageStore().error("Erro ao buscar imóveis.");
  }
}

async function buscarContrato() {
  try {
    const resposta = await ContratoService.getContrato(id.value);
    const dados = resposta.data;

    idImovel.value = dados.imovel.id;
    tipoContrato.value = dados.tipoContrato;
    valorMensal.value = format(dados.valorMensal, configuracaoDinheiro);
    statusContrato.value = dados.status;

    contratante.value = dados.contratante;
    cpfCnpj.value = dados.cpfCnpj;
    telefone.value = dados.telefone;
    dataInicioContrato.value = dados.dataInicio; // API deve retornar YYYY-MM-DD
    dataTerminoContrato.value = dados.dataTermino;       // API deve retornar YYYY-MM-DD
    
    observacoes.value = dados.observacoes;

  } catch (erro) {
    useMessageStore().error("Erro ao buscar contrato.");
  }
}

// Hook de ciclo de vida
onMounted(async () => {
  id.value = rota.params.id || null;

  await buscarImoveis();

  if (id.value) {
    await buscarContrato();
  }
});
</script>