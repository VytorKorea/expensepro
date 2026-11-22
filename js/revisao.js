(() => {
  const CHAVE_DESPESAS = 'expensepro-despesas';
  const lista = document.querySelector('#lista-despesas');
  const estadoVazio = document.querySelector('#estado-vazio');
  const formEdicao = document.querySelector('#form-edicao');
  const dialogEdicao = document.querySelector('#dialog-edicao');
  const dialogExclusao = document.querySelector('#dialog-exclusao');
  const mensagem = document.querySelector('#mensagem');
  const formFiltros = document.querySelector('#form-filtros');
  let despesas = carregarDespesas();
  let idPendenteExclusao = null;
  let temporizadorMensagem;

  function carregarDespesas() {
    return ExpensePro.carregar(); // já completa consultor e situação
  }

  function salvarDespesas() {
    localStorage.setItem(CHAVE_DESPESAS, JSON.stringify(despesas));
  }

  function escapar(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, (caractere) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[caractere]);
  }

  function formatarValor(valor) {
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'R$ 0,00';
  }

  function formatarData(data) {
    if (!data) return '—';
    const [ano, mes, dia] = String(data).split('-').map(Number);
    if (!ano || !mes || !dia) return escapar(data);
    return new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR');
  }

  function classeSituacao(situacao) {
    if (situacao === 'Aprovada') return 'situacao-aprovada';
    if (situacao === 'Reembolsada') return 'situacao-reembolsada';
    return 'situacao-revisao';
  }

  function atualizarResumo() {
    const mes = ExpensePro.mesAtual();
    const doMes = despesas.filter((item) => String(item.data || '').startsWith(mes));
    const pendentes = doMes.filter((item) => item.situacao === 'Em revisão');
    const relevantes = doMes.filter((item) => ExpensePro.RELEVANTES.includes(item.situacao));

    document.querySelector('#total-despesas').textContent = doMes.length.toLocaleString('pt-BR');
    document.querySelector('#valor-total').textContent = `${formatarValor(ExpensePro.somar(doMes))} no período`;
    document.querySelector('#total-pendentes').textContent = pendentes.length.toLocaleString('pt-BR');
    document.querySelector('#valor-pendentes').textContent = `${formatarValor(ExpensePro.somar(pendentes))} para conferir`;
    document.querySelector('#total-relevantes').textContent = relevantes.length.toLocaleString('pt-BR');
    document.querySelector('#valor-relevantes').textContent = `${formatarValor(ExpensePro.somar(relevantes))} consolidados`;

    const nomeMes = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    document.querySelector('#subtitulo-revisao').textContent = `${nomeMes.charAt(0).toUpperCase()}${nomeMes.slice(1)} • Visão de toda a empresa`;
  }

  function obterFiltradas() {
    const busca = document.querySelector('#filtro-busca').value.trim().toLocaleLowerCase('pt-BR');
    const categoria = document.querySelector('#filtro-categoria').value;
    const consultor = document.querySelector('#filtro-consultor').value;
    const situacao = document.querySelector('#filtro-situacao').value;
    const inicio = document.querySelector('#filtro-data-inicial').value;
    const fim = document.querySelector('#filtro-data-final').value;
    return despesas.filter((item) => {
      const correspondeBusca = !busca || `${item.descricao || ''} ${item.observacao || ''}`.toLocaleLowerCase('pt-BR').includes(busca);
      const data = item.data || '';
      return correspondeBusca
        && (!categoria || item.categoria === categoria)
        && (!consultor || item.consultor === consultor)
        && (!situacao || item.situacao === situacao)
        && (!inicio || data >= inicio)
        && (!fim || data <= fim);
    }).sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')));
  }

  // Monta a lista de consultores a partir dos lançamentos existentes.
  function preencherConsultores() {
    const campo = document.querySelector('#filtro-consultor');
    const atual = campo.value;
    const nomes = [...new Set(despesas.map((item) => item.consultor))].sort();
    campo.innerHTML = '<option value="">Todos os consultores</option>' + nomes.map((nome) => `<option>${escapar(nome)}</option>`).join('');
    campo.value = atual;
  }

  function desenharLista() {
    const filtradas = obterFiltradas();
    document.querySelector('#contador-lista').textContent = `${filtradas.length} ${filtradas.length === 1 ? 'registro' : 'registros'}`;
    estadoVazio.hidden = filtradas.length > 0;
    // Os rótulos de coluna são reaproveitados pelo layout de cartões no celular.
    lista.innerHTML = filtradas.map((item) => {
      const situacao = item.situacao || 'Em revisão';
      const acaoSituacao = situacao === 'Em revisão'
        ? `<button class="botao-situacao" type="button" data-id="${escapar(item.id)}" data-situacao="Aprovada">Aprovar</button>`
        : situacao === 'Aprovada'
          ? `<button class="botao-situacao" type="button" data-id="${escapar(item.id)}" data-situacao="Reembolsada">Reembolsar</button>`
          : '';
      return `
      <tr>
        <td data-label="Descrição" aria-label="Descrição"><span class="descricao-despesa">${escapar(item.descricao || 'Despesa sem descrição')}</span>${item.observacao ? `<span class="subdescricao">${escapar(item.observacao)}</span>` : ''}</td>
        <td data-label="Consultor" aria-label="Consultor"><span class="consultor-despesa">${escapar(item.consultor || 'Gustavo Almeida')}</span></td>
        <td data-label="Data" aria-label="Data"><span class="data-despesa">${formatarData(item.data)}</span></td>
        <td data-label="Categoria" aria-label="Categoria"><span class="categoria-tag">${escapar(item.categoria || 'Sem categoria')}</span></td>
        <td data-label="Valor" aria-label="Valor"><span class="valor-despesa">${formatarValor(item.valor)}</span></td>
        <td data-label="Situação" aria-label="Situação"><span class="situacao ${classeSituacao(situacao)}">${escapar(situacao)}</span></td>
        <td data-label="Ações" aria-label="Ações"><div class="acoes-linha">${acaoSituacao}<button class="botao-icone" type="button" data-editar="${escapar(item.id)}" aria-label="Corrigir ${escapar(item.descricao || 'despesa')}" title="Corrigir">✎</button><button class="botao-icone excluir" type="button" data-excluir="${escapar(item.id)}" aria-label="Excluir ${escapar(item.descricao || 'despesa')}" title="Excluir">⌫</button></div></td>
      </tr>`;
    }).join('');
    atualizarResumo();
  }

  function avisar(texto, tipo = 'sucesso') {
    mensagem.textContent = texto;
    mensagem.className = `mensagem mensagem-estado ${tipo}`;
    window.clearTimeout(temporizadorMensagem);
    temporizadorMensagem = window.setTimeout(() => {
      mensagem.textContent = '';
      mensagem.className = 'mensagem mensagem-estado';
    }, 4000);
  }

  function abrirEdicao(id) {
    const despesa = despesas.find((item) => String(item.id) === String(id));
    if (!despesa) return;
    document.querySelector('#despesa-id').value = despesa.id;
    document.querySelector('#descricao').value = despesa.descricao || '';
    document.querySelector('#data').value = despesa.data || '';
    document.querySelector('#categoria').value = despesa.categoria || '';
    document.querySelector('#valor').value = despesa.valor ?? '';
    document.querySelector('#observacao').value = despesa.observacao || '';
    dialogEdicao.showModal();
    document.querySelector('#descricao').focus();
  }

  lista.addEventListener('click', (evento) => {
    const editar = evento.target.closest('[data-editar]');
    const excluir = evento.target.closest('[data-excluir]');
    if (editar) abrirEdicao(editar.dataset.editar);
    if (excluir) {
      idPendenteExclusao = excluir.dataset.excluir;
      dialogExclusao.showModal();
    }
    const mudar = evento.target.closest('[data-situacao]');
    if (mudar) {
      const despesa = despesas.find((item) => String(item.id) === String(mudar.dataset.id));
      if (despesa) {
        despesa.situacao = mudar.dataset.situacao;
        salvarDespesas();
        desenharLista();
        avisar(`Despesa marcada como ${despesa.situacao.toLowerCase()}.`);
      }
    
    }
  });

  formFiltros.addEventListener('input', desenharLista);
  formFiltros.addEventListener('change', desenharLista);
  formFiltros.addEventListener('reset', () => window.setTimeout(desenharLista));

  formEdicao.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const id = document.querySelector('#despesa-id').value;
    const atualizada = despesas.find((item) => String(item.id) === String(id));
    if (!atualizada) return;
    atualizada.descricao = document.querySelector('#descricao').value.trim();
    atualizada.data = document.querySelector('#data').value;
    atualizada.categoria = document.querySelector('#categoria').value;
    atualizada.valor = Number(document.querySelector('#valor').value);
    atualizada.observacao = document.querySelector('#observacao').value.trim();
    salvarDespesas();
    dialogEdicao.close();
    desenharLista();
    avisar('Despesa atualizada com sucesso.');
  });

  document.querySelector('#confirmar-exclusao').addEventListener('click', () => {
    if (idPendenteExclusao === null) return;
    despesas = despesas.filter((item) => String(item.id) !== String(idPendenteExclusao));
    idPendenteExclusao = null;
    salvarDespesas();
    dialogExclusao.close();
    desenharLista();
    avisar('Despesa excluída.');
  });

  document.querySelectorAll('[data-fechar]').forEach((botao) => {
    botao.addEventListener('click', () => botao.closest('dialog').close());
  });

  window.addEventListener('storage', (evento) => {
    if (evento.key === CHAVE_DESPESAS) {
      despesas = carregarDespesas();
      preencherConsultores();
      desenharLista();
    }
  });

  preencherConsultores();
  desenharLista();

  // A tela de cadastro volta para cá depois de salvar uma nova despesa.
  if (new URLSearchParams(window.location.search).get('estado') === 'salvo') {
    avisar('Despesa registrada. Acompanhe a situação nesta área.', 'sucesso');
  }
})();
