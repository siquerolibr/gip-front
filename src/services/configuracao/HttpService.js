import axios from "axios";
import {useLoginStore} from "@/store/LoginStore";
import {useMessageStore} from "@/store/MessageStore";

let headers = {
  Accept: "application/json,image/jpeg"
};

const backApi = axios.create({
  baseURL: process.env.VUE_APP_BACK_API,
  timeout: 99999,
  headers: headers
});

backApi.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    console.log(':::::::::::' + error)
    if (error.response && error.response.status === 401) {
      useLoginStore().logout();
      console.log(':::::::::::: LOGOUT 401 ::::::::::::::::')
    } else if(error.response && error.response.status == 400) {
      useMessageStore().error(error.response.data.mensagem);
      let errorResponse = {
        message: error.response.data.message,
        status: error.response.status
      }
      return Promise.reject(errorResponse);
    } else if(error.response && error.response.status == 500) {
      useMessageStore().error('Erro desconhecido!');
      let errorResponse = {
        message: error.response.data.message,
        status: error.response.status
      }
      return Promise.reject(errorResponse);
    } else {
      return Promise.reject(error);
    }
  }
)

export default {
  backApi: backApi
}
