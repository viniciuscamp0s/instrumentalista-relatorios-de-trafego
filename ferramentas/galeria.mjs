import { writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { executar, modelos } from '../relatorio.mjs'

export async function galeria() {
  const partes = ['# Galeria de relatórios','Prévia local com dados fictícios. Rode `node ferramentas/galeria.mjs` para atualizar.']
  for(const modelo of modelos){
    const args = ['--exemplo','--modelo',modelo]
    if(modelo==='pedidos') args.push('--conta','vitrine')
    partes.push('## '+modelo,'`node relatorio.mjs '+args.join(' ')+'`',
      '~~~text\n'+await executar(args,{fetch:()=>{throw new Error('A galeria exige fontes locais.')}})+'\n~~~')
  }
  return partes.join('\n\n')+'\n'
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  await writeFile(new URL('../docs/galeria.md',import.meta.url),await galeria())
}
