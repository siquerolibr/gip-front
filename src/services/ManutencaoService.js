import HttpService from "@/services/configuracao/HttpService";

let ManutencaoService = {

  getManutencao(id) {
    return HttpService.backApi.get(`/manutencao/${id}`)
  },

  listarManutencoes(itemsPerPage, page, sort, filtros) {
    let url = `/manutencao/lista?size=${itemsPerPage}&page=${page}&sort=${sort}`;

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

  salvarManutencao(manutencao) {
    return HttpService.backApi.post('/manutencao/salvar', manutencao)
  },

  deletarManutencao(id) {
    return HttpService.backApi.delete(`/manutencao/${id}`)
  },

  atualizarStatus(id, status) {
    return HttpService.backApi.put(`/manutencao/${id}/status?status=${status}`)
  }
}

export default ManutencaoService;
