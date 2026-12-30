import { numero, dataValida, exigir } from '../nucleo.mjs'
import { chave, segura, requisicao } from '../http.mjs'

const eventos = {
  conversas: ['onsite_conversion.messaging_conversation_started_7d'],
  cadastros: ['lead','offsite_conversion.fb_pixel_lead'],
  pedidos: ['offsite_conversion.fb_pixel_purchase']
}

export function metaLinha(linha) {
  const r = {
    dia:dataValida(linha.date_start), gasto:numero(linha.spend,'spend'), canal:'Meta',
    campanha:linha.campaign_name, conjunto:linha.adset_name, anuncio:linha.ad_name,
    campanhaId:linha.campaign_id, conjuntoId:linha.adset_id, anuncioId:linha.ad_id,
    impressoes:numero(linha.impressions), cliques:numero(linha.clicks)
  }
  const indicador = linha.results?.[0]
  const tipo = indicador?.indicator?.replace(/^(actions|conversions):/,'')
  for (const [nome, tipos] of Object.entries(eventos)) {
    // O mesmo evento pode aparecer nas duas coleções e em mais de um alias.
    const valores = [linha.actions, linha.conversions].flatMap(lista =>
      (lista ?? []).filter(a => tipos.includes(a.action_type)).map(a => numero(a.value)))
    r[nome] = tipos.includes(tipo) ? numero(indicador.values?.[0]?.value) :
      valores.length && !valores.includes(null) ? Math.max(...valores) : null
  }
  return r
}

export async function meta(cfg, desde, ate, io = {}) {
  const url = segura(cfg.url)
  exigir(!url.search && url.pathname.endsWith('/insights'), 'Confira fonte.url. Use o endereço que termina em /insights, sem parâmetros.')
  url.search = new URLSearchParams({
    fields:'campaign_id,campaign_name,adset_id,adset_name,ad_id,ad_name,spend,impressions,clicks,results,optimization_goal,actions,conversions', level:'ad',
    time_increment:'1', limit:'500', time_range:JSON.stringify({since:desde,until:ate})
  })
  url.searchParams.set('access_token', chave(cfg.ambiente,io.ambiente))
  let pagina = url
  const linhas = []
  for (let i = 0; i < 10; i++) {
    exigir(pagina.pathname === url.pathname && !pagina.searchParams.has('method'), 'A paginação da mídia apontou para outra rota. Leitura cancelada.')
    const dados = await requisicao(pagina,{},io)
    exigir(Array.isArray(dados?.data) && !dados.error, 'Consulta de mídia incompleta.')
    linhas.push(...dados.data.map(metaLinha))
    if (!dados.paging?.next) return linhas
    pagina = segura(dados.paging.next,url)
  }
  exigir(false,'Limite de páginas da Meta. Reduza o período.')
}
