<template>
  <div class="container">
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>Lista de Imóveis</h2>
      </v-card-title>
      <v-divider />
      <v-card-text class="mt-6">
        <v-row>
          <v-col cols="12" sm="6" md="2">
            <v-btn
              prepend-icon="mdi-filter"
              height="54"
              @click="abrirDialogoFiltros()"
            >
              FILTRAR
            </v-btn>
          </v-col>

          <v-col cols="12" md="10" class="d-flex align-center justify-end">
            <v-btn
              prepend-icon="mdi-plus-box"
              height="54"
              @click="cadastrarImovel()"
            >
              <template v-slot:prepend>
                <v-icon color="success"></v-icon>
              </template>
              CADASTRAR
            </v-btn>
          </v-col>
        </v-row>

        <!-- Chips de filtros ativos -->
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
            <v-btn
              variant="text"
              color="error"
              size="small"
              @click="limparTodosFiltros()"
            >
              Limpar Todos
            </v-btn>
          </v-col>
        </v-row>

        <v-data-table-server
          ref="dataTable"
          v-model:items-per-page="itensPorPagina"
          :headers="cabecalhos"
          :items-length="totalElementos"
          :items="itensTabela"
          :loading="carregando"
          item-value="id"
          no-data-text="Nenhum item encontrado"
          items-per-page-text="Itens por página"
          :items-per-page-options="opcoesRodape"
          @update:options="obterImoveis"
        >
          <template v-slot:top>
            <v-dialog v-model="dialogoExclusao" max-width="590">
              <v-card>
                <v-card-title class="text-h5">Você tem certeza que quer deletar este imóvel?</v-card-title>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn color="blue-darken-1" variant="text" @click="fecharExclusao()">Cancelar</v-btn>
                  <v-btn color="red" variant="text" @click="confirmarExclusao()">Confirmar</v-btn>
                  <v-spacer></v-spacer>
                </v-card-actions>
              </v-card>
            </v-dialog>

            <!-- Diálogo de Filtros -->
            <v-dialog v-model="dialogoFiltros" max-width="800">
              <v-card>
                <v-card-title class="text-h5">Filtrar Imóveis</v-card-title>
                <v-card-text>
                  <v-row>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="filtrosTemporarios.filtroCodigoImovel"
                        label="Filtrar por Código"
                        clearable
                        dense
                      ></v-text-field>
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="filtrosTemporarios.filtroEndereco"
                        label="Filtrar por Endereço"
                        clearable
                        dense
                      ></v-text-field>
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="filtrosTemporarios.filtroProprietario"
                        label="Filtrar por Proprietário"
                        clearable
                        dense
                      ></v-text-field>
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="filtrosTemporarios.filtroSituacao"
                        :items="opcoesSituacao"
                        label="Filtrar por Status"
                        clearable
                        dense
                      ></v-select>
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="filtrosTemporarios.filtroTipoUso"
                        :items="opcoesTipoUso"
                        label="Filtrar por Tipo de Uso"
                        clearable
                        dense
                      ></v-select>
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-select
                        v-model="filtrosTemporarios.filtroSetorPublico"
                        :items="setoresPublicos"
                        item-value="id"
                        item-title="nome"
                        label="Filtrar por Setor"
                        clearable
                        dense
                      ></v-select>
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

          <template v-slot:item.enderecoCompleto="{ item }">
            {{ item.endereco }}, {{ item.bairro }}, {{ item.cidade }} - {{ item.estado }}
          </template>

          <template v-slot:item.acoes="{ item }">

            <v-tooltip location="bottom" text="Documentos">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="abrirDocumentos(item)" size="small" color="orange" class="me-2">mdi-paperclip</v-icon>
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
                <v-list-item @click="baixarRelatorioAtivos(item)" value="ativos">
                  <template v-slot:prepend>
                    <v-icon icon="mdi-laptop-account" color="primary" size="small"></v-icon>
                  </template>
                  <v-list-item-title class="text-caption">Relação de Ativos</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>

            <v-tooltip location="bottom" text="Editar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="editarItem(item)" size="small" color="#42A5F5" class="me-2">mdi-pencil</v-icon>
              </template>
            </v-tooltip>

            <v-tooltip location="bottom" text="Deletar">
              <template v-slot:activator="{ props }">
                <v-icon v-bind="props" @click="excluirItem(item)" size="small" color="red">mdi-delete</v-icon>
              </template>
            </v-tooltip>
          </template>
        </v-data-table-server>
      </v-card-text>
      <v-card-actions>
      </v-card-actions>
    </v-card>

    <geranciar-documentos
    v-model="mostrarDocs"
      nm-tabela="IMOVEL"
      :id-tabela="idDoImovelSelecionado"
      :titulo="tituloDocs"
    />
      
    
  </div>
