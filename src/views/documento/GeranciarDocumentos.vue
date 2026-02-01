<template>
  <v-dialog 
    v-model="dialogoVisivel" 
    max-width="900px" 
    scrollable
    persistent
    transition="dialog-bottom-transition"
  >
    <v-card class="d-flex flex-column" height="600px">
      <v-card-title class="pa-4 bg-primary text-white d-flex align-center elevation-2">
        <v-icon icon="mdi-paperclip" class="mr-2"></v-icon>
        <span>{{ propriedades.titulo }}</span>
        <v-spacer></v-spacer>
        <v-btn icon="mdi-close" variant="text" density="comfortable" @click="dialogoVisivel = false"></v-btn>
      </v-card-title>

      <v-card-text class="pa-0">
        
        <v-expand-transition>
          <div v-if="exibirFormulario" class="bg-grey-lighten-4 pa-4 border-bottom">
            <div class="d-flex align-center mb-4">
              <span class="text-subtitle-1 font-weight-bold text-primary">Novo Documento</span>
              <v-spacer></v-spacer>
              <v-btn size="small" variant="text" color="grey-darken-1" icon="mdi-chevron-up" @click="fecharFormulario"></v-btn>
            </div>
            
            <v-form @submit.prevent="salvar" :disabled="salvando">
              <v-row dense>
                <v-col cols="12">
                  <v-file-input
                    v-model="formulario.arquivo"
                    label="Selecionar Arquivo *"
                    prepend-icon=""
                    prepend-inner-icon="mdi-paperclip"
                    variant="outlined"
                    density="compact"
                    show-size
                    bg-color="white"
                    color="primary"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                  ></v-file-input>
                </v-col>
                
                <v-col cols="12" sm="6">
                  <v-select
                    v-model="formulario.tipoDocumento"
                    :items="tiposDocumentosImovel"
                    label="Tipo de Documento *"
                    placeholder="Selecione..."
                    variant="outlined"
                    density="compact"
                    bg-color="white"
                    color="primary"
                    :menu-props="{ maxHeight: '300px' }"
                  ></v-select>
                </v-col>

                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="formulario.dataEmissao"
                    label="Data de Emissão"
                    type="date"
                    variant="outlined"
                    density="compact"
                    bg-color="white"
                    color="primary"
                  ></v-text-field>
                </v-col>
                <v-col cols="12">
                  <v-textarea
                    v-model="formulario.observacoes"
                    label="Observações"
                    rows="2"
                    variant="outlined"
                    density="compact"
                    bg-color="white"
                    color="primary"
                    placeholder="Detalhes adicionais sobre o documento..."
                  ></v-textarea>
                </v-col>
              </v-row>
              <div class="d-flex justify-end mt-2">
                <v-btn variant="text" class="mr-2" @click="fecharFormulario" :disabled="salvando">
                  Cancelar
                </v-btn>
                <v-btn 
                  color="primary" 
                  @click="salvar" 
                  :loading="salvando" 
                  prepend-icon="mdi-content-save"
                  elevation="1"
                >
                  Salvar
                </v-btn>
              </div>
            </v-form>
          </div>
        </v-expand-transition>

        <div v-if="!exibirFormulario" class="d-flex align-center pa-4 bg-grey-lighten-5 border-bottom">
          <v-spacer></v-spacer>
          <v-btn color="primary" size="small" prepend-icon="mdi-plus" @click="abrirFormulario" elevation="1">
            Adicionar Documento
          </v-btn>
        </div>

        <v-data-table
          v-model:items-per-page="itensPorPagina"
          :headers="cabecalhos"
          :items="listaDocumentos"
          :loading="carregando"
          loading-text="Carregando documentos..."
          no-data-text="Nenhum documento encontrado."
          items-per-page-text="Itens por página"
          fixed-header
          density="comfortable"
          class="flex-grow-1"
        >
          <template v-slot:item.nomeArquivo="{ item }">
            <div class="d-flex align-center py-2">
              <v-icon :icon="obterIconeArquivo(item.extensao)" color="grey-darken-2" class="mr-3" size="large"></v-icon>
              <div class="d-flex flex-column">
                <span class="font-weight-medium text-body-2">{{ item.nomeArquivo }}</span>
                <span class="text-caption text-grey" v-if="item.observacoes">{{ item.observacoes }}</span>
              </div>
            </div>
          </template>

          <template v-slot:item.dataEmissao="{ item }">
            <span class="text-body-2">{{ formatarData(item.dataEmissao) }}</span>
          </template>

          <template v-slot:item.actions="{ item }">
            <div class="d-flex justify-end">
              <v-tooltip text="Baixar" location="top">
                <template v-slot:activator="{ props }">
                  <v-btn v-bind="props" icon="mdi-download" variant="text" color="primary" size="small" @click="baixarDocumento(item)">
                  </v-btn>
                </template>
              </v-tooltip>
              
              <v-tooltip text="Excluir" location="top">
                <template v-slot:activator="{ props }">
                  <v-btn v-bind="props" icon="mdi-delete" variant="text" color="error" size="small" @click="excluirDocumento(item.id)">
                  </v-btn>
                </template>
              </v-tooltip>
            </div>
          </template>
        </v-data-table>
      </v-card-text>

      <v-divider></v-divider>
      
      <v-card-actions class="pa-3 bg-grey-lighten-5">
        <v-spacer></v-spacer>
        <v-btn variant="outlined" color="grey-darken-1" @click="dialogoVisivel = false">Fechar</v-btn>
      </v-card-actions>
    </v-card>

    <v-snackbar v-model="notificacao.exibir" :color="notificacao.cor" location="top center" timeout="3000">
      {{ notificacao.mensagem }}
      <template v-slot:actions>
        <v-btn variant="text" @click="notificacao.exibir = false">Fechar</v-btn>
      </template>
    </v-snackbar>
  </v-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import DocumentoService from '@/services/DocumentoService';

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
  "Cópia do Contrato de Locação",
  "Outros Documentos"
];

