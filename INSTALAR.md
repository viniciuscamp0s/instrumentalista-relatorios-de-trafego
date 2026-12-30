# Instalar instrumentalista-relatorios-de-trafego

Abra a pasta do projeto no Claude Code ou Codex. O projeto irmão é [instrumentalista-trafego-meta-google](https://github.com/viniciuscamp0s/instrumentalista-trafego-meta-google). O gerador requer Node.js 18 ou superior e usa módulos nativos. Cole o roteiro abaixo.

```text
Configure instrumentalista-relatorios-de-trafego comigo em português. Leia README, docs/personalizar.md, docs/ligar-um-crm.md e docs/agendar.md. Confira a versão do Node e rode node relatorio.mjs --exemplo --modelo semanal. Compare a prévia com docs/galeria.md.

Faça uma pergunta por vez e registre as escolhas. Pergunte quais contas estão autorizadas, apelido, nome de exibição, fuso, moeda e um resultado por conta (conversa, cadastro ou compra). Confirme janela de atribuição e mudanças de objetivo. Pergunte pelo custo excelente e regular, amostra mínima e variação relevante. Confirme a cobrança, situação, saldo disponível, autonomia mínima e ação para uma parada. Deixe campos opcionais desconhecidos em branco.

Pergunte se a mídia vem de CSV, Meta, Google local ou Google direto. Confirme a presença de todos os dias, inclusive zeros verificados, canal, campanha, conjunto e anúncio. Para Google direto peça a versão, o cliente autorizado, a conversão medida e os nomes das variáveis de acesso, desenvolvedor e, se aplicável, gerente. Valide a compatibilidade na documentação oficial. Para pedidos, confirme quantidade e receita dos pedidos na mesma moeda.

Pergunte se uso CRM. Confirme a data de entrada, a ordem das etapas, a origem, o nome de campanha, a qualificação, a situação, o valor, a primeira resposta e os motivos de perda. Para Open CRM use exemplos/open-crm.json, pergunte endereço e nome da variável de leitura. Explique os campos que exigem exportação complementar. Para o genérico peça uma estrutura fictícia e valide a paginação. Combine como alinhar os nomes de origem e campanha com a mídia.

Pergunte quais relatórios, períodos, destinatários autorizados, destino interno do consolidado, fuso, horários e dias de pausa. Peça apenas nomes de variáveis de ambiente. Oriente a definir as chaves em particular no ambiente do processo. Nunca abra arquivos de credenciais nem registre valores de acesso na conversa.

Crie config.local.json na raiz a partir de exemplos/config.json só com as contas confirmadas. Preserve ajustes locais existentes. Use dados-locais/ para arquivos privados. Rode node --test e as prévias fictícias. Mostre o comando de prévia real e aguarde minha autorização para acessar fontes externas. Confira comigo um dia na origem, a moeda, o evento e o destinatário. Termine com as pendências e a agenda sugerida. Deixe o envio e o agendamento desativados.
```