</template>

<script setup>
import GeranciarDocumentos from "../documento/GeranciarDocumentos.vue";
import ImovelService from "@/services/ImovelService";
import SetorPublicoService from "@/services/SetorPublicoService";
import { useRouter } from "vue-router";
import { ref, watch, onMounted, computed, reactive } from "vue";
import { useMessageStore } from "@/store/MessageStore";
import RelatorioService from "@/services/RelatorioService";

const router = useRouter();
const itensPorPagina = ref(5);
const totalElementos = ref(0);
const carregando = ref(false);
const dialogoExclusao = ref(false);
const itemParaExcluir = ref(null);

const idDoImovelSelecionado = ref(10);
const mostrarDocs = ref(false);
const tituloDocs = ref("");

const dialogoFiltros = ref(false); // Visibilidade do modal de filtros

// Filtros ativos (aplicados à tabela)
const filtrosAtivos = ref({
  filtroCodigoImovel: "",
  filtroEndereco: "",
  filtroProprietario: "",
  filtroSituacao: null,
  filtroTipoUso: null,
  filtroSetorPublico: null,
});

// Filtros temporários (usados no modal)
const filtrosTemporarios = ref({});

const itensTabela = ref([]);
const opcoes = ref({});
const setoresPublicos = ref([]);

const opcoesRodape = [
  { value: 5, title: "5" },
  { value: 10, title: "10" },
  { value: 25, title: "25" },
  { value: 50, title: "50" },
  { value: 100, title: "100" },
];

const opcoesSituacao = [
  'Em uso', 'Ocupado por terceiros', 'Em construção', 'Desativado/Inativo', 'Abandonado/Deteriorado', 'Em processo de regularização', 'Em alienação/desapropriação'
];

const opcoesTipoUso = [
  'Administrativo', 'Serviços Públicos', 'Uso Social', 'Patrimônio histórico e cultural', 'Uso Institucional', 'Uso econômico', 'Reserva técnica e operacional'
];

const cabecalhos = [
  {
    key: "codigoImovel",
    title: "Código",
    align: "start",
    sortable: true,
  },
  {
    key: "enderecoCompleto",
    title: "Endereço Completo",
    align: "start",
    sortable: false,
  },
  {
    key: "tipoUso",
    title: "Tipo de Uso",
    align: "start",
    sortable: true,
  },
  {
    key: "nomeSetorPublico",
    title: "Setor",
    align: "start",
    sortable: false,
  },
  {
    key: "nomeProprietario",
    title: "Proprietário",
    align: "start",
    sortable: true,
  },
  {
    key: "situacao",
    title: "Status",
    align: "start",
    sortable: true,
  },
  {
    key: "acoes",
    title: "Ações",
    align: "start",
    sortable: false,
  },
];

