const despesas = ExpensePro.carregar().filter(function (despesa) {
  return despesa.consultor === ExpensePro.CONSULTOR_ATUAL;
});

const mesAtual = ExpensePro.mesAtual();
const despesasDoMes = despesas.filter(function (despesa) {
  return (despesa.data || "").startsWith(mesAtual);
});

function atualizarResumo(prefixo, lista, singular, plural, vazio) {
  document.getElementById(prefixo + "Valor").textContent = ExpensePro.reais(ExpensePro.somar(lista));
  document.getElementById(prefixo + "Detalhe").textContent = lista.length === 0
    ? vazio
    : lista.length + " " + (lista.length === 1 ? singular : plural);
}

function criarColuna(texto, rotulo) {
  const coluna = document.createElement("td");
  coluna.textContent = texto;
  coluna.dataset.label = rotulo;
  coluna.setAttribute("aria-label", rotulo);
  return coluna;
}

function formatarData(data) {
  if (!data) return "—";
  const partes = String(data).split("-");
  return partes.length === 3 ? partes.reverse().join("/") : data;
}

function classeSituacao(situacao) {
  if (situacao === "Aprovada") return "situacao-aprovada";
  if (situacao === "Reembolsada") return "situacao-reembolsada";
  return "situacao-revisao";
}

function mostrarDespesasRecentes() {
  const lista = document.getElementById("listaDespesasRecentes");
  const recentes = despesas.slice().sort(function (a, b) {
    return String(b.data || "").localeCompare(String(a.data || ""));
  }).slice(0, 3);

  lista.textContent = "";

  if (recentes.length === 0) {
    const linha = document.createElement("tr");
    const coluna = criarColuna("Nenhuma despesa cadastrada ainda.", "Despesas recentes");
    coluna.colSpan = 5;
    linha.appendChild(coluna);
    lista.appendChild(linha);
    return;
  }

  recentes.forEach(function (despesa) {
    const linha = document.createElement("tr");
    const situacao = despesa.situacao || "Em revisão";
    const colunaSituacao = criarColuna("", "Situação");
    const etiqueta = document.createElement("span");

    linha.appendChild(criarColuna(despesa.descricao || "Despesa sem descrição", "Descrição"));
    linha.appendChild(criarColuna(formatarData(despesa.data), "Data"));
    linha.appendChild(criarColuna(despesa.categoria || "Sem categoria", "Categoria"));
    linha.appendChild(criarColuna(ExpensePro.reais(despesa.valor), "Valor"));

    etiqueta.className = "situacao " + classeSituacao(situacao);
    etiqueta.textContent = situacao;
    colunaSituacao.appendChild(etiqueta);
    linha.appendChild(colunaSituacao);
    lista.appendChild(linha);
  });
}

const pendentes = despesasDoMes.filter(function (despesa) {
  return despesa.situacao === "Em revisão";
});
const aprovadas = despesasDoMes.filter(function (despesa) {
  return despesa.situacao === "Aprovada";
});
const reembolsadas = despesasDoMes.filter(function (despesa) {
  return despesa.situacao === "Reembolsada";
});

atualizarResumo("total", despesasDoMes, "despesa registrada", "despesas registradas", "Nenhuma despesa no mês");
atualizarResumo("revisao", pendentes, "lançamento pendente", "lançamentos pendentes", "Nenhum lançamento pendente");
atualizarResumo("aprovadas", aprovadas, "despesa pronta para reembolso", "despesas prontas para reembolso", "Nenhuma despesa aprovada");
atualizarResumo("reembolsadas", reembolsadas, "despesa concluída", "despesas concluídas", "Nenhuma despesa reembolsada");
mostrarDespesasRecentes();
