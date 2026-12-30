import test from 'node:test'
import assert from 'node:assert/strict'
import { periodo, resumo, classe, saldo, comercial } from '../src/nucleo.mjs'
import { metaLinha } from '../src/fontes/meta.mjs'
import { google } from '../src/fontes/google.mjs'
import { csv } from '../src/fontes/csv.mjs'
import { generico } from '../src/fontes/crm-generico.mjs'
import { openCRM } from '../src/fontes/open-crm.mjs'
import { executar, modelos } from '../relatorio.mjs'

const agora = new Date('2024-03-01T01:00:00Z')
const janela = periodo(2, 'UTC', agora)
test('dias fechados, fuso e ano bissexto', () => {
  assert.deepEqual(janela, { inicio: '2024-02-28', fim: '2024-02-29', anterior: '2024-02-26', dias: 2 })
  assert.equal(periodo(1, 'America/Sao_Paulo', agora).fim, '2024-02-28')
  assert.throws(() => periodo(0, 'UTC'))
})
test('resultado explícito sem duplicar eventos, tráfego e compra separados', () => {
  const evento = (action_type, value) => ({ action_type, value })
  const linha = metaLinha({date_start: janela.fim, spend: '12', actions: [
    evento('lead', 3), evento('offsite_conversion.fb_pixel_lead', 3),
    evento('onsite_conversion.messaging_conversation_started_7d', 2), evento('link_click', 8)
  ], conversions: [evento('lead', 3)]})
  assert.equal(resumo([linha], 'cadastro').total, 3)
  assert.equal(resumo([linha], 'conversa').total, 2)
  assert.equal(resumo([linha], 'compra').total, null)
  assert.throws(() => resumo([], 'clique'))
})
test('ausência, zero e série incompleta', () => {
  assert.equal(resumo([], 'compra').gasto, null)
  assert.equal(resumo([{gasto: 10, pedidos: 0}], 'compra').custo, null)
  assert.equal(resumo([{gasto: 10}, {gasto: 0, pedidos: 3}], 'compra').total, null)
  assert.equal(resumo([{gasto: 0, receita: 9}], 'compra').roas, null)
})
test('faixas em centavos, bloqueio, parada e saldo híbrido', () => {
  const c = { excelenteAte: 5, regularAte: 8, status: 1, prePago: true, limiteDias: 2, saldo: 4 }
  assert.equal(classe(c, {gasto: 10, custo: 5.001, total: 2}), 'excelente')
  assert.equal(classe(c, {gasto: 8, total: 0}), 'sem dado')
  assert.equal(classe(c, {gasto: 9, total: 0}), 'crítica')
  assert.equal(classe({...c,status: 2}, {gasto: 10}), 'bloqueada')
  assert.equal(classe(c, {gasto: 0}), 'parada')
  assert.equal(saldo(c, 14, false).alerta, true)
  assert.equal(saldo({...c,cobranca:'hibrido'},14,false).alerta, false)
  assert.equal(saldo(c, 0, true).dias, null)
})
test('CSV com aspas, vírgula decimal e Google com resultado declarado', () => {
  assert.equal(csv('dia;gasto;nota\r\n2024-02-29;"4,50";"a;b"')[0].gasto, 4.5)
  assert.equal(google([{dia: janela.fim, conversoes: 2}], 'compra')[0].pedidos, 2)
  assert.throws(() => google([{dia: janela.fim, conversoes: 2}]))
})
test('CRM mede vendas, qualificação, respostas e perdas', () => {
  const r = comercial([{status:'ganho',qualificado:true,valor:80,respostaMin:5},
    {status:'perdido',qualificado:false,motivo:'prazo',respostaMin:15}], 20)
  assert.equal(r.retorno, 4)
  assert.equal(r.custoVenda, 20)
  assert.equal(r.custoQualificado, 20)
  assert.equal(r.tempo, 10)
  assert.match(r.perdas, /prazo/)
  assert.equal(comercial([],0).vendas,null)
})
const conta = {nome:'Loja', resultado:'cadastro', fuso:'UTC', fonte:{tipo:'csv',arquivo:'exemplos/midia.csv'}}
const config = {contas:{loja:conta}}
const api = {url:'https://crm.example.org/lista', ambiente:'CHAVE', cabecalho:'X-Api-Key', lista:'data', campos:{dia:'data', etapa:'fase.nome'}, pagina:'pagina', mais:'tem_mais'}
const ambiente = {CHAVE:'valor-privado'}
const resposta = obj => new Response(JSON.stringify(obj))
test('HTTPS fixo, paginação limitada, segredo e GET', async () => {
  let chamadas = 0
  const fetch = async (url, op) => {
    chamadas++
    assert.equal(url.hostname,'crm.example.org')
    assert.equal(op.method,'GET')
    assert.equal(op.redirect,'error')
    assert.equal(op.headers['X-Api-Key'],ambiente.CHAVE)
    return resposta({data:[{data:janela.fim,fase:{nome:'Contato'}}],tem_mais:chamadas===1})
  }
  const io = {fetch, ambiente}
  await assert.rejects(generico({...api,url:'http://crm.example.org'},io))
  await assert.rejects(generico(api,{...io, url:'https://fora.example.org'}))
  assert.equal(chamadas,0)
  assert.equal((await generico(api,io))[1].etapa,'Contato')
  await assert.rejects(generico({...api,maxPaginas:1},{ambiente,fetch:async()=>resposta({data:[],tem_mais:true})}))
  await assert.rejects(generico({...api,maxBytes:2},io))
})
test('Open CRM usa negócios paginados em leitura', async () => {
  const dados = await openCRM({url:'https://crm.example.org',ambiente:'CHAVE',campos:{dia:'data'},mais:'data.tem_mais',lista:'data.itens'}, {ambiente,fetch:async(url,op)=>{
    assert.equal(url.pathname,'/api/v1/negocios')
    assert.equal(op.headers.Authorization,'Bearer valor-privado')
    return resposta({data:{itens:[{data:janela.fim,status:'ganho',valor_centavos:250}],tem_mais:false}})
  }})
  assert.equal(dados[0].valor,2.5)
})
test('prévia e exemplos nunca enviam, destino fixo e envio único', async () => {
  let chamadas = 0
  const io = {config,ambiente,agora,fetch:async(url,op)=>{
    chamadas++
    assert.equal(op.method,'POST')
    assert.equal(url.hostname,'saida.example.org')
    return resposta({ok:true})
  }}
  await executar([],io)
  await assert.rejects(executar(['--enviar'],io))
  await assert.rejects(executar(['--exemplo','--enviar'],io))
  await assert.rejects(executar(['--destino','outro','--enviar'],io))
  assert.equal(chamadas,0)
  const destino = {tipo:'webhook',url:'https://saida.example.org',ambiente:'CHAVE'}
  const texto = await executar(['--enviar'],{...io,config:{contas:{loja:{...conta,destino}}}})
  assert.doesNotMatch(texto,/valor-privado/)
  assert.equal(chamadas,1)
})
test('todos os modelos com dados fictícios', async () => {
  assert.ok(modelos.length>=10)
  for(const modelo of modelos){
    const texto = await executar(['--exemplo','--modelo',modelo],{agora,fetch:assert.fail})
    assert.ok(texto.length>35,modelo)
    assert.doesNotMatch(texto,/NaN|undefined|Infinity|\{\{|valor-privado/)
  }
})
