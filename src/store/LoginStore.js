import HttpService from "@/services/configuracao/HttpService";
import { defineStore } from "pinia";
import SecurityService from "@/services/configuracao/SecurityService";
import router from "@/router";
import { useUserStore } from "@/store/UserStore";

export const useLoginStore = defineStore('login', {

  state() {
    return {
      usuario: null,
      token: localStorage.getItem("token")
    }
  },

  actions: {

    doLogin(usuario, senha) {

      return new Promise((resolve, reject) => {
        SecurityService.getToken(usuario, senha)
          .then(({ data }) => {
            const token = data.token;
            localStorage.setItem("token", token);
            this.token = token;
            HttpService.backApi.defaults.headers.common["X-Auth-Token"] = token;

            const userStore = useUserStore();
            userStore.logout(); // Clear old user cache

            resolve(data)
          })
          .catch(err => {
            console.error(err)
            reject(err)
          })
      })
    },

    logout() {
      localStorage.removeItem("token")
      this.token = null
      HttpService.backApi.defaults.headers.common["X-Auth-Token"] = null;
      this.usuario = null;

      const userStore = useUserStore();
      userStore.logout();

      router.push("/login")
    },

    getUsuario() {
      return new Promise((resolve, reject) => {
        if (this.usuario) {
          resolve(this.usuario)
        } else {
          SecurityService.clarify()
            .then(({ data }) => {
              this.usuario = data;
              resolve(this.usuario)
            });
        }
      });

    }

  },

  getters: {
    getUser() {
      return this.user;
    },
    getAutorizado() {
      return !!this.token
    }
  }

})
