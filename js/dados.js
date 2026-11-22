window.ExpensePro = (() => {
  const CHAVE = 'expensepro-despesas';
  const CONSULTOR_ATUAL = 'Gustavo Almeida';
  const RELEVANTES = ['Aprovada', 'Reembolsada']; // só estas entram no relatório

  function carregar() {
    try {
      const dados = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      if (!Array.isArray(dados)) return [];
      return dados
        .filter((item) => item && typeof item === 'object')
        .map((item) => ({
          ...item,
          consultor: item.consultor || CONSULTOR_ATUAL,
          situacao: item.situacao || 'Em revisão'
        }));
    } catch {
      return [];
    }
  }

  const reais = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const somar = (lista) => lista.reduce((soma, item) => soma + (Number(item.valor) || 0), 0);
  const dataISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const mesAtual = () => dataISO(new Date()).slice(0, 7); // "2026-11"

  return { CONSULTOR_ATUAL, RELEVANTES, carregar, reais, somar, dataISO, mesAtual };
})();