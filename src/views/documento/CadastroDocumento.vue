<template>

  <div>

    <v-card class="mt-2 ml-2 mr-2">

      <v-card-title style="background-color: #ededed" v-if="!id">
        <h2>Documento</h2>
      </v-card-title>

      <v-card-text class="mt-6">

        <v-row>
          <v-col cols="4">
            <v-select v-model="idImovel" :items="imoveis" item-value="id" item-title="codigoImovel" label="Imóvel*"
              required outlined :clearable="true"></v-select>
          </v-col>
          <v-col cols="4">
            <v-text-field v-model="nomeArquivo" label="Nome Arquivo *" required outlined></v-text-field>
          </v-col>
          <v-select label="Tipo de Documento" v-model="tipoDocumento" :items="tiposDocumentosImovel"></v-select>
        </v-row>

        <v-row>
          <v-col cols="2">
            <v-text-field v-model="dataEmissao" label="Data Emissão *" v-mask="'##/##/####'" required
              outlined></v-text-field>
          </v-col>
          <v-col cols="2">
            <v-text-field v-model="dataValidade" label="Data Validade *" v-mask="'##/##/####'" required
              outlined></v-text-field>
          </v-col>
          <v-col cols="8">
            <v-text-field v-model="observacoes" label="Observações *" required outlined></v-text-field>
          </v-col>
        </v-row>

        <v-row>
          <v-col cols="12" sm="12">
            <v-file-input v-model="arquivo" label="Documento" outlined :append-outer-icon="null" @change="aoTrocarArquivo">
              <!-- Slot append para o botão de download -->
              <template v-slot:append>
                <v-btn v-if="arquivo" icon @click="baixarDocumento()" :loading="baixando" :disabled="!arquivo" title="Baixar documento">
                  <v-icon>mdi-download</v-icon>
                </v-btn>
              </template>

            
            </v-file-input>
          </v-col>
        </v-row>

        <v-row>

        </v-row>

      </v-card-text>

      <v-card-actions>

        <v-spacer />

        <v-btn color="blue" variant="flat" class="ml-6" max-width="250" height="50" @click="voltar()">
          VOLTAR
        </v-btn>

        <v-btn @click="salvar()" color="green" :disabled="!validInput()" variant="flat" class="ml-6" max-width="250"
          height="50">
          SALVAR
        </v-btn>
      </v-card-actions>

    </v-card>
  </div>
</template>

<script setup>

import { ref, reactive, onMounted } from "vue"
import { useRouter, useRoute } from "vue-router"
import DocumentoService from "@/services/DocumentoService";
import { useMessageStore } from "@/store/MessageStore"
import ImovelService from "@/services/ImovelService";

const router = useRouter()
const route = useRoute()

const id = ref("")

const imoveis = ref([])

const idImovel = ref("")
const tipoDocumento = ref("")
const nomeArquivo = ref("")
const caminhoArquivo = ref("")
const dataEmissao = ref("")
const dataValidade = ref("")
const observacoes = ref("")
const extensao = ref("")
const arquivo = ref()
const uploaded = ref(false);
const baixando = ref(false);


const salvando = ref(false);

const tiposDocumentosImovel = [
  "Matrícula do Imóvel (Atualizada)",
  "Escritura Pública",
  "Certidão de Ônus Reais",
  "Certidão Negativa de Débitos de IPTU",
  "Comprovante de Quitação de Condomínio",
  "Habite-se (Auto de Conclusão da Obra)",
  "Planta do Imóvel Aprovada",
  "Certidão Negativa de Débitos Municipais",
  "Alvará de Construção",
  "Certificado de Regularidade do INSS",
  "Documento de Identidade e CPF dos Proprietários",
  "Contrato de Compra e Venda",
  "Certidão de Regularização Fundiária",
  "Licença Ambiental",
  "Certidão de Zoneamento",
  "Documentação de Financiamento",
  "Declaração de Quitação de Financiamento",
  "Laudêmio",
  "Certidão Negativa de Débitos de Água, Luz e outros serviços",
  "Certidão de Valor Venal",
  "Declaração de Quitação de ITBI",
  "Registro Geral de Imóveis (RGI)",
  "Cópia do Contrato de Locação"
];


