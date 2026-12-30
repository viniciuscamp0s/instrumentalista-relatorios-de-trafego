# Galeria de relatórios

Prévia local com dados fictícios. Rode `node ferramentas/galeria.mjs` para atualizar.

## diario

`node relatorio.mjs --exemplo --modelo diario`

~~~text
*Loja exemplo | Ontem, 29/02/2024*
13 cadastros · Gasto R$ 78,00
Custo por resultado: R$ 6,00

Média diária dos 7 dias anteriores (22/02/2024 a 28/02/2024)
15 cadastros · Gasto R$ 86,29 · Custo R$ 5,75
Ontem contra a média: volume -13,3% · gasto -9,6% · custo +4,3%
Custo por resultado estável.

*Por canal*
*Meta*
8 cadastros · Gasto R$ 50,00 · Custo R$ 6,25
*Google*
5 cadastros · Gasto R$ 28,00 · Custo R$ 5,60

*Por campanha com entrega*
*Meta / Descoberta*
7 cadastros · Gasto R$ 26,00 · Custo R$ 3,71
*Meta / Retorno*
1 cadastro · Gasto R$ 24,00 · Custo R$ 24,00
*Google / Pesquisa*
5 cadastros · Gasto R$ 28,00 · Custo R$ 5,60

*Melhor anúncio por custo*
*Meta / Descoberta / Interesses / Bastidores*
4 cadastros · Gasto R$ 14,00 · Custo R$ 3,50

⚠️ *Sem gasto ontem após veiculação recente*
Google / Oferta

*Próximo passo*
Conferir a programação e a forma de pagamento. Sem gasto ontem: “Google / Oferta”.
~~~

## semanal

`node relatorio.mjs --exemplo --modelo semanal`

~~~text
*Loja exemplo* | 23/02/2024 a 29/02/2024

*Semana em números*
cadastros: 105 (antes: 105)
Gasto: R$ 607,00 · Custo por resultado: R$ 5,78
Comparação com 16/02/2024 a 22/02/2024
Resultados: estável · Gasto: +15,8% · Custo: +15,8%
O custo por resultado subiu.

*Ranking de campanhas por custo*
*1. Meta / Descoberta*
39 cadastros · Gasto R$ 155,00 · Custo R$ 3,97
*2. Google / Oferta*
17 cadastros · Gasto R$ 91,00 · Custo R$ 5,35
*3. Google / Pesquisa*
33 cadastros · Gasto R$ 189,00 · Custo R$ 5,73
*4. Meta / Retorno*
16 cadastros · Gasto R$ 172,00 · Custo R$ 10,75

*Até 3 melhores anúncios*
*1. Meta / Descoberta / Interesses / Bastidores*
21 cadastros · Gasto R$ 82,00 · Custo R$ 3,90
*2. Meta / Descoberta / Interesses / Demonstração*
18 cadastros · Gasto R$ 73,00 · Custo R$ 4,06
*3. Google / Oferta / Produtos / Novidades*
17 cadastros · Gasto R$ 91,00 · Custo R$ 5,35

*O que piorou*
*Meta / Retorno*
Custo de R$ 5,44 para R$ 10,75 (+97,7%)
*Google / Pesquisa*
Custo de R$ 5,03 para R$ 5,73 (+13,9%)

*O que fazer nesta semana*
1. Conferir a programação e a forma de pagamento. Sem gasto ontem: “Google / Oferta”.
2. Revisar criativo e público de “Meta / Retorno”: R$ 10,75 por cadastro, 86% acima da média da conta (R$ 5,78).
3. Usar o anúncio “Meta / Descoberta / Interesses / Bastidores” (R$ 3,90 por cadastro) como base da próxima variação.
~~~

## mensal

`node relatorio.mjs --exemplo --modelo mensal`

~~~text
*Loja exemplo* | 31/01/2024 a 29/02/2024

*Resumo executivo*
O período registrou 450 cadastros com gasto de R$ 2.329,00. O custo por resultado ficou em R$ 5,18. Veredito: custo por resultado estável.

*Desempenho por canal e campanha*
_Por canal_
*Meta*
226 cadastros · Gasto R$ 1.086,00 · Custo R$ 4,81
Receita R$ 3.240,00 · Retorno 2,98x
*Google*
224 cadastros · Gasto R$ 1.243,00 · Custo R$ 5,55
Receita R$ 3.470,00 · Retorno 2,79x

