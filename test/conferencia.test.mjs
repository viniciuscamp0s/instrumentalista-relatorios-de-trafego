import test from 'node:test'
import assert from 'node:assert/strict'
import { meta } from '../src/fontes/meta.mjs'
import { generico } from '../src/fontes/crm-generico.mjs'
import { executar } from '../relatorio.mjs'

const ambiente = { LEITURA:'acesso-ficticio' }
test('campos de tráfego entram na consulta de mídia',async()=>{
  const cfg = {url:'https://midia.example.org/insights',ambiente:'LEITURA'}
  let campos
  const fetch = async url => {
    campos = url.searchParams.get('fields').split(',')
    return new Response(JSON.stringify({data:[]}))
  }
  await meta(cfg,'2024-01-01','2024-01-02',{ambiente,fetch})
  assert.ok(campos.includes('impressions') && campos.includes('clicks'))
})
test('CRM exige paginação ou confirmação explícita de página única',async()=>{
  const cfg = {url:'https://crm.example.org/lista',cabecalho:'Authorization',ambiente:'LEITURA',campos:{dia:'dia'}}
  const fetch = async()=>new Response('[]')
  await assert.rejects(generico(cfg,{ambiente,fetch}))
  assert.deepEqual(await generico({...cfg,paginaUnica:true},{ambiente,fetch}),[])
})
test('a análise usa os centavos exibidos para comparar custos',async()=>{
  const fonte = {tipo:'meta',url:'https://midia.example.org/insights',ambiente:'LEITURA'}
  const config = {contas:{teste:{nome:'Teste',resultado:'cadastro',fuso:'UTC',fonte}}}
  const fetch = async()=>new Response(JSON.stringify({data:['2024-02-28','2024-02-29'].map((dia,i)=>({
    date_start:dia,spend:i ? 5.001 : 5,actions:[{action_type:'lead',value:1}]
  }))}))
  const texto = await executar(['--modelo','mensal','--periodo','1'],{
    config,ambiente,fetch,agora:new Date('2024-03-01T13:00Z')
  })
  assert.match(texto,/estável/)
})
