import HttpService from "@/services/configuracao/HttpService";

let RelatorioService = {

    gastosPorImovel(idImovel) {
        return HttpService.backApi.get(`/relatorio/gastos?idImovel=${idImovel}`)
    },

    gastosPorSetorPublico(idSetorPublico) {
        return HttpService.backApi.get(`/relatorio/gastos?idSetorPublico=${idSetorPublico}`)
    },

    relacaoAtivos(idImovel) {
        return HttpService.backApi.get(`/relatorio/ativos/${idImovel}`)
    }

}

export default RelatorioService;
