<template>
  <div>
    <v-card class="mt-2 ml-2 mr-2">
      <v-card-title style="background-color: #ededed">
        <h2>{{ id ? 'Editar Imóvel' : 'Novo Imóvel' }}</h2>
      </v-card-title>

      <v-row no-gutters>
        <v-col cols="12" md="8">
          <div class="py-4 px-4">
            <v-card class="mb-4" flat>
              <v-card-title class="text-h6">Informações Gerais do Imóvel</v-card-title>
              <v-card-text>
                <v-row>
                  <v-col cols="12" sm="6">
                    <v-select label="Situação" v-model="situacao"
                      :items="['Em uso', 'Ocupado por terceiros', 'Em construção', 'Desativado/Inativo', 'Abandonado/Deteriorado', 'Em processo de regularização', 'Em alienação/desapropriação']"></v-select>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-select v-model="idSetorPublico" :items="setoresPublicos" item-value="id" item-title="nome"
                      label="Setor Público*" required outlined :clearable="true"></v-select>
                  </v-col>
                </v-row>
                <v-row>
                  <v-col cols="12" sm="6">
                    <v-select label="Tipo de Uso" v-model="tipoUso"
                      :items="['Administrativo', 'Serviços Públicos', 'Uso Social', 'Patrimônio histórico e cultural', 'Uso Institucional', 'Uso econômico', 'Reserva técnica e operacional']"></v-select>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model="codigoImovel" label="Código Imóvel *" required outlined></v-text-field>
                  </v-col>
                </v-row>
                <v-row>
                  <v-col cols="12" sm="4">
                    <v-text-field v-model="areaTotal" label="Área Total*" required outlined></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field v-model="areaConstruida" label="Área Construída*" required outlined></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field 
                      v-model="valorAluguel" 
                      label="Valor Aluguel*" 
                      required 
                      outlined
                      prefix="R$"
                      @keyup="formatarValorAluguel"
                    ></v-text-field>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>

            <v-card class="mb-4" flat>
              <v-card-title class="text-h6">Endereço</v-card-title>
              <v-card-text>
                <v-row>
                  <v-col cols="12" sm="4">
                    <v-text-field v-model="endereco" label="Endereço*" required outlined></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field v-model="bairro" label="Bairro*" required outlined></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="4">
                    <v-text-field v-model="cep" label="CEP*" required outlined></v-text-field>
                  </v-col>
                </v-row>
                <v-row>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model="cidade" label="Cidade*" required outlined></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-select v-model="estado" :items="estadosBrasil" item-value="sigla" item-title="nome" label="Estado*"
                      required outlined :clearable="true" />
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>

            <v-card class="mb-4" flat>
              <v-card-title class="text-h6">Dados do Proprietário e Ocupação</v-card-title>
              <v-card-text>
                <v-row>
                  <v-col cols="12" sm="6">
                    <v-text-field v-model="nomeProprietario" label="Nome do Proprietário*" required outlined></v-text-field>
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
                    <v-text-field v-model="dataInicioOcupacao" label="Início Ocupação" type="date" outlined></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-text-field v-model="dataTerminoOcupacao" label="Término Ocupação" type="date" outlined></v-text-field>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </div>
        </v-col>

        <v-col cols="12" md="4" class="pa-4">
          <div style="position: relative; width: 100%; height: 820px; border-radius: 8px; overflow: hidden;">
            <v-btn
              color="primary"
              @click="pesquisarEnderecoManualmente()"
              :disabled="!enderecoCompletoPreenchido"
              style="position: absolute; top: 16px; right: 16px; z-index: 10;"
            >
              Pesquisar endereço
            </v-btn>
            <div ref="mapContainer" style="width: 100%; height: 100%;"></div>
          </div>
        </v-col>

      </v-row>

      <v-card-actions class="pb-4 pr-4">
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
import { ref, onMounted, computed, reactive } from "vue" // Adicionado reactive
import { useRouter, useRoute } from "vue-router"
import ImovelService from "@/services/ImovelService";
import { useMessageStore } from "@/store/MessageStore"
import SetorPublicoService from "@/services/SetorPublicoService";
import mapboxgl from "mapbox-gl";
import { format } from 'v-money3'; // Importação do v-money3

const mapContainer = ref(null)
const mapa = ref(null);
const marcador = ref(null);
const centroDoMapa = ref([-50.4801586, -21.400809]);

const router = useRouter()
const rota = useRoute()
const setoresPublicos = ref([])

const id = ref(null)

const idSetorPublico = ref(null)
const codigoImovel = ref("")
const endereco = ref("")
const bairro = ref("")
const cidade = ref("")
const estado = ref(null)
const cep = ref("")
const tipoUso = ref(null)
const areaTotal = ref("")
const areaConstruida = ref("")
const valorAluguel = ref("") // Novo Campo
const situacao = ref(null)

