<script setup>
// Janela que aparece ao publicar (ou em "Compartilhar"): o link pronto para enviar.
import { computed, ref } from 'vue';
import { Copy, ExternalLink } from 'lucide-vue-next';
import Botao from '@/comum/components/Botao.vue';
import Janela from '@/comum/components/Janela.vue';
import { linkPublico } from '@/services/api';
import { avisar } from '@/services/avisos';

const props = defineProps({ id: { type: String, required: true } });

const janela = ref(null);
const link = computed(() => linkPublico(props.id));
defineExpose({ abrir: () => janela.value.abrir() });

async function copiar() {
  try {
    await navigator.clipboard.writeText(link.value);
    avisar('Link copiado');
  } catch {
    window.prompt('Copie o link:', link.value);
  }
}
</script>

<template>
  <Janela ref="janela" titulo="Pronto, está no ar!">
    <p class="texto">Envie este link para quem vai responder. Ele já está aceitando respostas.</p>

    <div class="link">
      <input class="link__campo" :value="link" readonly aria-label="Link do formulário" @focus="$event.target.select()" />
      <Botao variante="principal" @click="copiar">
        <Copy :size="16" aria-hidden="true" />
        Copiar
      </Botao>
    </div>

    <a class="abrir" :href="`/f/${id}`" target="_blank" rel="noopener">
      <ExternalLink :size="14" aria-hidden="true" />
      Abrir o formulário numa nova aba
    </a>
  </Janela>
</template>

<style scoped>
.texto { color: var(--cor-texto-suave); }

.link { display: flex; gap: var(--espaco-2); }
.link__campo {
  flex: 1;
  border: 1px solid var(--cor-borda);
  border-radius: var(--canto);
  background: var(--cor-fundo);
  color: var(--cor-texto);
  font-size: 0.9rem;
}
.link__campo:focus { border-color: var(--cor-texto); box-shadow: none; }

.abrir { display: inline-flex; align-items: center; gap: 6px; width: fit-content; font-size: 0.85rem; color: var(--cor-texto-suave); }
.abrir:hover { color: var(--cor-texto); }
</style>
