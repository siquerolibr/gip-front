<template>
  <div>
    <v-snackbar v-model="snackbar.active" style="margin-top: 60px;" timeout="5000" :color="snackbar.color" location="top">
      {{ snackbar.message }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { storeToRefs } from 'pinia'
import { watch, reactive } from 'vue'
import { useMessageStore } from "@/store/MessageStore";

const messageStore = useMessageStore()

const snackbar = reactive({
  active: false,
  color: '',
  message: ''
})

let { show } = storeToRefs(messageStore)

watch(show, async () => {
  if (show) {
    const { color, message } = messageStore.getSnackbar
    snackbar.color = color
    snackbar.message = message
    snackbar.active = true;
    messageStore.back();
  }
})
</script>