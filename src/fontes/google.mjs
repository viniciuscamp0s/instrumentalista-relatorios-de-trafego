import { chave, requisicao } from '../http.mjs'
import { tipos, exigir, dataValida, numero } from '../nucleo.mjs'
import { normalizar } from './csv.mjs'

// Exportação diária de leitura com uma ação de conversão por arquivo.
export function google(linhas, conversao) {
  exigir(Object.hasOwn(tipos,conversao), 'Identifique a conversão do Google Ads.')
  exigir(Array.isArray(linhas), 'Confira arquivo do Google. Use uma lista JSON.')
  return linhas.map(l => {
    const campo = tipos[conversao]
    exigir(l.conversoes == null || l[campo] == null, 'Conversão repetida na exportação.')
    return normalizar({canal:'Google',...l, [campo]: l.conversoes ?? l[campo]})
  })
}

export async function searchStream(cfg, desde, ate, io = {}) {
  exigir(typeof cfg.versao === 'string' && /^v[0-9]+$/.test(cfg.versao), 'Confira versao do Google Ads. Use v seguido de dígitos.')
  exigir(typeof cfg.cliente === 'string' && /^\d+$/.test(cfg.cliente), 'Preencha cliente do Google Ads com dígitos.')
  exigir(cfg.ambiente && cfg.desenvolvedorAmbiente,'Informe ambiente e desenvolvedorAmbiente com os nomes das variáveis de leitura do Google Ads.')
  exigir(Object.hasOwn(tipos,cfg.conversao), 'Declare conversao do Google Ads na fonte.')
  const url = new URL('https://googleads.googleapis.com/' + cfg.versao + '/customers/' + cfg.cliente + '/googleAds:searchStream')
  const headers = {
    'Content-Type':'application/json',
    Authorization:'Bearer ' + chave(cfg.ambiente,io.ambiente),
    'developer-token':chave(cfg.desenvolvedorAmbiente,io.ambiente)
  }
  if (cfg.gerenteAmbiente) {
    headers['login-customer-id'] = chave(cfg.gerenteAmbiente,io.ambiente)
    exigir(/^\d+$/.test(headers['login-customer-id']), 'Confira gerenteAmbiente. Use dígitos.')
  }
  const query = [
    'SELECT segments.date, campaign.id, campaign.name, ad_group.id, ad_group.name,',
    'ad_group_ad.ad.id, ad_group_ad.ad.name, metrics.cost_micros, metrics.impressions,',
    'metrics.clicks, metrics.conversions FROM ad_group_ad',
    "WHERE segments.date BETWEEN '" + dataValida(desde) + "' AND '" + dataValida(ate) + "'"
  ].join(' ')
  const blocos = await requisicao(url,headers,io,{query},true)
  exigir(Array.isArray(blocos), 'Confira a resposta searchStream e a versão configurada.')
  const linhas = []
  for (const bloco of blocos) {
    exigir(bloco && !bloco.error && (bloco.results === undefined || Array.isArray(bloco.results)),
      'Resposta incompleta. Confira results do Google Ads.')
    for (const r of bloco.results ?? []) {
      const m = r.metrics
      exigir(m && r.segments?.date, 'Confira metrics e segments.date na consulta Google Ads.')
      const micros = numero(m.costMicros,'costMicros')
      linhas.push({
        dia:r.segments.date, campanha:r.campaign?.name, campanhaId:r.campaign?.id,
        conjunto:r.adGroup?.name, conjuntoId:r.adGroup?.id,
        anuncio:r.adGroupAd?.ad?.name, anuncioId:r.adGroupAd?.ad?.id,
        gasto:micros == null ? null : micros / 1e6,
        impressoes:m.impressions, cliques:m.clicks, conversoes:m.conversions
      })
    }
  }
  return google(linhas,cfg.conversao)
}
