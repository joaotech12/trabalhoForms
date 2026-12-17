// Lógica da tela "Minha conta": mudar o próprio nome e trocar a senha.
// As telas (SecaoNome.vue e SecaoSenha.vue) só chamam estas funções e mostram o resultado.
import { computed, reactive, ref, watch } from 'vue';
import { alterarMinhaConta } from '@/services/api';
import { avisar } from '@/services/avisos';
import { guardarSessao, sessao } from '@/services/sessao';

export function useNome() {
  const nome = ref(sessao.usuario?.nome ?? '');
  const salvando = ref(false);
  const erro = ref('');

  // O App.vue atualiza o usuário ao abrir o site: acompanha, se a pessoa ainda não mexeu no campo
  watch(
    () => sessao.usuario?.nome,
    (novo, antigo) => {
      if (nome.value === (antigo ?? '')) nome.value = novo ?? '';
    },
  );

  const mudou = computed(() => Boolean(nome.value.trim()) && nome.value.trim() !== sessao.usuario?.nome);

  async function salvar() {
    if (!mudou.value) return;
    salvando.value = true;
    erro.value = '';
    try {
      // A API devolve o usuário atualizado: o nome no topo da página muda na hora
      guardarSessao({ usuario: await alterarMinhaConta({ nome: nome.value.trim() }) });
      nome.value = sessao.usuario.nome;
      avisar('Nome atualizado');
    } catch (e) {
      erro.value = e.message;
    } finally {
      salvando.value = false;
    }
  }

  return { nome, mudou, salvando, erro, salvar };
}

export function useSenha() {
  const senha = reactive({ atual: '', nova: '', confirmacao: '' });
  const salvando = ref(false);
  const erro = ref('');

  const preenchida = computed(() => Boolean(senha.atual && senha.nova && senha.confirmacao));

  // Confere no navegador o que dá para conferir; a senha atual só a API sabe se está certa
  function problema() {
    if (senha.nova.length < 6) return 'A nova senha precisa ter pelo menos 6 caracteres';
    if (senha.nova !== senha.confirmacao) return 'As duas senhas novas não são iguais';
    if (senha.nova === senha.atual) return 'A nova senha precisa ser diferente da atual';
    return '';
  }

  async function trocar() {
    erro.value = problema();
    if (erro.value) return;
    salvando.value = true;
    try {
      await alterarMinhaConta({ senhaAtual: senha.atual, novaSenha: senha.nova });
      Object.assign(senha, { atual: '', nova: '', confirmacao: '' });
      avisar('Senha alterada. Use a nova no próximo login.');
    } catch (e) {
      erro.value = e.message; // ex.: "A senha atual não confere"
    } finally {
      salvando.value = false;
    }
  }

  return { senha, preenchida, salvando, erro, trocar };
}