_Por campanha_
*Meta / Descoberta*
154 cadastros · Gasto R$ 635,00 · Custo R$ 4,12
Receita R$ 2.130,00 · Retorno 3,35x
*Meta / Retorno*
72 cadastros · Gasto R$ 451,00 · Custo R$ 6,26
Receita R$ 1.110,00 · Retorno 2,46x
*Google / Pesquisa*
150 cadastros · Gasto R$ 810,00 · Custo R$ 5,40
Receita R$ 2.310,00 · Retorno 2,85x
*Google / Oferta*
74 cadastros · Gasto R$ 433,00 · Custo R$ 5,85
Receita R$ 1.160,00 · Retorno 2,68x

*Evolução por semana*
*31/01/2024 a 06/02/2024*
105 cadastros · Gasto R$ 522,00 · Custo R$ 4,97
*07/02/2024 a 13/02/2024*
107 cadastros · Gasto R$ 526,00 · Custo R$ 4,92
*14/02/2024 a 20/02/2024*
105 cadastros · Gasto R$ 525,00 · Custo R$ 5,00
*21/02/2024 a 27/02/2024*
103 cadastros · Gasto R$ 589,00 · Custo R$ 5,72
*28/02/2024 a 29/02/2024 (semana parcial: 2 dias)*
30 cadastros · Gasto R$ 167,00 · Custo R$ 5,57

*Criativos vencedores*
*1. Meta / Descoberta / Interesses / Demonstração*
76 cadastros · Gasto R$ 300,00 · Custo R$ 3,95
*2. Meta / Descoberta / Interesses / Bastidores*
78 cadastros · Gasto R$ 335,00 · Custo R$ 4,29
*3. Google / Pesquisa / Termos / Guia*
74 cadastros · Gasto R$ 390,00 · Custo R$ 5,27

*O que aprendemos*
Na comparação com o período anterior, custo por resultado estável.
O menor custo entre as campanhas avaliadas foi R$ 4,12 em Meta / Descoberta.
Referência: 01/01/2024 a 30/01/2024
Resultados: +0,4% · Gasto: +3,5% · Custo: +3,1%
Impressões: 202.500 · Cliques: 8.550
Taxa de clique: 4,22% · Custo por clique: R$ 0,27

*Recomendações*
1. Conferir a programação e a forma de pagamento. Sem gasto ontem: “Google / Oferta”.
2. Revisar criativo e público de “Meta / Retorno”: R$ 6,26 por cadastro, 21% acima da média da conta (R$ 5,18).
3. Usar o anúncio “Meta / Descoberta / Interesses / Demonstração” (R$ 3,95 por cadastro) como base da próxima variação.
~~~

## status

`node relatorio.mjs --exemplo --modelo status`

~~~text
*regular* · Loja exemplo
23/02/2024 a 29/02/2024: 105 cadastros · Gasto R$ 607,00 · Custo R$ 5,78

*excelente* · Loja por pedido exemplo
23/02/2024 a 29/02/2024: 51 pedidos · Gasto R$ 357,00 · Custo R$ 7,00
~~~

## saldo

`node relatorio.mjs --exemplo --modelo saldo`

~~~text
*Saldo | Loja exemplo* | 29/02/2024
Disponível: R$ 18,00
Dura menos de 1 dia
Recarga sugerida para 7 dias pelo ritmo recente: cerca de R$ 589,00 (estimativa).
Gasto de 23/02/2024 a 29/02/2024: R$ 607,00

Alerta de saldo. Confira a recarga.
~~~

## parada

`node relatorio.mjs --exemplo --modelo parada`

~~~text
*Veiculação | Loja exemplo*
Ontem (29/02/2024): R$ 78,00
Hoje até agora (01/03/2024): R$ 25,00
Gasto de 23/02/2024 a 29/02/2024: R$ 607,00

Há gasto hoje.
Campanhas sem gasto ontem:
Google / Oferta
Conferir a programação e o pagamento delas.
~~~

## pedidos

`node relatorio.mjs --exemplo --modelo pedidos --conta vitrine`

~~~text
*Loja por pedido exemplo* | 31/01/2024 a 29/02/2024

*Pedidos e receita*
212 pedidos · Receita: R$ 6.253,00
Gasto: R$ 1.530,00 · Ticket médio: R$ 29,50
Custo por pedido: R$ 7,22 · Retorno sobre mídia: 4,09x

*Por canal*
*Meta*: 107 pedidos
Receita R$ 3.103,00 · Gasto R$ 720,00 · Retorno 4,31x
Ticket médio R$ 29,00 · Custo por pedido R$ 6,73
*Google*: 105 pedidos
Receita R$ 3.150,00 · Gasto R$ 810,00 · Retorno 3,89x
Ticket médio R$ 30,00 · Custo por pedido R$ 7,71

