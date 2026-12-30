import { avancar, exigir, razao, resumo, tipos } from './nucleo.mjs'

export const dataBR = dia => dia.split('-').reverse().join('/')
export const intervalo = (linhas,de,ate) => linhas.filter(l=>l.dia >= de && l.dia <= ate)
export const periodoBR = (de,ate) => de === ate ? dataBR(de) : dataBR(de) + ' a ' + dataBR(ate)
export const bloco = (...partes) => partes.filter(Boolean).join('\n')
export const nome = valor => String(valor || 'sem dado').replace(/[\r\n]+/g,' ').trim() || 'sem dado'

export function agrupar(linhas,chave) {
  const grupos = new Map()
  for (const l of linhas) {
    const k = chave(l)
    if (!grupos.has(k)) grupos.set(k,[])
    grupos.get(k).push(l)
  }
  return grupos
}

export function formatos(c) {
  const dinheiro = new Intl.NumberFormat('pt-BR',{style:'currency',currency:c.moeda ?? 'BRL'})
  const decimal = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2})
  const percentual = new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:1})
  const fmt = (f,v) => v == null ? 'sem dado' : f.format(v)
  const num = v => fmt(decimal,v)
  const moeda = v => fmt(dinheiro,v)
  const pct = v => fmt(percentual,v)
  const resultado = (v,tipo=c.resultado) => v == null ? 'sem dado' : num(v) + ' ' + (v===1 ? {cadastro:'cadastro',conversa:'conversa',compra:'pedido'}[tipo] : tipos[tipo])
  const retorno = v => v == null ? 'sem dado' : num(v) + 'x'
  return {num,moeda,pct,resultado,retorno}
}

export function medir(linhas,de,ate,tipo) {
  const serie = intervalo(linhas,de,ate)
  const esperados = (Date.parse(ate) - Date.parse(de)) / 86400000 + 1
  return resumo(new Set(serie.map(l=>l.dia)).size === esperados ? serie : [],tipo)
}

export function limites(c) {
  const minimo = c.amostraMinima ?? 1
  const variacao = c.variacaoMinima ?? 0.1
  exigir(Number.isInteger(minimo) && minimo > 0,'Informe amostraMinima como inteiro positivo.')
  exigir(Number.isFinite(variacao) && variacao >= 0,'Defina variacaoMinima como fração não negativa.')
  const acima = c.custoAcimaDaMedia ?? 0.2
  const reavaliar = c.reavaliarEmDias ?? 7
  exigir(Number.isFinite(acima) && acima >= 0,'Defina custoAcimaDaMedia como fração não negativa.')
  exigir(Number.isInteger(reavaliar) && reavaliar > 0,'Informe reavaliarEmDias como inteiro positivo.')
  return {minimo,variacao,acima,reavaliar}
}

const porResultado = {cadastro:'cadastro',conversa:'conversa',compra:'pedido'}

