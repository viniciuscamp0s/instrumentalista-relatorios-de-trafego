import { generico } from './crm-generico.mjs'
import { segura, chave, limite, requisicao } from '../http.mjs'
import { numero, exigir, dataValida } from '../nucleo.mjs'

async function personalizado(cfg, io) {
  const url = new URL('/api/v1/negocios', segura(cfg.url))
  exigir(cfg.lista && cfg.mais, 'Confira a resposta paginada de negócios na sua instalação.')
  const linhas = await generico({
    ...cfg, url: url.href, cabecalho: 'Authorization', prefixo: 'Bearer ', pagina: 'pagina',
    campos: { status:'status', motivo:'motivo', ...cfg.campos, centavos:'valor_centavos' }
  }, io)
  return linhas.map(l => ({
    ...l, valor: l.centavos == null ? null : numero(l.centavos) / 100
  }))
}

export async function openCRM(cfg, io = {}) {
  if (cfg.lista || cfg.mais) return personalizado(cfg,io)
  const base = segura(cfg.url)
  exigir(!base.search && !io.url, 'Informe apenas a raiz HTTPS do Open CRM em url.')
  const headers = {Authorization:'Bearer ' + chave(cfg.ambiente,io.ambiente)}
  const max = limite(cfg.maxPaginas,100)
  async function consultar(recurso,pagina) {
    const url = new URL('/api/v1/' + recurso,base)
    if (pagina) url.searchParams.set('pagina',pagina)
    const r = await requisicao(url,headers,{fetch:io.fetch,maxBytes:cfg.maxBytes,tempoMs:cfg.tempoMs})
    exigir(r?.ok !== false && !r?.error && r?.data, 'Confira data e a permissão de leitura de ' + recurso + '.')
    return r.data
  }
  async function listar(recurso) {
    const linhas = []
    const ids = new Set()
    for(let pagina=1;pagina<=max;pagina++){
      const d = await consultar(recurso,pagina)
      exigir(Array.isArray(d.itens) && typeof d.tem_mais === 'boolean' && (d.pagina == null || d.pagina === pagina),
        'Confira data.itens, pagina e tem_mais de ' + recurso + '.')
      for(const item of d.itens){
        exigir(item?.id && !ids.has(item.id),'Confira id e a paginação de ' + recurso + '.')
        ids.add(item.id)
        linhas.push(item)
      }
      if(!d.tem_mais) return linhas
    }
    exigir(false,'Paginação incompleta. Confira maxPaginas de ' + recurso + '.')
  }
  const funis = await consultar('funis')
  exigir(Array.isArray(funis),'Confira data de funis. Espere uma lista de etapas por funil.')
  const etapas = new Map()
  for(const funil of funis){
    exigir(Array.isArray(funil.etapas),'Confira etapas em funis.')
    const ordem = [...funil.etapas].sort((a,b)=>a.posicao-b.posicao)
    for(const e of ordem) etapas.set(e.id,{etapa:e.nome,funil:funil.nome,ordem:ordem.map(x=>x.nome)})
  }
  const origens = new Map((await listar('contatos')).map(c=>[c.id,c.origem]))
  const formato = new Intl.DateTimeFormat('pt-BR',{timeZone:io.fuso ?? 'UTC',day:'2-digit',month:'2-digit',year:'numeric'})
  return (await listar('negocios')).map(n=>{
    exigir(typeof n.criado_em === 'string' && Number.isFinite(Date.parse(n.criado_em)),
      'Confira criado_em dos negócios. Use data e hora com fuso.')
    const dia = formato.format(new Date(n.criado_em)).split('/').reverse().join('-')
    const valor = numero(n.valor_centavos,'valor_centavos')
    return {
      dia:dataValida(dia),...etapas.get(n.etapa_id),origem:origens.get(n.contato_id),
      status:n.status,motivo:n.motivo_perda,valor:valor == null ? null : valor / 100
    }
  })
}
