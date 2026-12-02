<script setup lang="ts">

import Default from '../layout/Default.vue';




import { ref } from 'vue'

import { useRouter } from 'vue-router'

const router = useRouter()

const email = ref('')
const senha = ref('')
const mensagem = ref('')

async function login() {
  mensagem.value = ''



  router.push('/dashboard')
}
</script>
