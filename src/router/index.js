// Composables
import { createRouter, createWebHistory } from 'vue-router'
import { useLoginStore } from "@/store/LoginStore";

const routes = [
  {
    path: '/',
    component: () => import('@/layouts/default/Default.vue'),
    meta: {
      name: "",
      requiresAuth: true
    },
    children: [
      {
        path: '/',
        name: 'dashboard',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/Dashboard.vue'),
      },
      {
        path: '/perfil',
        name: 'perfil',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/perfil/ProfileView.vue'),
      },
      {
        path: 'imovel',
        name: 'imovel',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/imovel/Imovel.vue'),
      },
      {
        path: '/cadastro-imovel',
        name: 'cadastro-imovel',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/imovel/CadastroImovel.vue')
      },
      {
        path: '/cadastro-imovel/:id',
        name: 'editar-imovel',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/imovel/CadastroImovel.vue'),
      },
      {
        path: '/cadastro-imovel/:id',
        name: 'editar-imovel',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/imovel/CadastroImovel.vue'),
      },
      {
        path: '/contratos',
        name: 'contrato',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/contrato/Contrato.vue'),
      },
      {
        path: 'ativo',
        name: 'Ativo',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/Ativo/Ativo.vue'),
      },
      {
        path: '/cadastro-ativo',
        name: 'cadastro-ativo',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/Ativo/CadastroAtivo.vue')
      },
      {
        path: '/cadastro-ativo/:id',
        name: 'editar-ativo',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */'@/views/Ativo/CadastroAtivo.vue'),
      },
      {
        path: 'Contrato',
        name: 'Contrato',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "contrato" */ '@/views/contrato/Contrato.vue'),
      },
      {
        path: '/cadastro-contrato',
        name: 'cadastro-contrato',
        meta: { requiresAuth: true },
        component: () => import(/* webpackChunkName: "home" */ '@/views/contrato/CadastroContrato.vue')
      },
      {
        path: '/cadastro-contrato/:id',
        name: 'editar-contrato',
        meta: { requiresAuth: true },
        component: () => import(/* webpackChunkName: "home" */ '@/views/contrato/CadastroContrato.vue')
      },
      {
        path: 'Documento',
        name: 'Documento',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "documento" */ '@/views/documento/Documento.vue'),
      },
      {
        path: '/cadastro-documento',
        name: 'cadastro-documento',
        meta: { requiresAuth: true },
        component: () => import(/* webpackChunkName: "home" */ '@/views/documento/CadastroDocumento.vue')
      },
      {
        path: '/cadastro-documento/:id',
        name: 'editar-documento',
        meta: { requiresAuth: true },
        component: () => import(/* webpackChunkName: "home" */ '@/views/documento/CadastroDocumento.vue')
      },
      {
        path: 'Manutencao',
        name: 'Manutencao',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "manutencao" */ '@/views/manutencao/Manutencao.vue'),
      },
      {
        path: '/cadastro-manutencao',
        name: 'cadastro-manutencao',
        meta: { requiresAuth: true },
        component: () => import(/* webpackChunkName: "home" */ '@/views/manutencao/CadastroManutencao.vue')
      },
      {
        path: '/cadastro-manutencao/:id',
        name: 'editar-manutencao',
        meta: { requiresAuth: true },
        component: () => import(/* webpackChunkName: "home" */ '@/views/manutencao/CadastroManutencao.vue')
      },
      {
        path: 'SetorPublico',
        name: 'SetorPublico',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "setorpublico" */ '@/views/setorpublico/SetorPublico.vue'),
      },
      {
        path: '/cadastro-setor-publico',
        name: 'cadastro-setor-publico',
        meta: { requiresAuth: true },
        component: () => import(/* webpackChunkName: "home" */ '@/views/setorpublico/CadastroSetorPublico.vue')
      },
      {
        path: '/cadastro-setor-publico/:id',
        name: 'editar-setor-publico',
        meta: { requiresAuth: true },
        component: () => import(/* webpackChunkName: "home" */ '@/views/setorpublico/CadastroSetorPublico.vue')
      },
      {
        path: '/usuarios',
        name: 'usuarios',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/usuario/Usuario.vue'),
      },
      {
        path: '/cadastro/usuario',
        name: 'cadastro_usuarios',
        meta: {
          requiresAuth: true,
        },
        component: () => import(/* webpackChunkName: "home" */ '@/views/usuario/FormularioUsuario.vue'),
      }
    ],
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    beforeEnter: (to, from, next) => {
      if (useLoginStore().getAutorizado) {
        next("/");
      } else {
        next();
      }
    }
  }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
})

router.beforeEach(async (to, from, next) => {
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!useLoginStore().getAutorizado) {
      next("/login");
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