*Próximo passo*
Manter como está e reavaliar em 08/03/2024.
~~~

## funil

`node relatorio.mjs --exemplo --modelo funil`

~~~text
*Loja exemplo* | 23/02/2024 a 29/02/2024

*Funil comercial*
Entrada: 7 chegaram · 2 na etapa
Avaliação: 5 chegaram · 1 na etapa · passagem 71,4%
Proposta: 4 chegaram · 4 na etapa · passagem 80%

*Onde trava*
Entrada para Avaliação (71,4% de passagem)

*Por origem*
*Google*: leads 4 · qualificados 3 · vendas 1
Gasto R$ 280,00 · Receita R$ 228,00 · Retorno 0,81x
Por qualificado R$ 93,33 · Por venda R$ 280,00
*Meta*: leads 3 · qualificados 2 · vendas 2
Gasto R$ 327,00 · Receita R$ 442,00 · Retorno 1,35x
Por qualificado R$ 163,50 · Por venda R$ 163,50

*Por campanha*
*Google / Oferta*: leads 2 · qualificados 2 · vendas 1
Gasto R$ 91,00 · Receita R$ 228,00 · Retorno 2,51x
Por qualificado R$ 45,50 · Por venda R$ 91,00
*Meta / Descoberta*: leads 2 · qualificados 1 · vendas 1
Gasto R$ 155,00 · Receita R$ 220,00 · Retorno 1,42x
Por qualificado R$ 155,00 · Por venda R$ 155,00
*Meta / Retorno*: leads 1 · qualificados 1 · vendas 1
Gasto R$ 172,00 · Receita R$ 222,00 · Retorno 1,29x
Por qualificado R$ 172,00 · Por venda R$ 172,00
*Google / Pesquisa*: leads 2 · qualificados 1 · vendas 0
Gasto R$ 189,00 · Receita R$ 0,00 · Retorno 0x
Por qualificado R$ 189,00 · Por venda sem dado
~~~

## qualificados

`node relatorio.mjs --exemplo --modelo qualificados`

~~~text
*Loja exemplo* | 23/02/2024 a 29/02/2024

*Qualificação*
Leads: 7 · Qualificados: 5 (71,4%)
Custo por qualificado: R$ 121,40

*Por origem*
*Google*: leads 4 · qualificados 3 · vendas 1
Gasto R$ 280,00 · Receita R$ 228,00 · Retorno 0,81x
Por qualificado R$ 93,33 · Por venda R$ 280,00
*Meta*: leads 3 · qualificados 2 · vendas 2
Gasto R$ 327,00 · Receita R$ 442,00 · Retorno 1,35x
Por qualificado R$ 163,50 · Por venda R$ 163,50

*Por campanha*
*Google / Oferta*: leads 2 · qualificados 2 · vendas 1
Gasto R$ 91,00 · Receita R$ 228,00 · Retorno 2,51x
Por qualificado R$ 45,50 · Por venda R$ 91,00
*Meta / Descoberta*: leads 2 · qualificados 1 · vendas 1
Gasto R$ 155,00 · Receita R$ 220,00 · Retorno 1,42x
Por qualificado R$ 155,00 · Por venda R$ 155,00
*Meta / Retorno*: leads 1 · qualificados 1 · vendas 1
Gasto R$ 172,00 · Receita R$ 222,00 · Retorno 1,29x
Por qualificado R$ 172,00 · Por venda R$ 172,00
*Google / Pesquisa*: leads 2 · qualificados 1 · vendas 0
Gasto R$ 189,00 · Receita R$ 0,00 · Retorno 0x
Por qualificado R$ 189,00 · Por venda sem dado
~~~

## vendas

`node relatorio.mjs --exemplo --modelo vendas`

~~~text
*Loja exemplo* | 23/02/2024 a 29/02/2024

*Vendas e retorno*
Gasto: R$ 607,00 · Vendas: 3 (42,9%)
Custo por venda: R$ 202,33
Receita ganha: R$ 670,00 · Retorno sobre mídia: 1,1x

*Por origem*
*Google*: leads 4 · qualificados 3 · vendas 1
Gasto R$ 280,00 · Receita R$ 228,00 · Retorno 0,81x
Por qualificado R$ 93,33 · Por venda R$ 280,00
*Meta*: leads 3 · qualificados 2 · vendas 2
Gasto R$ 327,00 · Receita R$ 442,00 · Retorno 1,35x
Por qualificado R$ 163,50 · Por venda R$ 163,50

