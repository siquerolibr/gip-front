import HttpService from "@/services/configuracao/HttpService";

let SetorPublicoService = {

  getSetorPublico(id) {
    return HttpService.backApi.get(`/setorpublico/${id}`)
  },

  listaCompletaDeSetoresPublicos() {
    return HttpService.backApi.get(`/setorpublico/lista-completa`)
  },

  listarSetorPublicos(itemsPerPage, page, search, sort) {
    return HttpService.backApi.get(`/setorpublico/lista?size=${itemsPerPage}&page=${page}&search=${search}&sort=${sort}`)
  },
  salvarSetorPublico(SetorPublico) {
    return HttpService.backApi.post('/setorpublico/salvar', SetorPublico)
  },
  deletarSetorPublico(id) {
    return HttpService.backApi.delete(`/setorpublico/${id}`)
  }
}

export default SetorPublicoService;
