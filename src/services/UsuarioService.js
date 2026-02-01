import HttpService from "@/services/configuracao/HttpService";

let UsuarioService = {

  getUser() {
    return HttpService.backApi.get(`/usuario/dados`)
  },

  buscarUsuariosPorPerfil(perfil) {
    const perfilParam = perfil ? `?perfil=${encodeURIComponent(perfil)}` : "";
    return HttpService.backApi.get(`/usuario/lista${perfilParam}`);
  },
  
  getUsuarios(itemsPerPage, page, search, sort) {
    return HttpService.backApi.get(`/usuario?size=${itemsPerPage}&page=${page}&search=${search}&sort=${sort}`)
  },  
  criarUsuario(usuario) {
    return HttpService.backApi.post('/usuario', usuario)
  },
  salvarUsuario(usuario) {
    return HttpService.backApi.post('/usuario/criar-usuario', usuario)
  },
  deletarUsuario(id) {
    return HttpService.backApi.delete(`/usuario/${id}`)
  },
  alterarSenha(senha) {
    return HttpService.backApi.put(`/usuario/atualizar-senha`, senha)
  }
}

export default UsuarioService;