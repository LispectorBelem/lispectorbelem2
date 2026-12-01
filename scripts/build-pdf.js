// Empacota o gerador de PDF (client/relatorio-pdf.js + pdfkit) para o navegador.
const path = require('path');
require('esbuild').buildSync({
  entryPoints: [path.join(__dirname, '..', 'client', 'relatorio-pdf.js')],
  outfile: path.join(__dirname, '..', 'public', 'js', 'relatorio-pdf.js'),
  bundle: true, minify: true, format: 'esm', platform: 'browser', target: ['es2020'],
  legalComments: 'none',
});
console.log('[build] public/js/relatorio-pdf.js gerado');