*Por campanha*
*Google / Oferta*: leads 2 · qualificados 2 · vendas 1
Gasto R$ 91,00 · Receita R$ 228,00 · Retorno 2,51x
Por qualificado R$ 45,50 · Por venda R$ 91,00
*Meta / Descoberta*: leads 2 · qualificados 1 · vendas 1
Gasto R$ 155,00 · Receita R$ 220,00 · Retorno 1,42x
Por qualificado R$ 155,00 · Por venda R$ 155,00
*Meta / Retorno*: leads 1 · qualificados 1 · vendas 1
Gasto R$ 172,00 · Receita R$ 222,00 · Retorno 1,29x
Por qualificado R$ 172,00 · Por venda R$ 172,00
*Google / Pesquisa*: leads 2 · qualificados 1 · vendas 0
Gasto R$ 189,00 · Receita R$ 0,00 · Retorno 0x
Por qualificado R$ 189,00 · Por venda sem dado
~~~

## resposta

`node relatorio.mjs --exemplo --modelo resposta`

~~~text
*Loja exemplo* | 23/02/2024 a 29/02/2024

*Primeira resposta*
Até 5 min: 3 (42,9%)
Mais de 5 min até 1 h: 2 (28,6%)
Mais de 1 h: 1 (14,3%)
Sem resposta: 1 (14,3%)
Tempo médio de resposta: 28 min
~~~

## perdas

`node relatorio.mjs --exemplo --modelo perdas`

~~~text
*Loja exemplo* | 23/02/2024 a 29/02/2024

*Perdas por motivo*
Prazo: 1 (50%)
Orçamento: 1 (50%)
~~~

## comercial

`node relatorio.mjs --exemplo --modelo comercial`

~~~text
*Loja exemplo* | 31/01/2024 a 29/02/2024

*Funil comercial*
Entrada: 30 chegaram · 7 na etapa
Avaliação: 23 chegaram · 5 na etapa · passagem 76,7%
Proposta: 18 chegaram · 18 na etapa · passagem 78,3%

*Onde trava*
Entrada para Avaliação (76,7% de passagem)

*Qualificação*
Leads: 30 · Qualificados: 23 (76,7%)
Custo por qualificado: R$ 101,26

*Vendas e retorno*
Gasto: R$ 2.329,00 · Vendas: 13 (43,3%)
Custo por venda: R$ 179,15
Receita ganha: R$ 2.600,00 · Retorno sobre mídia: 1,12x

*Por origem*
*Meta*: leads 15 · qualificados 12 · vendas 7
Gasto R$ 1.086,00 · Receita R$ 1.408,00 · Retorno 1,3x
Por qualificado R$ 90,50 · Por venda R$ 155,14
*Google*: leads 15 · qualificados 11 · vendas 6
Gasto R$ 1.243,00 · Receita R$ 1.192,00 · Retorno 0,96x
Por qualificado R$ 113,00 · Por venda R$ 207,17

*Por campanha*
*Meta / Descoberta*: leads 10 · qualificados 7 · vendas 5
Gasto R$ 635,00 · Receita R$ 1.000,00 · Retorno 1,57x
Por qualificado R$ 90,71 · Por venda R$ 127,00
*Meta / Retorno*: leads 5 · qualificados 5 · vendas 2
Gasto R$ 451,00 · Receita R$ 408,00 · Retorno 0,9x
Por qualificado R$ 90,20 · Por venda R$ 225,50
*Google / Pesquisa*: leads 10 · qualificados 6 · vendas 3
Gasto R$ 810,00 · Receita R$ 592,00 · Retorno 0,73x
Por qualificado R$ 135,00 · Por venda R$ 270,00
*Google / Oferta*: leads 5 · qualificados 5 · vendas 3
Gasto R$ 433,00 · Receita R$ 600,00 · Retorno 1,39x
Por qualificado R$ 86,60 · Por venda R$ 144,33

*Primeira resposta*
Até 5 min: 12 (40%)
Mais de 5 min até 1 h: 10 (33,3%)
Mais de 1 h: 4 (13,3%)
Sem resposta: 4 (13,3%)
Tempo médio de resposta: 28 min

*Perdas por motivo*
Orçamento: 5 (55,6%)
Prazo: 4 (44,4%)

*Ações*
1. Revise os negócios na passagem de Entrada para Avaliação.
2. Confira a fila de leads sem resposta e atribua um responsável.
3. Revise as perdas da categoria “Orçamento” com a equipe.
~~~
