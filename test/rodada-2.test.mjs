import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { executar, modelos } from '../relatorio.mjs'
import { resumo } from '../src/nucleo.mjs'
import { csv } from '../src/fontes/csv.mjs'
import { metaLinha } from '../src/fontes/meta.mjs'
import { openCRM } from '../src/fontes/open-crm.mjs'
import * as ads from '../src/fontes/google.mjs'

const exemplo = modelo => executar(['--exemplo','--modelo',modelo],{fetch:assert.fail})
const ambiente = { CHAVE:'privado-ficticio', DEV:'outro-privado' }
const resposta = obj => new Response(JSON.stringify(obj))

test('detalhe preserva canais e evita somar pais e filhos',()=>{
  const linhas = csv('dia;canal;campanha;conjunto;anuncio;gasto;cadastros\n' +
    ['Meta;A;;;10;2','Meta;A;B;;10;2','Meta;A;B;C;10;2','Google;A;;;5;1']
      .map(l=>'2024-02-29;'+l).join('\n'))
  assert.equal(resumo(linhas,'cadastro').gasto,15)
  assert.equal(linhas[2].anuncio,'C')
  assert.equal(metaLinha({date_start:'2024-02-29',ad_name:'Teste'}).anuncio,'Teste')
  assert.equal(ads.google([{dia:'2024-02-29',campanha:'Busca'}],'compra')[0].campanha,'Busca')
})

test('períodos, rankings e ações em português', async()=>{
  for(const [modelo,blocos] of Object.entries({
    diario:['29/02/2024','Média','7 dias','canal','campanha','anúncio','Próximo passo'],
    semanal:['Ranking','anúncios','piorou','semana','%'],
    mensal:['Resumo executivo','Evolução','Criativos','aprendemos','Recomendações'],
    comercial:['Funil','origem','campanha','qualificado','venda','Retorno','5 min','1 h','Sem resposta','Perdas','Ações'],
    pedidos:['Ticket médio','canal','Retorno','Custo por pedido']
  })){
    const texto = await exemplo(modelo)
    for(const b of blocos) assert.ok(texto.toLowerCase().includes(b.toLowerCase()),modelo+' '+b)
    assert.doesNotMatch(texto,/\d{4}-\d{2}-\d{2}|NaN|undefined|Infinity|\u2014/)
  }
  const contas = (await exemplo('status')).split('\n\n')
  assert.equal(contas.length,2)
  assert.match(contas[0],/^\*regular\*/)
  assert.match(contas[1],/^\*excelente\*/)
})
test('limiar de amostra impede conclusão',async()=>{
  const config = JSON.parse(await readFile('exemplos/config.json','utf8'))
  config.contas.loja.amostraMinima = 1000
  const texto = await executar(['--conta','loja','--modelo','mensal'],{config,agora:new Date('2024-03-01T14:00Z')})
  assert.match(texto,/poucos dados para concluir/i)
})
test('Open CRM lê o contrato v1 e agrupa por criação no fuso da conta',async()=>{
  const chamadas = []
  const fetch = async (url,op)=>{
    assert.equal(op.method,'GET')
    chamadas.push(url.pathname)
    if(url.pathname.endsWith('/funis')) return resposta({ok:true,data:[{id:'f',nome:'Geral',etapas:[{id:'a',nome:'Entrada',posicao:1}]}]})
    const pagina = Number(url.searchParams.get('pagina'))
    const itens = url.pathname.endsWith('/contatos') ? [{id:'c'+pagina,origem:'Busca'}] :
      [{id:'n'+pagina,criado_em:'2024-03-01T01:00:00Z',contato_id:'c'+pagina,valor_centavos:2345,
        funil_id:'f',etapa_id:'a',status:'ganho'}]
    return resposta({ok:true,data:{itens,tem_mais:pagina===1,pagina}})
  }
  const r = await openCRM({url:'https://crm.example.org',ambiente:'CHAVE'},{ambiente,fetch,fuso:'America/Sao_Paulo'})
  assert.equal(chamadas.length,5)
  assert.equal(r.length,2)
  assert.equal(r[1].valor,23.45)
  assert.equal(r[1].etapa,'Entrada')
  assert.equal(r[1].origem,'Busca')
  assert.equal(r[1].dia,'2024-02-29')
  assert.equal(r[1].respostaMin,undefined)
})
test('Google consulta fixa e credenciais só nos cabeçalhos',async()=>{
  const cfg = {versao:'v20',cliente:'123',ambiente:'CHAVE',desenvolvedorAmbiente:'DEV',conversao:'cadastro'}
  const fetch = async (url,op)=>{
    assert.equal(url.href,'https://googleads.googleapis.com/v20/customers/123/googleAds:searchStream')
    assert.equal(op.method,'POST')
    assert.equal(op.headers['developer-token'],ambiente.DEV)
    assert.equal(op.headers.Authorization,'Bearer '+ambiente.CHAVE)
    assert.match(JSON.parse(op.body).query,/FROM ad_group_ad/)
    return resposta([{results:[{segments:{date:'2024-02-29'},campaign:{name:'Busca'},adGroup:{name:'A'},
      adGroupAd:{ad:{name:'Texto'}},metrics:{costMicros:'3500000',conversions:2}}]},{}])
  }
  const [r] = await ads.searchStream(cfg,'2024-02-29','2024-03-01',{ambiente,fetch})
  assert.equal(r.gasto,3.5)
  assert.equal(r.cadastros,2)
  assert.equal(r.anuncio,'Texto')
  await assert.rejects(ads.searchStream({...cfg,versao:'../mutate'},'2024-02-29','2024-03-01',{ambiente,fetch:assert.fail}),/versao/)
  await assert.rejects(ads.searchStream(cfg,'2024-02-29','2024-03-01',{ambiente:{},fetch:assert.fail}),/CHAVE/)
})
test('galeria contém a saída atual de cada modelo',async()=>{
  const { galeria } = await import('../ferramentas/galeria.mjs')
  const texto = await readFile('docs/galeria.md','utf8')
  assert.equal(texto,await galeria())
  for(const m of modelos) assert.ok(texto.includes('--modelo '+m))
})

