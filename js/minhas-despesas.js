// Tela do consultor: cartões do mês, filtros e lista. Os dados vêm de dados.js.
const despesas = ExpensePro.carregar().filter(function (despesa) {
  return despesa.consultor === ExpensePro.CONSULTOR_ATUAL;
});
const formatarReais = ExpensePro.reais;

const listaDespesas = document.getElementById("listaDespesas");
const filtroCategoria = document.getElementById("filtroCategoria");
const filtroDataInicial = document.getElementById("filtroDataInicial");
const filtroDataFinal = document.getElementById("filtroDataFinal");

// Cria uma coluna da tabela com segurança. O rótulo também identifica o dado no cartão móvel.
function criarColuna(texto, rotulo) {
  const coluna = document.createElement("td");
  coluna.textContent = texto;
  coluna.dataset.label = rotulo;
  coluna.setAttribute("aria-label", rotulo);
  return coluna;
}

// As situações ficam coloridas no cartão de celular e na tabela do computador.
function classeSituacao(situacao) {
  if (situacao === "Aprovada") return "situacao-aprovada";
  if (situacao === "Reembolsada") return "situacao-reembolsada";
  return "situacao-revisao";
}

function preencherCartao(prefixo, lista, singular, plural, vazio) {
  document.getElementById(prefixo + "Valor").textContent = formatarReais(ExpensePro.somar(lista));
  document.getElementById(prefixo + "Detalhe").textContent =
    lista.length === 0 ? vazio : lista.length + " " + (lista.length === 1 ? singular : plural);
}

// Os cartões mostram sempre o mês atual; não mudam com os filtros.
function atualizarResumos() {
  const mes = ExpensePro.mesAtual();
  const doMes = despesas.filter(function (d) { return (d.data || "").startsWith(mes); });
  const porSituacao = function (nome) { return doMes.filter(function (d) { return d.situacao === nome; }); };

  preencherCartao("total", doMes, "despesa registrada", "despesas registradas", "Nenhuma despesa no mês");
  preencherCartao("revisao", porSituacao("Em revisão"), "lançamento aguardando análise", "lançamentos aguardando análise", "Nenhum lançamento pendente");
  preencherCartao("aprovadas", porSituacao("Aprovada"), "despesa pronta para reembolso", "despesas prontas para reembolso", "Nenhuma despesa aprovada");
  preencherCartao("reembolsadas", porSituacao("Reembolsada"), "despesa concluída", "despesas concluídas", "Nenhuma despesa reembolsada");
}

function mostrarDespesas() {
  const categoria = filtroCategoria.value;
  const inicio = filtroDataInicial.value;
  const fim = filtroDataFinal.value;

  // Mantém a despesa se ela corresponder a todos os filtros escolhidos.
  const filtradas = despesas.filter(function (despesa) {
    const categoriaCorreta = categoria === "" || despesa.categoria === categoria;
    const depoisDoInicio = inicio === "" || despesa.data >= inicio;
    const antesDoFim = fim === "" || despesa.data <= fim;
    return categoriaCorreta && depoisDoInicio && antesDoFim;
  }).sort(function (a, b) {
    return String(b.data).localeCompare(String(a.data));
  });

  listaDespesas.textContent = ""; // Remove as linhas anteriores antes de redesenhar.
  let total = 0;

  filtradas.forEach(function (despesa) {
    const linha = document.createElement("tr");
    const dataFormatada = (despesa.data || "").split("-").reverse().join("/");

    linha.appendChild(criarColuna(despesa.descricao, "Descrição"));
    linha.appendChild(criarColuna(dataFormatada, "Data"));
    linha.appendChild(criarColuna(despesa.categoria, "Categoria"));

    const colunaValor = criarColuna(formatarReais(despesa.valor), "Valor");
    colunaValor.className = "valor";
    linha.appendChild(colunaValor);

    const colunaSituacao = document.createElement("td");
    colunaSituacao.dataset.label = "Situação";
    colunaSituacao.setAttribute("aria-label", "Situação");
    const etiquetaSituacao = document.createElement("span");
    const situacao = despesa.situacao || "Em revisão";
    etiquetaSituacao.className = `situacao ${classeSituacao(situacao)}`;
    etiquetaSituacao.textContent = situacao;
    colunaSituacao.appendChild(etiquetaSituacao);
    linha.appendChild(colunaSituacao);

    listaDespesas.appendChild(linha);
    total += Number(despesa.valor);
  });

  document.getElementById("quantidadeDespesas").textContent = filtradas.length + " despesa(s)";
  document.getElementById("totalFiltrado").textContent = formatarReais(total);
  document.getElementById("mensagemVazia").hidden = filtradas.length > 0;
}

document.getElementById("aplicarFiltros").addEventListener("click", mostrarDespesas);

document.getElementById("limparFiltros").addEventListener("click", function () {
  filtroCategoria.value = "";
  filtroDataInicial.value = "";
  filtroDataFinal.value = "";
  mostrarDespesas();
});

mostrarDespesas(); // Mostra as despesas ao abrir a página.
atualizarResumos();

if (new URLSearchParams(window.location.search).get("estado") === "salvo") {
  document.getElementById("mensagemEstado").textContent = "Despesa registrada. Acompanhe a situação nesta lista.";
}
