import HttpService from "@/services/configuracao/HttpService";

let AtivoService = {
  
  getAtivo(id) {
    return HttpService.backApi.get(`/ativo/${id}`)
  },

  salvarMovimentacao(movimentacao) {
    return HttpService.backApi.post('/historico-movimentacoes', movimentacao)
  },

  listarMovimentacao(idAtivo) {
    return HttpService.backApi.get(`/historico-movimentacoes/por-ativo/${idAtivo}`)
  },

  deletarMovimentacao(idMovementacao) {
    return HttpService.backApi.delete(`/historico-movimentacoes/${idMovementacao}`)
  },

  listarAtivos(itemsPerPage, page, sort, filtros) {
      let url = `/ativo/lista?size=${itemsPerPage}&page=${page}&sort=${sort}`;
  
      if (filtros) {
        for (const key in filtros) {
          if (
            Object.hasOwnProperty.call(filtros, key) &&
            filtros[key] !== undefined &&
            filtros[key] !== null &&
            filtros[key] !== ""
          ) {
            url += `&${key}=${encodeURIComponent(filtros[key])}`;
          }
        }
      }
  
      return HttpService.backApi.get(url);
    },

  salvarAtivo(ativo) {
    return HttpService.backApi.post('/ativo/salvar', ativo)
  },

  deletarAtivo(id) {
    return HttpService.backApi.delete(`/ativo/${id}`)
  }
}

export default AtivoService;