// Computed para gerar os chips de filtro
const chipsFiltro = computed(() => {
  const chips = [];
  if (filtrosAtivos.value.filtroCodigoImovel) {
    chips.push({ key: 'filtroCodigoImovel', label: 'Código', value: filtrosAtivos.value.filtroCodigoImovel });
  }
  if (filtrosAtivos.value.filtroEndereco) {
    chips.push({ key: 'filtroEndereco', label: 'Endereço', value: filtrosAtivos.value.filtroEndereco });
  }
  if (filtrosAtivos.value.filtroProprietario) {
    chips.push({ key: 'filtroProprietario', label: 'Proprietário', value: filtrosAtivos.value.filtroProprietario });
  }
  if (filtrosAtivos.value.filtroSituacao) {
    chips.push({ key: 'filtroSituacao', label: 'Status', value: filtrosAtivos.value.filtroSituacao });
  }
  if (filtrosAtivos.value.filtroTipoUso) {
    chips.push({ key: 'filtroTipoUso', label: 'Tipo de Uso', value: filtrosAtivos.value.filtroTipoUso });
  }
  // Para o filtro de setor, exibe o nome do setor
  if (filtrosAtivos.value.filtroSetorPublico) {
    const setor = setoresPublicos.value.find(s => s.id === filtrosAtivos.value.filtroSetorPublico);
    if (setor) {
      chips.push({ key: 'filtroSetorPublico', label: 'Setor', value: setor.nome });
    }
  }
  return chips;
});

async function baixarRelatorioManutencoes(item) {
  try {
    carregando.value = true;
    const resposta = await RelatorioService.gastosPorImovel(item.id);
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
    link.setAttribute('download', `Relatorio_Manutencao_${item.codigoImovel}.pdf`);
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    useMessageStore().success("Relatório gerado com sucesso!");
  } catch (erro) {
    console.error('Erro ao baixar relatório:', erro);
    useMessageStore().error("Erro ao gerar relatório.");
  } finally {
    carregando.value = false;
  }
}

async function baixarRelatorioAtivos(item) {
  try {
    carregando.value = true;
    const resposta = await RelatorioService.relacaoAtivos(item.id);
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
    link.setAttribute('download', `Relacao_Ativos_${item.codigoImovel}.pdf`);
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    useMessageStore().success("Relatório gerado com sucesso!");
  } catch (erro) {
    console.error('Erro ao baixar relatório:', erro);
    useMessageStore().error("Erro ao gerar relatório.");
  } finally {
    carregando.value = false;
  }
}


async function obterImoveis({ page, itemsPerPage: itensPorPaginaParam, sortBy: ordenarPor }) {
  let ordenacao = "";
  ordenarPor.forEach((item) => {
    ordenacao += item.key + ',' + item.order;
  });

  opcoes.value = {
    page: page,
    itemsPerPage: itensPorPaginaParam,
    sortBy: ordenarPor,
  };

  carregando.value = true;
  
  try {
    const resultado = await ImovelService.listarImoveis(
      itensPorPaginaParam,
      page - 1,
      ordenacao,
      filtrosAtivos.value // Passa o objeto de filtros ativos
    );
    itensTabela.value = resultado.data.content;
    totalElementos.value = resultado.data.totalElements;
  } catch (erro) {
    console.log(erro)
    useMessageStore().error("Erro ao buscar imóveis.");
  } finally {
    carregando.value = false;
  }
}

async function buscarSetoresPublicos() {
  try {
    const response = await SetorPublicoService.listaCompletaDeSetoresPublicos();
    setoresPublicos.value = response.data;
  } catch (error) {
    useMessageStore().error("Erro ao buscar setores públicos para filtro.");
  }
}

function cadastrarImovel() {
  router.push("/cadastro-imovel");
}

function abrirDocumentos (item) {
  tituloDocs.value = `Documentos do imóvel ${item.codigoImovel}`
  idDoImovelSelecionado.value = item.id
  mostrarDocs.value = true;
}

function excluirItem(item) {
  itemParaExcluir.value = item.id;
  dialogoExclusao.value = true;
}

function fecharExclusao() {
  dialogoExclusao.value = false;
}