// Regras de próximo passo: citam campanha, anúncio e números, sem atribuir causa.
function proximosPassos(c,p,regra,{paradas,campanhas,anuncios,media}) {
  const {moeda,pct} = formatos(c)
  const unidade = porResultado[c.resultado]
  const passos = []
  const parada = new Set(paradas.map(x=>x.rotulo))
  const ativa = x => ![...parada].some(r=>x.rotulo===r || x.rotulo.startsWith(r+' / '))
  if (paradas.length) {
    const texto = (c.proximoPasso?.trim() || 'Conferir a programação e a forma de pagamento').replace(/\.$/,'')
    passos.push(texto+'. Sem gasto ontem: '+paradas.map(x=>'“'+x.rotulo+'”').join(', ')+'.')
  }
  if (media > 0) {
    const caras = campanhas.filter(x=>ativa(x) && x.total>=regra.minimo && x.custo!=null &&
      x.custo > media && x.custo/media-1 >= regra.acima).sort((a,b)=>b.custo-a.custo)
    if (caras.length) passos.push('Revisar criativo e público de “'+caras[0].rotulo+'”: '+moeda(caras[0].custo)+' por '+unidade+
      ', '+pct(caras[0].custo/media-1)+' acima da média da conta ('+moeda(media)+').')
    const semResultado = campanhas.filter(x=>ativa(x) && x.total===0 && x.gasto > media*(1+regra.acima))
      .sort((a,b)=>b.gasto-a.gasto)
    if (semResultado.length) passos.push('Conferir a medição e o anúncio de “'+semResultado[0].rotulo+'”: '+
      moeda(semResultado[0].gasto)+' de gasto sem '+unidade+' registrado.')
    const base = anuncios.find(ativa)
    if (base && anuncios.length>1 && base.custo < media && 1-base.custo/media >= regra.acima)
      passos.push('Usar o anúncio “'+base.rotulo+'” ('+moeda(base.custo)+' por '+unidade+') como base da próxima variação.')
  }
  if (passos.length) return passos.slice(0,3)
  if (!campanhas.length) return ['Conferir a cobertura da exportação e a medição dos resultados.']
  const data = dataBR(avancar(p.fim,1+regra.reavaliar))
  const poucos = !campanhas.some(x=>x.total>=regra.minimo)
  return [(poucos ? 'Poucos dados para concluir: manter' : 'Manter')+' como está e reavaliar em '+data+'.']
}

function comparar(atual,base,regra) {
  if (atual.total == null || base.total == null) return 'sem dado para comparar custos'
  if (atual.total < regra.minimo || base.total < regra.minimo) return 'poucos dados para concluir'
  if (atual.custo == null || base.custo == null) return 'sem dado para comparar custos'
  const a = Math.round(atual.custo*100)
  const b = Math.round(base.custo*100)
  if (a === b || Math.abs(a-b) < b*regra.variacao) return 'custo por resultado estável'
  return a < b ? 'o custo por resultado caiu' : 'o custo por resultado subiu'
}

export function recortes(linhas,c,campo) {
  const campos = ['canal','campanha','conjunto','anuncio']
  const dimensoes = campos.slice(0,campos.indexOf(campo)+1)
  const chave = l => JSON.stringify(dimensoes.map(k=>l[k+'Id'] || l[k]))
  const grupos = agrupar(linhas.filter(l=>l[campo] || l[campo+'Id']),chave)
  return [...grupos].map(([id,grupo])=>{
    const l = grupo[0]
    const rotulo = dimensoes.map(k=>l[k] || (l[k+'Id'] ? k + ' ' + l[k+'Id'] : null)).filter(Boolean).map(nome).join(' / ')
    return {id,rotulo,...resumo(grupo,c.resultado)}
  })
}

