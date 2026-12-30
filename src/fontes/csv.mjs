import { exigir, dataValida, metricas, numero } from '../nucleo.mjs'

export function normalizar(linha) {
  const r = { dia: dataValida(linha.dia) }
  for (const k of ['canal','campanha','conjunto','anuncio','campanhaId','conjuntoId','anuncioId']) {
    if (linha[k] != null && linha[k] !== '') r[k] = String(linha[k]).trim()
  }
  for (const m of metricas) r[m] = numero(linha[m],m)
  return r
}

export function csv(texto) {
  const bruto = texto.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const separador = bruto.split('\n',1)[0].includes(';') ? ';' : ','
  const linhas = []
  let campos = []
  let valor = ''
  let aspas = false
  for (let i = 0; i <= bruto.length; i++) {
    const letra = bruto[i] ?? '\n'
    if (letra === '"') {
      if (aspas && bruto[i+1] === '"') {
        valor += '"'
        i++
      } else aspas = !aspas
    } else if (!aspas && (letra === separador || letra === '\n')) {
      campos.push(valor.trim())
      valor = ''
      if (letra === '\n') {
        if (campos.length > 1 || campos[0]) linhas.push(campos)
        campos = []
      }
    } else valor += letra
  }
  const nomes = linhas.shift()
  exigir(!aspas && nomes?.includes('dia') && new Set(nomes).size === nomes.length, 'Confira fonte.arquivo. Use dia, cabeçalhos únicos e aspas fechadas.')
  return linhas.map(valores => {
    exigir(nomes.length === valores.length, 'Confira fonte.arquivo. Cada linha deve ter o mesmo número de colunas do cabeçalho.')
    return normalizar(Object.fromEntries(nomes.map((nome,i) => [nome,valores[i]])))
  })
}