async function confirmarExclusao() {
  try {
    await ImovelService.deletarImovel(itemParaExcluir.value);
    useMessageStore().success("O imóvel foi deletado com sucesso!");
  } catch (erro) {
    useMessageStore().error("Erro ao deletar imóvel.");
  }
  dialogoExclusao.value = false;
  limparTodosFiltros(); // Limpa todos os filtros após exclusão
  obterImoveis({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: [] });
}

function editarItem(item) {
  const id = item.id;
  router.push(`/cadastro-imovel/${id}`);
}

// Funções para o modal de filtros
function abrirDialogoFiltros() {
  // Copia os filtros ativos para os temporários ao abrir o modal
  filtrosTemporarios.value = { ...filtrosAtivos.value };
  dialogoFiltros.value = true;
}

function aplicarFiltros() {
  // Aplica os filtros temporários aos filtros ativos
  filtrosAtivos.value = { ...filtrosTemporarios.value };
  dialogoFiltros.value = false;
  obterImoveis({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: opcoes.value.sortBy || [] });
}

function limparFiltrosModal() {
  // Limpa apenas os filtros temporários no modal
  filtrosTemporarios.value = {
    filtroCodigoImovel: "",
    filtroEndereco: "",
    filtroProprietario: "",
    filtroSituacao: null,
    filtroTipoUso: null,
    filtroSetorPublico: null,
  };
}

function limparTodosFiltros() {
  // Limpa todos os filtros ativos e aciona a busca
  filtrosAtivos.value = {
    filtroCodigoImovel: "",
    filtroEndereco: "",
    filtroProprietario: "",
    filtroSituacao: null,
    filtroTipoUso: null,
    filtroSetorPublico: null,
  };
  // Se o modal estiver aberto, também limpa os temporários
  if (dialogoFiltros.value) {
    limparFiltrosModal();
  }
  obterImoveis({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: [] });
}

function removerFiltroPorChip(key) {
  if (filtrosAtivos.value[key] !== undefined) {
    if (typeof filtrosAtivos.value[key] === 'string') {
      filtrosAtivos.value[key] = ''; // Limpa string
    } else {
      filtrosAtivos.value[key] = null; // Limpa null para selects
    }
    // Se o modal estiver aberto, atualiza também o filtro temporário
    if (dialogoFiltros.value && filtrosTemporarios.value[key] !== undefined) {
      filtrosTemporarios.value[key] = filtrosAtivos.value[key];
    }
    obterImoveis({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: opcoes.value.sortBy || [] });
  }
}

// Watcher para acionar a busca quando os filtros ativos mudam
// Este watcher substitui os watchers individuais de debounce.
// A busca só é acionada quando os filtrosAtivos são realmente modificados (pelo botão Aplicar ou remoção de chip)
watch(filtrosAtivos, () => {
  // A função obterImoveis já é chamada por aplicarFiltros e removerFiltroPorChip
  // Este watcher serve como um fallback caso filtrosAtivos mude de outra forma
  // ou para garantir que a tabela seja atualizada se o modal for fechado sem aplicar
  // No entanto, para evitar chamadas duplicadas, a chamada principal deve vir dos botões
  // ou da remoção de chips.
  // Remover este watcher e garantir que obterImoveis seja chamado nos locais certos é mais explícito.
  // Por ora, vamos mantê-lo, mas com a ressalva de que a chamada principal vem dos botões.
  // Para este cenário, a chamada explícita de obterImoveis em aplicarFiltros e removerFiltroPorChip é suficiente.
  // Então, este watcher pode ser removido para evitar complexidade desnecessária.
  // obterImoveis({ page: 1, itemsPerPage: itensPorPagina.value, sortBy: opcoes.value.sortBy || [] });
}, { deep: true }); // deep: true para observar mudanças nas propriedades do objeto

onMounted(() => {
  buscarSetoresPublicos();
  // A chamada inicial de obterImoveis será feita pelo @update:options do v-data-table-server
  // quando o componente é montado e a tabela inicializa suas opções.
});
</script>