test('erros de configuração orientam sem refletir caminhos, conteúdo ou URL',async()=>{
  const conta = {nome:'Teste',fuso:'UTC',resultado:'cadastro',fonte:{tipo:'csv',arquivo:'privado-ficticio.csv'}}
  const rodar = dados => executar([],{config:{contas:{demo:{...conta,...dados}}},fetch:assert.fail})
  await assert.rejects(rodar({}),e=>/fonte.arquivo/.test(e.message) && !e.message.includes('privado-ficticio'))
  await assert.rejects(rodar({fuso:'inválido'}),/fuso/)
  await assert.rejects(rodar({fonte:{tipo:'meta',url:'https://usuario:privado@example.org/insights'}}),
    e=>/url/i.test(e.message) && !e.message.includes('privado'))
  assert.throws(()=>csv('dia;gasto\n2024-02-28;privado'),e=>/gasto/.test(e.message) && !e.message.includes('privado'))
})

test('faixas inclusivas, ausência de tempo, vendas e atribuição por canal', async()=>{
  const { analisarComercial } = await import('../src/comercial.mjs')
  const c = {resultado:'cadastro',etapas:['Entrada','Análise','Venda'],amostraMinima:2}
  const serie = [{canal:'Meta',campanha:'A',gasto:30},{canal:'Google',campanha:'A',gasto:11}]
  const registros = [0,5,6,60,61,null].map((respostaMin,i)=>({
    origem:'Meta',campanha:'A',respostaMin,etapa:i<3?'Entrada':i<5?'Análise':'Venda',
    status:i===5?'ganho':'perdido',valor:90,qualificado:i>=3,motivo:i===1?'Preço':'Prazo'
  }))
  const r = analisarComercial(c,registros,serie,resumo(serie,'cadastro'))
  assert.match(r.faixasTexto,/Até 5 min: 2/)
  assert.match(r.faixasTexto,/até 1 h: 2/)
  assert.match(r.faixasTexto,/Mais de 1 h: 1/)
  assert.match(r.faixasTexto,/Sem resposta: 1/)
  assert.match(r.motivosTexto,/Prazo.*80%/)
  assert.match(r.trava,/Análise para Venda/)
  assert.match(r.porCampanha,/Meta \/ A\*: [^\n]*\n[^\n]*Retorno 3x/)
  assert.match(r.porCampanha,/Google \/ A\*: leads sem dado/)
  assert.ok(r.acoes.split('\n').length<=3)
  const parcial = analisarComercial(c,[{status:'ganho',origem:'Meta'}],[],{})
  assert.equal(parcial.qualificados,null)
  assert.equal(parcial.receita,null)
  assert.equal(parcial.tempo,null)
  assert.match(parcial.faixasTexto,/sem dado/)
  assert.doesNotMatch(parcial.faixasTexto,/Sem resposta: 0/)
  assert.match(parcial.acoes,/poucos dados para concluir/)
})

test('página incompleta, etapa ausente e status real do Open CRM',async()=>{
  const cfg = {url:'https://crm.example.org',ambiente:'CHAVE'}
  const fetch = async url=>{
    if(url.pathname.endsWith('/funis')) return resposta({data:[]})
    if(url.pathname.endsWith('/contatos')) return resposta({data:{itens:[],tem_mais:false}})
    return resposta({data:{itens:[{id:'x',criado_em:'2024-02-29T14:00Z',status:'aberto'}],tem_mais:true}})
  }
  await assert.rejects(openCRM({...cfg,maxPaginas:1},{ambiente,fetch}),/maxPaginas/)
  await assert.rejects(openCRM(cfg,{ambiente,fetch}),/paginação/)
  await assert.rejects(openCRM(cfg,{ambiente,fetch:async()=>resposta({error:{message:'privado'}})}),
    e=>/funis/.test(e.message) && !e.message.includes('privado'))
})

