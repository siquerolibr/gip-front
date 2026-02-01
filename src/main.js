import App from './App.vue'
import HttpService from "@/services/configuracao/HttpService";
import { createApp } from 'vue'
import { registerPlugins } from '@/plugins'
import { createPinia } from 'pinia'
import VueTheMask from 'vue-the-mask'
import money from 'v-money3'
import { Money3Directive } from 'v-money3'

const app = createApp(App)
registerPlugins(app)
app.use(createPinia())
app.use(VueTheMask)
app.use(money)
app.directive('money3', Money3Directive)



const token = localStorage.getItem("token");

if(token) {
  HttpService.backApi.defaults.headers.common["x-auth-token"] = token;
}

app.mount('#app')
