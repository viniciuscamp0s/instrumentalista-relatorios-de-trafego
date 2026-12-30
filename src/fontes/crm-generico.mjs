import { chave, segura, campo, requisicao, limite } from '../http.mjs'
import { exigir, dataValida } from '../nucleo.mjs'

export async function generico(cfg, io = {}) {
  const fixa = segura(cfg.url)
  exigir(io.url === undefined && !fixa.searchParams.has('method'), 'Use em url apenas o endereço fixo de leitura, sem o parâmetro method.')
  const nome = cfg.cabecalho
  exigir(nome && /^[a-z][a-z0-9_-]*$/i.test(nome) &&
    !/^(host|connection|content-length|transfer-encoding|x-http-method-override)$/i.test(nome),
    'Preencha cabecalho com o nome do cabeçalho de acesso, como Authorization.')
  const headers = { [nome]: (cfg.prefixo ?? '') + chave(cfg.ambiente, io.ambiente) }
  const linhas = []
  const max = limite(cfg.maxPaginas, 100)
  const paginado = Boolean(cfg.mais && cfg.pagina)
  const unica = cfg.paginaUnica === true && !cfg.mais && !cfg.pagina
  exigir(cfg.campos?.dia && (unica || (paginado && !cfg.paginaUnica)),
    'Declare a paginação ou confirme página única.')
  for (let pagina = 1; pagina <= max; pagina++) {
    const url = new URL(fixa)
    if (cfg.pagina) url.searchParams.set(cfg.pagina, String(pagina))
    const resposta = await requisicao(url, headers, {fetch:io.fetch, maxBytes:cfg.maxBytes, tempoMs:cfg.tempoMs})
    const registros = campo(resposta,cfg.lista)
    exigir(Array.isArray(registros) && !resposta?.error, 'Confira a lista do CRM.')
    for (const registro of registros) {
      const linha = Object.fromEntries(Object.entries(cfg.campos).map(([k,v]) => [k,campo(registro,v)]))
      dataValida(linha.dia)
      linhas.push(linha)
    }
    const mais = cfg.mais ? campo(resposta, cfg.mais) : false
    exigir(typeof mais === 'boolean', 'Confira o indicador de paginação.')
    if (!mais) return linhas
  }
  exigir(false,'Paginação incompleta. Confira maxPaginas do CRM.')
}
