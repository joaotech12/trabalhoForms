<script setup>
// Aba "Aparência": o essencial sempre à vista (tema, cor, fonte e logo) e o resto em seções que abrem.
// A prévia ao lado mostra cada mudança na hora.
import PreviaFormulario from '@/modulos/editor/components/PreviaFormulario.vue';
import AjustesAvancados from './components/AjustesAvancados.vue';
import CamposEBotoes from './components/CamposEBotoes.vue';
import CorPrincipal from './components/CorPrincipal.vue';
import EscolhaFonte from './components/EscolhaFonte.vue';
import FundoECapa from './components/FundoECapa.vue';
import LogoDoFormulario from './components/LogoDoFormulario.vue';
import SecaoRecolhivel from './components/SecaoRecolhivel.vue';
import TemasProntos from './components/TemasProntos.vue';
import { useAparencia } from './useAparencia';
import './aparencia.css';

const props = defineProps({ formulario: { type: Object, required: true } });

const { aplicarTema, trocarCorPrincipal, emUso } = useAparencia(() => props.formulario.tema);
</script>

<template>
  <div class="aparencia">
    <section class="painel" aria-labelledby="titulo-aparencia">
      <header class="painel__topo">
        <h2 id="titulo-aparencia" class="titulo-formulado painel__titulo">Qual é a cara do seu formulário?</h2>
        <p class="ajuste__dica">Comece por um tema e ajuste o que quiser. Tudo aparece na prévia ao lado.</p>
      </header>

      <TemasProntos :em-uso="emUso" @aplicar="aplicarTema" />
      <CorPrincipal :cor="formulario.tema.corPrimaria" @trocar="trocarCorPrincipal" />
      <EscolhaFonte v-model="formulario.tema.fonte" />
      <LogoDoFormulario :tema="formulario.tema" />

      <div class="painel__secoes">
        <SecaoRecolhivel titulo="Fundo e capa" resumo="Cor, degradê ou imagem, e a imagem do topo">
          <FundoECapa :tema="formulario.tema" />
        </SecaoRecolhivel>
        <SecaoRecolhivel titulo="Campos e botões" resumo="Estilo, cantos e textos dos botões">
          <CamposEBotoes :tema="formulario.tema" />
        </SecaoRecolhivel>
        <SecaoRecolhivel titulo="Avançado" resumo="Cada cor, tamanhos, largura e extras">
          <AjustesAvancados :tema="formulario.tema" />
        </SecaoRecolhivel>
      </div>
    </section>

    <PreviaFormulario class="aparencia__previa" :formulario="formulario" altura="calc(100vh - 230px)" />
  </div>
</template>

<style scoped>
/* Painel à esquerda e prévia ao vivo à direita */
.aparencia { display: grid; grid-template-columns: minmax(320px, 440px) minmax(0, 1fr); gap: var(--espaco-8); align-items: start; }
.aparencia__previa { position: sticky; top: 150px; }

.painel { display: flex; flex-direction: column; gap: var(--espaco-6); }
.painel__topo { display: flex; flex-direction: column; gap: var(--espaco-1); }
.painel__titulo { margin: 0; font-size: 1.5rem; }
.painel__secoes { border-bottom: 1px solid var(--cor-borda); }

@media (max-width: 1000px) {
  .aparencia { grid-template-columns: 1fr; }
  .aparencia__previa { position: static; }
}
</style>
