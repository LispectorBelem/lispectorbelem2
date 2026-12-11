// Gera o PDF do relatório de aula NO NAVEGADOR, no papel timbrado da Lispector,
// seguindo o layout do modelo enviado (A4). Assim o servidor (Cloudflare, plano gratuito)
// não gasta processamento com PDFs.
// Este arquivo é empacotado em public/js/relatorio-pdf.js pelo comando npm run build.
import PDFDocument, { registerStdFonts } from 'pdfkit';
import { toBlob } from 'pdfkit/output';
import Helvetica from 'pdfkit/standard-fonts/Helvetica';
import HelveticaBold from 'pdfkit/standard-fonts/HelveticaBold';
import U from '../src/util.js';

registerStdFonts(Helvetica, HelveticaBold);

const AZUL = '#1d3366';
const W = 595.28, H = 841.89;
const ML = 78, MR = 78; // margens do texto
const LIMITE_Y = 760;   // acima do rodapé do timbrado

let doc;
function fundo(d, timbrado) { d.image(timbrado, 0, 0, { width: W, height: H }); }

function nomeArquivo(r) {
  const limpa = s => String(s || '').replace(/[\\/:*?"<>|]/g, '').trim();
  return `${U.fmtData(r.data).replace(/\//g, '.')} - Relatório Lispector${r.semanal ? ' semanal' : ''} - ${limpa(r.aluno_nome)} - Profº ${limpa(r.professor_nome)} (${limpa(r.disciplina).toUpperCase()}).pdf`;
}

function desenhar(r, timbrado) {
  doc = new PDFDocument({
    size: 'A4', margins: { top: 150, bottom: H - LIMITE_Y, left: ML, right: MR },
    info: { Title: nomeArquivo(r), Author: r.professor_nome },
  });
  fundo(doc, timbrado);
  // Toda página nova (texto longo) recebe o mesmo timbrado
  doc.on('pageAdded', () => fundo(doc, timbrado));

  // Cabeçalho: aulas do mês | Prof | Data
  const label = r.aulas_label || '';
  const m = label.match(/^(.*?)\s+(do mês.*)$/i);
  doc.font('Helvetica-Bold').fontSize(10).fillColor(AZUL);
  if (m) {
    doc.text(m[1], 72, 84, { width: 112, align: 'center' });
    doc.text(m[2], 72, 96, { width: 112, align: 'center' });
  } else if (label) {
    doc.text(label, 72, 90, { width: 112, align: 'center' });
  }
  doc.fontSize(12.5).text(`Prof: ${r.professor_nome}`, 170, 99, { width: 255, align: 'center' });
  doc.fontSize(r.semanal ? 10 : 11).text(`Data: ${r.data_txt || U.fmtData(r.data)}`, 420, 104, { width: 145, align: 'right' });

  // Aluno / horário / CH
  const centro = (partes, y) => {
    const tw = partes.reduce((s, [f, t]) => s + doc.font(f).fontSize(11).widthOfString(t), 0);
    let x = (W - tw) / 2;
    for (const [f, t] of partes) {
      doc.font(f).fontSize(11).fillColor('#111').text(t, x, y, { lineBreak: false });
      x += doc.widthOfString(t);
    }
  };
  let yTitulo = 232;
  if (r.semanal) {
    // Relatório semanal: aluno + CH da semana e, abaixo, a lista das aulas dadas
    centro([['Helvetica-Bold', 'ALUNO: '], ['Helvetica', `${String(r.aluno_nome).toUpperCase()}   `], ['Helvetica-Bold', 'CH DA SEMANA: '], ['Helvetica', U.fmtCH(r.ch_minutos)]], 166);
    doc.font('Helvetica').fontSize(10).fillColor('#111').text(`Aulas: ${r.aulas_txt || ''}`, ML, 186, { width: W - ML - MR, align: 'center', lineGap: 3 });
    yTitulo = Math.max(232, doc.y + 16);
  } else {
    centro([['Helvetica-Bold', 'ALUNO: '], ['Helvetica', String(r.aluno_nome).toUpperCase()]], 166);
    centro([['Helvetica-Bold', 'HORÁRIO DE AULA: '], ['Helvetica', `${U.fmtHora(r.hora_inicio)} às ${U.fmtHora(r.hora_fim)}   `],
      ['Helvetica-Bold', 'CH: '], ['Helvetica', U.fmtCH(r.ch_minutos)]], 186);
  }

  doc.font('Helvetica-Bold').fontSize(11).fillColor('#111')
    .text(`${r.semanal ? 'RELATÓRIO SEMANAL' : 'RELATÓRIO DE AULA'} – ${String(r.disciplina).toUpperCase()}`, 0, yTitulo, { width: W, align: 'center' });

  // Corpo
  let y = yTitulo + 44;
  const largura = W - ML - MR;
  const opts = { width: largura, align: 'justify', lineGap: 6 };
  const secao = (titulo, texto) => {
    const conteudo = (texto || '').trim();
    doc.font('Helvetica').fontSize(11);
    const altura = doc.heightOfString(`${titulo}: ${conteudo}`, opts);
    if (y + Math.min(altura, 60) > LIMITE_Y) { doc.addPage(); y = 150; }
    doc.y = y; doc.x = ML;
    doc.font('Helvetica-Bold').fillColor('#111').text(`${titulo}: `, { ...opts, continued: true })
      .font('Helvetica').text(conteudo || '—', opts);
    y = doc.y + 18;
  };
  if (r.remarcacao) secao('Remarcação', r.remarcacao);
  if (r.reposicao) secao(r.reposicao_titulo || 'Adicional de tempo (reposição)', r.reposicao);
  secao(r.semanal ? 'Assunto das aulas' : 'Assunto da aula', r.assunto);
  secao('Desenvolvimento', r.desenvolvimento);
  secao('Desempenho', r.desempenho);

  doc.end();
  return doc;
}


let timbradoCache = null;
async function gerarBlob(r) {
  if (!timbradoCache) timbradoCache = await (await fetch('/img/timbrado.jpg')).arrayBuffer();
  return toBlob(desenhar(r, timbradoCache));
}

// baixar = true: salva o arquivo; false: abre em outra aba
async function relatorioPDF(r, baixar) {
  const blob = await gerarBlob(r);
  const url = URL.createObjectURL(blob);
  if (baixar) {
    const a = document.createElement('a');
    a.href = url; a.download = nomeArquivo(r);
    document.body.appendChild(a); a.click(); a.remove();
  } else {
    window.open(url, '_blank', 'noopener');
  }
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

window.LispectorPDF = { relatorioPDF, gerarBlob };
