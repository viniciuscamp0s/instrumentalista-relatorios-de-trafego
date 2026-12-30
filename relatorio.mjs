import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { exigir, ErroSeguro } from './src/nucleo.mjs'
import { gerar, ler, modelos } from './src/gerar.mjs'
import { segura, chave, requisicao } from './src/http.mjs'

export { modelos }

async function enviar(destino, texto, io) {
  const url = segura(destino.url)
  const headers = { 'Content-Type': 'application/json' }
  const segredo = chave(destino.ambiente,io.ambiente)
  exigir(!texto.includes(segredo), 'Confira as variáveis da mensagem.')
  if (destino.tipo === 'webhook') {
    headers.Authorization = 'Bearer ' + segredo
    await requisicao(url,headers,io,{texto})
    return
  }
  exigir(destino.tipo === 'evolution' && /^[\w-]+$/.test(destino.instancia) &&
    /^\d+(@g\.us|-group)?$/.test(destino.numero) && !url.search, 'Confira a instância e o destinatário.')
  url.pathname = url.pathname.replace(/\/+$/,'') + '/message/sendText/' + destino.instancia
  headers.apikey = segredo
  const retorno = await requisicao(url,headers,io,{
    number: destino.numero.replace(/-group$/,'@g.us'), text:texto
  })
  exigir(retorno?.key?.id, 'Envio sem confirmação. Confira o destino antes de repetir.')
}

export async function executar(args, io = {}) {
  const {values: op} = parseArgs({args, options:{
    exemplo:{type:'boolean'}, enviar:{type:'boolean'}, conta:{type:'string'},
    modelo:{type:'string',default:'diario'}, periodo:{type:'string'}
  }})
  exigir(modelos.includes(op.modelo), 'Modelo desconhecido. Consulte o README.')
  exigir(!(op.exemplo && op.enviar), 'O exemplo é exclusivo para prévia.')
  const dias = Number(op.periodo ?? (op.modelo === 'diario' ? 1 : ['mensal','comercial','pedidos'].includes(op.modelo) ? 30 : 7))
  const cfg = op.exemplo ? await ler(new URL('./exemplos/config.json',import.meta.url)) :
    io.config ?? await ler(new URL('./config.local.json',import.meta.url))
  exigir(cfg?.contas && typeof cfg.contas === 'object','Crie contas em config.local.json a partir de exemplos/config.json.')
  const ids = Object.keys(cfg.contas)
  const todas = op.modelo === 'status' && op.conta == null
  const id = op.conta ?? (op.exemplo && op.modelo==='pedidos' ? 'vitrine' : ids[0])
  exigir(ids.length && (todas || op.conta || op.exemplo || ids.length === 1) &&
    Object.hasOwn(cfg.contas,id), 'Escolha uma conta configurada com --conta.')
  const destino = todas ? cfg.destinoStatus : cfg.contas[id]?.destino
  exigir(!op.enviar || destino, 'Configure o destino antes do envio.')
  const contexto = {...io, agora:op.exemplo ? new Date('2024-03-01T14:00:00Z') : io.agora ?? new Date()}
  const blocos = []
  for (const codigo of todas ? ids : [id]) {
    const conta = cfg.contas[codigo]
    exigir(conta?.fonte?.tipo,'Preencha fonte.tipo na conta escolhida.')
    if (op.exemplo) {
      exigir(['google','csv'].includes(conta.fonte.tipo) && (!conta.crm || conta.crm.tipo === 'json'))
      for (const local of [conta.fonte,conta.crm].filter(Boolean)) {
        exigir(/^exemplos\/[a-z-]+\.(json|csv)$/.test(local.arquivo))
        local.arquivo = new URL(local.arquivo,import.meta.url)
      }
    }
    let classe
    const mensagem = await gerar(conta,op.modelo,dias,{...contexto,ordenar:valor=>{classe=valor}})
    blocos.push({mensagem,classe})
  }
  const ordem = ['bloqueada','parada recente','parada','crítica','sem dado','regular','excelente']
  if(todas) blocos.sort((a,b)=>ordem.indexOf(a.classe)-ordem.indexOf(b.classe))
  let texto = blocos.map(b=>b.mensagem).join('\n\n')
  const ambiente = io.ambiente ?? process.env
  for (const conta of Object.values(cfg.contas)) {
    for (const origem of [conta.fonte,conta.crm,conta.destino,cfg.destinoStatus]) {
      for (const nome of [origem?.ambiente,origem?.desenvolvedorAmbiente,origem?.gerenteAmbiente]) {
        if (nome && Object.hasOwn(ambiente,nome) && ambiente[nome]) {
          texto = texto.replaceAll(ambiente[nome],'[oculto]')
        }
      }
    }
  }
  exigir(texto, 'Modelo vazio.')
  if (op.enviar) await enviar(destino,texto,contexto)
  return texto
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  executar(process.argv.slice(2)).then(texto => console.log(texto)).catch(erro => {
    // Erros de bibliotecas podem conter caminho, URL, corpo ou credencial.
    console.error(erro instanceof ErroSeguro ? erro.message : erro.code?.startsWith('ERR_PARSE_ARGS') ? 'Confira --conta, --modelo e --periodo no README.' :
      'Falha ao gerar ou entregar. Confira as opções, as fontes e o destino antes de repetir.')
    process.exitCode = 1
  })
}
