<template>
  <v-app style="background-color: #f8f9fa">
    <Message />
    <DefaultView />
    <DefaultBar />
    <DefaultDrawer />
  </v-app>
</template>

<script setup>
  import DefaultBar from './AppBar.vue'
  import DefaultView from './View.vue'
  import DefaultDrawer from './Drawer.vue'
  import Message from "@/layouts/default/Message.vue";
</script>
