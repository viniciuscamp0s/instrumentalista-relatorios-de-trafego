import test from 'node:test'
import assert from 'node:assert/strict'
import { executar } from '../relatorio.mjs'
import { meta } from '../src/fontes/meta.mjs'
import { generico } from '../src/fontes/crm-generico.mjs'

const ambiente = { LEITURA:'privado-ficticio' }
const conta = {
  nome:'Vitrine',resultado:'compra',fuso:'UTC',
  fonte:{tipo:'google',arquivo:'exemplos/google.json',conversao:'compra'}
}
const io = {agora:new Date('2024-03-01T13:00Z'),ambiente,config:{contas:{vitrine:conta}},fetch:assert.fail}

test('um buraco na série diária impede comparar totais parciais', async () => {
  const texto = await executar(['--modelo','semanal'],io)
  assert.match(texto,/pedidos: sem dado/)
  assert.match(await executar(['--periodo','2','--modelo','semanal'],io),/pedidos: 3/)
})
test('credencial refletida em um agrupamento do CRM fica fora da prévia',async()=>{
  const crm = {tipo:'generico',ambiente:'LEITURA',url:'https://crm.example.org/leitura',
    cabecalho:'Authorization', paginaUnica:true, campos:{dia:'dia',etapa:'fase'}}
  const fetch = async () => new Response(JSON.stringify([{dia:'2024-02-29',fase:ambiente.LEITURA}]))
  const config = {contas:{vitrine:{...conta,crm}}}
  const texto = await executar(['--modelo','funil'],{...io,config,fetch})
  assert.ok(!texto.includes(ambiente.LEITURA))
})
test('Meta lê duas páginas completas e recusa resultado parcial',async()=>{
  const cfg = {url:'https://midia.example.org/insights',ambiente:'LEITURA'}
  let pagina = 0
  const fetch = async url => {
    pagina++
    const paging = pagina === 1 ? {next:cfg.url + '?after=mais'} : {}
    return new Response(JSON.stringify({data:[{date_start:'2024-02-29',spend:'5'}],paging}))
  }
  assert.equal((await meta(cfg,'2024-02-28','2024-02-29',{ambiente,fetch})).length,2)
  assert.equal(pagina,2)
})
test('resposta externa simulada é rejeitada mesmo com sucesso HTTP',async()=>{
  const cfg = {url:'https://crm.example.org/lista',cabecalho:'Authorization',ambiente:'LEITURA',campos:{dia:'dia'},paginaUnica:true}
  const fetch = async () => {
    const resposta = new Response('[]')
    Object.defineProperty(resposta,'url',{value:'https://externo.example.org/lista'})
    return resposta
  }
  await assert.rejects(generico(cfg,{ambiente,fetch}))
})
test('o exemplo abre arquivos relativamente ao projeto',async()=>{
  const anterior = process.cwd()
  try {
    process.chdir('exemplos')
    assert.match(await executar(['--exemplo','--modelo','vendas']),/Receita/)
  } finally {
    process.chdir(anterior)
  }
})
