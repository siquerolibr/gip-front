import {defineStore} from "pinia";

export const useMessageStore = defineStore('message', {

  state() {
    return {
      show: false,
      message: "Uma menssagem!",
      color: "green"
    }
  },

  actions: {

    success (message) {
      this.message = message;
      this.color = 'green';
      this.show = true;
    },

    error (message) {
      this.message = message;
      this.color = 'red';
      this.show = true;
    },

    back() {
      this.show = false;
    }

  },

  getters: {
    getSnackbar() {
      return {
        message: this.message,
        color: this.color
      }
    }
  }

});
