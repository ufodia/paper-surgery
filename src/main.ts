import './style.css';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { makeMarkdown, makeRepair, moveBlock, validateRepair, type Block } from './core';
import { setLanguage, t } from './language';
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
setLanguage(document.documentElement.lang === 'tr' ? 'tr' : 'en');
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `<header><a class="brand" href="#"><span class="brand-icon">p<span>+</span></span>paper surgery<span class="wordmark-note">by Ufodia</span></a><nav aria-label="${t('Main', 'Ana menü')}"><span class="local"><i></i> ${t('Your files stay here', 'Dosyalarınız burada kalır')}</span><a href="https://github.com/ufodia/paper-surgery" target="_blank" rel="noreferrer">GitHub ↗</a>${t('<a href="/tr/" hreflang="tr" lang="tr">Türkçe</a>', '<a href="/" hreflang="en" lang="en">English</a>')}</nav></header>
<main><section class="intro"><div><p class="eyebrow">${t('THE DOCUMENT REPAIR DESK / 001', 'BELGE ONARIM MASASI / 001')}</p><h1>${t('A clearer document.<br><em>A better answer.</em>', 'Daha açık bir belge.<br><em>Daha iyi bir yanıt.</em>')}</h1><p class="lede">${t('Fix what gets lost between a PDF and your AI.<br>Put the words back in order. Give every number its meaning.', 'PDF ile yapay zekânız arasında kaybolanı onarın.<br>Sözcükleri yeniden sıraya koyun. Her sayıya anlamını verin.')}</p></div><div class="intro-note"><span class="note-symbol">↗</span><p>${t('Small repairs.<br>Less guesswork.', 'Küçük onarımlar.<br>Daha az tahmin.')}</p><span>${t('READ → REPAIR → EXPORT', 'OKUYUN → ONARIN → AKTARIN')}</span></div></section>
<section class="toolbar" aria-label="${t('Document actions', 'Belge işlemleri')}"><div class="file-actions"><label class="button primary" for="pdf-input">${t('↑ Open a PDF', '↑ PDF açın')}</label><input class="visually-hidden" id="pdf-input" type="file" accept="application/pdf,.pdf"><button id="sample">${t('Try the sample ↗', 'Örneği deneyin ↗')}</button></div><div class="export-actions"><button id="markdown" disabled>${t('Export Markdown ↓', 'Markdown indirin ↓')}</button><button id="patch" disabled>${t('Save repair ↓', 'Onarımı kaydedin ↓')}</button><label class="button" for="patch-input">${t('Load repair ↑', 'Onarım yükleyin ↑')}</label><input class="visually-hidden" id="patch-input" type="file" accept=".json,application/json"></div></section>
<p id="status" role="status" class="status">${t('Start with our two-column sample, or open your own PDF. No account. No upload.', 'İki sütunlu İngilizce örneğimizle başlayın ya da kendi PDF’inizi açın. Hesap yok. Yükleme yok.')}</p>
<section class="desk"><div class="document-panel"><div class="panel-top"><div><span class="step">01</span>${t('<strong>Original document</strong>', '<strong>Özgün belge</strong>')}</div><div class="page-control"><button id="prev" aria-label="${t('Previous page', 'Önceki sayfa')}" disabled>←</button><span id="page-number">${t('Page —', 'Sayfa —')}</span><button id="next" aria-label="${t('Next page', 'Sonraki sayfa')}" disabled>→</button></div></div><div id="pdf-stage" tabindex="0" role="region" aria-label="${t('Original document preview', 'Özgün belge önizlemesi')}"><div class="empty-paper"><div class="paper-lines"><b>${t('THE STORY IS IN THE DETAILS.', 'HİKÂYE AYRINTIDA.')}</b><div></div><div></div><div></div><div></div><div></div><div></div></div><span class="paper-seal">p+</span></div></div><div class="document-footer"><span id="filename">${t('Your next document', 'Sıradaki belgeniz')}</span><span>${t('LOCAL WORKSPACE', 'YEREL ÇALIŞMA ALANI')}</span></div></div>
<div class="repair-panel"><div class="panel-top"><div><span class="step">02</span><strong>${t('Repair the reading', 'Okumayı onarın')}</strong></div><span id="block-count" class="count">${t('0 blocks', '0 blok')}</span></div><div class="repair-tip">${t('Use ↑ ↓ to reorder blocks here and in the Markdown preview. The original PDF stays unchanged. Edit text or attach a column label to a value. Select a block to find it on the page.', 'Blokların sırasını ↑ ↓ ile değiştirin, Markdown önizlemesi de buna uyar. Özgün PDF olduğu gibi kalır. Metni düzeltin ya da bir değere sütun etiketi ekleyin. Sayfadaki yerini görmek için bloğu seçin.')}</div><div id="move-status" role="status" class="visually-hidden"></div><div id="blocks"><div class="empty-blocks"><span>✦</span><h2>${t('A little context goes a long way.', 'Biraz bağlam çok şey değiştirir.')}</h2><p>${t('Your extracted text appears here.<br>You decide how it should be read.', 'Çıkarılan metin burada görünür.<br>Nasıl okunacağına siz karar verirsiniz.')}</p></div></div><details class="output"><summary>${t('Preview corrected Markdown', 'Düzeltilmiş Markdown önizlemesi')} <span>↗</span></summary><pre id="preview">${t('Open a document to begin.', 'Başlamak için bir belge açın.')}</pre></details></div></section>
<section class="principles"><div><span>${t('01 / SEE', '01 / GÖRÜN')}</span><h3>${t('Read with the original beside you.', 'Özgün belge yanınızdayken okuyun.')}</h3><p>${t('Every block links to its place on the page. The extraction is visible and editable.', 'Her blok sayfadaki yerine bağlıdır. Çıkarılan metni görür ve düzeltirsiniz.')}</p></div><div><span>${t('02 / REPAIR', '02 / ONARIN')}</span><h3>${t('Keep the human in the loop.', 'Son sözü siz söyleyin.')}</h3><p>${t('A label gives a number its column. A move restores the intended reading order.', 'Etiket bir sayıya sütununu verir. Taşıma doğru okuma sırasını geri getirir.')}</p></div><div><span>${t('03 / CARRY', '03 / TAŞIYIN')}</span><h3>${t('Take your corrections with you.', 'Düzeltmeleriniz sizinle gelsin.')}</h3><p>${t('Export readable Markdown and a repair file bound to the exact PDF by its SHA-256 hash.', 'Okunur Markdown’ı ve SHA-256 özetiyle yalnızca o PDF’e bağlanan onarım dosyasını indirin.')}</p></div></section>
<footer><span>${t('Thoughtfully built by <a href="https://github.com/ufodia">Ufodia</a>.', '<a href="https://github.com/ufodia">Ufodia</a> özenle geliştirdi.')}</span><span>${t('Text-based PDFs · Human-reviewed repairs · MIT licensed', 'Metin tabanlı PDF’ler · İnsan denetimli onarımlar · MIT lisansı')} · <a href="https://buymeacoffee.com/ufodia" target="_blank" rel="noreferrer">${t('Support ↗', 'Destek ↗')}</a></span></footer></main>`;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
let doc: pdfjs.PDFDocumentProxy | null = null;
let documentTask: pdfjs.PDFDocumentLoadingTask | null = null;
let blocks: Block[] = [], originals: Block[] = [];
let page = 1, digest = '', name = '', selected = '', loading = false, renderGeneration = 0;
let renderTask: ReturnType<pdfjs.PDFPageProxy['render']> | null = null;
function status(message: string, error = false) { $('status').textContent = message; $('status').classList.toggle('error', error); }
/** Our own errors are already in the page's language; those from the browser or PDF.js are English. */
function reason(error: unknown, en: string, tr: string) {
  if(!(error instanceof Error)) return t(en,tr);
  if(error.name==='PasswordException') return t(error.message,'Bu PDF parolalı. Parolasız bir kopyasını açın.');
  return error.name==='Error'?error.message:t(error.message,tr);
}
function download(filename: string, content: string, type: string) { const url = URL.createObjectURL(new Blob([content],{type})); const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); }
async function openPdf(readBuffer: () => Promise<ArrayBuffer>, filename: string, size?: number) {
  if(loading) return;
  loading=true; $('sample').setAttribute('disabled',''); $('pdf-input').setAttribute('disabled','');
  let pendingTask: pdfjs.PDFDocumentLoadingTask | null = null;
  try {
    if (size !== undefined && size > 40*1024*1024) throw new Error(t('Choose a PDF smaller than 40 MB.', '40 MB’tan küçük bir PDF seçin.'));
    status(t('Reading your PDF locally…', 'PDF’iniz bu cihazda okunuyor…'));
    const buffer = await readBuffer();
    if (buffer.byteLength > 40*1024*1024) throw new Error(t('Choose a PDF smaller than 40 MB.', '40 MB’tan küçük bir PDF seçin.'));
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))).map(n=>n.toString(16).padStart(2,'0')).join('');
    const assetBase = `${import.meta.env.BASE_URL}vendor/pdfjs/`;
    pendingTask = pdfjs.getDocument({data:new Uint8Array(buffer),useSystemFonts:true,maxImageSize:20_000_000,standardFontDataUrl:assetBase+'standard_fonts/',cMapUrl:assetBase+'cmaps/',cMapPacked:true,wasmUrl:assetBase+'wasm/'});
    const candidate = await pendingTask.promise;
    if(candidate.numPages>100) throw new Error(t('This repair desk supports up to 100 pages per document.', 'Bu onarım masası bir belgede en çok 100 sayfa destekler.'));
    const extracted: Block[]=[];
    for(let number=1;number<=candidate.numPages;number++){
      const p=await candidate.getPage(number); const viewport=p.getViewport({scale:1}); const text=await p.getTextContent();
      for(let i=0;i<text.items.length;i++) { const item=text.items[i]; if(!('str' in item)||!item.str.trim())continue;
        const t=pdfjs.Util.transform(viewport.transform,item.transform); const height=Math.max(8,Math.hypot(t[2],t[3]));
        extracted.push({id:`p${number}-b${i}`,page:number,text:item.str,x:t[4],y:t[5]-height,width:Math.max(item.width,8),height,label:'',kind:'text'});
      }
    }
    renderTask?.cancel();
    if(documentTask)await documentTask.destroy(); documentTask=pendingTask; pendingTask=null;doc=candidate; digest=hash; name=filename; blocks=extracted; originals=structuredClone(extracted);page=1;selected='';
    $('filename').textContent=filename; $('markdown').removeAttribute('disabled');$('patch').removeAttribute('disabled');
    await renderPage(); renderBlocks();
    status(extracted.length?t(`${candidate.numPages} page${candidate.numPages===1?'':'s'} · ${extracted.length} text blocks · Ready for your review.`, `${candidate.numPages} sayfa · ${extracted.length} metin bloğu · İncelemenize hazır.`):t('No selectable text found. Scanned PDFs need OCR before this version can repair them.', 'Seçilebilir metin bulunamadı. Taranmış PDF’ler önce OCR’dan geçmeli.'));
  } catch(error){status(reason(error,'Could not read this PDF.','Bu PDF okunamadı.'),true);}finally{if(pendingTask)await pendingTask.destroy().catch(()=>{});loading=false;$('sample').removeAttribute('disabled');$('pdf-input').removeAttribute('disabled');}
}
async function renderPage() {
  if(!doc)return;
  const generation=++renderGeneration;
  renderTask?.cancel();
  const p=await doc.getPage(page);if(generation!==renderGeneration)return;
  const viewport=p.getViewport({scale:1});
  const stage=$('pdf-stage');stage.replaceChildren();
  const sheet=document.createElement('div');sheet.className='pdf-sheet';sheet.style.aspectRatio=`${viewport.width}/${viewport.height}`;
  const canvas=document.createElement('canvas');const scale=1.6;canvas.width=Math.ceil(viewport.width*scale);canvas.height=Math.ceil(viewport.height*scale);sheet.append(canvas);
  for(const block of blocks.filter(b=>b.page===page)){
    const marker=document.createElement('button');marker.className='marker';marker.dataset.block=block.id;marker.setAttribute('aria-label',`${t('Locate text', 'Metni bul')}: ${block.text.slice(0,100)}`);
    marker.style.cssText=`left:${block.x/viewport.width*100}%;top:${block.y/viewport.height*100}%;width:${block.width/viewport.width*100}%;height:${block.height/viewport.height*100}%;`;
    marker.addEventListener('click',()=>selectBlock(block.id,true));sheet.append(marker);
  }
  stage.append(sheet);$('page-number').textContent=`${t('Page', 'Sayfa')} ${page} / ${doc.numPages}`;
  ($('prev') as HTMLButtonElement).disabled=page===1;($('next') as HTMLButtonElement).disabled=page===doc.numPages;
  renderTask=p.render({canvas,viewport:p.getViewport({scale})});
  try{await renderTask.promise;}catch(error){if(!(error instanceof Error && error.name==='RenderingCancelledException'))throw error;}
  if(generation===renderGeneration)selectBlock(selected);
}
function selectBlock(id:string, scroll=false){selected=id;document.querySelectorAll<HTMLElement>('[data-block]').forEach(el=>el.classList.toggle('selected',el.dataset.block===id));if(scroll)document.querySelector<HTMLElement>(`.block[data-block="${id}"]`)?.scrollIntoView({behavior:'smooth',block:'nearest'});}
function renderBlocks(){
  const container=$('blocks');container.replaceChildren();const visible=blocks.filter(b=>b.page===page);$('block-count').textContent=`${visible.length} ${t('blocks', 'blok')}`;
  visible.forEach((block,index)=>{
    const article=document.createElement('article');article.className='block';article.dataset.block=block.id;
    const controls=document.createElement('div');controls.className='block-controls';
    const number=document.createElement('button');number.className='block-number';number.textContent=String(index+1).padStart(2,'0');number.title=t('Locate on page', 'Sayfada göster');number.addEventListener('click',()=>selectBlock(block.id));controls.append(number);
    for(const [delta,symbol] of [[-1,'↑'],[1,'↓']] as const){const button=document.createElement('button');button.textContent=symbol;button.dataset.direction=delta<0?'up':'down';button.setAttribute('aria-label',t(`Move block ${index+1} ${button.dataset.direction}`, `${index+1}. bloğu ${delta<0?'yukarı':'aşağı'} taşı`));button.disabled=delta<0?index===0:index===visible.length-1;button.addEventListener('click',()=>{blocks=moveBlock(blocks,block.id,delta);selected=block.id;renderBlocks();const position=blocks.filter(b=>b.page===page).findIndex(b=>b.id===block.id)+1;const moved=Array.from(container.children).find((el):el is HTMLElement=>el instanceof HTMLElement&&el.dataset.block===block.id);const preferred=moved?.querySelector<HTMLButtonElement>(`button[data-direction="${delta<0?'up':'down'}"]`);const fallback=moved?.querySelector<HTMLButtonElement>('button[data-direction]:not(:disabled)');(preferred&&!preferred.disabled?preferred:fallback)?.focus();$('move-status').textContent=t(`Block moved to position ${position} of ${visible.length} on page ${page}.`, `Blok, ${page}. sayfadaki ${visible.length} blok arasında ${position}. sıraya taşındı.`);});controls.append(button);}
    const body=document.createElement('div');body.className='block-body';
    const text=document.createElement('textarea');text.value=block.text;text.rows=Math.min(5,Math.max(1,Math.ceil(block.text.length/50)));text.setAttribute('aria-label',t(`Text for block ${index+1}`, `${index+1}. bloğun metni`));text.addEventListener('focus',()=>selectBlock(block.id));text.addEventListener('input',()=>{block.text=text.value;updatePreview();});
    const meta=document.createElement('div');meta.className='block-meta';const label=document.createElement('input');label.placeholder=t('Attach a column label…', 'Sütun etiketi ekleyin…');label.value=block.label;label.maxLength=200;label.setAttribute('aria-label',t(`Column label for block ${index+1}`, `${index+1}. bloğun sütun etiketi`));label.addEventListener('input',()=>{block.label=label.value;updatePreview();});
    const kind=document.createElement('select');kind.setAttribute('aria-label',t(`Type for block ${index+1}`, `${index+1}. bloğun türü`));for(const [value,caption]of [['text',t('Text','Metin')],['heading',t('Heading','Başlık')]]){const option=new Option(caption,value);kind.add(option);}kind.value=block.kind;kind.addEventListener('change',()=>{block.kind=kind.value as Block['kind'];updatePreview();});meta.append(label,kind);body.append(text,meta);article.append(controls,body);container.append(article);
  });updatePreview();selectBlock(selected);
}
function updatePreview(){$('preview').textContent=makeMarkdown(blocks);}
$<HTMLInputElement>('pdf-input').addEventListener('change',async e=>{const file=(e.target as HTMLInputElement).files?.[0];if(file)await openPdf(()=>file.arrayBuffer(),file.name,file.size);(e.target as HTMLInputElement).value='';});
$('sample').addEventListener('click',()=>void openPdf(async()=>{const response=await fetch(`${import.meta.env.BASE_URL}sample.pdf`);if(!response.ok)throw new Error(t('The sample could not be loaded.', 'Örnek yüklenemedi.'));return response.arrayBuffer();},'field-notes.pdf'));
for(const [id,delta]of [['prev',-1],['next',1]] as const)$ (id).addEventListener('click',async()=>{if(!doc)return;page=Math.min(doc.numPages,Math.max(1,page+delta));selected='';try{await renderPage();renderBlocks();}catch(error){status(reason(error,String(error),'Sayfa gösterilemedi.'),true);}});
$('markdown').addEventListener('click',()=>download(name.replace(/\.pdf$/i,'')+'.repaired.md',makeMarkdown(blocks),'text/markdown'));
$('patch').addEventListener('click',()=>download(name.replace(/\.pdf$/i,'')+'.repair.json',JSON.stringify(makeRepair(name,digest,blocks),null,2),'application/json'));
$<HTMLInputElement>('patch-input').addEventListener('change',async e=>{try{if(!doc)throw new Error(t('Open the original PDF before loading its repair.', 'Onarımı yüklemeden önce özgün PDF’i açın.'));const file=(e.target as HTMLInputElement).files?.[0];if(!file)return;if(file.size>10*1024*1024)throw new Error(t('Repair files must be smaller than 10 MB.', 'Onarım dosyası 10 MB’tan küçük olmalı.'));blocks=validateRepair(JSON.parse(await file.text()),digest,originals).blocks;renderBlocks();await renderPage();status(t('Repair loaded. The document fingerprint matches.', 'Onarım yüklendi. Belgenin özeti eşleşiyor.'));}catch(error){status(reason(error,String(error),'Onarım dosyası okunamadı.'),true);}finally{(e.target as HTMLInputElement).value='';}});
