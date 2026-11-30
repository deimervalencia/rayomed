import fs from 'node:fs'
fs.rmSync('dist', { recursive: true, force: true })
fs.mkdirSync('dist', { recursive: true })
for (const file of ['index.html', 'app.js', 'lib.js', 'styles.css', 'favicon.svg', 'questions.json', 'sw.js', 'manifest.webmanifest']) {
  const source = fs.existsSync(file) ? file : `public/${file}`
  fs.copyFileSync(source, `dist/${file}`)
}
fs.writeFileSync('dist/.nojekyll','')
console.log('Publicación estática preparada en dist/')

// Prototipo independiente: preservar Discovery Studio en la raíz.
const demoRoot='rayomed-poc/prototype'
if(fs.existsSync(`${demoRoot}/index.html`)){
 fs.mkdirSync('dist/prototype/src',{recursive:true})
 for(const file of ['index.html','styles.css','favicon.svg'])fs.copyFileSync(`${demoRoot}/${file}`,`dist/prototype/${file}`)
 for(const file of ['domain.js','main.js','seed.js','state.js','views.js'])fs.copyFileSync(`${demoRoot}/src/${file}`,`dist/prototype/src/${file}`)
 console.log('Prototipo disponible en dist/prototype/')
}
