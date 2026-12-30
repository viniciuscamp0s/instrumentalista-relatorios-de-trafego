# Ligar um CRM

Defina uma linha por negócio único. Combine a mesma moeda, fuso e público da mídia. O filtro usa `dia` em AAAA-MM-DD. Ao escolher criação, o relatório mostra a situação atual do grupo criado no período. Ao escolher fechamento, a leitura muda. Registre a escolha com a equipe. O gasto é o da janela, e a receita ganha pode incluir resultados de outros canais se a lista vier sem filtro.

Para testar localmente, use `{"tipo":"json","arquivo":"exemplos/negocios.json"}` no campo `crm` da conta. Use as chaves do exemplo. Cada negócio tem etapa e origem. O status aceita aberto, ganho ou perdido. Valor vem em unidades monetárias. Qualificação é booleana. Informe respostaMin em minutos corridos até a primeira resposta, inclusive zero para resposta imediata. Use null para um negócio ainda sem resposta. Omita o campo quando a informação estiver indisponível. Use categorias de motivo sem texto pessoal.

## API genérica

Exemplo de contrato fictício. Coloque o objeto abaixo em `crm` e adapte a uma rota de leitura autorizada.

```json
{
  "tipo": "generico",
  "url": "https://crm.example.org/lista",
  "ambiente": "CRM_LEITURA",
  "cabecalho": "Authorization",
  "prefixo": "Bearer ",
  "lista": "dados.itens",
  "pagina": "pagina",
  "mais": "dados.continua",
  "maxPaginas": 20,
  "maxBytes": 500000,
  "tempoMs": 8000,
  "campos": {
    "dia": "entrada",
    "etapa": "fase.nome",
    "origem": "canal",
    "campanha": "campanha",
    "status": "situacao",
    "valor": "total",
    "qualificado": "aprovado",
    "respostaMin": "atendimento.minutos",
    "motivo": "categoria"
  }
}
```

Use caminhos separados por ponto, relativos a cada registro. Para uma lista na raiz, omita lista. A paginação numérica começa em 1 e exige um indicador booleano. Quando o serviço garantir uma única página, remova pagina e mais e declare `"paginaUnica": true`. A URL fixa usa HTTPS, sem usuário ou senha. Redirecionamentos são bloqueados. Cada página tem teto de 2 MB e 15 segundos, com até 100 páginas. Excesso ou falha cancela o relatório. Para cursores, datas com horário, campos calculados ou outros formatos, confira a documentação oficial e normalize uma exportação JSON.

## Open CRM

Copie o objeto de [exemplos/open-crm.json](../exemplos/open-crm.json) para `crm` na conta. Troque `url` pela raiz HTTPS da instalação e `ambiente` pelo nome da variável que guarda a chave do membro autorizado. A conta fornece o fuso. O conector usa Authorization Bearer e três leituras da API v1.

| Rota GET | Dados lidos | Resultado |
|---|---|---|
| /api/v1/funis | data, nome, etapas com id, nome e posicao | Identifica o funil, ordena as etapas e associa cada etapa_id ao nome |
| /api/v1/contatos | data.itens com id e origem | Liga contato_id à origem sem imprimir os dados pessoais do contato |
| /api/v1/negocios | data.itens com id, criado_em, etapa_id, contato_id, valor_centavos, status e motivo_perda | Converte a criação para o dia da conta e divide o valor por 100 |

Contatos e negócios começam em pagina=1 e avançam enquanto data.tem_mais for verdadeiro. O conector exige páginas completas e IDs únicos por recurso. A API traz 25 itens por página e limita a 120 pedidos por minuto por chave: bases acima de uns 2.900 registros entre contatos e negócios estouram o limite (erro HTTP 429) e pedem a exportação em JSON. O limite padrão é 100 páginas por lista, 2 MB e 15 segundos por requisição. Falta de permissão, erro HTTP, resposta inesperada ou paginação interrompida cancela a leitura. O conector antigo com lista e mais explícitos mantém o mapeamento personalizado. Use o preset novo para obter os três recursos.

A API v1 consultada mostra a etapa atual. O mapeamento padrão deixa qualificação, campanha e tempo até a primeira resposta sem dado. O campo genérico campos pode variar entre instalações. Para enriquecer a análise, prepare o JSON local ou o mapeamento genérico com os campos verificados na sua instalação. Confira na documentação oficial e com a equipe a disponibilidade desses campos. Use motivos categóricos e revise a origem antes de compartilhar o relatório.

## Conferência do comercial

- A conta pode declarar `"etapas":["Entrada","Avaliação","Proposta"]` na ordem real. Com Open CRM, a ordem vem de cada funil. A passagem estima quantos atingiram a etapa atual ou uma posterior divididos pelos que chegaram à anterior. É uma fotografia do grupo criado na janela. Saltos, retornos e mudanças de ordem exigem conferir o histórico. Sem ordem ou com etapa desconhecida, o texto mostra a distribuição e omite a conclusão de passagem.
- O ponto de menor passagem exige uma base de pelo menos amostraMinima e queda de pelo menos variacaoMinima. As ações seguem a ordem de menor passagem, proporção sem resposta e motivo frequente de perda. O modelo comercial termina em até três ações. Compare com as notas da equipe antes de testar uma hipótese.
- A origem do CRM corresponde a canal da mídia. Campanha usa o par origem e campanha com grafia idêntica. Padronize, por exemplo, Meta e Google em ambos os arquivos. Nomes repetidos no mesmo canal ficam unidos nesse cruzamento. Somente grupos correspondentes recebem custos. Os totais globais consideram todos os negócios da janela, incluindo origens orgânicas presentes no arquivo.
- Leads são negócios únicos. Qualificado exige qualificado booleano. Vendas contam status ganho. A receita soma valor dos ganhos. Os custos dividem o gasto pelos qualificados e pelas vendas. O retorno divide receita ganha pelo gasto. Uma situação desconhecida deixa as vendas e a receita sem dado. Um valor ausente em uma venda impede totalizar receita. Uma base zero impede calcular a razão.
- A primeira resposta usa até 5 minutos inclusive, acima de 5 até 60 inclusive, acima de 60 e sem resposta explícita. A média inclui só tempos observados. O percentual de cada motivo usa o total de perdas do período. Cada negócio perdido sem motivo entra em sem dado.
