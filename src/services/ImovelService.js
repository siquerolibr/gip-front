import HttpService from "@/services/configuracao/HttpService";

let ImovelService = {

  getImovel(id) {
    return HttpService.backApi.get(`/imovel/${id}`)
  },

  listaCompletaImoveis() {
    return HttpService.backApi.get(`/imovel/lista-completa`)
  },

  listarImoveis(itemsPerPage, page, sort, filtros) {
    let url = `/imovel/lista?size=${itemsPerPage}&page=${page}&search=&sort=${sort}`;

    // Adiciona os filtros à URL
    if (filtros) { // Verifica se o objeto filtros existe
      for (const key in filtros) { // Itera sobre cada propriedade no objeto filtros
        // Garante que a propriedade pertence ao objeto e não é nula/vazia
        if (Object.hasOwnProperty.call(filtros, key) && filtros[key] !== undefined && filtros[key] !== null && filtros[key] !== '') {
          url += `&${key}=${filtros[key]}`; // Adiciona o filtro à URL
        }
      }
    }

    return HttpService.backApi.get(url);
  },

  salvarImovel(imovel) {
    return HttpService.backApi.post('/imovel/salvar', imovel)
  },

  deletarImovel(id) {
    return HttpService.backApi.delete(`/imovel/${id}`)
  }
}

export default ImovelService;
