export const tipos = { conversa: 'conversas', cadastro: 'cadastros', compra: 'pedidos' }
export const metricas = ['gasto', 'impressoes', 'cliques', ...Object.values(tipos), 'receita']

export class ErroSeguro extends Error {}

export function exigir(ok, mensagem = 'Dados inválidos. Confira a configuração e a fonte.') {
  if (!ok) throw new ErroSeguro(mensagem)
}

export function numero(valor, campo = 'numérico') {
  const aviso = 'Confira o campo ' + campo + '. Use um número não negativo, sem separador de milhar.'
  if (valor == null || valor === '') return null
  exigir(typeof valor === 'number' || (typeof valor === 'string' && /^\d+(?:[.,]\d+)?$/.test(valor)), aviso)
  const n = Number(String(valor).replace(',', '.'))
  exigir(Number.isFinite(n) && n >= 0, aviso)
  return n
}

export function dataValida(dia) {
  exigir(/^\d{4}-\d{2}-\d{2}$/.test(dia) && Number.isFinite(Date.parse(dia)) &&
    new Date(dia).toISOString().slice(0, 10) === dia, 'Data inválida. Use AAAA-MM-DD.')
  return dia
}

export function avancar(dia, quantidade) {
  const data = new Date(dia)
  data.setUTCDate(data.getUTCDate() + quantidade)
  return data.toISOString().slice(0, 10)
}

export function periodo(dias, fuso, agora = new Date()) {
  exigir(Number.isInteger(dias) && dias > 0 && dias <= 366 && fuso, 'Confira o período e o fuso.')
  exigir(typeof fuso === 'string' && fuso.length>0,'Preencha fuso com uma zona de tempo válida.')
  try { new Intl.DateTimeFormat('pt-BR',{timeZone:fuso}) }
  catch { exigir(false,'Confira fuso da conta. Use uma zona como America/Sao_Paulo.') }
  const partes = new Intl.DateTimeFormat('pt-BR', {
    timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(agora)
  const hoje = partes.filter(p => p.type !== 'literal').map(p => p.value).reverse().join('-')
  return { inicio: avancar(hoje, -dias), fim: avancar(hoje, -1), anterior: avancar(hoje, -2 * dias), dias }
}

function soma(linhas, campo) {
  const valores = linhas.map(l => numero(l[campo], campo))
  return valores.length && valores.every(v => v != null) ? valores.reduce((a,b) => a + b, 0) : null
}

export function razao(a, b) {
  return a != null && b > 0 ? a / b : null
}

// Dentro do mesmo dia, prefira o total declarado de cada ramo.
// Os filhos permanecem disponíveis para os recortes mais detalhados.
export function semDuplicar(linhas) {
  const niveis = ['campanha','conjunto','anuncio']
  const chave = (l,n) => JSON.stringify([l.dia,l.canal,...niveis.slice(0,n).map(k=>l[k+'Id'] || l[k])])
  const nivel = l => l.anuncio || l.anuncioId ? 3 : l.conjunto || l.conjuntoId ? 2 : l.campanha || l.campanhaId ? 1 : 0
  const pais = new Set(linhas.filter(l=>nivel(l)<3).map(l=>chave(l,nivel(l))))
  return linhas.filter(l=>{
    for(let i=0;i<nivel(l);i++) if(pais.has(chave(l,i))) return false
    return true
  })
}

export function resumo(linhas, resultado) {
  linhas = semDuplicar(linhas)
  exigir(Object.hasOwn(tipos, resultado), 'Declare conversa, cadastro ou compra.')
  const r = Object.fromEntries(metricas.map(m => [m, soma(linhas, m)]))
  r.total = r[tipos[resultado]]
  r.custo = razao(r.gasto, r.total)
  r.roas = razao(r.receita, r.gasto)
  r.ctr = razao(r.cliques, r.impressoes)
  r.cpc = razao(r.gasto, r.cliques)
  return r
}

export function classe(c, r, parou = false) {
  if ([2, 3, 100, 101].includes(c.status)) return 'bloqueada'
  if (parou) return 'parada recente'
  if (r.gasto === 0) return 'parada'
  if (!r.gasto || r.total == null || c.excelenteAte == null || c.regularAte == null) return 'sem dado'
  const bom = Math.round(numero(c.excelenteAte) * 100)
  const teto = Math.round(numero(c.regularAte) * 100)
  exigir(teto >= bom, 'Faixas de custo invertidas.')
  if (!r.total) return Math.round(r.gasto * 100) > teto ? 'crítica' : 'sem dado'
  const custo = Math.round(r.custo * 100)
  if (custo <= bom) return 'excelente'
  return custo <= teto ? 'regular' : 'crítica'
}

export function saldo(c, gasto7, parou) {
  const media = razao(gasto7, 7)
  const valor = numero(c.saldo)
  const dias = c.prePago === true && valor != null && media > 0.5 ? Math.floor(valor / media) : null
  const alerta = dias != null && c.status === 1 && c.limiteDias != null &&
    dias <= numero(c.limiteDias) && (c.cobranca !== 'hibrido' || parou)
  return { dias, alerta }
}

function grupos(linhas, campo) {
  const contagens = new Map()
  for (const l of linhas) {
    const chave = String(l[campo] || 'sem dado').replace(/[\r\n]/g, ' ')
    contagens.set(chave, (contagens.get(chave) || 0) + 1)
  }
  return [...contagens].map(([nome,n]) => nome + ' (' + n + ')').join(', ') || null
}

export function comercial(linhas, gasto) {
  const ganhos = linhas.filter(l => l.status === 'ganho')
  const perdidos = linhas.filter(l => l.status === 'perdido')
  const vendas = linhas.length && linhas.every(l => ['ganho','perdido','aberto'].includes(l.status)) ? ganhos.length : null
  const qualificados = linhas.length && linhas.every(l => typeof l.qualificado === 'boolean')
    ? linhas.filter(l => l.qualificado).length : null
  const receita = vendas == null ? null : vendas === 0 ? 0 : soma(ganhos,'valor')
  const respostas = linhas.filter(l => l.respostaMin != null && l.respostaMin !== '')
  const cobertura = linhas.length && linhas.every(l => l.respostaMin !== undefined && l.respostaMin !== '')
  return {
    etapas: grupos(linhas,'etapa'), origens: grupos(linhas,'origem'),
    perdas: vendas == null ? null : grupos(perdidos,'motivo'),
    qualificados, vendas, receita, respondidos: cobertura ? respostas.length : null, negocios: linhas.length || null,
    custoQualificado: razao(gasto,qualificados), custoVenda: razao(gasto,vendas),
    retorno: razao(receita,gasto), tempo: razao(soma(respostas,'respostaMin'),respostas.length)
  }
}
