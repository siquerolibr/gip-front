import HttpService from "@/services/configuracao/HttpService";

let securityService = {
  getToken(usuario, senha) {
    return HttpService.backApi.get(`/security/criar-token?usuario=${usuario}&senha=${senha}`)
  },
  clarify() {
    return HttpService.backApi.get(`/security/clarify`)
  }
}

export default securityService;
