// Import and document formatting. Never execute imported HTML.
const CDN="https://cdn.jsdelivr.net/npm/";
export const defaults={format:"PDF",batch:"separate",theme:"Substack",family:"serif",serifFont:"Source Serif 4",sansFont:"Roboto",mode:"continuous",paper:"A5",size:12,line:1.5,margin:15,orientation:"portrait",align:"left",pageNumbers:false,flatten:false,jpegQuality:90,rasterDpi:"192",images:"balanced",quality:"high",links:"sup",source:true,filename:"{title}",remember:true,zip:["PDF","EPUB","DOCX","Markdown","PNG","JPEG","HTML"]};
export const formats=["PDF","EPUB","DOCX","Markdown","PNG","JPEG","HTML"];
export const ext={PDF:"pdf",EPUB:"epub",DOCX:"docx",Markdown:"md",PNG:"png",JPEG:"jpg",HTML:"html",ZIP:"zip"};
export const dimensions={A3:[297,420],A4:[210,297],A5:[148,210],A6:[105,148],Letter:[215.9,279.4],Legal:[215.9,355.6]};
export const page=s=>s.orientation==="landscape"?[...dimensions[s.paper]].reverse():dimensions[s.paper];
// Open-source fonts are fetched on demand; the preview and text PDF use the same face.
export const serifFonts={"Source Serif 4":"source-serif-4","Lora":"lora","EB Garamond":"eb-garamond","Libre Baskerville":"libre-baskerville","Noto Serif":"noto-serif","Crimson Pro":"crimson-pro"};
export const serifName=s=>Object.hasOwn(serifFonts,s.serifFont)?s.serifFont:"Source Serif 4";
export const sansFonts={"Roboto":"roboto","Inter":"inter","Manrope":"manrope","Source Sans 3":"source-sans-3","Open Sans":"open-sans","Atkinson Hyperlegible":"atkinson-hyperlegible","Lato":"lato","Noto Sans":"noto-sans"};
export const sansName=s=>Object.hasOwn(sansFonts,s.sansFont)?s.sansFont:"Roboto";
export const fontName=s=>s.family==="serif"?serifName(s):sansName(s);
export const font=s=>'"'+fontName(s)+'", '+(s.family==="serif"?"Georgia, serif":"Arial, Helvetica, sans-serif");
export function fontFiles(s){
 const slug=s.family==="serif"?serifFonts[serifName(s)]:sansFonts[sansName(s)];
 const base=CDN+"@fontsource/"+slug+"@5/files/"+slug+"-latin-";
 return {normal:base+"400-normal.woff",bold:base+"700-normal.woff",italics:base+"400-italic.woff",bolditalics:base+"700-italic.woff"};
}
const fontLoads=new Map();
export function ensureFont(s){
 const name=fontName(s);
 if(!fontLoads.has(name)){
  const files=fontFiles(s);
  const promise=Promise.all([["normal","400","normal"],["bold","700","normal"],["italics","400","italic"],["bolditalics","700","italic"]].map(async ([k,weight,style])=>{
   const face=new FontFace(name,'url("'+files[k]+'")',{weight,style});await face.load();document.fonts.add(face);
  })).catch(e=>{fontLoads.delete(name);throw new Error("Could not load "+name+". Check your internet connection.")});
  fontLoads.set(name,promise)
 }
 return fontLoads.get(name)
}
export const colors=s=>s.theme==="Sepia"?["#f7eedc","#493c2c"]:s.theme==="Nord"?["#eceff4","#2e3440"]:["#ffffff","#252525"];
export function element(tag,txt){const e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e}
export function escapeHTML(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
const libraries={};
export function loadScript(name,url){return libraries[name]??=(new Promise((resolve,reject)=>{const e=document.createElement("script");e.src=url;e.onload=resolve;e.onerror=()=>reject(new Error("Could not load "+name+". Check your connection."));document.head.append(e)}).catch(e=>{delete libraries[name];throw e}))}
export async function purify(html){await loadScript("DOMPurify",CDN+"dompurify@3.2.6/dist/purify.min.js");return DOMPurify.sanitize(html,{ALLOWED_TAGS:["article","main","section","div","span","p","h1","h2","h3","h4","h5","h6","a","b","strong","i","em","u","s","del","sub","sup","br","hr","blockquote","ul","ol","li","figure","figcaption","img","picture","source","table","thead","tbody","tfoot","tr","td","th","pre","code","dl","dt","dd"],ALLOWED_ATTR:["href","src","srcset","alt","title","width","height","colspan","rowspan","start","class","id","data-src","data-original","data-srcset","type"],ALLOW_DATA_ATTR:false})}
export function safeURL(value,base,images=false){try{if(!value)return "";if(images&&/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(value))return value;const u=new URL(value,base||undefined);return ["https:","http:"].includes(u.protocol)?u.href:""}catch{return ""}}
function canonical(value){try{const u=new URL(value);for(const k of [...u.searchParams.keys()])if(/^utm_|^(fbclid|gclid|ref_src|r|triedRedirect|publication_id|post_id|isFreemail)$/i.test(k))u.searchParams.delete(k);return u.href}catch{return value}}
function meta(doc,...names){for(const n of names){const e=[...doc.querySelectorAll("meta")].find(x=>x.getAttribute("property")===n||x.getAttribute("name")===n);if(e?.content)return e.content}return ""}
export async function extract(raw,source="",fallback="Untitled article",kind="html"){
 if(kind==="markdown"){await loadScript("marked",CDN+"marked@12.0.2/marked.min.js");raw=marked.parse(raw)}
 if(kind==="text")raw=raw.split(/\n\s*\n/).map(x=>"<p>"+escapeHTML(x).replace(/\n/g,"<br>")+"</p>").join("");
 const doc=new DOMParser().parseFromString(raw,"text/html");
 source=safeURL(source)||safeURL(meta(doc,"og:url"))||safeURL(doc.querySelector('link[rel="canonical"]')?.getAttribute("href"));
 const title=meta(doc,"og:title","twitter:title")||doc.querySelector("h1")?.textContent?.trim()||doc.title||fallback;
 const author=meta(doc,"author","article:author")||doc.querySelector('[rel="author"],.byline-names')?.textContent?.trim()||"";
 const date=(meta(doc,"article:published_time","date")||doc.querySelector("time")?.getAttribute("datetime")||"").slice(0,10);
 const publication=meta(doc,"og:site_name")||"";
 const subtitle=meta(doc,"og:description")||doc.querySelector(".subtitle")?.textContent?.trim()||"";
 const chosen=doc.querySelector(".available-content .body.markup,.body.markup,.post-content,.post-body");
 let body=chosen;
 if(!body&&kind==="html"&&doc.querySelector("article,main")&&doc.body.textContent.length>500){
  try{await loadScript("Readability",CDN+"@mozilla/readability@0.6.0/Readability.js");const parsed=new Readability(doc.cloneNode(true)).parse();if(parsed?.content){body=document.createElement("div");body.innerHTML=parsed.content}}catch{}
 }
 body??=doc.querySelector("article,main")||doc.body;
 body.querySelectorAll("script,style,iframe,object,embed,form,button,nav,footer,aside,.subscribe-widget,.subscription-widget-wrap,.paywall,.comments,.share-dialog,.post-footer,.post-ufi,.captioned-button-wrap,.related-posts").forEach(e=>e.remove());
 for(const h of body.querySelectorAll("h1"))if(h.textContent.trim()===title.trim())h.remove();
 for(const e of body.querySelectorAll("a,img")){if(e.tagName==="A"){const url=safeURL(e.getAttribute("href"),source);if(url)e.setAttribute("href",url);else e.removeAttribute("href")}else{const url=safeURL(e.getAttribute("data-src")||e.getAttribute("data-original")||e.getAttribute("src"),source,true);if(url)e.setAttribute("src",url);else e.removeAttribute("src");e.removeAttribute("srcset")}}
 body.querySelectorAll("source").forEach(e=>e.remove());
 const html=await purify(body.innerHTML);
 if(!body.textContent.trim()&&!body.querySelector("img"))throw new Error("No article content found.");
 return {title,author,date,publication,subtitle,source,html,history:[]};
}
// Direct requests first; public article proxies only when enabled.
// Never send cookies, authorization headers, tracking parameters or private URL tokens.
export function publicArticleURL(value){
 const url=safeURL(value);if(!url)throw new Error("Invalid HTTP(S) URL");
 const u=new URL(url);if(u.username||u.password)throw new Error("URLs containing credentials are not supported.");
 u.hash="";
 if((u.hostname==="substack.com"||u.hostname.endsWith(".substack.com"))&&/^\/p\/[^/]+\/?$/.test(u.pathname)){u.search="";return u.href}
 for(const k of [...u.searchParams.keys()])if(/^utm_|^(fbclid|gclid|ref_src|r|triedRedirect|publication_id|post_id|isFreemail|source|share)$/i.test(k))u.searchParams.delete(k);
 return u.href
}
async function fetchTimed(url,signal,timeout=18000,headers={}){
 const controller=new AbortController();const abort=()=>controller.abort();if(signal?.aborted)abort();else signal?.addEventListener("abort",abort,{once:true});
 let timedOut=false;const timer=setTimeout(()=>{timedOut=true;abort()},timeout);
 try{const r=await fetch(url,{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer",headers});if(!r.ok){const e=new Error("HTTP "+r.status);e.status=r.status;throw e}const text=await r.text();return {text,url:r.url||url}}
 catch(e){if(timedOut&&!signal?.aborted)throw new Error("Request timed out");throw e}
 finally{clearTimeout(timer);signal?.removeEventListener("abort",abort)}
}
async function parseFetched(raw,source){
 const doc=new DOMParser().parseFromString(raw,"text/html");
 const body=doc.querySelector(".available-content .body.markup,.body.markup,.post-content,.post-body,article,main");
 const substack=new URL(source).hostname.endsWith(".substack.com")&&/^\/p\//.test(new URL(source).pathname);
 if(/^(just a moment|access denied|attention required|verify you are human|too many requests)/i.test(doc.title.trim())||(!body&&substack))throw new Error("Article body not returned (possibly blocked or unavailable)");
 const item=await extract(raw,source,new URL(source).hostname);
 const check=new DOMParser().parseFromString(item.html,"text/html");if(!check.body.textContent.trim()&&!check.querySelector("img"))throw new Error("No article content returned.");
 return item
}
export async function fromURL(url,signal,allowProxy=true){
 const source=publicArticleURL(url);const errors=[];const u=new URL(source);
 try{const result=await fetchTimed(source,signal,12000);return await parseFetched(result.text,publicArticleURL(result.url))}
 catch(e){if(signal?.aborted)throw e;if(e.status===401||e.status===402||e.status===403)throw new Error("Article requires access or is blocked (HTTP "+e.status+"). Import your accessible copy instead.");errors.push("Direct: "+e.message)}
 if(!allowProxy)throw new Error("Direct import failed. Enable public URL fallback or paste the accessible article.");
 if(u.protocol!=="https:"||u.search||u.hostname==="localhost"||!u.hostname.includes(".")||/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname))throw new Error("For privacy, fallback requires a public HTTPS article URL without query parameters. Use the canonical link or paste content.");
 const providers=[
  ["Public HTML relay","https://proxy.cors.dev/?url="+encodeURIComponent(source)],
  ["Alternate HTML relay","https://api.allorigins.win/raw?url="+encodeURIComponent(source)]
 ];
 for(const [name,endpoint] of providers){
  if(signal?.aborted)throw new DOMException("Aborted","AbortError");
  try{const r=await fetchTimed(endpoint,signal,20000);const item=await parseFetched(r.text,source);item.importMethod=name;return item}
  catch(e){if(signal?.aborted)throw e;if(e.status===401||e.status===402||e.status===403)throw new Error(name+" returned HTTP "+e.status+". Use your accessible copy; no further relay attempted.");errors.push(name+": "+e.message)}
 }
 throw new Error("Could not retrieve the public article. "+errors.join(" | ")+". Paste the complete article or upload saved HTML.")
}
export async function fromFile(file){const name=file.name;const kind=/\.m(?:d|arkdown)$/i.test(name)?"markdown":/\.txt$/i.test(name)?"text":"html";return extract(await file.text(),"",name.replace(/\.[^.]+$/,""),kind)}
export function documentFor(item,s){
 const root=element("article");root.className="folio-doc";root.dataset.theme=s.theme;
 root.append(element("h1",item.title));
 if(item.subtitle&&item.subtitle!==item.title){const sub=element("p",item.subtitle);sub.className="subtitle";root.append(sub)}
 const m=[item.author,item.publication,item.date].filter(Boolean).join(" · ");if(m){const e=element("p",m);e.className="meta";root.append(e)}
 const body=element("div");body.className="body";body.innerHTML=item.html;root.append(body);
 const refs=new Map();
 for(const a of body.querySelectorAll("a[href]")){
  const url=safeURL(a.getAttribute("href"),item.source);if(!url){a.replaceWith(...a.childNodes);continue}
  if(a.querySelector("img")){a.replaceWith(...a.childNodes);continue}
  if(s.links==="link"){a.href=url;a.target="_blank";a.rel="noopener noreferrer";continue}
  if(s.links==="inline"){const t=element("span"," ("+url+")");a.after(t)}
  else if(["sup","paren","bracket"].includes(s.links)){
   const key=canonical(url);if(!refs.has(key))refs.set(key,{number:refs.size+1,label:a.textContent.trim()||new URL(url).hostname,url:key});
   const n=refs.get(key).number;const ref=element("a",s.links==="paren"?" ("+n+")":s.links==="bracket"?" ["+n+"]":String(n));ref.href="#ref-"+n;ref.className="citation";
   if(s.links==="sup"){const sup=element("sup");sup.append(ref);a.after(sup)}else a.after(ref);
  }
  a.replaceWith(...a.childNodes);
 }
 if(s.images==="none")body.querySelectorAll("figure,img").forEach(e=>e.remove());
 else for(const img of body.querySelectorAll("img")){img.loading="lazy";img.referrerPolicy="no-referrer";if(Number(img.getAttribute("height"))>Number(img.getAttribute("width"))*1.2)img.classList.add("portrait")}
 if(refs.size){const sec=element("section");sec.className="references";sec.append(element("h2","References"));const ol=element("ol");for(const v of refs.values()){const li=element("li");li.id="ref-"+v.number;li.append(document.createTextNode(v.label+" [Internet]. "+new URL(v.url).hostname+". [cited "+new Date().toISOString().slice(0,10)+"]. Available from: "));const a=element("a",v.url);a.href=v.url;li.append(a);ol.append(li)}sec.append(ol);root.append(sec)}
 if(s.source&&item.source){const p=element("p","Original article: ");p.className="meta";const a=element("a",item.source);a.href=item.source;p.append(a);root.insertBefore(p,root.querySelector(".references"))}
 return root;
}
export function applyStyle(root,s){const [bg,ink]=colors(s);const w=page(s)[0];Object.assign(root.style,{background:bg,color:ink,fontFamily:font(s),fontSize:s.size+"pt",lineHeight:s.line,textAlign:s.align});root.style.setProperty("--font",font(s));root.style.setProperty("--size",s.size+"pt");root.style.setProperty("--line",s.line);root.style.setProperty("--align",s.align);root.style.setProperty("--pagewidth",w+"mm");root.style.setProperty("--padding",s.margin+"mm");root.style.setProperty("--imagewidth",s.images==="full"?"100%":s.images==="compact"?"60%":"82%");root.style.setProperty("--portraitwidth",s.images==="full"?"100%":s.images==="compact"?"42%":"58%");root.dataset.theme=s.theme}
export function filename(item,s,format,index=1){const vals={...item,year:item.date?.slice(0,4)||"",index:String(index).padStart(3,"0"),theme:s.theme,format:ext[format]};return (s.filename.replace(/\{(\w+)\}/g,(_,k)=>vals[k]||"").replace(/[<>:"/\\|?*\x00-\x1F]/g,"_").replace(/\s+/g," ").trim().slice(0,140).replace(/[. ]+$/,"")||"article")+"."+ext[format]}
export function download(blob,name){const url=URL.createObjectURL(blob);const a=element("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
export async function imageData(img,s){const url=safeURL(img.getAttribute("src"),"",true);if(!url)throw new Error("Image unavailable");const response=await fetch(url,{credentials:"omit",referrerPolicy:"no-referrer"});if(!response.ok)throw new Error("Image unavailable");const blob=await response.blob();const obj=URL.createObjectURL(blob);try{const im=new Image();im.src=obj;await im.decode();const limit={high:2200,balanced:1500,small:900}[s.quality]||1500;const ratio=Math.min(1,limit/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*ratio));c.height=Math.max(1,Math.round(im.height*ratio));const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);if(s.theme==="Ink Saver")ctx.filter="grayscale(1)";ctx.drawImage(im,0,0,c.width,c.height);return {data:c.toDataURL("image/jpeg",s.quality==="small"?.65:.9),width:c.width,height:c.height}}finally{URL.revokeObjectURL(obj)}}
export async function embedImages(root,s,warnings=[]){for(const img of [...root.querySelectorAll("img")]){try{const d=await imageData(img,s);img.src=d.data;img.width=d.width;img.height=d.height;img.removeAttribute("loading");img.classList.toggle("portrait",d.height>d.width*1.2)}catch{warnings.push("Image unavailable: "+(img.alt||img.getAttribute("src")||"unknown"));const p=element("p","[Image unavailable: "+(img.alt||"illustration")+"]");img.replaceWith(p)}}return root}
