import { comercial, exigir, numero, razao, resumo, semDuplicar } from './nucleo.mjs'
import { agrupar, bloco, formatos, limites, nome } from './midia.mjs'

function funil(registros,c,regra) {
  const {num,pct} = formatos(c)
  const linhas = []
  const taxas = []
  for(const [grupo,itens] of agrupar(registros,l=>l.funil)){
    const ordem = c.etapas ?? itens[0].ordem
    if(grupo) linhas.push('*'+nome(grupo)+'*')
    if (!ordem || itens.some(l=>!ordem.includes(l.etapa))) {
      linhas.push(comercial(itens,null).etapas || 'sem dado','Passagem: sem dado')
      continue
    }
    exigir(Array.isArray(ordem) && ordem.length && new Set(ordem).size===ordem.length,
      'Confira etapas. Use uma lista ordenada de nomes únicos.')
    let anterior
    for(const [i,etapa] of ordem.entries()){
      const aqui = itens.filter(l=>l.etapa===etapa).length
      const chegaram = itens.filter(l=>ordem.indexOf(l.etapa)>=i).length
      const taxa = razao(chegaram,anterior)
      linhas.push(nome(etapa)+': '+num(chegaram)+' chegaram · '+num(aqui)+' na etapa'+
        (i ? ' · passagem '+pct(taxa) : ''))
      if(taxa!=null) taxas.push({trecho:(grupo?nome(grupo)+' / ':'')+nome(ordem[i-1])+' para '+nome(etapa),taxa,base:anterior})
      anterior = chegaram
    }
  }
  const menor = taxas.filter(x=>x.base>=regra.minimo).sort((a,b)=>a.taxa-b.taxa)[0]
  const trava = !taxas.length ? 'sem dado' : !menor ? 'poucos dados para concluir' :
    1-menor.taxa >= regra.variacao && menor.taxa<1 ? menor.trecho+' ('+pct(menor.taxa)+' de passagem)' :
    'Nenhuma queda atingiu o limite configurado.'
  return {fluxo:linhas.join('\n') || 'sem dado',trava,trecho:menor && menor.taxa<1 && 1-menor.taxa>=regra.variacao ? menor.trecho : null}
}

function cruzar(registros,midia,c,dimensao) {
  const {num,moeda,retorno} = formatos(c)
  const canal = dimensao === 'origem'
  const campo = canal ? 'canal' : 'campanha'
  const chave = l => JSON.stringify(canal ? [l.canal] : [l.canal,l.campanha])
  const gastos = agrupar(midia.filter(l=>l[campo]),chave)
  const grupos = agrupar(registros,l=>JSON.stringify(canal?[l.origem]:[l.origem,l.campanha]))
  const linhas = []
  for(const id of new Set([...grupos.keys(),...gastos.keys()])){
    const rotulo = JSON.parse(id).map(nome).join(' / ')
    const gasto = resumo(gastos.get(id) ?? [],c.resultado).gasto
    const x = comercial(grupos.get(id) ?? [],gasto)
    linhas.push(bloco('*'+rotulo+'*: leads '+num(x.negocios)+' · qualificados '+num(x.qualificados)+' · vendas '+num(x.vendas),
      'Gasto '+moeda(gasto)+' · Receita '+moeda(x.receita)+' · Retorno '+retorno(x.retorno),
      'Por qualificado '+moeda(x.custoQualificado)+' · Por venda '+moeda(x.custoVenda)))
  }
  return linhas.join('\n') || 'sem dado'
}

export function analisarComercial(c,registros,serie,r) {
  const regra = limites(c)
  const {num,pct} = formatos(c)
  const x = comercial(registros,r.gasto)
  const fluxo = funil(registros,c,regra)
  const perdas = registros.filter(l=>l.status==='perdido')
  const motivos = [...agrupar(perdas,l=>nome(l.motivo))].sort((a,b)=>b[1].length-a[1].length)
  const motivosTexto = x.vendas==null ? 'sem dado' : bloco(...motivos.map(([k,v])=>
    k+': '+num(v.length)+' ('+pct(razao(v.length,perdas.length))+')'),perdas.length?'':'Nenhuma perda registrada.')
  const faixas = new Map(['Até 5 min','Mais de 5 min até 1 h','Mais de 1 h','Sem resposta','sem dado'].map(k=>[k,0]))
  for(const l of registros){
    const t = numero(l.respostaMin,'respostaMin')
    const faixa = l.respostaMin === null ? 'Sem resposta' : t == null ? 'sem dado' :
      t<=5 ? 'Até 5 min' : t<=60 ? 'Mais de 5 min até 1 h' : 'Mais de 1 h'
    faixas.set(faixa,faixas.get(faixa)+1)
  }
  const cobertura = faixas.get('sem dado')===0 && registros.length>0
  const faixasTexto = [...faixas].filter(([k,n])=>cobertura && k!=='sem dado' || n>0)
    .map(([k,n])=>k+': '+num(n)+' ('+pct(razao(n,registros.length))+')').join('\n') || 'sem dado'
  const acoes = []
  if(registros.length<regra.minimo) acoes.push('poucos dados para concluir')
  else {
    if(fluxo.trecho) acoes.push('Revise os negócios na passagem de '+fluxo.trecho+'.')
    if(cobertura && faixas.get('Sem resposta')/registros.length>=regra.variacao && faixas.get('Sem resposta')>0)
      acoes.push('Confira a fila de leads sem resposta e atribua um responsável.')
    if(x.vendas!=null && perdas.length>=regra.minimo && motivos[0][1].length/perdas.length>=regra.variacao)
      acoes.push('Revise as perdas da categoria “'+motivos[0][0]+'” com a equipe.')
    if(!acoes.length) acoes.push('Valide a origem e o estágio dos negócios com a equipe.')
  }
  const midia = r.gasto==null ? [] : semDuplicar(serie)
  const minutos = x.tempo == null ? null : Math.round(x.tempo)
  const tempoMedio = minutos == null ? 'sem dado' : x.tempo < 1 ? 'menos de 1 min' : minutos < 60 ? minutos+' min' :
    Math.floor(minutos/60)+' h'+(minutos%60 ? ' '+minutos%60+' min' : '')
  return {
    ...x,...fluxo, tempoMedio, motivosTexto, faixasTexto,
    porOrigem:cruzar(registros,midia,c,'origem'),porCampanha:cruzar(registros,midia,c,'campanha'),
    acoes:acoes.map((a,i)=>(i+1)+'. '+a).join('\n'),
    retornoTexto:formatos(c).retorno(x.retorno),
    taxaVenda:pct(razao(x.vendas,x.negocios)), taxaQualificacao:pct(razao(x.qualificados,x.negocios))
  }
}
