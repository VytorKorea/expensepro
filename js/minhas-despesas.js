// TODO: mostrar despesas e aplicar os filtros por categoria e data.
const despesas = JSON.parse(localStorage.getItem("expensepro-despesas") || "[]");

const listaDespesas = document.getElementById("listaDespesas");
const filtroCategoria = document.getElementById("filtroCategoria");
const filtroData = document.getElementById("filtroData");

// Formata os números para reais (exemplo: R$ 25,50).
function formatarReais(valor) {
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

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

function mostrarDespesas() {
  const categoria = filtroCategoria.value;
  const data = filtroData.value;

  // Mantém a despesa se ela corresponder aos dois filtros escolhidos.
  const filtradas = despesas.filter(function (despesa) {
    const categoriaCorreta = categoria === "" || despesa.categoria === categoria;
    const dataCorreta = data === "" || despesa.data === data;
    return categoriaCorreta && dataCorreta;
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

// Toda mudança de filtro redesenha a tabela.
filtroCategoria.addEventListener("change", mostrarDespesas);
filtroData.addEventListener("change", mostrarDespesas);

document.getElementById("limparFiltros").addEventListener("click", function () {
  filtroCategoria.value = "";
  filtroData.value = "";
  mostrarDespesas();
});

mostrarDespesas(); // Mostra as despesas ao abrir a página.