const itensPorPagina = ref(5);

const propriedades = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  nmTabela: {
    type: String,
    required: true
  },
  idTabela: {
    type: [Number, String],
    required: true
  },
  titulo: {
    type: String,
    default: 'Gerenciar Documentos'
  }
});

const emitir = defineEmits(['update:modelValue']);

const carregando = ref(false);
const salvando = ref(false);
const listaDocumentos = ref([]);
const exibirFormulario = ref(false);

const dialogoVisivel = computed({
  get: () => propriedades.modelValue,
  set: (valor) => {
    if (!valor) {
      fecharFormulario();
    }
    emitir('update:modelValue', valor);
  }
});

const notificacao = reactive({
  exibir: false,
  mensagem: '',
  cor: 'success'
});

const formularioPadrao = {
  tipoDocumento: null,
  dataEmissao: new Date().toISOString().substr(0, 10),
  dataValidade: null,
  observacoes: '',
  arquivo: null
};

const formulario = reactive({ ...formularioPadrao });

const cabecalhos = [
  { title: 'Arquivo', key: 'nomeArquivo', align: 'start' },
  { title: 'Tipo', key: 'tipoDocumento' },
  { title: 'Emissão', key: 'dataEmissao' },
  { title: 'Ações', key: 'actions', align: 'end', sortable: false },
];

const obterIconeArquivo = (extensao) => {
  if (!extensao) return 'mdi-file-document-outline';
  const ext = extensao.toLowerCase().replace('.', '');
  
  const mapaIcones = {
    pdf: 'mdi-file-pdf-box',
    xls: 'mdi-file-excel',
    xlsx: 'mdi-file-excel',
    csv: 'mdi-file-excel',
    doc: 'mdi-file-word',
    docx: 'mdi-file-word',
    jpg: 'mdi-image',
    jpeg: 'mdi-image',
    png: 'mdi-image',
    gif: 'mdi-image'
  };

  return mapaIcones[ext] || 'mdi-file-document-outline';
};