function aoTrocarArquivo() {
  uploaded.value = false
}

function validInput() {

  return true;

  if (salvando.value == true)
    return false;

  return idImovel.value != null && idImovel.value != "";
  return tipoDocumento.value != null && tipoDocumento.value != "";
  return nomeArquivo.value != null && nomeArquivo.value != "";
  return caminhoArquivo.value != null && caminhoArquivo.value != "";
  return dataEmissao.value != null && dataEmissao.value != "";
  return dataValidade.value != null && dataValidade.value != "";
  return observacoes.value != null && observacoes.value != "";


}

async function baixarDocumento() {
  
  let base64 = ""
  baixando.value = true;
  if(uploaded.value == false) {
    base64 = await arquivoParaBase64(arquivo.value[0]);
    nomeArquivo.value = arquivo.value[0].name
  } else {
    const response = await DocumentoService.baixar(id.value);
    base64 = response.data
  }
  baixando.value = false;
  downloadBase64(base64, nomeArquivo.value)
}

function downloadBase64(base64, fileName, mimeType = 'application/octet-stream') {
  const [header, content] = base64.split(',');
  const pureBase64 = content ? content : header;
  const binaryStr = atob(pureBase64);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  
  const blob = new Blob([bytes], { type: mimeType });
  

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }, 200);
}

function arquivoParaBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => {
      resolve(reader.result);
    };

    reader.onerror = (error) => {
      reject(error);
    };
  });
}

function voltar() {

  router.push({
    path: "/Documento",
    name: "Documento",
  })
}

async function salvar() {

  const base64 = await arquivoParaBase64(arquivo.value[0]);

  salvando.value = true;

  let documento = {
    "id": id.value,
    "idImovel": idImovel.value,
    "tipoDocumento": tipoDocumento.value,
    "nomeArquivo": nomeArquivo.value,
    "dataEmissao": dataBRparaISO(dataEmissao.value),
    "dataValidade": dataBRparaISO(dataValidade.value),
    "observacoes": observacoes.value,
    "base64File": base64,
    "nomeOriginal": arquivo.value[0].name,
    "extensao": arquivo.value[0].type
  }

  await DocumentoService.salvarDocumento(documento)
    .then(() => {
      useMessageStore().success("O documento foi salvo com sucesso!")
      voltar();
    })
    .catch(() => {
      useMessageStore().error("Erro ao salvar documento")
    })
    .finally(() => {
      salvando.value = false;
    })
}

async function buscarImoveis() {
  try {
    const response = await ImovelService.listaCompletaImoveis();
    imoveis.value = response.data
  } catch (error) {
    console.error("Erro ao buscar setores públicos", error)
  }
}

function dataBRparaISO(dataBR) {
  const [dia, mes, ano] = dataBR.split('/');
  return `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
}

function dataISOparaBR(dataISO) {
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia.padStart(2, '0')}/${mes.padStart(2, '0')}/${ano}`;
}

async function buscarDocumento() {
  try {

    const response = await DocumentoService.getDocumento(id.value)
    const data = response.data

    idImovel.value = data.imovel.id
    nomeArquivo.value = data.nomeArquivo
    tipoDocumento.value = data.tipoDocumento
    dataEmissao.value = dataISOparaBR(data.dataEmissao);
    dataValidade.value = dataISOparaBR(data.dataValidade);
    observacoes.value = data.observacoes
    nomeArquivo.value = data.nomeArquivo
    arquivo.value = [new File([""], nomeArquivo.value)];
    extensao.value = data.extensao;
    uploaded.value = true;

  } catch (error) {
    console.error("Erro ao buscar o imóvel:", error)
  }
}

onMounted(() => {
  id.value = route.params.id

  if (id.value) {
    buscarDocumento()
    console.log('Buscar!!')
  } else {
    console.log('Não Buscar!!')
  }
  buscarImoveis()
})
</script>
