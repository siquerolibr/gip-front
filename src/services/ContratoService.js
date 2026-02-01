import HttpService from "@/services/configuracao/HttpService";

let ContratoService = {
  
  getContrato(id) {
    return HttpService.backApi.get(`/contrato/${id}`)
  },

  listarContratos(itemsPerPage, page, sort, filtros) {
      let url = `/contrato/lista?size=${itemsPerPage}&page=${page}&search=&sort=${sort}`;
  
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

  salvarContrato(contrato) {
    return HttpService.backApi.post('/contrato/salvar', contrato)
  },

  deletarContrato(id) {
    return HttpService.backApi.delete(`/contrato/${id}`)
  }
}

export default ContratoService;
