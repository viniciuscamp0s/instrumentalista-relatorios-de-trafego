import { readFile } from 'node:fs/promises'
import { avancar, exigir, periodo, razao, classe, saldo, tipos, dataValida, numero, ErroSeguro } from './nucleo.mjs'
import { csv } from './fontes/csv.mjs'
import { analisarMidia, intervalo, medir, dataBR, periodoBR } from './midia.mjs'
import { analisarComercial } from './comercial.mjs'
import { google, searchStream } from './fontes/google.mjs'
import { meta } from './fontes/meta.mjs'
import { generico } from './fontes/crm-generico.mjs'
import { openCRM } from './fontes/open-crm.mjs'

const comerciais = ['funil','qualificados','vendas','resposta','perdas','comercial']
export const modelos = ['diario','semanal','mensal','status','saldo','parada','pedidos',...comerciais]
async function arquivo(caminho,campo) {
  exigir(caminho, 'Preencha o campo ' + campo + ' com o caminho do arquivo local.')
  try {
    return (await readFile(caminho,'utf8')).replace(/^\uFEFF/,'')
  } catch {
    exigir(false,'Arquivo ausente ou ilegível. Confira ' + campo + ' e a permissão de leitura.')
  }
}

export async function ler(caminho,campo='config.local.json') {
  const texto = await arquivo(caminho,campo)
  try { return JSON.parse(texto) }
  catch { exigir(false,'Corrija a sintaxe JSON do arquivo indicado em ' + campo + '.') }
}

async function midia(fonte, inicio, hoje, io) {
  exigir(fonte?.tipo,'Configure fonte.tipo na conta.')
  switch (fonte.tipo) {
    case 'csv': return csv(await arquivo(fonte.arquivo,'fonte.arquivo'))
    case 'google': return fonte.arquivo ? google(await ler(fonte.arquivo,'fonte.arquivo'),fonte.conversao) : searchStream(fonte,inicio,hoje,io)
    case 'meta': return meta(fonte,inicio,hoje,io)
    default: exigir(false,'Confira fonte.tipo. Escolha csv, google ou meta.')
  }
}

async function negocios(crm, io) {
  switch (crm?.tipo) {
    case 'json': {
      const linhas = await ler(crm.arquivo,'crm.arquivo')
      exigir(Array.isArray(linhas),'Use uma lista JSON em crm.arquivo.')
      for (const l of linhas) dataValida(l.dia)
      return linhas
    }
    case 'generico': return generico(crm,io)
    case 'open-crm': return openCRM(crm,io)
    default: exigir(false,'Configure crm.tipo com json, generico ou open-crm.')
  }
}

async function origem(rotulo, leitura) {
  try { return await leitura() }
  catch (erro) {
    if (erro instanceof ErroSeguro) throw new ErroSeguro(rotulo + ': ' + erro.message)
    throw erro
  }
}

function duracao(c, previsao, gasto7, moeda) {
  if (previsao.dias == null) return { duracao:'Duração estimada: sem dado', recarga:'' }
  const falta = Math.ceil(gasto7 - numero(c.saldo))
  const dinheiro = new Intl.NumberFormat('pt-BR',{style:'currency',currency:moeda})
  return {
    duracao:previsao.dias < 1 ? 'Dura menos de 1 dia' : 'Dura cerca de ' + previsao.dias + (previsao.dias===1?' dia':' dias'),
    recarga:falta > 0 ? 'Recarga sugerida para 7 dias pelo ritmo recente: cerca de ' + dinheiro.format(falta) + ' (estimativa).' :
      'O saldo cobre 7 dias pelo ritmo recente (estimativa).'
  }
}

function formatar(dados, moeda) {
  const dinheiro = new Intl.NumberFormat('pt-BR',{style:'currency',currency:moeda})
  const percentual = new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:2})
  const decimal = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2})
  const valores = { ...dados }
  for (const [k,v] of Object.entries(dados)) {
    if (v == null) valores[k] = 'sem dado'
    else if (typeof v === 'number') {
      if (/^(gasto|custo|receita|saldo|cpc|ontem|hoje)/.test(k)) valores[k] = dinheiro.format(v)
      else if (['ctr','delta'].includes(k)) valores[k] = percentual.format(v)
      else valores[k] = decimal.format(v)
    }
  }
  return valores
}

