# instrumentalista-relatorios-de-trafego

Relatórios de mídia, vendas e pedidos em português para revisar no terminal e enviar pelo WhatsApp. Usa Node.js 18 ou superior e a biblioteca padrão. Licença MIT. Funciona sozinho e junto do [instrumentalista-trafego-meta-google](https://github.com/viniciuscamp0s/instrumentalista-trafego-meta-google).

## Primeira prévia

Abra a pasta no Claude Code ou Codex e use o [roteiro de instalação](INSTALAR.md). Para começar com arquivos fictícios, rode na raiz do projeto

```sh
node relatorio.mjs --exemplo
node relatorio.mjs --exemplo --modelo semanal
node relatorio.mjs --exemplo --modelo mensal
node relatorio.mjs --exemplo --modelo comercial
node relatorio.mjs --exemplo --modelo pedidos --conta vitrine
node relatorio.mjs --exemplo --modelo status
```

Veja os [textos completos na galeria](docs/galeria.md). O exemplo fecha em 29/02/2024. A loja tem 60 dias fechados, entrega normal no último dia com uma campanha parada, uma linha de controle por anúncio no dia em curso, dois canais, quatro campanhas, seis anúncios e 60 negócios fictícios. A conta vitrine mostra uma loja que vende por pedido. A data fixa permite repetir os cálculos.

| Modelo | Conteúdo | Dias |
|---|---|---:|
| diario | Ontem, média dos sete dias anteriores, canais, campanhas, melhor anúncio, parada e próximo passo (ou "Sem entrega ontem") | 1 |
| semanal | Variações, ranking, até três anúncios, altas de custo e até três ações | 7 |
| mensal | Resumo executivo, tabela, semanas, criativos e recomendações | 30 |
| status | Uma linha por conta em ordem de prioridade, com classe de sete dias | 7 |
| saldo | Quantos dias o saldo dura, recarga sugerida para sete dias e alerta | 7 |
| parada | Ontem, parcial de hoje e verificação operacional | 7 |
| funil | Etapas, passagem, menor taxa e cruzamento com o gasto | 7 |
| qualificados | Volume, taxa e custo por qualificado, por origem e campanha | 7 |
| vendas | Custo por venda, receita ganha e retorno sobre a mídia | 7 |
| resposta | Tempo até a primeira resposta em faixas | 7 |
| perdas | Quantidade e participação por motivo | 7 |
| comercial | Funil, qualificação, vendas, resposta, perdas e até três ações | 30 |
| pedidos | Pedidos, receita, ticket médio, custo e retorno por canal | 30 |

## Usar com suas contas

Copie `exemplos/config.json` para `config.local.json` na raiz. Escolha as contas, defina fuso, moeda e resultado e coloque os arquivos privados em `dados-locais/`. Guarde as credenciais no ambiente do processo. O Git ignora a configuração local e os dados locais. Revise a pasta antes de compartilhá-la.

```sh
node relatorio.mjs --conta loja --modelo mensal --periodo 28
```

O período termina ontem no fuso da conta. Cada comparação usa os dias fechados anteriores. O diário sempre destaca ontem e o status considera os últimos sete dias. A prévia consulta as fontes configuradas e imprime o texto. CSV, exportação Google e JSON do CRM funcionam offline. Meta e Open CRM usam GET. O Google direto usa POST de consulta com GAQL fixa em `searchStream`. Confira na documentação oficial a versão e a compatibilidade da consulta antes de habilitar o acesso.

O envio exige `--enviar` e um destino autorizado na conta. O consolidado exige `destinoStatus` na raiz da configuração. O modo `--exemplo` bloqueia o envio. Consulte os guias de [mídia, análise e destinos](docs/personalizar.md), [CRM e funil](docs/ligar-um-crm.md), [agendamento](docs/agendar.md) e [erros corrigidos](docs/erros-que-ja-corrigimos.md).

## Conferência local

```sh
node ferramentas/galeria.mjs
node --test
node ferramentas/varredura.mjs
```

A galeria usa a própria linha de comando com dados fictícios. O teste compara cada caractere com o arquivo publicado. Os testes de HTTP usam respostas simuladas. A varredura examina arquivos públicos listados pelo Git e os termos particulares configurados localmente.
