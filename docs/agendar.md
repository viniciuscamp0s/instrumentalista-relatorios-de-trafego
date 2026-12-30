# Agendar

Execute a partir da raiz com o mesmo usuário que tem acesso às exportações e às variáveis de ambiente. Acerte o fuso da agenda e da conta e confirme a atualização das fontes. Os exemplos geram uma prévia. Para entregar, valide o texto, a conta e o destino e então acrescente --enviar ao comando real. Reserve um horário por conta e modelo. Evite sobreposição de tarefas e guarde a saída em local privado.

## Cron

Exemplo de segunda a sexta às 8h no relógio do agendador. Adapte o diretório e confira o executável Node no PATH do serviço.

```cron
0 8 * * 1-5 cd /opt/relatorios && node relatorio.mjs --modelo diario --conta loja
```

## Agendador do Windows

Crie uma tarefa básica, marque os dias úteis e informe 08h. Em Iniciar um programa, selecione o executável do Node. Em Argumentos, use `relatorio.mjs --modelo diario --conta loja`. Em Iniciar em, informe a raiz do projeto. Escolha ignorar novas instâncias se a tarefa ainda estiver rodando. Teste manualmente e confira o código de saída, zero para sucesso.

## N8N

Importe [o exemplo inativo](workflow-n8n.json) em uma instalação que permita comando local. Confira na documentação oficial os tipos e versões dos nós e a disponibilidade da execução no seu ambiente. O trabalhador precisa de Node e acesso à pasta montada. Confira o fuso, o horário e o caminho no nó de comando. Execute manualmente com --exemplo. Troque pelo comando da conta, revise a prévia, restrinja o histórico de execução e só então habilite a agenda.

Ao editar, confira o identificador do fluxo instalado, a versão ativa e a última saída. Atualize a mesma agenda e desative cópias antigas. Evite repetição automática de uma entrega sem confirmação. Se a execução falhar, confira a origem e o histórico do destino antes de reenviar.