export async function gerar(c, modelo, dias, io) {
  exigir(modelos.includes(modelo),'Confira --modelo no README.')
  exigir(c?.nome && Object.hasOwn(tipos,c.resultado),'Preencha nome e resultado da conta com conversa, cadastro ou compra.')
  if(modelo==='status') dias = 7
  if(modelo==='pedidos') c = {...c,resultado:'compra'}
  exigir(!c.moeda || /^[a-z]{3}$/i.test(c.moeda),'Confira moeda. Use três letras, como BRL.')
  const p = periodo(dias,c.fuso,io.agora)
  const hoje = avancar(p.fim,1)
  const inicio7 = avancar(hoje,-7)
  const cobertura = modelo==='diario' ? avancar(p.fim,-7) : inicio7
  const desde = p.anterior < cobertura ? p.anterior : cobertura
  const linhas = await origem('Fonte de mídia',()=>midia(c.fonte,desde,hoje,io))
  const calcular = (de,ate) => medir(linhas,de,ate,c.resultado)
  const r = calcular(p.inicio,p.fim)
  const antes = calcular(p.anterior,avancar(p.inicio,-1))
  const semana = calcular(inicio7,p.fim)
  const gasto7 = semana.gasto
  const ontem = calcular(p.fim,p.fim).gasto
  const parcial = calcular(hoje,hoje).gasto
  const parou = gasto7 > 0 && ontem === 0 && parcial === 0
  const faixa = classe(c,semana,parou)
  const previsao = saldo(c,gasto7,parou)
  const parada = faixa === 'bloqueada' || parou || (gasto7 === 0 && parcial === 0)
  const situacao = faixa === 'bloqueada' ? 'Confira a restrição na conta.' :
    parou ? 'Parada recente. Confira pagamento e programação.' :
    parcial > 0 ? 'Há gasto hoje.' : gasto7 === 0 && parcial === 0 ? 'Sem veiculação.' : 'Parada sem confirmação.'
  const passo = parada ? (c.proximoPasso?.trim() || (faixa === 'bloqueada' ? 'Conferir a restrição na conta.' :
    'Conferir a programação e a forma de pagamento.')) : null
  let crm = {}
  if (comerciais.includes(modelo)) {
    const registros = await origem('CRM',()=>negocios(c.crm,{...io,fuso:c.fuso}))
    crm = analisarComercial(c,intervalo(registros,p.inicio,p.fim),intervalo(linhas,p.inicio,p.fim),r)
  }

  const analise = analisarMidia(c,p,linhas,r,antes,modelo)
  const dados = formatar({
    ...p, ...r, ...crm, receita:r.receita, receitaCRM:crm.receita, nome:c.nome,
    tipo:tipos[c.resultado], fonte:c.fonte.tipo, classe:faixa, passo, situacao,
    gasto7, ontem, hoje:parcial, saldo:c.saldo, autonomia:previsao.dias,
    avisoSaldo:previsao.alerta ? 'Alerta de saldo. Confira a recarga.' : 'Sem alerta confirmado.',
    totalAnterior:antes.total, gastoAnterior:antes.gasto,
    custoAnterior:antes.custo, delta:r.total == null ? null : razao(r.total - antes.total,antes.total),
    ...analise,
    ...duracao(c,previsao,gasto7,c.moeda ?? 'BRL'),
    listaParadas:analise.paradas.length ? 'Campanhas sem gasto ontem:\n' + analise.paradas.join('\n') +
      '\nConferir a programação e o pagamento delas.' : '',
    paradas:analise.paradas.length,
    inicio:dataBR(p.inicio),fim:dataBR(p.fim),anterior:dataBR(p.anterior),fimAnterior:dataBR(avancar(p.inicio,-1)),
    janela:periodoBR(p.inicio,p.fim),janelaAnterior:periodoBR(p.anterior,avancar(p.inicio,-1)),
    dataHoje:dataBR(hoje), janela7:periodoBR(inicio7,p.fim),
    diasTexto:dias===1?'1 dia':dias+' dias'
  },c.moeda ?? 'BRL')
  const texto = await arquivo(new URL('../modelos/' + modelo + '.txt',import.meta.url),'modelos/'+modelo+'.txt')
  if(modelo==='pedidos') dados.roas = r.roas == null ? 'sem dado' : dados.roas+'x'
  // Conta inteira parada ou bloqueada: a verificação vem antes de qualquer análise de custo.
  if (passo && ['diario','semanal','mensal','pedidos'].includes(modelo)) {
    const acao = passo + (analise.paradas.length ? ' Sem gasto ontem: ' + analise.paradas.join(', ') + '.' : '')
    dados.acao = acao
    dados.recomendacoes = acao
    dados.passoDia = acao
  }
  // Nas telas de saldo e parada a própria situação já orienta; o texto extra é o combinado da conta.
  const extra = c.proximoPasso?.trim() || faixa === 'bloqueada' ? passo : null
  const mensagem = texto.replace(/\{\{(\w+)\}\}/g, (_,k) => {
    exigir(Object.hasOwn(dados,k),'Confira as variáveis entre chaves no arquivo do modelo.')
    if (k === 'passo') return extra ?? ''
    return dados[k]
  }).trim().replace(/\n{3,}/g,'\n\n')
  if (modelo === 'status' && io.ordenar) io.ordenar(faixa)
  return mensagem
}
