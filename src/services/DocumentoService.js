import HttpService from "@/services/configuracao/HttpService";

let DocumentoService = {
  
  getDocumento(id) {
    return HttpService.backApi.get(`/documento/${id}`)
  },

   listarDocumento(itemsPerPage, page, search, sort) {
      return HttpService.backApi.get(`/documento/lista?size=${itemsPerPage}&page=${page}&search=${search}&sort=${sort}`)
  },

  buscarListaPorTabela(nmTabela, idTabela) {
    return HttpService.backApi.get(`/documento/por-tabela?nmTabela=${nmTabela}&idTabela=${idTabela}`)
  },

  salvarDocumento(documento) {
    return HttpService.backApi.post('/documento/salvar', documento)
  },

  deletarDocumento(id) {
    return HttpService.backApi.delete(`/documento/${id}`)
  },

  baixar(id) {
    return HttpService.backApi.get(`/documento/download/${id}`)
  }
}

export default DocumentoService;