const nomeProprietario = ref("")
const cpfCnpj = ref("")
const telefone = ref("")
const dataInicioOcupacao = ref("")
const dataTerminoOcupacao = ref("")

const salvando = ref(false);

// Configuração para v-money3
const configuracaoDinheiro = reactive({
  decimal: ",",
  thousands: ".",
  prefix: "", 
  suffix: "",
  precision: 2,
  masked: false,
});

// Funções Auxiliares de Dinheiro
function formatarValorAluguel() {
  valorAluguel.value = format(valorAluguel.value, configuracaoDinheiro);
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

const estadosBrasil = [
  { sigla: "AC", nome: "Acre" },
  { sigla: "AL", nome: "Alagoas" },
  { sigla: "AP", nome: "Amapá" },
  { sigla: "AM", nome: "Amazonas" },
  { sigla: "BA", nome: "Bahia" },
  { sigla: "CE", nome: "Ceará" },
  { sigla: "DF", nome: "Distrito Federal" },
  { sigla: "ES", nome: "Espírito Santo" },
  { sigla: "GO", nome: "Goiás" },
  { sigla: "MA", nome: "Maranhão" },
  { sigla: "MT", nome: "Mato Grosso" },
  { sigla: "MS", nome: "Mato Grosso do Sul" },
  { sigla: "MG", nome: "Minas Gerais" },
  { sigla: "PA", nome: "Pará" },
  { sigla: "PB", nome: "Paraíba" },
  { sigla: "PR", nome: "Paraná" },
  { sigla: "PE", nome: "Pernambuco" },
  { sigla: "PI", nome: "Piauí" },
  { sigla: "RJ", nome: "Rio de Janeiro" },
  { sigla: "RN", nome: "Rio Grande do Norte" },
  { sigla: "RS", nome: "Rio Grande do Sul" },
  { sigla: "RO", nome: "Rondônia" },
  { sigla: "RR", nome: "Roraima" },
  { sigla: "SC", nome: "Santa Catarina" },
  { sigla: "SP", nome: "São Paulo" },
  { sigla: "SE", nome: "Sergipe" },
  { sigla: "TO", nome: "Tocantins" }
]

const mapboxAccessToken = 'pk.eyJ1IjoibXNpcXVlcm9saSIsImEiOiJjbWpzaXBmdjc0cDRuM2xweWkzMDF5aHluIn0.B7l8EIeLi5Ok26RaAQLJVA';

async function buscarCoordenadasPorEndereco(endereco, bairro, cidade, estado, cep, accessToken) {
  if (!endereco || !bairro || !cidade || !estado || !cep) {
    return null;
  }
  const enderecoCompleto = `${endereco}, ${bairro}, ${cidade}, ${estado}, ${cep}, Brasil`;
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(enderecoCompleto)}.json?access_token=${accessToken}&limit=1`;

  try {
    const resposta = await fetch(url);
    const dados = await resposta.json();

    if (dados.features && dados.features.length > 0) {
      return dados.features[0].center;
    }
    return null;
  } catch (erro) {
    console.error("Erro ao buscar coordenadas:", erro);
    return null;
  }
}

const adicionarMarcadorNoCentro = () => {
  if (mapa.value && !marcador.value) {
    marcador.value = new mapboxgl.Marker()
      .setLngLat(centroDoMapa.value)
      .addTo(mapa.value);
  } else if (mapa.value && marcador.value) {
    marcador.value.setLngLat(centroDoMapa.value);
  }
};

const atualizarPosicaoDoMarcador = (lngLat) => {
  if (mapa.value && marcador.value) {
    marcador.value.setLngLat(lngLat);
    centroDoMapa.value = [lngLat.lng, lngLat.lat];
  }
};

const entradasValidas = computed(() => {
  if (salvando.value === true)
    return false;

  return (
    idSetorPublico.value != null && idSetorPublico.value !== "" &&
    codigoImovel.value != null && codigoImovel.value !== "" &&
    endereco.value != null && endereco.value !== "" &&
    bairro.value != null && bairro.value !== "" &&
    cidade.value != null && cidade.value !== "" &&
    estado.value != null && estado.value !== "" &&
    cep.value != null && cep.value !== "" &&
    tipoUso.value != null && tipoUso.value !== "" &&
    areaTotal.value != null && areaTotal.value !== "" &&
    converterDinheiroParaFloat(valorAluguel.value) >= 0 && // Validação do valor
    nomeProprietario.value != null && nomeProprietario.value !== "" &&
    cpfCnpj.value != null && cpfCnpj.value !== ""
  );
});

const enderecoCompletoPreenchido = computed(() => {
  return (
    !!endereco.value &&
    !!bairro.value &&
    !!cidade.value &&
    !!estado.value &&
    !!cep.value
  );
});

function voltar() {
  router.push({
    path: "/movel",
    name: "imovel",
  })
}

async function salvar() {
  salvando.value = true;

  let imovel = {
    "id": id.value,
    "idSetorPublico": idSetorPublico.value,
    "codigoImovel": codigoImovel.value,
    "endereco": endereco.value,
    "bairro": bairro.value,
    "cidade": cidade.value,
    "estado": estado.value,
    "cep": cep.value,
    "tipoUso": tipoUso.value,
    "areaTotal": areaTotal.value,
    "areaConstruida": areaConstruida.value,
    "valorAluguel": converterDinheiroParaFloat(valorAluguel.value), // Envia float
    "situacao": situacao.value,
    "latitude": centroDoMapa.value[1],
    "longitude": centroDoMapa.value[0],
    "nomeProprietario": nomeProprietario.value,
    "cpfCnpj": cpfCnpj.value,
    "telefone": telefone.value,
    "dataInicioOcupacao": dataInicioOcupacao.value,
    "dataTerminoOcupacao": dataTerminoOcupacao.value,
  }

  await ImovelService.salvarImovel(imovel)
    .then(() => {
      useMessageStore().success("O imovel foi salvo com sucesso!")
      voltar();
    })
    .catch((erro) => {
      console.error(erro)
      useMessageStore().error("Erro ao salvar imovel")
    })
    .finally(() => {
      salvando.value = false;
    })
}

async function buscarSetoresPublicos() {
  try {
    const response = await SetorPublicoService.listaCompletaDeSetoresPublicos()
    setoresPublicos.value = response.data
  } catch (error) {
    console.error("Erro ao buscar setores públicos", error)
  }
}

async function buscarImovel() {
  try {
    const response = await ImovelService.getImovel(id.value)
    const dados = response.data

    idSetorPublico.value = dados.idSetorPublico || null
    codigoImovel.value = dados.codigoImovel || ""
    endereco.value = dados.endereco || ""
    bairro.value = dados.bairro || ""
    cidade.value = dados.cidade || ""
    estado.value = dados.estado || null
    cep.value = dados.cep || ""
    tipoUso.value = dados.tipoUso || null
    areaTotal.value = dados.areaTotal || ""
    areaConstruida.value = dados.areaConstruida || ""
    situacao.value = dados.situacao || null
    
    // Formata o valor vindo do backend
    valorAluguel.value = format(dados.valorAluguel, configuracaoDinheiro);

    nomeProprietario.value = dados.nomeProprietario || ""
    cpfCnpj.value = dados.cpfCnpj || ""
    telefone.value = dados.telefone || ""
    dataInicioOcupacao.value = dados.dataInicioOcupacao || ""
    dataTerminoOcupacao.value = dados.dataTerminoOcupacao || ""

    if (dados.latitude && dados.longitude) {
      centroDoMapa.value = [dados.longitude, dados.latitude];
    }

  } catch (error) {
    console.error("Erro ao buscar o imóvel:", error)
  }
}

async function pesquisarEnderecoManualmente() {
  const novasCoordenadas = await buscarCoordenadasPorEndereco(
    endereco.value,
    bairro.value,
    cidade.value,
    estado.value,
    cep.value,
    mapboxAccessToken
  );

  if (novasCoordenadas) {
    centroDoMapa.value = novasCoordenadas;
    if (mapa.value) {
      mapa.value.setCenter(centroDoMapa.value);
      adicionarMarcadorNoCentro();
    }
  } else {
    useMessageStore().error("Não foi possível encontrar o endereço. Verifique os dados.");
  }
}

onMounted( async () => {
  id.value = rota.params.id || null;

  if (typeof mapboxgl === 'undefined') {
    console.error("Mapbox GL JS não está carregado. Certifique-se de importá-lo e seu CSS.");
    return;
  }

  await buscarSetoresPublicos();

  if (id.value) {
    await buscarImovel();
  }

  mapboxgl.accessToken = mapboxAccessToken;
  
  mapa.value = new mapboxgl.Map({
    container: mapContainer.value,
    style: 'mapbox://styles/mapbox/satellite-v9',
    center: centroDoMapa.value,
    zoom: 13,
  });

  mapa.value.on('load', () => {
    adicionarMarcadorNoCentro();
  });

  mapa.value.on('click', (e) => {
    atualizarPosicaoDoMarcador(e.lngLat);
  });
})
</script>