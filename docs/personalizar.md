# Personalizar os relatórios

Cada chave de `contas` é um apelido aceito em `--conta`. Use um apelido por conta, moeda e objetivo. Exemplo mínimo de config.local.json para uma exportação diária.

```json
{
  "contas": {
    "loja": {
      "nome": "Loja exemplo",
      "fuso": "America/Sao_Paulo",
      "moeda": "BRL",
      "resultado": "cadastro",
      "fonte": {"tipo": "csv", "arquivo": "dados-locais/midia.csv"}
    }
  }
}
```

Escolha conversa, cadastro ou compra. O campo determina o divisor do custo. Uma conta com dois objetivos deve ter séries separadas por objetivo. Compare a mesma ação, com a mesma janela de atribuição e moeda. Se o objetivo mudou, ajuste o período para comparar campanhas equivalentes.

## Entradas de mídia

- CSV em UTF-8, vírgula ou ponto e vírgula, uma linha por dia e unidade de mídia. Use o cabeçalho de exemplos/midia.csv. Dinheiro em unidades monetárias, sem milhar. Use aspas para decimais com vírgula se o separador também for vírgula. Preencha explicitamente os dias sem veiculação com gasto zero se a origem confirmar. Confira o nível de cada linha como descrito abaixo.
- Google Ads em leitura local. Use `{"tipo":"google","arquivo":"dados-locais/google.json","conversao":"compra"}`. Prepare uma lista diária com os mesmos nomes do CSV. Declare qual ação representa conversoes. Exporte apenas uma ação para essa coluna. Confira na documentação oficial como extrair o relatório por dia e converter a moeda da sua versão.
- Meta em leitura. Use `{"tipo":"meta","url":"https://midia.example.org/insights","ambiente":"MIDIA_LEITURA"}`. Substitua a URL fictícia pela URL HTTPS completa de leitura dos insights da conta autorizada, incluindo versão e conta, sem parâmetros. Use uma chave de leitura em MIDIA_LEITURA. Confira na documentação oficial a versão em uso, as permissões, campos e o fuso da conta. A consulta diária por anúncio cobre as duas janelas e o dia em curso. Cada linha usa o indicador declarado para o tipo correspondente. Para eventos repetidos entre ações, conversões e aliases, vale o maior da mesma família. Tráfego e curtidas ficam fora. Se faltar a métrica, a saída conserva a lacuna. Para receita, use uma exportação com o valor atribuído.

Use sempre o mesmo fuso no arquivo e na conta. Datas em AAAA-MM-DD. Um período de 1 a 366 dias termina ontem no fuso escolhido. Compare com os mesmos dias imediatamente anteriores. O modelo mensal usa 30 dias corridos. Ajuste com `--periodo`. A falta de um dia invalida os totais da janela. Confira a cobertura da série antes de interpretar variações. Um campo ausente numa linha invalida a soma dessa métrica. Falta de base para o percentual aparece como sem dado.

## Detalhe e cobertura

Em CSV e Google local, preencha dia, canal, campanha, conjunto e anuncio conforme a abertura disponível. As chaves campanhaId, conjuntoId e anuncioId ajudam a distinguir homônimos. Mantenha os mesmos identificadores e o mesmo canal entre níveis. Uma linha de campanha no mesmo dia e canal representa o total da campanha. Seus conjuntos e anúncios ficam disponíveis para detalhe. O mesmo vale para canal e conjunto. Registros distintos no mesmo nível somam. Remova cópias repetidas antes da importação.

Use as colunas gasto, impressoes, cliques, conversas, cadastros, pedidos e receita. Pedidos precisa de pedidos e receita na moeda da conta. O ticket divide a receita pelos pedidos. ROAS divide receita pelo gasto. As métricas indisponíveis aparecem como sem dado. Em exportações com lacunas, confirme os dias e as dimensões na origem. Um anúncio ausente num dia pode estar fora do recorte. Um alerta de parada requer gasto zero explícito.

Amostra mínima vale por grupo avaliado. Configure `amostraMinima` como quantidade inteira de resultados e `variacaoMinima` como fração de mudança de custo. Os padrões são 1 e 0,10. Ajuste os dois à operação. A comparação usa centavos, com custos ponderados pelo volume. A variação divide a diferença pela base positiva. Ranking por menor custo, desempate por maior volume. A média diária de volume e gasto usa os sete dias anteriores a ontem. O custo de referência divide o gasto total desses dias pelos resultados totais. A evolução mensal forma blocos de até sete dias a partir do início. O consolidado prioriza bloqueio, parada recente, parada, classe crítica, falta de dados, regular e excelente.

## Próximo passo

