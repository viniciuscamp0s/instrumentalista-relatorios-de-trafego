import test from 'node:test'
import assert from 'node:assert/strict'
import { executar } from '../relatorio.mjs'
import { meta, metaLinha } from '../src/fontes/meta.mjs'
import { generico } from '../src/fontes/crm-generico.mjs'
import { saldo, classe, comercial } from '../src/nucleo.mjs'
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ambiente = { ACESSO:'chave-ficticia' }
const resposta = obj => new Response(JSON.stringify(obj))
const conta = {nome:'Teste',resultado:'cadastro',fuso:'UTC',fonte:{tipo:'csv',arquivo:'exemplos/midia.csv'}}
const io = { agora:new Date('2024-03-01T18:00Z'), ambiente, fetch:assert.fail }
const configurar = dados => ({...io,config:{contas:{teste:{...conta,...dados}}}})

test('hoje com gasto cancela a parada recente, falta de registro fica incerta', async () => {
  const op = ['--modelo','parada']
  const voltou = await executar(op,{...configurar({}),agora:new Date('2024-02-28T18:00Z')})
  assert.match(voltou,/Há gasto hoje/)
  assert.doesNotMatch(voltou,/suporte/)
  const faltou = await executar(op,{...configurar({}),agora:new Date('2024-03-03T18:00Z')})
  assert.match(faltou,/sem dado/)
  assert.doesNotMatch(faltou,/Parada recente/)
})
test('bloqueio, média baixa e ausência de saldo suprimem recarga', () => {
  const c = {prePago:true,status:1,saldo:0,limiteDias:2}
  assert.equal(saldo({...c,status:2},35,true).alerta,false)
  assert.equal(saldo({...c,cobranca:'hibrido'},35,true).alerta,true)
  assert.equal(saldo({...c,saldo:null},35,true).dias,null)
  assert.equal(saldo(c,3.5,true).dias,null)
  assert.equal(classe({...c,status:3},{gasto:0},true),'bloqueada')
})
test('indicador declarado tem prioridade e compra de pixel continua separada', () => {
  const r = metaLinha({date_start:'2024-02-29', results:[{indicator:'actions:lead',values:[{value:2}]}],
    actions:[{action_type:'lead',value:4},{action_type:'offsite_conversion.fb_pixel_purchase',value:1}]})
  assert.equal(r.cadastros,2)
  assert.equal(r.pedidos,1)
})
test('Meta bloqueia próxima página externa e descarta erros com credenciais', async () => {
  const cfg = {ambiente:'ACESSO',url:'https://midia.example.org/insights'}
  let chamadas = 0
  const fetch = async (url,op) => {
    chamadas++
    assert.equal(op.method,'GET')
    assert.equal(op.redirect,'error')
    return resposta({data:[],paging:{next:'https://fora.example.org/pagina'}})
  }
  await assert.rejects(meta(cfg,'2024-02-01','2024-02-29',{ambiente,fetch}))
  assert.equal(chamadas,1)
  await assert.rejects(meta(cfg,'2024-02-01','2024-02-29',{ambiente,fetch:async()=>{throw Error(ambiente.ACESSO)}}),/Falha de leitura/)
})
test('Evolution exige confirmação, converte grupo e evita nova tentativa', async () => {
  const destino = {url:'https://saida.example.org',tipo:'evolution',instancia:'demo',numero:'123-group',ambiente:'ACESSO'}
  let chamadas = 0
  const fetch = async (url,op) => {
    chamadas++
    assert.equal(url.pathname,'/message/sendText/demo')
    assert.equal(op.headers.apikey,ambiente.ACESSO)
    assert.equal(JSON.parse(op.body).number,['123','g.us'].join('@'))
    return resposta({ok:true})
  }
  const op = {...configurar({destino}),fetch}
  await assert.rejects(executar(['--enviar'],op),/sem confirmação/)
  assert.equal(chamadas,1)
  await assert.rejects(executar(['--enviar'],{...op,ambiente:{}}))
  assert.equal(chamadas,1)
})
test('CRM rejeita redirecionamento, excesso de tempo e credencial ausente',async()=>{
  const cfg = {url:'https://crm.example.org',cabecalho:'Authorization',ambiente:'ACESSO',campos:{dia:'dia'},paginaUnica:true}
  await assert.rejects(generico(cfg,{ambiente:{},fetch:assert.fail}))
  await assert.rejects(generico({...cfg,tempoMs:16000},{ambiente,fetch:assert.fail}))
  await assert.rejects(generico(cfg,{ambiente,fetch:async()=>Response.redirect('https://fora.example.org')}))
})
test('status agrupa contas e exige destino próprio para envio consolidado',async()=>{
  const config = JSON.parse(await readFile('exemplos/config.json','utf8'))
  const texto = await executar(['--modelo','status'],{...io,config})
  for(const c of Object.values(config.contas)) assert.ok(texto.includes(c.nome))
  await assert.rejects(executar(['--modelo','status','--enviar'],{...io,config}))
})
test('negócio incompleto e denominadores nulos preservam ausência',()=>{
  const r = comercial([{status:'ganho',qualificado:true},{etapa:'Contato'}],0)
  for (const k of ['vendas','qualificados','tempo','retorno','custoVenda']) assert.equal(r[k],null)
})

test('dia zerado diz sem entrega, o que conferir e marca a parada sem percentuais de -100%', async () => {
  const pasta = await mkdtemp(join(tmpdir(),'relatorio-'))
  try {
    const arquivo = join(pasta,'midia.csv')
    const csv = await readFile('exemplos/midia.csv','utf8')
    await writeFile(arquivo,csv.replace(/^((?:2024-02-29|2024-03-01)(?:;[^;\r\n]*){4});[^\r\n]*/gm,'$1;0;0;0;0;0;0'))
    const zerada = configurar({fonte:{tipo:'csv',arquivo}})
    const diario = await executar([],zerada)
    assert.match(diario,/Sem entrega ontem/)
    assert.match(diario,/Confira saldo e forma de pagamento/)
    assert.match(diario,/Sem gasto ontem: Meta \/ Descoberta, Meta \/ Retorno/)
    assert.doesNotMatch(diario,/-100%|Melhor anúncio|Por canal|sem dado/)
    assert.match(await executar(['--modelo','parada'],zerada),/Parada recente/)
    assert.match(await executar(['--modelo','status'],zerada),/parada recente/)
  } finally {
    await rm(pasta,{recursive:true,force:true})
  }
})