export function analisarMidia(c,p,linhas,r,antes,modelo) {
  const {num,moeda,pct,resultado,retorno} = formatos(c)
  const regra = limites(c)
  const diaria = modelo === 'diario'
  const serie = intervalo(linhas,diaria ? p.fim : p.inicio,p.fim)
  const diasEsperados = diaria ? 1 : (Date.parse(p.fim)-Date.parse(p.inicio))/86400000 + 1
  const coberta = new Set(serie.map(l=>l.dia)).size === diasEsperados ? serie : []
  const anterior = antes.total == null ? [] : intervalo(linhas,p.anterior,avancar(p.inicio,-1))
  const inicioBase = avancar(p.fim,-7)
  const fimBase = avancar(p.fim,-1)
  const base = diaria ? medir(linhas,inicioBase,fimBase,c.resultado) : antes
  const atual = diaria ? medir(linhas,p.fim,p.fim,c.resultado) : r
  const leitura = comparar(atual,base,regra)
  const variacao = (a,b) => {
    const d = a == null ? null : razao(a-b,b)
    return d == null ? 'sem dado' : Math.abs(d) < 0.0005 ? 'estável' : (d>0?'+':'') + pct(d)
  }
  const canais = recortes(coberta,c,'canal')
  const campanhas = recortes(coberta,c,'campanha')
  const anuncios = recortes(coberta,c,'anuncio')
  const classificaveis = itens => itens.filter(x=>x.total>=regra.minimo && x.custo!=null)
    .sort((a,b)=>Math.round(a.custo*100)-Math.round(b.custo*100) || b.total-a.total)
  const numeros = x => resultado(x.total) + ' · Gasto ' + moeda(x.gasto) + ' · Custo ' + moeda(x.custo)
  const linha = (x,i) => bloco('*' + (Number.isInteger(i) ? i+1 + '. ' : '') + x.rotulo + '*', numeros(x))
  const lista = itens => itens.map(x=>linha(x)).join('\n') || 'sem dado'
  const melhores = classificaveis(anuncios).slice(0,3)
  const ranking = classificaveis(campanhas)
  const outros = campanhas.filter(x=>!ranking.includes(x))
  const previas = new Map(recortes(anterior,c,'campanha').map(x=>[x.id,x]))
  const pioras = []
  let comparaveis = 0
  let insuficientes = 0
  for(const x of campanhas){
    const previa = previas.get(x.id)
    if (!previa) continue
    const avaliacao = comparar(x,previa,regra)
    if (avaliacao.startsWith('sem dado')) continue
    if (avaliacao.startsWith('poucos dados')) {
      insuficientes++
      continue
    }
    comparaveis++
    if (avaliacao.endsWith('subiu')) {
      pioras.push('*' + x.rotulo + '*\nCusto de ' + moeda(previa.custo) + ' para ' + moeda(x.custo) +
        ' (' + variacao(x.custo,previa.custo) + ')')
    }
  }
  const semanas = []
  for(let de=p.inicio;de<=p.fim;de=avancar(de,7)){
    const ate = avancar(de,6) > p.fim ? p.fim : avancar(de,6)
    const dias = (Date.parse(ate)-Date.parse(de))/86400000 + 1
    const parcial = dias < 7 ? ' (semana parcial: ' + dias + (dias===1?' dia)':' dias)') : ''
    semanas.push(linha({rotulo:periodoBR(de,ate)+parcial,...medir(linhas,de,ate,c.resultado)}))
  }
  const referencia = recortes(intervalo(linhas,inicioBase,fimBase),c,'campanha')
  const paradas = recortes(intervalo(linhas,p.fim,p.fim),c,'campanha')
    .filter(x=>x.gasto===0 && referencia.some(y=>y.id===x.id && y.gasto>0))
  // O diário lê custo e anúncio em sete dias: um dia sozinho é amostra curta.
  let janela = {campanhas,anuncios,media:r.custo}
  if (diaria) {
    const de = avancar(p.fim,-6)
    const semana = medir(linhas,de,p.fim,c.resultado)
    const serie7 = semana.gasto == null ? [] : intervalo(linhas,de,p.fim)
    janela = {campanhas:recortes(serie7,c,'campanha'),anuncios:recortes(serie7,c,'anuncio'),media:semana.custo}
  }
  const passos = proximosPassos(c,p,regra,{paradas,...janela,anuncios:classificaveis(janela.anuncios)})
  const semEntrega = diaria && atual.gasto===0
  const numerados = passos.length===1 ? passos[0] : passos.map((x,i)=>(i+1)+'. '+x).join('\n')
  const exibidas = diaria ? campanhas.filter(x=>x.gasto>0||x.impressoes>0||x.total>0) : campanhas
  const semRanking = anuncios.some(x=>x.total!=null && x.gasto!=null) ? 'poucos dados para concluir' : 'sem dado'
  const referenciaDia = bloco('Média diária dos 7 dias anteriores ('+periodoBR(inicioBase,fimBase)+')',
    resultado(razao(base.total,7))+' · Gasto '+moeda(razao(base.gasto,7))+' · Custo '+moeda(base.custo))
  return {
    resumoDia:semEntrega ? bloco('*Sem entrega ontem*' + (atual.total>0 ? ' (' + resultado(atual.total) + ' registrados)' : ''),
      'Confira saldo e forma de pagamento, limite de gasto, programação e anúncios pausados ou reprovados.') :
      bloco(resultado(atual.total)+' · Gasto '+moeda(atual.gasto),'Custo por resultado: '+moeda(atual.custo)),
    blocoDetalhe:semEntrega ? '' : bloco('*Por canal*',lista(canais),'\n*Por campanha com entrega*',lista(exibidas),
      '\n*Melhor anúncio por custo*',melhores.length ? linha(melhores[0]) : semRanking),
    passoDia:passos[0],
    resultadoTexto:resultado(r.total), resultadoAntes:resultado(antes.total), ontemTexto:resultado(atual.total), gastoDia:moeda(atual.gasto), custoDia:moeda(atual.custo),
    comparacaoDia:semEntrega ? referenciaDia : bloco(referenciaDia,
      'Ontem contra a média: volume '+variacao(atual.total,razao(base.total,7))+' · gasto '+variacao(atual.gasto,razao(base.gasto,7))+' · custo '+variacao(atual.custo,base.custo),
      leitura.charAt(0).toUpperCase()+leitura.slice(1)+'.'),
    vencedor:melhores.length ? linha(melhores[0]) : semRanking,
    vencedores:melhores.map(linha).join('\n') || semRanking,
    alerta:paradas.length ? '⚠️ *Sem gasto ontem após veiculação recente*\n'+paradas.map(x=>x.rotulo).join('\n') : semEntrega && base.gasto>0 ? '⚠️ Sem gasto ontem após veiculação recente.' : '',
    paradas:paradas.map(x=>x.rotulo),
    analise:leitura.charAt(0).toUpperCase()+leitura.slice(1)+'.', acao:numerados,
    ranking:bloco(...ranking.map(linha),outros.length?'Sem classificação:\n'+lista(outros):'',campanhas.length?'':'sem dado'),
    piorou:pioras.join('\n') || (comparaveis ? 'Sem aumento confirmado nas campanhas comparáveis.' :
      insuficientes ? 'poucos dados para concluir' : 'sem dado'),
    mudancas:'Resultados: '+variacao(r.total,antes.total)+' · Gasto: '+variacao(r.gasto,antes.gasto)+' · Custo: '+variacao(r.custo,antes.custo),
    executivo:'O período registrou '+resultado(r.total)+' com gasto de '+moeda(r.gasto)+'. '+
      'O custo por resultado ficou em '+moeda(r.custo)+'. Veredito: '+leitura+'.',
    tabela:[['Por canal',canais],['Por campanha',campanhas]].map(([titulo,itens])=>bloco('_'+titulo+'_',
      ...itens.map(x=>bloco(linha(x),'Receita '+moeda(x.receita)+' · Retorno '+retorno(x.roas))),
      itens.length?'':'sem dado')).join('\n\n'),
    semanas:semanas.join('\n'),
    aprendizado:leitura === 'poucos dados para concluir' ? leitura : bloco('Na comparação com o período anterior, '+leitura+'.',
      ranking.length ? 'O menor custo entre as campanhas avaliadas foi '+moeda(ranking[0].custo)+' em '+ranking[0].rotulo+'.':''),
    recomendacoes:numerados,
    ticket:moeda(razao(r.receita,r.pedidos)),
    entrega:bloco(...canais.map(x=>bloco('*'+x.rotulo+'*: '+resultado(x.pedidos,'compra'),
      'Receita '+moeda(x.receita)+' · Gasto '+moeda(x.gasto)+' · Retorno '+retorno(x.roas),
      'Ticket médio '+moeda(razao(x.receita,x.pedidos))+' · Custo por pedido '+moeda(razao(x.gasto,x.pedidos)))),
      canais.length?'':'sem dado')
  }
}