test('diário com entrega usa só os sete dias anteriores e preserva singular',async()=>{
  const config = JSON.parse(await readFile('exemplos/config.json','utf8'))
  const texto = await executar(['--conta','loja'],{config,agora:new Date('2024-02-29T14:00Z')})
  assert.match(texto,/21\/02\/2024 a 27\/02\/2024/)
  assert.match(texto,/Google \/ Pesquisa/)
  assert.doesNotMatch(texto,/Sem gasto ontem/)
  const { formatos } = await import('../src/midia.mjs')
  assert.equal(formatos({resultado:'compra'}).resultado(1),'1 pedido')
  assert.equal(formatos({resultado:'cadastro'}).resultado(null),'sem dado')
})

test('cobertura parcial suprime o ranking e a comparação por campanha',async()=>{
  const { analisarMidia } = await import('../src/midia.mjs')
  const c = {resultado:'cadastro'}
  const p = {inicio:'2024-02-28',fim:'2024-02-29',anterior:'2024-02-26'}
  const linhas = [{dia:p.fim,canal:'Meta',campanha:'Busca',anuncio:'A',gasto:5,cadastros:1}]
  const r = analisarMidia(c,p,linhas,resumo([],'cadastro'),resumo([],'cadastro'),'semanal')
  assert.equal(r.vencedores,'sem dado')
  assert.equal(r.ranking,'sem dado')
  assert.match(r.piorou,/sem dado/)
})

test('limiar de variação muda a leitura com a mesma amostra',async()=>{
  const { analisarMidia } = await import('../src/midia.mjs')
  const c = {resultado:'cadastro',variacaoMinima:0.5}
  const p = {inicio:'2024-02-29',fim:'2024-02-29',anterior:'2024-02-28'}
  const linhas = [p.anterior,p.fim].map((dia,i)=>({dia,cadastros:5,gasto:10+i}))
  const ler = conta => analisarMidia(conta,p,linhas,resumo(linhas.slice(1),'cadastro'),resumo(linhas.slice(0,1),'cadastro'),'semanal')
  assert.match(ler(c).analise,/estável/)
  assert.match(ler({...c,variacaoMinima:0.05}).analise,/subiu/)
})

test('o exemplo diário tem entrega e uma campanha parada no alerta', async()=>{
  const texto = await exemplo('diario')
  assert.match(texto,/13 cadastros · Gasto/)
  assert.match(texto,/Sem gasto ontem após veiculação recente\*\nGoogle \/ Oferta/)
  assert.doesNotMatch(texto,/Sem entrega|sem dado/)
})

test('próximo passo cita campanha e anúncio com números, ou manda manter com data', async()=>{
  const { analisarMidia } = await import('../src/midia.mjs')
  const p = {inicio:'2024-02-29',fim:'2024-02-29',anterior:'2024-02-28'}
  const linhas = [['A','um',10,5],['B','dois',40,5]].map(([campanha,anuncio,gasto,cadastros])=>
    ({dia:p.fim,canal:'Meta',campanha,anuncio,gasto,cadastros}))
  const ler = (c,dados=linhas) => analisarMidia({resultado:'cadastro',...c},p,dados,
    resumo(dados,'cadastro'),resumo([],'cadastro'),'semanal').acao
  const acao = ler({amostraMinima:3})
  assert.match(acao,/1\. Revisar criativo e público de “Meta \/ B”: R\$\s8,00 por cadastro, 60% acima/)
  assert.match(acao,/2\. Usar o anúncio “Meta \/ A \/ um” \(R\$\s2,00/)
  assert.equal(ler({amostraMinima:3,custoAcimaDaMedia:2}),'Manter como está e reavaliar em 08/03/2024.')
  assert.match(ler({amostraMinima:100}),/^Poucos dados para concluir: manter/)
  assert.throws(()=>ler({custoAcimaDaMedia:-1}),/custoAcimaDaMedia/)
})

test('saldo, listas para celular, semana parcial e tempo de resposta', async()=>{
  const saldo = await exemplo('saldo')
  assert.match(saldo,/Dura menos de 1 dia/)
  assert.match(saldo,/Recarga sugerida para 7 dias[^\n]*R\$\s589,00 \(estimativa\)/)
  for(const modelo of ['mensal','comercial','pedidos','funil']) assert.doesNotMatch((await exemplo(modelo)).replace(/^.*\n/,''),/ \| /,modelo)
  assert.match(await exemplo('mensal'),/semana parcial: 2 dias/)
  assert.match(await exemplo('semanal'),/Resultados: estável/)
  assert.match(await exemplo('resposta'),/Tempo médio de resposta: \d+ min/)
})

test('falha de leitura diz a origem e o status sem mostrar corpo nem endereço',async()=>{
  const fonte = {tipo:'meta',url:'https://midia.example.org/insights',ambiente:'CHAVE'}
  const config = {contas:{demo:{nome:'Teste',fuso:'UTC',resultado:'cadastro',fonte}}}
  await assert.rejects(executar([],{config,ambiente,fetch:async()=>new Response('privado',{status:401})}),
    e=>/Fonte de mídia: Falha de leitura\. HTTP 401\. Confira a variável/.test(e.message) && !/privado|example/.test(e.message))
})