Diário, semanal, mensal e pedidos montam as ações por regra, na ordem: campanha sem gasto ontem depois de veicular; campanha com custo acima da média da conta em pelo menos `custoAcimaDaMedia` (padrão 0,20) e com `amostraMinima` resultados; campanha que gastou acima dessa faixa sem resultado; anúncio mais barato que a média na mesma proporção, como base da próxima variação. Sem nada disso, o texto manda manter e reavaliar em `reavaliarEmDias` (padrão 7). O diário mostra só a primeira ação, lendo custo e anúncio nos últimos sete dias. Os demais mostram até três. São pontos de conferência, sem afirmar causa.

## Google Ads direto

Mantenha arquivo na fonte para ler a exportação local. Para consulta direta, use a estrutura abaixo como campo fonte e substitua os marcadores na configuração privada.

```json
{
  "tipo": "google",
  "versao": "VERSAO_DA_CONTA",
  "cliente": "DIGITOS_DO_CLIENTE",
  "conversao": "cadastro",
  "ambiente": "GOOGLE_ACESSO",
  "desenvolvedorAmbiente": "GOOGLE_DESENVOLVEDOR",
  "gerenteAmbiente": "GOOGLE_GERENTE"
}
```

Informe a versão no formato v seguido de dígitos. Use o cliente autorizado sem separadores. Forneça no ambiente do processo o acesso OAuth válido e a chave de desenvolvedor. Remova gerenteAmbiente se a leitura for direta pelo cliente. Se usar gerente, a variável guarda os dígitos do cliente gerente. Prepare a renovação do acesso no seu ambiente antes de agendar. O gerador consome as variáveis a cada execução.

A implementação usa POST de leitura no host fixo do Google Ads, rota searchStream, com consulta GAQL definida em src/fontes/google.mjs. A consulta agrega metrics.conversions no nível de anúncio e converte costMicros em moeda dividindo por um milhão. Confirme que as conversões incluídas correspondem a um objetivo. Para vários objetivos ou inventário sem detalhamento por anúncio, use uma exportação local segmentada e valide a cobertura com o painel. Confira na documentação oficial a versão, as permissões, os cabeçalhos, os campos compatíveis e o formato da resposta REST. O teste offline simula o contrato.

## Saúde, saldo e parada

A classe considera sete dias fechados e compara o custo arredondado a centavos com `excelenteAte` e `regularAte` inclusivos. Acima da segunda faixa, a classe é crítica. Com gasto positivo e zero resultados confirmados, a classe só fica crítica se o gasto superar o segundo teto. Escolha os limites com base na margem e no objetivo. Sem faixas, a avaliação de desempenho fica sem dado.

Preencha manualmente na conta o `status` numérico da Meta, `saldo` disponível na moeda da conta, `prePago`, `limiteDias` e, se houver cartão de reserva, `cobranca` igual a hibrido. Atualize antes da execução. O status 1 habilita aviso, 2, 3, 100 e 101 indicam bloqueio. Para saldo, use o crédito exibido na fonte de pagamento. Se usar o campo balance em centavos, divida por 100 uma vez. A previsão divide o saldo pelo gasto médio de sete dias completos, arredondando os dias para baixo. Exige pré-pagamento e média acima de 0,50. A cobrança híbrida só alerta com parada recente.

A parada recente exige gasto na semana, zero ontem e zero hoje. Hoje participa apenas da checagem operacional. A falta da linha de hoje deixa a parada incerta. Defina `proximoPasso` com uma ação combinada com o responsável. Ele substitui o texto padrão quando há conta ou campanha parada. A autonomia sai como "Dura cerca de N dias", com a recarga estimada para sete dias pelo ritmo recente. O modelo de saldo ou parada sempre mostra a avaliação quando solicitado. Agende para revisão interna se quiser selecionar manualmente os alertas.

## Texto e envio

Edite os arquivos de modelos mantendo as chaves duplas. Use, por exemplo, `{{nome}}`, `{{inicio}}`, `{{fim}}`, `{{tipo}}`, `{{total}}`, `{{gasto}}` e `{{custo}}`. Consulte os campos em src/gerar.mjs. Rode o exemplo após cada edição. A substituição aceita só variáveis conhecidas.

Inclua um dos objetos a seguir em `destino` dentro da conta. Para o status consolidado, use `destinoStatus` no mesmo nível de contas e escolha um canal interno autorizado.

```json
{"tipo":"webhook","url":"https://saida.example.org/relatorios","ambiente":"ENVIO_CHAVE"}
```

O contrato local do webhook é POST com JSON contendo texto, Authorization Bearer e resposta JSON de sucesso ou corpo vazio. Confira na documentação oficial do receptor.

```json
{"tipo":"evolution","url":"https://saida.example.org","instancia":"demo","numero":"DESTINO","ambiente":"ENVIO_CHAVE"}
```

Para Evolution, informe os dígitos ou o identificador do grupo autorizado. O sufixo -group vira @g.us. A requisição usa apikey e requer key.id como confirmação. Valide o destino com uma prévia e uma conta de teste. Um envio manual explícito usa `node relatorio.mjs --conta loja --modelo semanal --enviar`. Confira o histórico de entrega antes de repetir uma execução interrompida.
