import UsuarioService from "@/services/UsuarioService";
import { defineStore } from "pinia";
import HttpService from "@/services/configuracao/HttpService";
import { useMessageStore } from '@/store/MessageStore'

export const useUserStore = defineStore('user', {

  state() {
    return {
      usuario: { nome: null },
      activeButton: false,
      nomeUsuario: '',
      perfil: ''
    }
  },

  actions: {
    logout() {
      this.usuario = { nome: null };
      this.nomeUsuario = '';
      this.perfil = '';
    },
    getUsuario() {
      return new Promise((resolve, reject) => {

        if (this.usuario.nome) {
          resolve(this.usuario)
        } else {
          UsuarioService.getUser()
            .then(({ data }) => {
              this.usuario = data;
              this.nomeUsuario = this.usuario.nome
              resolve(this.usuario)
            })
        }
      })
    },
    salvarNome(novoNome) {
      this.nomeUsuario = novoNome
    },
    salvarAlteracoes(nome, email) {
      try {
        HttpService.backApi.put('/usuario/dados', {
          nome: nome,
          email: email
        })
          .then(() => {
            useMessageStore().success("As alterações foram feitas com sucesso!")
            this.activeButton = false
            this.usuario = { ...this.usuario, nome };
          })
          .catch(error => {
            console.error(error)
          })
      } catch (error) {
        console.error(error)
      }
    },
  },

  getters: {

  }
})
