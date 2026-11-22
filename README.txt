ExpensePro - controle de despesas
=================================

Este projeto é uma aplicação acadêmica para registrar e acompanhar despesas
de consultores. Ele foi feito com HTML, CSS e JavaScript, sem framework.

IDEIA DO PROJETO
----------------

O estudo de caso descreve a ExpensePro Consultoria Empresarial Ltda., uma
empresa de consultoria em que as despesas eram recebidas por e-mail e
consolidadas manualmente. Esse processo podia gerar categorias incorretas,
registros duplicados e demora no reembolso.

O sistema foi pensado para ajudar três grupos de pessoas:
- Consultores, que registram as próprias despesas.
- Financeiro, que consulta, corrige e acompanha lançamentos.
- Diretoria, que acompanha os gastos por categoria.

As categorias do caso são Transporte, Hospedagem, Alimentação e Materiais.
Os valores são em reais. Os dados usados nas telas são fictícios.

O estudo também cita como metas reduzir o reembolso para até 7 dias, manter
menos de 2% de despesas em categoria errada e fechar o relatório mensal em
1 dia útil.

COMEÇO E ORGANIZAÇÃO DO GRUPO
----------------------------

O trabalho começou em novembro de 2026. O grupo escolheu usar somente HTML,
CSS e JavaScript e manter um arquivo separado para cada tela, para que cada
pessoa pudesse entender e explicar a própria parte.

Na divisão inicial das tarefas, ficou combinado:
- José Neto: cadastro de despesas.
- Nicolas: consulta das despesas e relatórios.
- Victor: revisão, correção e exclusão de despesas.

O grupo também combinou compartilhar os mesmos campos nos registros:
id, descricao, valor, data, categoria e observacao. A página inicial e os
estilos compartilhados foram sendo ajustados junto com as telas.

HISTÓRICO DO PROJETO
--------------------

1. Estrutura inicial
   O primeiro commit criou as pastas de HTML, CSS e JavaScript, com páginas
   para início, cadastro, consulta, revisão e relatório. A ideia era começar
   com estruturas simples e completar as funções conforme o grupo aprendesse.

2. Cabeçalho e navegação
   José padronizou a navegação e o cabeçalho, ajudou a integrar o CSS comum
   e adicionou a logo. O CSS compartilhado ficou em css/base.css.

3. Cadastro e revisão
   A tela de cadastro passou a validar descrição, valor, data e categoria e
   a guardar despesas no localStorage do navegador. A tela do financeiro
   ganhou listagem, edição e exclusão com confirmação. Victor também ajustou
   a página inicial e os links entre as telas.

4. Consulta e relatórios
   Nicolas implementou a consulta por categoria e data e o resumo dos gastos
   por categoria, com filtro mensal.

5. Referência do Figma e ajustes atuais
   O grupo enviou 38 SVGs com identidade visual, telas de consultor,
   financeiro e diretoria, versões móveis e estados da interface. A logo e
   a paleta foram comparadas com o estudo de caso. Foram acrescentados os
   perfis demonstrativos, os campos consultor e situacao, mensagens de erro
   e sucesso e cartões para as listas em telas de celular.

COMO O PROJETO ESTÁ ORGANIZADO
-----------------------------

index.html
  Página de entrada e resumo de demonstração.

pages/nova-despesa.html
  Formulário para criar uma despesa.

pages/minhas-despesas.html
  Lista do consultor, filtros atuais e total dos resultados.

pages/revisao.html
  Lista do financeiro com busca, filtros, edição e exclusão.

pages/relatorios.html
  Resumo dos gastos por categoria, com filtro mensal.

css/base.css
  Cores, campos, botões, cabeçalho, perfis demonstrativos e mensagens
  compartilhados entre as páginas.

css/inicio.css, css/nova-despesa.css, css/minhas-despesas.css,
css/revisao.css e css/relatorios.css
  Aparência específica de cada tela.

js/nova-despesa.js
  Valida o formulário e salva um registro novo.

js/minhas-despesas.js
  Lista despesas e aplica os filtros da tela do consultor.

js/revisao.js
  Busca, edita e exclui registros na tela do financeiro.

js/relatorios.js
  Agrupa e soma as despesas por categoria e mês.

img/logo.png
  Logomarca usada no cabeçalho.

DADOS DE UMA DESPESA
--------------------

Os registros ficam no localStorage do navegador, na chave
"expensepro-despesas". Cada item usa estes campos:
- id: identificador do registro.
- descricao: motivo ou nome da despesa.
- valor: quantia em reais.
- data: data do lançamento.
- categoria: Transporte, Hospedagem, Alimentação ou Materiais.
- observacao: detalhe opcional.
- comprovante: nome do arquivo escolhido no formulário.
- consultor: nome demonstrativo de quem lançou a despesa.
- situacao: situação demonstrativa do lançamento.

Novas despesas começam com consultor "Gustavo Almeida" e situação
"Em revisão". A tela de revisão completa esses dois campos nos registros
antigos sem apagar os demais dados.

O comprovante ainda guarda somente o nome do arquivo, não o conteúdo da
foto ou do PDF. Como os dados ficam no navegador, eles não são compartilhados
entre computadores ou perfis.

IDENTIDADE VISUAL
-----------------

- Azul Corporativo: #1E3A8A.
- Verde Esmeralda: #059669.
- Âmbar Revisão: #D97706.
- Grafite Contábil: #374151.
- Branco Gelo: #F9FAFB.

O estudo recomenda Montserrat SemiBold para títulos e IBM Plex Sans para
textos e valores. O CSS usa essas fontes com alternativas disponíveis no
sistema, para que as telas continuem funcionando sem baixar fontes externas.

TELAS DE CELULAR
----------------

Em telas estreitas, as listas de despesas, revisão e relatório aparecem como
cartões para evitar a rolagem horizontal. Em telas maiores, continuam como
tabelas. O formulário de nova despesa já tem regras próprias para celular.

O QUE FALTA FAZER
-----------------

As próximas mudanças combinadas pelo grupo são:
- Atualizar a tela do consultor com resumos ligados aos dados reais e os
  filtros previstos no protótipo.
- Ampliar a revisão do financeiro com filtros por período, consultor e
  situação, além das ações de revisão.
- Ajustar o relatório da diretoria para mostrar somente despesas aprovadas
  ou reembolsadas e incluir os totais e percentuais do protótipo.

Também falta ligar os números fixos de demonstração do index.html aos dados
salvos. Os perfis do cabeçalho são apenas referências visuais: não há login
nem controle de acesso. O relatório atual soma as despesas cadastradas sem
filtrar pela situação.

COMO ABRIR O PROJETO
--------------------

Abra um terminal nesta pasta e inicie um servidor local:

  python -m http.server

Depois acesse no navegador:

  http://localhost:8000

Os arquivos podem ser editados diretamente. HTML define a estrutura da tela,
CSS define a aparência e JavaScript controla os comportamentos.