const formatarData = (dataString) => {
  if (!dataString) return '-';
  try { return format(parseISO(dataString), 'dd/MM/yyyy', { locale: ptBR }); } 
  catch (e) { return dataString; }
};

const exibirNotificacao = (msg, cor = 'success') => {
  notificacao.mensagem = msg;
  notificacao.cor = cor;
  notificacao.exibir = true;
};

function arquivoParaBase64(arquivo) {
  return new Promise((resolver, rejeitar) => {
    const leitor = new FileReader();
    leitor.readAsDataURL(arquivo);
    leitor.onload = () => resolver(leitor.result);
    leitor.onerror = (erro) => rejeitar(erro);
  });
}


const carregarDocumentos = async () => {
  if (!propriedades.idTabela) return;
  
  carregando.value = true;
  try {
    const resposta = await DocumentoService.buscarListaPorTabela(propriedades.nmTabela, propriedades.idTabela);
    listaDocumentos.value = resposta.data || [];
  } catch (erro) {
    console.error('Erro ao listar:', erro);
    exibirNotificacao('Erro ao carregar documentos.', 'error');
  } finally {
    carregando.value = false;
  }
};

const baixarDocumento = async (item) => {
  try {
    const resposta = await DocumentoService.baixar(item.id);
    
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

    const blob = new Blob([bytes], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', item.nomeArquivo);
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

  } catch (erro) {
    console.error('Erro no download:', erro);
    exibirNotificacao('Erro ao processar o download.', 'error');
  }
};

const excluirDocumento = async (id) => {
  if (!confirm('Deseja remover permanentemente este documento?')) return;
  try {
    await DocumentoService.deletarDocumento(id);
    exibirNotificacao('Documento removido.');
    await carregarDocumentos();
  } catch (erro) {
    exibirNotificacao('Erro ao excluir.', 'error');
  }
};

const salvar = async () => {
  if (!formulario.arquivo || formulario.arquivo.length === 0) {
    exibirNotificacao('Selecione um arquivo.', 'warning');
    return;
  }
  if (!formulario.tipoDocumento) {
    exibirNotificacao('O tipo do documento é obrigatório.', 'warning');
    return;
  }

  salvando.value = true;
  try {
    let arquivoFisico = formulario.arquivo[0];
    const base64 = await arquivoParaBase64(arquivoFisico);
    
    const payload = {
      idTabela: propriedades.idTabela,
      nomeTabela: propriedades.nmTabela,
      tipoDocumento: formulario.tipoDocumento,
      nomeArquivo: arquivoFisico.name,
      extensao: arquivoFisico.name.split('.').pop(),
      base64File: base64,
      dataEmissao: formulario.dataEmissao,
      dataValidade: formulario.dataValidade,
      observacoes: formulario.observacoes
    };

    await DocumentoService.salvarDocumento(payload);
    exibirNotificacao('Salvo com sucesso!');
    fecharFormulario();
    await carregarDocumentos();
  } catch (erro) {
    console.error(erro);
    exibirNotificacao('Erro ao salvar o documento.', 'error');
  } finally {
    salvando.value = false;
  }
};

const abrirFormulario = () => {
  Object.assign(formulario, formularioPadrao);
  formulario.arquivo = null;
  formulario.dataEmissao = new Date().toISOString().substr(0, 10);
  exibirFormulario.value = true;
};

const fecharFormulario = () => {
  exibirFormulario.value = false;
};

watch(() => dialogoVisivel.value, (estaAberto) => {
  if (estaAberto && propriedades.idTabela) {
    carregarDocumentos();
  }
});
</script>

<style scoped>
.border-bottom {
  border-bottom: 1px solid rgba(0,0,0,0.12);
}
</style>