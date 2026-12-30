# Erros que já corrigimos

| Sintoma | Causa | Regra | Como a ferramenta impede |
|---|---|---|---|
| Resultado dobra apesar do mesmo volume | Evento registrado em duas coleções e em dois nomes | Conte uma ocorrência por família | metaLinha prioriza o indicador declarado e usa o máximo entre aliases na falta dele |
| Gasto positivo e custo impossível | Divisão por zero ou ação ausente tratada como zero | Preserve a ausência e investigue a medição | razao exige base positiva e a soma exige o campo em cada linha |
| Mensagens viram cadastros após trocar o objetivo | A conversão da campanha anterior continuou fixa | Declare a métrica por conta e investigue mudanças | resumo exige um dos três tipos, preserva o nome no texto e mantém as colunas separadas |
| Engajamento melhora o custo de aquisição | Clique ou visualização entrou no resultado | Conte apenas a ação de negócio escolhida | A lista fechada de resultados exclui tráfego. A importação Google exige uma ação declarada |
| Comparativo piora no começo do dia | Inclusão de hoje ou mudança de fuso | Compare dias completos no fuso da conta | periodo recua a partir da data civil local e monta janelas consecutivas de mesmo tamanho |
| Uma conta ativa recebe aviso de parada | A análise olhou apenas ontem ou presumiu zero por ausência | Confira hoje e a cobertura semanal | gerar exige sete dias e dois zeros explícitos para detectar interrupção recente |
| Uma pausa programada vira cobrança indevida | Gasto parado foi interpretado como falha financeira certa | Investigue antes de atribuir causa | O texto pede conferência de pagamento e programação e aceita um próximo passo por conta |
| Uma conta bloqueada recebe avaliação de desempenho | O custo ganhou prioridade sobre o estado operacional | Verifique bloqueio antes do custo | classe trata os estados de bloqueio primeiro |
| Custo no limite muda de classe | Ponto flutuante ou régua única para todas as contas | Compare centavos e configure as duas faixas | classe arredonda antes de comparar, verifica a ordem dos tetos e exige a régua da conta |
| Um primeiro gasto já parece crítico | Campanha ainda sem volume | Com zero confirmado, espere o gasto superar a faixa regular | classe compara o gasto com o limite configurado |
| O cartão de reserva cobre a conta e chega pedido de recarga | Saldo baixo foi usado isoladamente | Verifique cobrança, atividade e parada | saldo exige pré-pagamento, estado ativo e limite. O híbrido em operação fica fora do aviso |
| Autonomia absurda | Média quase nula ou semana incompleta | Calcule apenas com base suficiente | saldo ignora média de até 0,50 e gerar confere os sete dias |
| O custo por venda parece baixo | Valor em centavos ou todos os negócios contados como ganhos | Uniformize moeda e estágio | Open CRM divide o campo em centavos por cem e comercial filtra os ganhos |
| Tempo de resposta artificialmente bom | Pendência virou zero minuto | Calcule só para respostas registradas | O modelo mostra a cobertura e a média do subconjunto |
| Total parcial divulgado como final | Segunda página falhou ou estourou o limite | Interrompa o relatório incompleto | Os conectores paginados falham ao exceder limites e exigem o formato esperado |
| Uma chave foi enviada para outro host | Redirecionamento ou URL fornecida pela resposta | Fixe a origem HTTPS e recuse redirecionamento | O CRM gera a página localmente e a Meta valida a origem e o caminho de cada página |
| Falha de credencial confundida com bloqueio | Resposta de erro entrou como conta sem gasto | Interrompa a leitura e confira a chave no ambiente | Falta de acesso ou erro HTTP cancela a execução com saída resumida |
| Prévia foi para o público errado | Destino recebido por parâmetro ou compartilhado entre contas | Envie só para o destino configurado e autorizado | A CLI recusa opções desconhecidas, exige --enviar e isola o consolidado |
| Mensagem em dobro após falha ambígua | Repetição automática sem confirmação | Confira o histórico antes de repetir | Uma execução tenta um único POST. Evolution exige key.id. Cada nova execução é independente |
| Grupo ficou sem mensagem | Identificador antigo ou resposta vazia | Normalize o sufixo e confira confirmação | O conector troca o sufixo do grupo e falha sem identificador da mensagem |
| O ensaio chamou um destino real | A simulação usou a configuração ativa | Separe os dados fictícios e o envio | --exemplo escolhe a configuração local de demonstração e recusa --enviar |
| Relatório repetido ou antigo após importar agenda | Fluxo duplicado ou versão inativa | Verifique agenda, versão e histórico | O workflow de exemplo começa inativo, com uma agenda e uma prévia. O operador confere duplicatas no agendador |
| O investimento aparece em dobro | A exportação traz total e detalhamento juntos | Escolha uma medida por ramo e dia | O resumo usa o pai e reserva os filhos para detalhes |
| A comparação diária inclui o próprio dia avaliado | A média terminava ontem | Separe ontem dos sete dias anteriores | O cálculo recua um dia antes de montar a referência |
| Um criativo com volume muito baixo domina o ranking | A classificação aceitava qualquer custo | Defina a amostra da conta | O filtro exige amostraMinima e custo calculável |
| Um grupo parece rentável com gasto de outro canal | Campanhas homônimas foram unidas | Cruze canal e campanha | O cálculo associa o par e mantém o gasto desconhecido sem dado |
| O atendimento parece imediato sem registro de tempo | O campo ausente virou zero | Diferencie campo ausente, resposta pendente e resposta imediata | A leitura distingue ausência, null e zero antes de classificar |
| Negócios somem no fim da lista | Paginação incompleta ou repetida | Exija confirmação até a última página | O preset verifica tem_mais, página, IDs repetidos e limite de leitura |
| Um negócio entra no dia errado | Corte do horário em UTC | Use o fuso da conta | O conector localiza criado_em antes de filtrar |
| Um valor confidencial aparece na falha | Mensagem bruta da biblioteca | Exiba o campo e a ação segura | A CLI permite mensagens controladas e descarta corpo e caminho |
| O exemplo diverge do terminal | Texto da galeria editado manualmente | Gere pela mesma função da CLI | O teste compara a galeria com as prévias locais |
| O primeiro diário sai vazio, com -100% em tudo | Dia sem gasto tratado como comparação comum | Diga que não houve entrega e o que conferir | O diário troca os percentuais por "Sem entrega ontem" |
| A recomendação é sempre a mesma frase | Um texto fixo cobria todos os casos | A ação cita a campanha e os números | As regras de próximo passo escolhem por parada, custo e anúncio |
| Tabela ilegível no celular | Muitas colunas em uma linha | Blocos curtos com rótulos | Listas em duas ou três linhas por item |

Na análise, confira primeiro se houve resultado e se a medição está íntegra. Depois compare o custo e a receita com a meta, a estabilidade da entrega e por fim a eficiência dos cliques. Confira amostra, sazonalidade e mudanças de objetivo antes de propor uma ação. O programa restringe as fontes à leitura.
