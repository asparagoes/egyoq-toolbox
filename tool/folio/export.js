import {documentFor,applyStyle,embedImages,loadScript,element,escapeHTML,page,font,colors,ext,fontName,fontFiles,ensureFont,themeFor,themeCSS} from "./core.js?v=20261213-themes5";
const CDN="https://cdn.jsdelivr.net/npm/";
const mm=2.83464567;
const zipLib=async()=>{await loadScript("JSZip",CDN+"jszip@3.10.1/dist/jszip.min.js");return new JSZip()};
const textBlob=(v,type)=>new Blob([v],{type});
function rootFor(items,s){const root=element("div");root.className="folio-doc";applyStyle(root,s);items.forEach((item,i)=>{const doc=documentFor(item,s);if(i)doc.classList.add("article-start");for(const e of doc.querySelectorAll("[id]"))e.id="a"+i+"-"+e.id;for(const a of doc.querySelectorAll('a[href^="#"]'))a.setAttribute("href","#a"+i+"-"+a.getAttribute("href").slice(1));root.append(doc)});return root}
function styleText(s){const [bg,ink]=colors(s);return "body{margin:0;background:"+bg+";color:"+ink+";font-family:"+font(s)+";font-size:"+s.size+"pt;line-height:"+s.line+";text-align:"+s.align+";} .folio-doc{max-width:"+page(s)[0]+"mm;margin:auto;padding:"+s.margin+"mm;box-sizing:border-box;overflow-wrap:anywhere} div.folio-doc article.folio-doc{padding:0} img{max-width:"+(s.images==="full"?100:s.images==="compact"?60:82)+"%;height:auto;display:block;margin:1em auto}img.portrait{max-width:"+(s.images==="full"?100:s.images==="compact"?42:58)+"%}figure{text-align:center;margin:1em auto}table{width:100%;border-collapse:collapse}td,th{border:1px solid;padding:.35em}pre{white-space:pre-wrap}.references{margin-top:2em;padding-top:1em}.article-start{break-before:page;margin-top:2em;padding-top:1em}"+themeCSS(s,".folio-doc")+" @page{size:"+s.paper+" "+s.orientation+";margin:"+s.margin+"mm}@media print{.folio-doc{padding:0}h2,h3{break-after:avoid}figure{break-inside:avoid}}"} 
function htmlDoc(root,s,title){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHTML(title)+'</title><style>'+styleText(s)+'</style></head><body>'+root.outerHTML+'</body></html>'}
function rich(node,opts={}){if(node.nodeType===3)return [{text:node.textContent,...opts}];if(node.nodeType!==1)return [];const tag=node.tagName;const o={...opts};if(["B","STRONG"].includes(tag))o.bold=true;if(["EM","I"].includes(tag))o.italics=true;if(tag==="SUP"){o.sup=true;o.fontSize=8}if(tag==="SUB"){o.sub=true;o.fontSize=8}if(tag==="U")o.decoration="underline";if(tag==="A"){const h=node.getAttribute("href");if(h?.startsWith("#"))o.linkToDestination=h.slice(1);else if(/^https?:/.test(h||""))o.link=h;o.decoration="underline"}if(tag==="BR")return [{text:"\n",...o}];return [...node.childNodes].flatMap(n=>rich(n,o))}
function imageFit(node,s){const w=(page(s)[0]-2*s.margin)*mm;const ratio=Number(node.height)>Number(node.width)*1.2?.58:.82;return [w*(s.images==="full"?1:s.images==="compact"?ratio*.72:ratio),Math.min((page(s)[1]-2*s.margin)*mm*.75,w*1.25)]}
function pdfBlocks(node,s){const t=themeFor(s);if(node.nodeType===3){return node.textContent.trim()?[{text:node.textContent,margin:[0,0,0,6]}]:[]}if(node.nodeType!==1)return [];const tag=node.tagName;
 if(tag==="IMG"){if(!node.src.startsWith("data:"))return [];return [{image:node.src,fit:imageFit(node,s),alignment:"center",margin:[0,8,0,8]}]}
 if(tag==="HR")return [{canvas:[{type:"line",x1:0,y1:0,x2:(page(s)[0]-s.margin*2)*mm,y2:0,lineColor:"#b0b0b0"}],margin:[0,8,0,8]}];
 if(["UL","OL"].includes(tag)){return [{[tag==="UL"?"ul":"ol"]:[...node.children].map(li=>({...(li.id?{id:li.id}:{}),stack:[{text:[...li.childNodes].filter(n=>!["UL","OL"].includes(n.tagName)).flatMap(n=>rich(n))},...[...li.children].filter(n=>["UL","OL"].includes(n.tagName)).flatMap(n=>pdfBlocks(n,s))]})),margin:[0,2,0,7]}]}
 if(tag==="TABLE"){const rows=[...node.querySelectorAll("tr")].map(r=>[...r.children].map(c=>({text:rich(c),bold:c.tagName==="TH",fontSize:s.size*.85})));const n=Math.max(0,...rows.map(r=>r.length));if(!n)return [];rows.forEach(r=>{while(r.length<n)r.push({text:""})});return [{table:{widths:Array(n).fill("*"),body:rows},layout:"lightHorizontalLines",margin:[0,6,0,8]}]}
 if(tag==="FIGURE"){return [{stack:[...node.childNodes].flatMap(n=>pdfBlocks(n,s)),unbreakable:true}]}
 if(["ARTICLE","DIV","SECTION","MAIN","PICTURE","BODY"].includes(tag)){const a=[...node.childNodes].flatMap(n=>pdfBlocks(n,s));if(node.classList.contains("article-start")&&a.length&&s.mode==="paged")a[0].pageBreak="before";return a}
 if(node.querySelector("img")){const output=[];for(const ch of node.childNodes){if(ch.nodeType===1&&ch.querySelector("img")||ch.tagName==="IMG")output.push(...pdfBlocks(ch,s));else {const r=rich(ch);if(r.length)output.push({text:r,margin:[0,0,0,4]})}}return output}
 const heading=/^H[1-6]$/.test(tag);const title=tag==="H1";const caption=tag==="FIGCAPTION"||node.classList.contains("meta");const subtitle=node.classList.contains("subtitle");const quote=tag==="BLOCKQUOTE";const run=rich(node);if(!run.some(r=>r.text?.trim()))return [];
 const gap=s.size*t.paragraphGap;const isRule=title?t.titleRule:tag==="H2"&&t.headingRule;
 const block={text:run,...(node.id?{id:node.id}:{}),fontSize:s.size*(title?t.titleScale:tag==="H2"?t.headingScale:heading?t.subheadingScale:caption?.82:subtitle?1.12:1),bold:heading||undefined,italics:quote&&t.quoteItalic||undefined,color:heading?t.heading:caption||subtitle?t.muted:t.ink,alignment:tag==="FIGCAPTION"?"center":title?t.titleAlign:s.align,margin:[quote?12:0,title?0:heading?s.size*t.headingGap:0,0,heading?gap*.7:gap],...(heading?{headlineLevel:1}:{}),...(tag==="P"&&!caption&&!subtitle&&t.indent?{leadingIndent:s.size*t.indent}:{})};
 if(isRule)return [{stack:[block,{canvas:[{type:"line",x1:0,y1:0,x2:(page(s)[0]-s.margin*2)*mm,y2:0,lineColor:t.rule,lineWidth:.7}],margin:[0,0,0,gap]}],headlineLevel:1,unbreakable:true}];
 return [block]
}
async function pdf(root,s,title){
 await loadScript("pdfmake",CDN+"pdfmake@0.2.20/build/pdfmake.min.js");
 await loadScript("pdfmake fonts",CDN+"pdfmake@0.2.20/build/vfs_fonts.js");
 const fonts={Selected:fontFiles(s)};
 const [w,h]=page(s).map(x=>x*mm),m=s.margin*mm;
 const [bg,ink]=colors(s);const make=async(mode,face)=>{const dd={info:{title},pageSize:{width:w,height:mode==="continuous"?"auto":h},pageMargins:[m,m,m,m],defaultStyle:{font:face,fontSize:s.size,lineHeight:s.line,color:ink},background:(currentPage,pageSize)=>({canvas:[{type:"rect",x:0,y:0,w:pageSize.width,h:Number.isFinite(pageSize.height)?pageSize.height:(mode==="continuous"?14400:h),color:bg}]}),content:pdfBlocks(root,s),pageBreakBefore:(current,following)=>mode==="paged"&&current.headlineLevel===1&&following.length===0,...(s.pageNumbers&&mode==="paged"?{footer:(n)=>({text:String(n),alignment:"center",fontSize:9,margin:[0,4]})}:{})};
 return await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error("PDF generation timed out")),45000);try{pdfMake.createPdf(dd,null,fonts).getBlob(b=>{clearTimeout(timer);resolve(b)})}catch(e){clearTimeout(timer);reject(e)}})};
 // Split very long documents to standard pages, rather than creating incompatible tall pages.
 const approx=root.textContent.length/(Math.max(20,(w-2*m)/(s.size*.5)))*s.size*s.line+root.querySelectorAll("img").length*300;
 const mode=s.mode==="continuous"&&approx<12500?"continuous":"paged";
 return make(mode,"Selected");
}
async function markdown(root){await loadScript("Turndown",CDN+"turndown@7.2.0/dist/turndown.js");const t=new TurndownService({headingStyle:"atx",bulletListMarker:"-",codeBlockStyle:"fenced"});t.addRule("sup",{filter:"sup",replacement:c=>"<sup>"+c+"</sup>"});t.addRule("tables",{filter:"table",replacement:(_,node)=>node.outerHTML+"\n\n"});return textBlob(t.turndown(root),"text/markdown;charset=utf-8")}
function xml(v){return escapeHTML(v)}
async function epub(root,s,title,items){
 const z=await zipLib();z.file("mimetype","application/epub+zip",{compression:"STORE"});z.file("META-INF/container.xml",'<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
 const o=z.folder("OEBPS"),manifest=[],spine=[],nav=[];let imgNo=0;
 const articles=[...root.children];for(let i=0;i<articles.length;i++){const art=articles[i];for(const im of art.querySelectorAll("img")){if(!im.src.startsWith("data:image/jpeg;base64,"))continue;const name="img-"+(++imgNo)+".jpg";o.file(name,im.src.split(",")[1],{base64:true});manifest.push('<item id="img'+imgNo+'" href="'+name+'" media-type="image/jpeg"/>');im.setAttribute("src",name);im.removeAttribute("loading")}
 const id="ch"+i;const file=id+".xhtml";const doc=document.implementation.createDocument("http://www.w3.org/1999/xhtml","html",null);const head=doc.createElementNS(doc.documentElement.namespaceURI,"head"),body=doc.createElementNS(doc.documentElement.namespaceURI,"body"),tt=doc.createElementNS(doc.documentElement.namespaceURI,"title"),link=doc.createElementNS(doc.documentElement.namespaceURI,"link");tt.textContent=items[i].title;link.setAttribute("rel","stylesheet");link.setAttribute("href","style.css");head.append(tt,link);doc.documentElement.append(head,body);body.append(doc.importNode(art,true));o.file(file,new XMLSerializer().serializeToString(doc));manifest.push('<item id="'+id+'" href="'+file+'" media-type="application/xhtml+xml"/>');spine.push('<itemref idref="'+id+'"/>');nav.push('<li><a href="'+file+'">'+xml(items[i].title)+'</a></li>')}
 o.file("style.css",styleText(s));o.file("nav.xhtml",'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><h1>Contents</h1><ol>'+nav.join("")+'</ol></nav></body></html>');
 const uid="urn:uuid:"+crypto.randomUUID();o.file("content.opf",'<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">'+uid+'</dc:identifier><dc:title>'+xml(title)+'</dc:title><dc:language>en</dc:language><dc:creator>'+xml(items.length===1?items[0].author:"")+'</dc:creator><meta property="dcterms:modified">'+new Date().toISOString().replace(/\.\d+Z$/,"Z")+'</meta></metadata><manifest><item id="css" href="style.css" media-type="text/css"/><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>'+manifest.join("")+'</manifest><spine>'+spine.join("")+'</spine></package>');return z.generateAsync({type:"blob",mimeType:"application/epub+zip",compression:"DEFLATE"});
}
async function word(root,s,title){
 const d=await import(CDN+"docx@9.5.1/+esm");const face=fontName(s);const tTheme=themeFor(s);const sz=Math.round(s.size*2);
 function runs(n,opts={}){if(n.nodeType===3)return [new d.TextRun({text:n.textContent,font:face,size:sz,...opts})];if(n.nodeType!==1)return [];const t=n.tagName,o={...opts};if(["B","STRONG"].includes(t))o.bold=true;if(["I","EM"].includes(t))o.italics=true;if(t==="SUP")o.superScript=true;if(t==="SUB")o.subScript=true;if(t==="BR")return [new d.TextRun({break:1})];if(t==="A"&&/^https?:/.test(n.getAttribute("href")||""))return [new d.ExternalHyperlink({link:n.href,children:[new d.TextRun({text:n.textContent,style:"Hyperlink",font:face,size:sz})]})];return [...n.childNodes].flatMap(c=>runs(c,o))}
 function blocks(n){if(n.nodeType===3)return n.textContent.trim()?[new d.Paragraph({children:runs(n)})]:[];if(n.nodeType!==1)return [];const t=n.tagName;if(t==="IMG"){if(!n.src.startsWith("data:"))return [];const [w,h]=imageFit(n,s).map(a=>a/72*96),r=Math.min(w/n.width,h/n.height,1);return [new d.Paragraph({alignment:d.AlignmentType.CENTER,children:[new d.ImageRun({type:"jpg",data:Uint8Array.from(atob(n.src.split(",")[1]),c=>c.charCodeAt(0)),transformation:{width:Math.max(1,Math.round(n.width*r)),height:Math.max(1,Math.round(n.height*r))}})]})]}
 if(t==="TABLE"){const rows=[...n.querySelectorAll("tr")].map(r=>new d.TableRow({children:[...r.children].map(c=>new d.TableCell({children:[new d.Paragraph({children:runs(c)})]}))}));return rows.length?[new d.Table({rows,width:{size:100,type:d.WidthType.PERCENTAGE}})]:[]}
 if(t==="UL"||t==="OL")return [...n.children].flatMap((li,i)=>[new d.Paragraph({children:[new d.TextRun({text:t==="UL"?"• ":String(i+1)+". ",font:face}),...runs(li)]})]);
 if(["DIV","SECTION","ARTICLE","FIGURE","PICTURE"].includes(t)||n.querySelector("img"))return [...n.childNodes].flatMap(blocks);
 const hd=/^H[1-6]$/.test(t);const title=t==="H1";const caption=t==="FIGCAPTION"||n.classList.contains("meta");const sub=n.classList.contains("subtitle");const quote=t==="BLOCKQUOTE";const rule=title?tTheme.titleRule:t==="H2"&&tTheme.headingRule;
 return [new d.Paragraph({children:runs(n,{color:(hd?tTheme.heading:caption||sub?tTheme.muted:tTheme.ink).slice(1),size:Math.round(sz*(title?tTheme.titleScale:t==="H2"?tTheme.headingScale:hd?tTheme.subheadingScale:caption?.82:sub?1.12:1)),bold:hd||undefined,italics:quote&&tTheme.quoteItalic||undefined}),heading:hd?d.HeadingLevel["HEADING_"+t.slice(1)]:undefined,alignment:t==="FIGCAPTION"||title&&tTheme.titleAlign==="center"?d.AlignmentType.CENTER:s.align==="justify"&&!title?d.AlignmentType.JUSTIFIED:d.AlignmentType.LEFT,spacing:{before:hd&&!title?Math.round(s.size*20*tTheme.headingGap):0,after:Math.round(s.size*20*tTheme.paragraphGap),line:Math.round(240*s.line)},...(rule?{border:{bottom:{color:tTheme.rule.slice(1),style:d.BorderStyle.SINGLE,size:6,space:4}}}:{}),...(quote?{indent:{left:240},border:{left:{color:tTheme.accent.slice(1),style:d.BorderStyle.SINGLE,size:12,space:6}}}:t==="P"&&!caption&&!sub&&tTheme.indent?{indent:{firstLine:Math.round(s.size*20*tTheme.indent)}}:{}),keepNext:hd})]}
 const [w,h]=page(s).map(x=>Math.round(x*56.6929)),m=Math.round(s.margin*56.6929);const doc=new d.Document({title,background:{color:tTheme.bg.slice(1)},styles:{default:{document:{run:{font:face,size:sz}}}},sections:[{properties:{page:{size:{width:w,height:h},margin:{top:m,bottom:m,left:m,right:m}}},children:blocks(root)}]});return d.Packer.toBlob(doc)
}
// Rasterize the actual exported PDF so page dimensions, font and line breaks agree.
let pdfjsPromise;
async function pdfRaster(blob,s,{flatten=false,format="PNG",warnings=[]}={}){
 const base="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/";
 const pdfjs=await (pdfjsPromise??=import(base+"pdf.min.mjs").catch(e=>{pdfjsPromise=null;throw e}));
 pdfjs.GlobalWorkerOptions.workerSrc=base+"pdf.worker.min.mjs";
 const task=pdfjs.getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false});
 const doc=await task.promise;
 const quality=Math.max(.1,Math.min(1,Number(s.jpegQuality||90)/100));
 const dpi=Number(s.rasterDpi)||192;
 const scale=dpi/72;
 let output=null,parts=[];
 try{
  if(flatten){await loadScript("pdf-lib",CDN+"pdf-lib@1.17.1/dist/pdf-lib.min.js");output=await PDFLib.PDFDocument.create()}
  for(let i=1;i<=doc.numPages;i++){
   const pg=await doc.getPage(i);
   const original=pg.getViewport({scale:1});
   const actualScale=Math.min(scale,4096/original.width);
   const view=pg.getViewport({scale:actualScale});
   const width=Math.ceil(view.width),height=Math.ceil(view.height);
   const tileHeight=Math.max(1,Math.min(4096,Math.floor(10000000/width)));
   const outPage=flatten?output.addPage([original.width,original.height]):null;
   for(let top=0;top<height;top+=tileHeight){
    const canvas=document.createElement("canvas");canvas.width=width;canvas.height=Math.min(tileHeight,height-top);
    const ctx=canvas.getContext("2d",{alpha:false});
    try{
     await pg.render({canvasContext:ctx,viewport:view,transform:[1,0,0,1,0,-top],background:"rgb(255,255,255)"}).promise;
     const jpeg=flatten||format==="JPEG";
     const b=await new Promise((resolve,reject)=>canvas.toBlob(x=>x?resolve(x):reject(new Error("Image exceeds browser canvas limits")),jpeg?"image/jpeg":"image/png",jpeg?quality:undefined));
     if(flatten){
      const image=await output.embedJpg(await b.arrayBuffer());
      const y=original.height*(1-Math.min(height,top+canvas.height)/height);
      const h=original.height*canvas.height/height;
      outPage.drawImage(image,{x:0,y,width:original.width,height:h});
     }else parts.push({blob:b,name:"page-"+String(i).padStart(3,"0")+(height>tileHeight?"-part-"+String(Math.floor(top/tileHeight)+1).padStart(2,"0"):"")+"."+(jpeg?"jpg":"png")});
    }finally{canvas.width=canvas.height=1}
   }
   pg.cleanup();
  }
  if(flatten)return {blob:new Blob([await output.save()],{type:"application/pdf"}),extension:"pdf"};
  if(parts.length===1)return {blob:parts[0].blob,extension:format==="JPEG"?"jpg":"png"};
  warnings.push(format+" exported as "+parts.length+" page/segment images in a ZIP to stay within browser limits.");
  const z=await zipLib();for(const part of parts)z.file(part.name,part.blob);
  return {blob:await z.generateAsync({type:"blob"}),extension:"zip"};
 }finally{await doc.destroy()}
}
export async function convert(items,s,format,warnings=[]){
 const root=rootFor(items,s);await embedImages(root,s,warnings);const title=items.length===1?items[0].title:"Article collection";
 if(format==="PDF"){const blob=await pdf(root,s,title);return s.flatten?pdfRaster(blob,s,{flatten:true,warnings}):{blob,extension:"pdf"}}
 if(format==="DOCX")return {blob:await word(root,s,title),extension:"docx"};
 if(format==="EPUB")return {blob:await epub(root,s,title,items),extension:"epub"};
 if(format==="Markdown")return {blob:await markdown(root),extension:"md"};
 if(format==="HTML")return {blob:textBlob(htmlDoc(root,s,title),"text/html;charset=utf-8"),extension:"html"};
 if(format==="PNG"||format==="JPEG"){const blob=await pdf(root,s,title);return pdfRaster(blob,s,{format,warnings})}
 throw new Error("Unsupported export format");
}
export {zipLib};
