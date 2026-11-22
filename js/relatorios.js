// Relatório mensal da diretoria. Os dados vêm de dados.js.
const despesas = ExpensePro.carregar();
const campoPeriodo = document.getElementById("periodo");
const tabela = document.getElementById("tabelaRelatorio");
const formatarReais = ExpensePro.reais;

function formatarPercentual(valor) {
  return valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "%";
}

// Os rótulos permitem que a linha vire um cartão no celular.
function criarColuna(texto, rotulo) {
  const coluna = document.createElement("td");
  coluna.textContent = texto;
  coluna.dataset.label = rotulo;
  coluna.setAttribute("aria-label", rotulo);
  return coluna;
}

function mostrarRelatorio() {
  const periodo = campoPeriodo.value; // Exemplo: "2026-11"
  tabela.textContent = "";

  const doPeriodo = despesas.filter((d) => periodo === "" || (d.data || "").startsWith(periodo));
  // Só entram despesas aprovadas ou reembolsadas; as "Em revisão" ficam de fora.
  const selecionadas = doPeriodo.filter((d) => ExpensePro.RELEVANTES.includes(d.situacao));
  const pendentes = doPeriodo.length - selecionadas.length;
  const totalGeral = ExpensePro.somar(selecionadas);

  // Agrupa por categoria: quantidade e valor.
  const grupos = {};
  selecionadas.forEach((d) => {
    const categoria = d.categoria || "Sem categoria";
    if (!grupos[categoria]) grupos[categoria] = { quantidade: 0, valor: 0 };
    grupos[categoria].quantidade++;
    grupos[categoria].valor += Number(d.valor) || 0;
  });

  // Maior valor primeiro, como no protótipo.
  Object.keys(grupos)
    .sort((a, b) => grupos[b].valor - grupos[a].valor)
    .forEach((categoria) => {
      const grupo = grupos[categoria];
      const percentual = totalGeral > 0 ? (grupo.valor / totalGeral) * 100 : 0;
      const colunaValor = criarColuna(formatarReais(grupo.valor), "Valor consolidado");
      const colunaPercentual = criarColuna(formatarPercentual(percentual), "Participação");
      colunaValor.className = "valor";
      colunaPercentual.className = "valor";

      const linha = document.createElement("tr");
      linha.appendChild(criarColuna(categoria, "Categoria"));
      linha.appendChild(criarColuna(grupo.quantidade, "Despesas"));
      linha.appendChild(colunaValor);
      linha.appendChild(colunaPercentual);
      tabela.appendChild(linha);
    });

  document.getElementById("totalQuantidade").textContent = selecionadas.length;
  document.getElementById("totalGeral").textContent = formatarReais(totalGeral);
  document.getElementById("totalPercentual").textContent = formatarPercentual(totalGeral > 0 ? 100 : 0);
  document.getElementById("textoRelevantes").textContent =
    selecionadas.length + " despesa(s) aprovada(s) ou reembolsada(s). Despesas em revisão não entram neste total.";
  document.getElementById("textoPendencias").textContent = pendentes > 0
    ? "• " + pendentes + " pendência(s) fora do relatório"
    : "• Nenhuma pendência fora do relatório";
  document.getElementById("mensagemVazia").hidden = selecionadas.length > 0;
}

campoPeriodo.value = ExpensePro.mesAtual(); // abre já no mês atual, como no protótipo
campoPeriodo.addEventListener("change", mostrarRelatorio);
mostrarRelatorio();