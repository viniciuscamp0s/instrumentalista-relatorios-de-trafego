import { exigir, ErroSeguro } from './nucleo.mjs'

export function segura(endereco, fixa = endereco) {
  exigir(URL.canParse(endereco), 'Confira o campo url. Informe um endereço HTTPS válido.')
  const url = new URL(endereco)
  exigir(url.protocol === 'https:' && !url.username && !url.password &&
    !url.hash && url.origin === new URL(fixa).origin, 'Confira url. Use HTTPS no host configurado e remova usuário, senha e fragmento.')
  return url
}

export function chave(nome, ambiente = process.env) {
  exigir(typeof nome === 'string' && /^[A-Za-z_][A-Za-z_0-9]*$/.test(nome),
    'Informe o nome da variável no campo ambiente da fonte ou do destino.')
  exigir(Object.hasOwn(ambiente,nome) && ambiente[nome]?.trim(), 'Defina a variável ' + nome + ' no ambiente do processo.')
  return ambiente[nome]
}

export function limite(n, teto) {
  exigir(n === undefined || (Number.isInteger(n) && n > 0 && n <= teto),
    'Confira maxPaginas, maxBytes e tempoMs. Use inteiros positivos até o teto do guia.')
  return n ?? teto
}

export async function requisicao(url, headers, io, corpo, leitura = false) {
  const { fetch = globalThis.fetch, maxBytes, tempoMs } = io
  const sinal = AbortSignal.timeout(limite(tempoMs, 15000))
  const teto = limite(maxBytes, 2000000)
  let motivo = 'Confira url, a conexão e o formato JSON da resposta.'
  try {
    const resposta = await fetch(segura(url), {
      method: corpo === undefined ? 'GET' : 'POST', redirect: 'error', signal: sinal,
      headers, body: corpo === undefined ? undefined : JSON.stringify(corpo)
    })
    if (!resposta.ok) motivo = 'HTTP ' + Number(resposta.status) + '. ' + (
      [401,403].includes(resposta.status) ? 'Confira a variável de acesso e a permissão de leitura.' :
      resposta.status === 404 ? 'Confira url, conta e versão.' :
      resposta.status === 429 ? 'Limite de pedidos do serviço. Aguarde um minuto ou reduza o período.' :
      'Confira a configuração e tente mais tarde.')
    exigir(resposta.ok && !resposta.redirected)
    if (resposta.url) segura(resposta.url,url)
    motivo = 'Resposta acima de maxBytes ou fora do formato JSON.'
    exigir(Number(resposta.headers.get('content-length')) <= teto)
    const partes = []
    let tamanho = 0
    for await (const parte of resposta.body ?? []) {
      tamanho += parte.length
      exigir(tamanho <= teto)
      partes.push(parte)
    }
    return tamanho ? JSON.parse(Buffer.concat(partes).toString('utf8')) : null
  } catch {
    if (sinal.aborted) motivo = 'O serviço passou do tempo limite (tempoMs).'
    throw new ErroSeguro(corpo === undefined || leitura ? 'Falha de leitura. ' + motivo :
      'Envio sem confirmação. Verifique o destino antes de repetir.')
  }
}

export function campo(objeto, caminho) {
  if (!caminho) return objeto
  return caminho.split('.').reduce((valor, nome) =>
    valor != null && Object.hasOwn(valor, nome) ? valor[nome] : undefined, objeto)
}
