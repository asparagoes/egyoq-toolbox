import {documentFor,applyStyle,embedImages,loadScript,element,escapeHTML,page,font,colors,ext,fontName,fontFiles,ensureFont,themeFor,themeCSS} from "./core.js?v=20261224-hd2";
const CDN="https://cdn.jsdelivr.net/npm/";
const mm=2.83464567;
const zipLib=async()=>{await loadScript("JSZip",CDN+"jszip@3.10.1/dist/jszip.min.js");return new JSZip()};
const textBlob=(v,type)=>new Blob([v],{type});
function rootFor(items,s){const root=element("div");root.className="folio-doc";applyStyle(root,s);items.forEach((item,i)=>{const doc=documentFor(item,s);if(i)doc.classList.add("article-start");for(const e of doc.querySelectorAll("[id]"))e.id="a"+i+"-"+e.id;for(const a of doc.querySelectorAll('a[href^="#"]'))a.setAttribute("href","#a"+i+"-"+a.getAttribute("href").slice(1));root.append(doc)});return root}
function styleText(s){const [bg,ink]=colors(s);return "body{margin:0;background:"+bg+";color:"+ink+";font-family:"+font(s)+";font-size:"+s.size+"pt;line-height:"+s.line+";text-align:"+s.align+";} .folio-doc{max-width:"+page(s)[0]+"mm;margin:auto;padding:"+s.margin+"mm;box-sizing:border-box;overflow-wrap:anywhere} div.folio-doc article.folio-doc{padding:0} img{max-width:"+(s.images==="full"?100:s.images==="compact"?60:82)+"%;height:auto;display:block;margin:1em auto}img.portrait{max-width:"+(s.images==="full"?100:s.images==="compact"?42:58)+"%}img.long-image{max-width:"+(s.images==="full"?100:s.images==="compact"?60:82)+"%}figure{text-align:center;margin:1em auto}table{width:100%;border-collapse:collapse}td,th{border:1px solid;padding:.35em}pre{white-space:pre-wrap}.references{margin-top:2em;padding-top:1em}.article-start{break-before:page;margin-top:2em;padding-top:1em}"+themeCSS(s,".folio-doc")+" @page{size:"+s.paper+" "+s.orientation+";margin:"+s.margin+"mm}@media print{.folio-doc{padding:0}h2,h3{break-after:avoid}figure{break-inside:avoid}}"} 
function htmlDoc(root,s,title){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHTML(title)+'</title><style>'+styleText(s)+'</style></head><body>'+root.outerHTML+'</body></html>'}
function rich(node,opts={}){if(node.nodeType===3)return [{text:node.textContent,...opts}];if(node.nodeType!==1)return [];const tag=node.tagName;const o={...opts};if(["B","STRONG"].includes(tag))o.bold=true;if(["EM","I"].includes(tag))o.italics=true;if(tag==="SUP"){o.sup=true;o.fontSize=8}if(tag==="SUB"){o.sub=true;o.fontSize=8}if(tag==="U")o.decoration="underline";if(tag==="A"){const h=node.getAttribute("href");if(h?.startsWith("#"))o.linkToDestination=h.slice(1);else if(/^https?:/.test(h||""))o.link=h;o.decoration="underline"}if(tag==="BR")return [{text:"\n",...o}];return [...node.childNodes].flatMap(n=>rich(n,o))}
function imageFit(node,s,mode=s.mode,maxWidth=Infinity){const w=(page(s)[0]-2*s.margin)*mm;const aspect=Number(node.height)/Math.max(1,Number(node.width));const ratio=aspect>1.2&&aspect<=2?.58:.82;const cap=Math.min(maxWidth,w*(s.images==="full"?1:s.images==="compact"?ratio*.72:ratio));const maxH=mode==="continuous"?Infinity:(page(s)[1]-2*s.margin)*mm*.88;const width=Math.max(1,Math.min(cap,maxH/aspect,Number(node.width)*.75));return [width,width*aspect]}
function pdfBlocks(node,s){const t=themeFor(s);if(node.nodeType===3){return node.textContent.trim()?[{text:node.textContent,margin:[0,0,0,6]}]:[]}if(node.nodeType!==1)return [];const tag=node.tagName;
 if(tag==="IMG"){if(!node.src.startsWith("data:"))return [];const [width,height]=imageFit(node,s);return [{image:node.src,width,height,alignment:"center",margin:[0,8,0,8]}]}
 if(tag==="HR")return [{canvas:[{type:"line",x1:0,y1:0,x2:(page(s)[0]-s.margin*2)*mm,y2:0,lineColor:"#b0b0b0"}],margin:[0,8,0,8]}];
 if(["UL","OL"].includes(tag)){return [{[tag==="UL"?"ul":"ol"]:[...node.children].map(li=>({...(li.id?{id:li.id}:{}),stack:[...li.childNodes].flatMap(n=>n.nodeType===1&&(n.tagName==="IMG"||n.querySelector("img")||["UL","OL","P","DIV","FIGURE"].includes(n.tagName))?pdfBlocks(n,s):[{text:rich(n)}])})),margin:[0,2,0,7]}]}
 if(tag==="TABLE"){const trs=[...node.querySelectorAll("tr")];const cols=Math.max(1,...trs.map(r=>r.children.length));const cellWidth=Math.max(12,(page(s)[0]-2*s.margin)*mm/cols-14);const rows=trs.map(r=>[...r.children].map(c=>c.querySelector("img")?{stack:[...c.childNodes].flatMap(n=>pdfBlocks(n,s)).map(b=>b.image?{...b,width:Math.min(cellWidth,b.width),height:b.height*Math.min(1,cellWidth/b.width)}:b)}:{text:rich(c),bold:c.tagName==="TH",fontSize:s.size*.85}));const n=Math.max(0,...rows.map(r=>r.length));if(!n)return [];rows.forEach(r=>{while(r.length<n)r.push({text:""})});return [{table:{widths:Array(n).fill("*"),body:rows},layout:"lightHorizontalLines",margin:[0,6,0,8]}]}
 if(tag==="FIGURE"){const stack=[...node.childNodes].flatMap(n=>pdfBlocks(n,s));return s.mode==="continuous"?stack:[{stack,margin:[0,2,0,2]}]}
 if(["ARTICLE","DIV","SECTION","MAIN","PICTURE","BODY"].includes(tag)){const a=[...node.childNodes].flatMap(n=>pdfBlocks(n,s));if(node.classList.contains("article-start")&&a.length&&s.mode==="paged")a[0].pageBreak="before";return a}
 if(node.querySelector("img")){const output=[];for(const ch of node.childNodes){if(ch.nodeType===1&&ch.querySelector("img")||ch.tagName==="IMG")output.push(...pdfBlocks(ch,s));else {const r=rich(ch);if(r.length)output.push({text:r,margin:[0,0,0,4]})}}return output}
 const heading=/^H[1-6]$/.test(tag);const title=tag==="H1";const caption=tag==="FIGCAPTION"||node.classList.contains("meta");const subtitle=node.classList.contains("subtitle");const quote=tag==="BLOCKQUOTE";const run=rich(node);if(!run.some(r=>r.text?.trim()))return [];
 const gap=s.size*t.paragraphGap;const isRule=title?t.titleRule:tag==="H2"&&t.headingRule;
 const block={text:run,...(node.id?{id:node.id}:{}),fontSize:s.size*(title?t.titleScale:tag==="H2"?t.headingScale:heading?t.subheadingScale:caption?.82:subtitle?1.12:1),bold:heading||undefined,italics:quote&&t.quoteItalic||undefined,color:heading?t.heading:caption||subtitle?t.muted:t.ink,alignment:tag==="FIGCAPTION"?"center":title?t.titleAlign:s.align,margin:[quote?12:0,title?0:heading?s.size*t.headingGap:0,0,heading?gap*.7:gap],...(heading?{headlineLevel:1}:{}),...(tag==="P"&&!caption&&!subtitle&&t.indent?{leadingIndent:s.size*t.indent}:{})};
 if(isRule)return [{stack:[block,{canvas:[{type:"line",x1:0,y1:0,x2:(page(s)[0]-s.margin*2)*mm,y2:0,lineColor:t.rule,lineWidth:.7}],margin:[0,0,0,gap]}],headlineLevel:1,unbreakable:true}];
 return [block]
}
async function pdf(root,s,title,warnings=[]){
 await loadScript("pdfmake",CDN+"pdfmake@0.2.20/build/pdfmake.min.js");
 await loadScript("pdfmake fonts",CDN+"pdfmake@0.2.20/build/vfs_fonts.js");
 const fonts={Selected:fontFiles(s)};
 const [w,h]=page(s).map(x=>x*mm),m=s.margin*mm;
 const [bg,ink]=colors(s);const make=async(mode,face)=>{const dd={info:{title},pageSize:{width:w,height:mode==="continuous"?"auto":h},pageMargins:[m,m,m,m],defaultStyle:{font:face,fontSize:s.size,lineHeight:s.line,color:ink},...(mode==="paged"?{background:(currentPage,pageSize)=>({canvas:[{type:"rect",x:0,y:0,w:pageSize.width,h:pageSize.height,color:bg}]})}:{}),content:pdfBlocks(root,s),pageBreakBefore:(current,following)=>mode==="paged"&&current.headlineLevel===1&&following.length===0,...(s.pageNumbers&&mode==="paged"?{footer:(n)=>({text:String(n),alignment:"center",fontSize:9,margin:[0,4]})}:{})};
 return await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error("PDF generation timed out")),45000);try{pdfMake.createPdf(dd,null,fonts).getBlob(b=>{clearTimeout(timer);resolve(b)})}catch(e){clearTimeout(timer);reject(e)}})};
 // Continuous always uses auto height; never silently switch to paginated.
 const blob=await make(s.mode,"Selected");
 if(s.mode!=="continuous")return blob;
 // Keep very tall continuous pages inside the standard PDF coordinate limit.
 // Uniformly scaling the page preserves vectors, text selection and aspect ratio.
 await loadScript("pdf-lib",CDN+"pdf-lib@1.17.1/dist/pdf-lib.min.js");
 const doc=await PDFLib.PDFDocument.load(await blob.arrayBuffer());let changed=false;
 let scaled=false;
 for(const p of doc.getPages()){
  const {width,height}=p.getSize();
  // The auto-sized page must not have a fixed-height background during layout.
  // Prepend the background after the real page dimensions are known.
  if(bg.toLowerCase()!=="#ffffff"){
   const rgb=[1,3,5].map(i=>(parseInt(bg.slice(i,i+2),16)/255).toFixed(6)).join(" ");
   const stream=doc.context.flateStream("q "+rgb+" rg 0 0 "+width.toFixed(4)+" "+height.toFixed(4)+" re f Q\n");
   p.node.normalizedEntries().Contents.insert(0,doc.context.register(stream));changed=true
  }
  const r=Math.min(1,14400/Math.max(width,height));if(r<1){p.scale(r,r);changed=true;scaled=true}
 }
 if(scaled)warnings.push("Continuous PDF scaled proportionally to stay within the PDF page-size limit; text remains selectable.");
 return changed?new Blob([await doc.save()],{type:"application/pdf"}):blob;
}
async function markdown(root){await loadScript("Turndown",CDN+"turndown@7.2.0/dist/turndown.js");const t=new TurndownService({headingStyle:"atx",bulletListMarker:"-",codeBlockStyle:"fenced"});t.addRule("sup",{filter:"sup",replacement:c=>"<sup>"+c+"</sup>"});t.addRule("tables",{filter:"table",replacement:(_,node)=>node.outerHTML+"\n\n"});return textBlob(t.turndown(root),"text/markdown;charset=utf-8")}
function xml(v){return escapeHTML(v)}
async function epub(root,s,title,items){
 const z=await zipLib();z.file("mimetype","application/epub+zip",{compression:"STORE"});z.file("META-INF/container.xml",'<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
 const o=z.folder("OEBPS"),manifest=[],spine=[],nav=[];let imgNo=0;
 const articles=[...root.children];for(let i=0;i<articles.length;i++){const art=articles[i];for(const im of art.querySelectorAll("img")){const kind=im.src.startsWith("data:image/png;base64,")?"png":im.src.startsWith("data:image/jpeg;base64,")?"jpg":"";if(!kind)continue;const name="img-"+(++imgNo)+"."+kind;o.file(name,im.src.split(",")[1],{base64:true});manifest.push('<item id="img'+imgNo+'" href="'+name+'" media-type="image/'+(kind==="jpg"?"jpeg":"png")+'"/>');im.setAttribute("src",name);im.removeAttribute("loading")}
 const id="ch"+i;const file=id+".xhtml";const doc=document.implementation.createDocument("http://www.w3.org/1999/xhtml","html",null);const head=doc.createElementNS(doc.documentElement.namespaceURI,"head"),body=doc.createElementNS(doc.documentElement.namespaceURI,"body"),tt=doc.createElementNS(doc.documentElement.namespaceURI,"title"),link=doc.createElementNS(doc.documentElement.namespaceURI,"link");tt.textContent=items[i].title;link.setAttribute("rel","stylesheet");link.setAttribute("href","style.css");head.append(tt,link);doc.documentElement.append(head,body);body.append(doc.importNode(art,true));o.file(file,new XMLSerializer().serializeToString(doc));manifest.push('<item id="'+id+'" href="'+file+'" media-type="application/xhtml+xml"/>');spine.push('<itemref idref="'+id+'"/>');nav.push('<li><a href="'+file+'">'+xml(items[i].title)+'</a></li>')}
 o.file("style.css",styleText(s));o.file("nav.xhtml",'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><h1>Contents</h1><ol>'+nav.join("")+'</ol></nav></body></html>');
 const uid="urn:uuid:"+crypto.randomUUID();o.file("content.opf",'<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">'+uid+'</dc:identifier><dc:title>'+xml(title)+'</dc:title><dc:language>en</dc:language><dc:creator>'+xml(items.length===1?items[0].author:"")+'</dc:creator><meta property="dcterms:modified">'+new Date().toISOString().replace(/\.\d+Z$/,"Z")+'</meta></metadata><manifest><item id="css" href="style.css" media-type="text/css"/><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>'+manifest.join("")+'</manifest><spine>'+spine.join("")+'</spine></package>');return z.generateAsync({type:"blob",mimeType:"application/epub+zip",compression:"DEFLATE"});
}
async function word(root,s,title){
 const d=await import(CDN+"docx@9.5.1/+esm");const face=fontName(s);const tTheme=themeFor(s);const sz=Math.round(s.size*2);
 function runs(n,opts={}){if(n.nodeType===3)return [new d.TextRun({text:n.textContent,font:face,size:sz,...opts})];if(n.nodeType!==1)return [];const t=n.tagName,o={...opts};if(["B","STRONG"].includes(t))o.bold=true;if(["I","EM"].includes(t))o.italics=true;if(t==="SUP")o.superScript=true;if(t==="SUB")o.subScript=true;if(t==="BR")return [new d.TextRun({break:1})];if(t==="A"&&/^https?:/.test(n.getAttribute("href")||""))return [new d.ExternalHyperlink({link:n.href,children:[new d.TextRun({text:n.textContent,style:"Hyperlink",font:face,size:sz})]})];return [...n.childNodes].flatMap(c=>runs(c,o))}
 function blocks(n){if(n.nodeType===3)return n.textContent.trim()?[new d.Paragraph({children:runs(n)})]:[];if(n.nodeType!==1)return [];const t=n.tagName;if(t==="IMG"){if(!n.src.startsWith("data:"))return [];const [w,h]=imageFit(n,s,"paged").map(a=>a/72*96),r=Math.min(w/n.width,h/n.height,1);return [new d.Paragraph({alignment:d.AlignmentType.CENTER,children:[new d.ImageRun({type:n.src.startsWith("data:image/png;")?"png":"jpg",data:Uint8Array.from(atob(n.src.split(",")[1]),c=>c.charCodeAt(0)),transformation:{width:Math.max(1,Math.round(n.width*r)),height:Math.max(1,Math.round(n.height*r))}})]})]}
 if(t==="TABLE"){const rows=[...n.querySelectorAll("tr")].map(r=>new d.TableRow({children:[...r.children].map(c=>new d.TableCell({children:[new d.Paragraph({children:runs(c)})]}))}));return rows.length?[new d.Table({rows,width:{size:100,type:d.WidthType.PERCENTAGE}})]:[]}
 if(t==="UL"||t==="OL")return [...n.children].flatMap((li,i)=>[new d.Paragraph({children:[new d.TextRun({text:t==="UL"?"• ":String(i+1)+". ",font:face}),...runs(li)]})]);
 if(["DIV","SECTION","ARTICLE","FIGURE","PICTURE"].includes(t)||n.querySelector("img"))return [...n.childNodes].flatMap(blocks);
 const hd=/^H[1-6]$/.test(t);const title=t==="H1";const caption=t==="FIGCAPTION"||n.classList.contains("meta");const sub=n.classList.contains("subtitle");const quote=t==="BLOCKQUOTE";const rule=title?tTheme.titleRule:t==="H2"&&tTheme.headingRule;
 return [new d.Paragraph({children:runs(n,{color:(hd?tTheme.heading:caption||sub?tTheme.muted:tTheme.ink).slice(1),size:Math.round(sz*(title?tTheme.titleScale:t==="H2"?tTheme.headingScale:hd?tTheme.subheadingScale:caption?.82:sub?1.12:1)),bold:hd||undefined,italics:quote&&tTheme.quoteItalic||undefined}),heading:hd?d.HeadingLevel["HEADING_"+t.slice(1)]:undefined,alignment:t==="FIGCAPTION"||title&&tTheme.titleAlign==="center"?d.AlignmentType.CENTER:s.align==="justify"&&!title?d.AlignmentType.JUSTIFIED:d.AlignmentType.LEFT,spacing:{before:hd&&!title?Math.round(s.size*20*tTheme.headingGap):0,after:Math.round(s.size*20*tTheme.paragraphGap),line:Math.round(240*s.line)},...(rule?{border:{bottom:{color:tTheme.rule.slice(1),style:d.BorderStyle.SINGLE,size:6,space:4}}}:{}),...(quote?{indent:{left:240},border:{left:{color:tTheme.accent.slice(1),style:d.BorderStyle.SINGLE,size:12,space:6}}}:t==="P"&&!caption&&!sub&&tTheme.indent?{indent:{firstLine:Math.round(s.size*20*tTheme.indent)}}:{}),keepNext:hd})]}
 const [w,h]=page(s).map(x=>Math.round(x*56.6929)),m=Math.round(s.margin*56.6929);const doc=new d.Document({title,background:{color:tTheme.bg.slice(1)},styles:{default:{document:{run:{font:face,size:sz}}}},sections:[{properties:{page:{size:{width:w,height:h},margin:{top:m,bottom:m,left:m,right:m}}},children:blocks(root)}]});return d.Packer.toBlob(doc)
}
// Rasterize the actual PDF. Tile rendering is internal, not separate downloads.
let pdfjsPromise;
const pixelCeil=v=>Math.max(1,Math.ceil(v-1e-7));
function scaledLayout(pages,scale,{maxSide=Infinity,maxPixels=Infinity,maxWidth=8192}={}){
 const w=Math.max(...pages.map(p=>p.original.width)),h=pages.reduce((sum,p)=>sum+p.original.height,0);
 const r=Math.min(scale,maxWidth/w,maxSide/Math.max(w,h),Math.sqrt(maxPixels/(w*h)));
 return {scale:r,width:pixelCeil(w*r),height:pages.reduce((sum,p)=>sum+pixelCeil(p.original.height*r),0)}
}
async function renderStrip(page,view,width,top,height){
 const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
 try{const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw new Error("Canvas unavailable");
 await page.render({canvasContext:ctx,viewport:view,transform:[1,0,0,1,Math.floor((width-view.width)/2),-top],background:"rgb(255,255,255)"}).promise;
 return canvas
 }catch(e){canvas.width=canvas.height=1;throw e}
}
function canvasBlob(canvas,jpeg,quality){return new Promise((resolve,reject)=>canvas.toBlob(x=>x?resolve(x):reject(new Error("Image exceeds browser canvas limits")),jpeg?"image/jpeg":"image/png",jpeg?quality:undefined))}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function pngChunk(type,data){
 const t=Uint8Array.from(type,c=>c.charCodeAt(0)),out=new Uint8Array(data.length+12),v=new DataView(out.buffer);
 v.setUint32(0,data.length);out.set(t,4);out.set(data,8);let crc=0xffffffff;for(let i=4;i<8+data.length;i++)crc=crcTable[(crc^out[i])&255]^(crc>>>8);v.setUint32(8+data.length,(crc^0xffffffff)>>>0);return out
}
// PNG supports a stream of scanlines, so a single tall lossless image need not
// fit inside one browser canvas. Only the current strip is held uncompressed.
async function mergedPNG(pages,layout,dpi){
 const {width,height,scale}=layout;const header=new Uint8Array(13),v=new DataView(header.buffer);v.setUint32(0,width);v.setUint32(4,height);header[8]=8;header[9]=6;
 const pieces=[new Uint8Array([137,80,78,71,13,10,26,10]),pngChunk("IHDR",header)];
 const density=new Uint8Array(9),dv=new DataView(density.buffer),ppm=Math.max(1,Math.round(dpi/0.0254));dv.setUint32(0,ppm);dv.setUint32(4,ppm);density[8]=1;pieces.push(pngChunk("pHYs",density));
 // Native stream where available, incremental pako fallback on older browsers.
 const compressor=await pngCompressor(pieces);
 try{
  const stride=width*4,stripHeight=Math.max(1,Math.min(512,Math.floor(2000000/width)));
  for(const p of pages){const view=p.page.getViewport({scale});const total=pixelCeil(view.height);
   for(let top=0;top<total;top+=stripHeight){
    const canvas=await renderStrip(p.page,view,width,top,Math.min(stripHeight,total-top));
    try{const pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;const rows=new Uint8Array((stride+1)*canvas.height);
     // PNG filter 1 (Sub) improves text/white-background compression substantially.
     for(let y=0;y<canvas.height;y++){const src=y*stride,dst=y*(stride+1);rows[dst]=1;for(let i=0;i<stride;i++)rows[dst+1+i]=(pixels[src+i]-(i>=4?pixels[src+i-4]:0))&255}
     await compressor.write(rows)
    }finally{canvas.width=canvas.height=1}
   }
  }
  await compressor.close();pieces.push(pngChunk("IEND",new Uint8Array(0)));return new Blob(pieces,{type:"image/png"})
 }catch(e){try{await compressor.abort(e)}catch{}throw e}
}
async function pngCompressor(pieces){
 const output=value=>{if(value?.length)pieces.push(pngChunk("IDAT",value))};
 if(typeof CompressionStream==="function"){
  const stream=new CompressionStream("deflate"),writer=stream.writable.getWriter(),reader=stream.readable.getReader();
  const read=(async()=>{while(true){const {value,done}=await reader.read();if(done)break;output(value)}})();read.catch(()=>{});
  return {write:rows=>writer.write(rows),close:async()=>{await writer.close();await read},abort:async e=>{try{await writer.abort(e)}catch{}try{await read}catch{}}}
 }
 await loadScript("pako",CDN+"pako@2.1.0/dist/pako.min.js");
 const deflate=new pako.Deflate({level:5});deflate.onData=output;
 const push=(data,last)=>{deflate.push(data,last);if(deflate.err)throw new Error(deflate.msg||"PNG compression failed")};
 return {write:async rows=>push(rows,false),close:async()=>push(new Uint8Array(0),true),abort:async()=>{}}
}
// Encode one JPEG bitstream from small RGBA strips, rather than allocating a
// full-image canvas. Retains 4:4:4 color and the requested DPI.
async function mergedJPEG(pages,layout,quality,dpi){
 const {StreamingJPEG}=await import("./jpeg-stream.js?v=20261224-hd2");
 const {width,height,scale}=layout,encoder=new StreamingJPEG(width,height,Math.round(quality*100),dpi);
 const stripHeight=Math.max(8,Math.min(512,Math.floor(1500000/width/8)*8));
 for(const p of pages){
  const view=p.page.getViewport({scale}),total=pixelCeil(view.height);
  for(let top=0;top<total;top+=stripHeight){
   const canvas=await renderStrip(p.page,view,width,top,Math.min(stripHeight,total-top));
   try{encoder.writeRows(canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data,canvas.height)}
   finally{canvas.width=canvas.height=1}
  }
 }
 return encoder.finish()
}
async function singleRaster(pages,scale,format,quality,warnings,requestedDpi){
 // JPEG's 16-bit dimensions are a real format limit, not a canvas limit.
 // PNG's much larger safety ceiling avoids extreme exports freezing the device.
 const limits=format==="JPEG"?{maxSide:65490,maxPixels:500000000}:{maxSide:250000,maxPixels:500000000};
 const layout=scaledLayout(pages,scale,limits);
 const actualDpi=requestedDpi*layout.scale/scale;
 if(layout.scale<scale*.995)warnings.push(format+" kept as one "+layout.width+" × "+layout.height+" px image at "+Math.round(actualDpi)+" DPI (requested "+requestedDpi+" DPI). "+(format==="JPEG"?"For extra-long full-resolution output, use PNG or PDF.":"This document exceeds the high-resolution safety limit."));
 const blob=format==="JPEG"?await mergedJPEG(pages,layout,quality,actualDpi):await mergedPNG(pages,layout,actualDpi);
 return blob
}
async function pdfRaster(blob,s,{flatten=false,format="PNG",warnings=[]}={}){
 const base="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/";
 const pdfjs=await (pdfjsPromise??=import(base+"pdf.min.mjs").catch(e=>{pdfjsPromise=null;throw e}));
 pdfjs.GlobalWorkerOptions.workerSrc=base+"pdf.worker.min.mjs";
 const task=pdfjs.getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false});
 const doc=await task.promise;
 const quality=Math.max(.1,Math.min(1,Number(s.jpegQuality||90)/100));
 const requestedDpi=Number(s.rasterDpi)||300;
 const extension=format==="JPEG"?"jpg":"png";
 try{
  const pages=[];for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i);pages.push({page,original:page.getViewport({scale:1})})}
  // The continuous PDF may have been uniformly shrunk to fit its coordinate limit.
  // Restore the intended paper width when calculating the raster pixel density.
  const designWidth=page(s)[0]*mm,actualWidth=pages[0].original.width;
  const designFactor=s.mode==="continuous"?Math.max(1,designWidth/actualWidth):1;
  const scale=requestedDpi/72*designFactor;
  if(flatten){
   await loadScript("pdf-lib",CDN+"pdf-lib@1.17.1/dist/pdf-lib.min.js");const output=await PDFLib.PDFDocument.create();
   for(const {page,original} of pages){
    const tileScale=Math.min(scale,8192/original.width),view=page.getViewport({scale:tileScale}),width=pixelCeil(view.width),height=pixelCeil(view.height);
    if(tileScale<scale*.995)warnings.push("Flattened PDF raster resolution adjusted to "+Math.round(requestedDpi*tileScale/scale)+" DPI to fit the strip width limit.");
    const tileHeight=Math.max(1,Math.min(2048,Math.floor(4000000/width))),outPage=output.addPage([original.width,original.height]);
    const lossy=s.flattenEncoding==="jpeg";
    // Internal tiles are contiguous on the same original PDF page, never separate pages.
    for(let top=0;top<height;top+=tileHeight){const canvas=await renderStrip(page,view,width,top,Math.min(tileHeight,height-top));
     try{const b=await canvasBlob(canvas,lossy,quality),bytes=await b.arrayBuffer(),image=await (lossy?output.embedJpg(bytes):output.embedPng(bytes));const y=original.height*(1-(top+canvas.height)/height);outPage.drawImage(image,{x:0,y,width:original.width,height:original.height*canvas.height/height})}
     finally{canvas.width=canvas.height=1}
    }page.cleanup()
   }
   return {blob:new Blob([await output.save()],{type:"application/pdf"}),extension:"pdf"}
  }
  if(s.mode==="continuous"||pages.length===1)return {blob:await singleRaster(pages,scale,format,quality,warnings,requestedDpi),extension};
  const z=await zipLib();for(let i=0;i<pages.length;i++){const b=await singleRaster([pages[i]],scale,format,quality,warnings,requestedDpi);z.file("page-"+String(i+1).padStart(3,"0")+"."+extension,b);pages[i].page.cleanup()}
  return {blob:await z.generateAsync({type:"blob"}),extension:"zip"}
 }finally{await doc.destroy()}
}
export async function convert(items,s,format,warnings=[]){
 const root=rootFor(items,s);await embedImages(root,s,warnings);const title=items.length===1?items[0].title:"Article collection";
 if(format==="PDF"){const blob=await pdf(root,s,title,warnings);return s.flatten?pdfRaster(blob,s,{flatten:true,warnings}):{blob,extension:"pdf"}}
 if(format==="DOCX")return {blob:await word(root,s,title),extension:"docx"};
 if(format==="EPUB")return {blob:await epub(root,s,title,items),extension:"epub"};
 if(format==="Markdown")return {blob:await markdown(root),extension:"md"};
 if(format==="HTML")return {blob:textBlob(htmlDoc(root,s,title),"text/html;charset=utf-8"),extension:"html"};
 if(format==="PNG"||format==="JPEG"){const blob=await pdf(root,s,title,warnings);return pdfRaster(blob,s,{format,warnings})}
 throw new Error("Unsupported export format");
}
export {zipLib};
