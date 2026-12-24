// Import and document formatting. Never execute imported HTML.
const CDN="https://cdn.jsdelivr.net/npm/";
export const defaults={format:"PDF",batch:"separate",theme:"Substack",family:"serif",serifFont:"Source Serif 4",sansFont:"Roboto",mode:"continuous",paper:"A5",size:12,line:1.5,margin:15,orientation:"portrait",align:"left",pageNumbers:false,flatten:false,flattenEncoding:"lossless",jpegQuality:95,rasterDpi:"300",images:"balanced",quality:"high",allowImageRelay:true,links:"sup",source:true,filename:"{title}",remember:true,zip:["PDF","EPUB","DOCX","Markdown","PNG","JPEG","HTML"]};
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
// One shared theme definition for preview, PDF, HTML, EPUB and Word.
const baseTheme={bg:"#ffffff",ink:"#252525",heading:"#252525",muted:"#626262",accent:"#555555",rule:"#c5c5c5",quoteBg:"#f4f4f4",titleScale:2,headingScale:1.4,subheadingScale:1.15,paragraphGap:.72,headingGap:1.35,titleAlign:"left",titleRule:false,headingRule:false,quoteItalic:true,indent:0,letterSpacing:-.025};
export const themes={
 "Substack":{...baseTheme,heading:"#242424",accent:"#b94d26",titleScale:2.05,headingScale:1.38,paragraphGap:.85,headingGap:1.5,quoteBg:"#f8f5f1"},
 "Editorial":{...baseTheme,heading:"#26384b",accent:"#486781",rule:"#b0c2d0",quoteBg:"#eff4f7",titleScale:2.5,headingScale:1.52,paragraphGap:.9,headingGap:1.45,titleRule:true},
 "Classless":{...baseTheme,heading:"#262626",accent:"#444444",titleScale:1.85,headingScale:1.35,paragraphGap:.6,headingGap:1.05,headingRule:true,quoteItalic:false,letterSpacing:0},
 "GitHub":{...baseTheme,ink:"#24292f",heading:"#24292f",muted:"#57606a",accent:"#0969da",rule:"#d0d7de",quoteBg:"#f6f8fa",titleScale:2,headingScale:1.5,paragraphGap:.8,headingGap:1.35,titleRule:true,headingRule:true,quoteItalic:false,letterSpacing:0},
 "Academic":{...baseTheme,ink:"#202020",heading:"#202020",accent:"#555555",titleScale:1.8,headingScale:1.25,paragraphGap:.45,headingGap:1.1,titleAlign:"center",indent:1.25,quoteBg:"#fafafa",letterSpacing:0},
 "Newspaper":{...baseTheme,ink:"#171717",heading:"#171717",accent:"#7e1f21",rule:"#333333",titleScale:2.65,headingScale:1.32,paragraphGap:.55,headingGap:1.05,titleRule:true,quoteBg:"#f4f1ed",letterSpacing:-.035},
 "Minimal":{...baseTheme,ink:"#383838",heading:"#202020",muted:"#777777",accent:"#747474",rule:"#e2e2e2",quoteBg:"#ffffff",titleScale:1.65,headingScale:1.2,paragraphGap:1,headingGap:1.6,quoteItalic:false,letterSpacing:0},
 "Sepia":{...baseTheme,bg:"#f7eedc",ink:"#493c2c",heading:"#604124",muted:"#76634d",accent:"#946d3c",rule:"#c7b28e",quoteBg:"#eee2ca",titleScale:2.15,headingScale:1.42,paragraphGap:.85,headingGap:1.4},
 "Nord":{...baseTheme,bg:"#eceff4",ink:"#2e3440",heading:"#344d69",muted:"#566579",accent:"#4c698c",rule:"#b2bfce",quoteBg:"#e0e7ef",titleScale:2.2,headingScale:1.45,paragraphGap:.8,headingGap:1.4,titleRule:true},
 "Ink Saver":{...baseTheme,ink:"#000000",heading:"#000000",muted:"#333333",accent:"#000000",rule:"#888888",quoteBg:"#ffffff",titleScale:1.65,headingScale:1.2,paragraphGap:.35,headingGap:.8,quoteItalic:false,letterSpacing:0}
};
export const themeFor=s=>themes[s.theme]||themes.Substack;
export const colors=s=>{const t=themeFor(s);return [t.bg,t.ink]};
export function themeCSS(s,scope=".folio-doc"){
 const t=themeFor(s);
 const q=x=>scope+" "+x;
 return [
 scope+"{background:"+t.bg+";color:"+t.ink+"}",
 q("h1")+"{color:"+t.heading+";font-size:"+t.titleScale+"em;line-height:1.14;letter-spacing:"+t.letterSpacing+"em;text-align:"+t.titleAlign+";margin:0 0 .45em;"+(t.titleRule?"border-bottom:1px solid "+t.rule+";padding-bottom:.28em;":"border-bottom:0;padding-bottom:0;")+"}",
 q("h2")+"{color:"+t.heading+";font-size:"+t.headingScale+"em;line-height:1.25;margin:"+t.headingGap+"em 0 .45em;"+(t.headingRule?"border-bottom:1px solid "+t.rule+";padding-bottom:.22em;":"border-bottom:0;padding-bottom:0;")+"}",
 q("h3")+","+q("h4")+","+q("h5")+","+q("h6")+"{color:"+t.heading+";font-size:"+t.subheadingScale+"em;line-height:1.3;margin:"+t.headingGap+"em 0 .35em}",
 q("p")+"{margin:"+t.paragraphGap+"em 0}",
 q(".body p")+"{text-indent:"+t.indent+"em}",
 q(".body li p")+","+q(".body blockquote p")+","+q(".body figure p")+"{text-indent:0}",
 q(".meta")+","+q("figcaption")+"{color:"+t.muted+";font-size:.82em}",
 q(".subtitle")+"{color:"+t.muted+";font-size:1.12em;line-height:1.4;text-indent:0}",
 q("blockquote")+"{background:"+t.quoteBg+";border-left:3px solid "+t.accent+";padding:.5em .8em;margin:1em 0;font-style:"+(t.quoteItalic?"italic":"normal")+"}",
 q("a")+"{color:"+t.accent+";text-decoration:underline}",
 q("a.citation")+"{color:"+t.accent+";text-decoration:none}",
 q(".references")+"{border-top:1px solid "+t.rule+";font-size:.85em}",
 q("td")+","+q("th")+"{border-color:"+t.rule+"}",
 q("th")+"{background:"+t.quoteBg+"}",
 q("pre")+"{background:"+t.quoteBg+"}",
 q("img")+"{filter:"+(s.theme==="Ink Saver"?"grayscale(1)":"none")+"}"
 ].join("\n")
}
export function element(tag,txt){const e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e}
export function escapeHTML(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
const libraries={};
export function loadScript(name,url){return libraries[name]??=(new Promise((resolve,reject)=>{const e=document.createElement("script");e.src=url;e.onload=resolve;e.onerror=()=>reject(new Error("Could not load "+name+". Check your connection."));document.head.append(e)}).catch(e=>{delete libraries[name];throw e}))}
export async function purify(html){await loadScript("DOMPurify",CDN+"dompurify@3.2.6/dist/purify.min.js");return DOMPurify.sanitize(html,{ALLOWED_TAGS:["article","main","section","div","span","p","h1","h2","h3","h4","h5","h6","a","b","strong","i","em","u","s","del","sub","sup","br","hr","blockquote","ul","ol","li","figure","figcaption","img","picture","source","table","thead","tbody","tfoot","tr","td","th","pre","code","dl","dt","dd"],ALLOWED_ATTR:["href","src","srcset","alt","title","width","height","colspan","rowspan","start","class","id","data-src","data-original","data-srcset","data-lazy-src","data-original-src","data-lazy-srcset","data-url","data-folio-sources","type"],ALLOW_DATA_ATTR:false})}
export function safeURL(value,base,images=false){try{if(!value)return "";if(images&&/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(value))return value;const u=new URL(value,base||undefined);return ["https:","http:"].includes(u.protocol)?u.href:""}catch{return ""}}
function canonical(value){try{const u=new URL(value);for(const k of [...u.searchParams.keys()])if(/^utm_|^(fbclid|gclid|ref_src|r|triedRedirect|publication_id|post_id|isFreemail)$/i.test(k))u.searchParams.delete(k);return u.href}catch{return value}}
function meta(doc,...names){for(const n of names){const e=[...doc.querySelectorAll("meta")].find(x=>x.getAttribute("property")===n||x.getAttribute("name")===n);if(e?.content)return e.content}return ""}
// Standards-based article detection, independent of the publication's domain.
// Structured data is used for metadata only; never extract hidden articleBody fields.
function articleSchema(doc){
 const found=[];
 function visit(v,depth=0){if(!v||depth>12)return;if(Array.isArray(v)){v.forEach(x=>visit(x,depth+1));return}if(typeof v!=="object")return;
 const types=[v["@type"]].flat().map(t=>String(t).split(/[/#]/).pop());
 if(types.some(t=>/^(Article|NewsArticle|BlogPosting|ReportageNewsArticle|OpinionNewsArticle|AnalysisNewsArticle|ReviewNewsArticle|BackgroundNewsArticle|TechArticle|ScholarlyArticle|SocialMediaPosting|LiveBlogPosting|AdvertiserContentArticle)$/.test(t)))found.push(v);
 for(const k of ["@graph","mainEntity","mainEntityOfPage","hasPart","itemListElement"])visit(v[k],depth+1)
 }
 for(const el of doc.querySelectorAll('script[type="application/ld+json"]')){try{visit(JSON.parse(el.textContent))}catch{}}
 return found[0]||{}
}
function nameOf(v){if(Array.isArray(v))return v.map(nameOf).filter(Boolean).join(", ");if(typeof v==="string")return v;if(v&&typeof v==="object")return typeof v.name==="string"?v.name:"";return ""}
function tidyText(v){return typeof v==="string"?v.replace(/\s+/g," ").trim():""}
function hasArticleContent(e){return !!e&&((e.textContent||"").trim().length>0||!!e.querySelector("img"))}
// Retain alternative URLs: the largest srcset rendition is not always reachable.
function srcsetURLs(set,source){
 if(!set)return [];
 const candidates=[];
 // A URL token may contain commas (e.g. Substack CDN transforms).
 const re=/(?:^|,\s*)(\S+)\s+(\d*\.?\d+[wx])(?=\s*,|$)/g;
 for(const m of set.matchAll(re)){const u=safeURL(m[1],source,true);if(u)candidates.push({url:u,rank:parseFloat(m[2])*(m[2].endsWith("x")?1000:1)})}
 if(!candidates.length){for(const v of set.split(/,\s+/)){const u=safeURL(v.trim().split(/\s+/)[0],source,true);if(u)candidates.push({url:u,rank:1})}}
 return candidates
}
function substackOriginal(url){
 try{const u=new URL(url);if(u.hostname!=="substackcdn.com"&&!u.hostname.endsWith(".substackcdn.com"))return "";
 const m=u.pathname.match(/\/(https?%3A%2F%2F.+)$/i);if(!m)return "";
 const original=new URL(decodeURIComponent(m[1]));return original.protocol==="https:"&&original.hostname==="substack-post-media.s3.amazonaws.com"?original.href:""
 }catch{return ""}
}
function imageSources(img,source){
 const picture=img.parentElement?.tagName==="PICTURE"?[...img.parentElement.querySelectorAll("source")]:[];
 const sets=[img.getAttribute("data-srcset"),img.getAttribute("data-lazy-srcset"),img.getAttribute("srcset"),...picture.flatMap(x=>[x.getAttribute("data-srcset"),x.getAttribute("srcset")])];
 const candidates=sets.flatMap(x=>srcsetURLs(x,source)).sort((a,b)=>b.rank-a.rank);
 const direct=["data-src","data-original","data-lazy-src","data-original-src","data-url","src"].map(k=>safeURL(img.getAttribute(k),source,true)).filter(Boolean);
 let retained=[];try{retained=JSON.parse(img.getAttribute("data-folio-sources")||"[]");if(!Array.isArray(retained))retained=[]}catch{}
 const primary=[...candidates.filter(x=>x.rank<=3600),...candidates.filter(x=>x.rank>3600)].map(x=>x.url);
 const urls=[...new Set([...primary,...direct,...retained.map(x=>safeURL(x,source,true))].filter(Boolean))];
 // Known original public asset is another option, not a reconstructed image.
 return [...new Set([...urls.flatMap(u=>[u,substackOriginal(u)]).filter(Boolean)])].slice(0,8)
}
const articleSelectors=[
 ".available-content .body.markup",".body.markup",
 '[itemprop="articleBody"]','[data-testid="article-body"]','[data-testid="articleBody"]',
 ".article-body",".article__body",".article-content",".article__content",".articleBody",
 ".post-content",".post-body",".entry-content",".story-body",
 ".article-body-content",".body__inner-container"
];
function bestArticle(doc){
 const candidates=[...new Set(articleSelectors.flatMap(s=>[...doc.querySelectorAll(s)]))];
 // Prefer the candidate with the strongest visible paragraph content, not the first matching widget.
 return candidates.map(e=>({e,score:[...e.querySelectorAll("p")].reduce((n,p)=>n+Math.max(0,p.textContent.trim().length-20),0)})).filter(x=>x.score>80).sort((a,b)=>b.score-a.score)[0]?.e
}
export async function extract(raw,source="",fallback="Untitled article",kind="html"){
 if(kind==="markdown"){await loadScript("marked",CDN+"marked@12.0.2/marked.min.js");raw=marked.parse(raw)}
 if(kind==="text")raw=raw.split(/\n\s*\n/).map(x=>"<p>"+escapeHTML(x).replace(/\n/g,"<br>")+"</p>").join("");
 const doc=new DOMParser().parseFromString(raw,"text/html");
 source=safeURL(source)||safeURL(meta(doc,"og:url"))||safeURL(doc.querySelector('link[rel="canonical"]')?.getAttribute("href"));
 const schema=articleSchema(doc);
 const title=tidyText(schema.headline)||meta(doc,"og:title","twitter:title")||doc.querySelector("article h1,main h1,h1")?.textContent?.trim()||doc.title||fallback;
 let author=nameOf(schema.author)||meta(doc,"author","parsely-author")||doc.querySelector('[rel="author"],[itemprop="author"],.byline-names,.byline')?.textContent?.trim()||"";
 const articleAuthor=meta(doc,"article:author");if(!author&&articleAuthor&&!/^https?:\/\//i.test(articleAuthor))author=articleAuthor;
 const date=tidyText(schema.datePublished||meta(doc,"article:published_time","date","pubdate","parsely-pub-date")||doc.querySelector('time[datetime]')?.getAttribute("datetime")||"").slice(0,10);
 const publication=nameOf(schema.publisher)||meta(doc,"og:site_name","application-name")||(source?new URL(source).hostname.replace(/^www\./,""):"");
 const subtitle=tidyText(schema.description)||meta(doc,"og:description","description")||doc.querySelector(".subtitle,.dek,.subheading")?.textContent?.trim()||"";
 // Resolve URLs while the original picture/srcset structure still exists.
 for(const e of doc.body.querySelectorAll("a,img")){if(e.tagName==="A"){const url=safeURL(e.getAttribute("href"),source);if(url)e.setAttribute("href",url);else e.removeAttribute("href")}else{const urls=imageSources(e,source);if(urls.length){e.setAttribute("src",urls[0]);e.setAttribute("data-folio-sources",JSON.stringify(urls))}else e.removeAttribute("src");for(const k of ["srcset","data-srcset","data-lazy-srcset","data-src","data-original","data-lazy-src","data-original-src","data-url"])e.removeAttribute(k)}}
 doc.body.querySelectorAll("picture source").forEach(e=>e.remove());
 let body=bestArticle(doc);
 let parsed=null;
 if(!body&&kind==="html"&&(/<\s*(?:html|head|body)(?:\s|>)/i.test(raw)||doc.querySelector("article,main"))){
  try{await loadScript("Readability",CDN+"@mozilla/readability@0.6.0/Readability.js");
   const copy=doc.cloneNode(true);
   if(source){const base=copy.createElement("base");base.href=source;copy.head.prepend(base)}
   parsed=new Readability(copy,{charThreshold:100,keepClasses:true}).parse();
   if(parsed?.content){body=document.createElement("div");body.innerHTML=parsed.content}
  }catch{}
 }
 body??=doc.querySelector("article")||doc.querySelector("main")||doc.body;
 body.querySelectorAll('script,style,iframe,object,embed,form,button,nav,footer,aside,[role="navigation"],[role="banner"],[role="complementary"],.subscribe-widget,.subscription-widget-wrap,.comments,.share-dialog,.post-footer,.post-ufi,.captioned-button-wrap,.related-posts,.related-articles,.social-share,.newsletter-signup,.advertisement,.ad-container,[data-testid="related-content"],[hidden],[aria-hidden="true"]').forEach(e=>e.remove());
 const resolvedTitle=title===fallback&&parsed?.title?parsed.title:title;
 for(const h of body.querySelectorAll("h1"))if(tidyText(h.textContent)===tidyText(resolvedTitle))h.remove();
 // Remove a duplicated deck if already shown as metadata.
 if(subtitle&&body.firstElementChild?.tagName==="P"&&tidyText(body.firstElementChild.textContent)===tidyText(subtitle))body.firstElementChild.remove();
 const html=await purify(body.innerHTML);
 if(!hasArticleContent(body))throw new Error("No article content found.");
 return {title:resolvedTitle,author:author||parsed?.byline||"",date,publication,subtitle,source,html,history:[]};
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
 const schema=articleSchema(doc);
 const restricted=schema.isAccessibleForFree===false||schema.isAccessibleForFree==="false"||schema.isAccessibleForFree===0||schema.isAccessibleForFree==="0";
 if(restricted){const e=new Error("This article is marked as subscription-only. Paste or upload your legitimately accessible copy.");e.status=402;throw e}
 if(/^(just a moment|access denied|attention required|verify you are human|too many requests|sign in|log in|captcha)/i.test(doc.title.trim())){const e=new Error("Website returned an access or verification screen.");e.status=403;throw e}
 const item=await extract(raw,source,new URL(source).hostname);
 const check=new DOMParser().parseFromString(item.html,"text/html");
 const paragraphChars=[...check.querySelectorAll("p")].reduce((n,p)=>n+p.textContent.trim().length,0);
 const likelyArticle=!!(Object.keys(schema).length||doc.querySelector('meta[property="og:type"][content="article"],article,[itemprop="articleBody"]')||bestArticle(doc));
 if(!hasArticleContent(check.body)||(!likelyArticle&&paragraphChars<160))throw new Error("No recognizable article body returned. The page may require JavaScript or sign-in.");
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
 else for(const img of body.querySelectorAll("img")){img.loading="eager";img.referrerPolicy="no-referrer";imageShape(img,Number(img.getAttribute("width")),Number(img.getAttribute("height")))}
 if(refs.size){const sec=element("section");sec.className="references";sec.append(element("h2","References"));const ol=element("ol");for(const v of refs.values()){const li=element("li");li.id="ref-"+v.number;li.append(document.createTextNode(v.label+" [Internet]. "+new URL(v.url).hostname+". [cited "+new Date().toISOString().slice(0,10)+"]. Available from: "));const a=element("a",v.url);a.href=v.url;li.append(a);ol.append(li)}sec.append(ol);root.append(sec)}
 if(s.source&&item.source){const p=element("p","Original article: ");p.className="meta";const a=element("a",item.source);a.href=item.source;p.append(a);root.insertBefore(p,root.querySelector(".references"))}
 return root;
}
export function applyStyle(root,s){const [bg,ink]=colors(s);const w=page(s)[0];Object.assign(root.style,{background:bg,color:ink,fontFamily:font(s),fontSize:s.size+"pt",lineHeight:s.line,textAlign:s.align});root.style.setProperty("--font",font(s));root.style.setProperty("--size",s.size+"pt");root.style.setProperty("--line",s.line);root.style.setProperty("--align",s.align);root.style.setProperty("--pagewidth",w+"mm");root.style.setProperty("--padding",s.margin+"mm");root.style.setProperty("--imagewidth",s.images==="full"?"100%":s.images==="compact"?"60%":"82%");root.style.setProperty("--portraitwidth",s.images==="full"?"100%":s.images==="compact"?"42%":"58%");root.dataset.theme=s.theme}
export function filename(item,s,format,index=1){const vals={...item,year:item.date?.slice(0,4)||"",index:String(index).padStart(3,"0"),theme:s.theme,format:ext[format]};return (s.filename.replace(/\{(\w+)\}/g,(_,k)=>vals[k]||"").replace(/[<>:"/\\|?*\x00-\x1F]/g,"_").replace(/\s+/g," ").trim().slice(0,140).replace(/[. ]+$/,"")||"article")+"."+ext[format]}
export function download(blob,name){const url=URL.createObjectURL(blob);const a=element("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
export function imageShape(img,width,height){
 if(!width||!height)return;
 img.classList.toggle("portrait",height>width*1.2&&height<=width*2);
 img.classList.toggle("long-image",height>width*2);
}
// Only the user's enabled public relay may receive public HTTPS image URLs.
// Do not relay private hosts, credentials, signed URLs or embedded URL query tokens.
function publicImageURL(value){
 try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password||!u.hostname.includes(".")||/^\d|:|(?:^|\.)(?:localhost|local|internal|lan|test|invalid)$/i.test(u.hostname))return "";
 if([...u.searchParams.keys()].some(k=>!/^(w|h|width|height|fit|format|fm|auto|q|quality|dpr|crop|resize|rect|ixlib)$/i.test(k)))return "";
 if(/%3f|%253f|(?:signature|token|credential|password|authorization)=/i.test(u.pathname))return "";
 u.hash="";return u.href;
 }catch{return ""}
}
async function fetchPhoto(url,timeout=9000){
 const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),timeout);
 try{const r=await fetch(url,{credentials:"omit",referrerPolicy:"no-referrer",signal:ctl.signal});
 if(!r.ok){const e=new Error("Image HTTP "+r.status);e.status=r.status;throw e}
 const b=await r.blob();if(!b.size||b.size>48*1024*1024)throw new Error("Image exceeds download limit");return b
 }finally{clearTimeout(timer)}
}
function blobDataURL(blob,type){
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(new Blob([blob],{type}))})
}
async function sourcePhotoType(blob){
 const bytes=new Uint8Array(await blob.slice(0,131072).arrayBuffer());
 if(bytes.length>8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))return "image/png";
 // Re-encode EXIF-bearing JPEGs instead of risking an incorrect orientation in PDF.
 if(bytes[0]===255&&bytes[1]===216&&!new TextDecoder("latin1").decode(bytes).includes("Exif\0\0"))return "image/jpeg";
 return ""
}
async function decodePhoto(blob,s){
 const obj=URL.createObjectURL(blob);
 try{const im=new Image();im.src=obj;await im.decode();
 const nw=im.naturalWidth,nh=im.naturalHeight;if(!nw||!nh)throw new Error("Invalid image");
 // High quality preserves supported original image bytes, avoiding a second lossy compression or unnecessary shrink.
 if(s.quality==="high"&&s.theme!=="Ink Saver"&&nw*nh<=50000000&&blob.size<=32*1024*1024){const type=await sourcePhotoType(blob);if(type)return {data:await blobDataURL(blob,type),width:nw,height:nh}}

 // Limit width, not length, to preserve tall charts and photographs.
 const limit=({high:3600,balanced:1500,small:900})[s.quality]||1500;
 const ratio=Math.min(1,limit/nw,16384/Math.max(nw,nh),Math.sqrt(10000000/(nw*nh)));
 const c=document.createElement("canvas");c.width=Math.max(1,Math.round(nw*ratio));c.height=Math.max(1,Math.round(nh*ratio));
 try{const ctx=c.getContext("2d");if(!ctx)throw new Error("Image canvas unavailable");
 ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);if(s.theme==="Ink Saver")ctx.filter="grayscale(1)";ctx.drawImage(im,0,0,c.width,c.height);
 const data=c.toDataURL("image/jpeg",s.quality==="small"?.65:s.quality==="balanced"?.84:.97);
 if(!data.startsWith("data:image/jpeg;base64,"))throw new Error("Image canvas limit");return {data,width:c.width,height:c.height}
 }finally{c.width=c.height=1}
 }finally{URL.revokeObjectURL(obj)}
}
const photoCache=new Map(),photoCacheSizes=new Map();
function trimPhotoCache(){let size=[...photoCacheSizes.values()].reduce((a,b)=>a+b,0);while(photoCache.size>12||size>48*1024*1024){const key=photoCache.keys().next().value;if(key===undefined)break;size-=photoCacheSizes.get(key)||0;photoCacheSizes.delete(key);photoCache.delete(key)}}
export async function imageData(img,s){
 const sources=imageSources(img,"");if(!sources.length)throw new Error("Image unavailable");
 const urls=s.quality==="high"?[...new Set([...sources.map(substackOriginal).filter(Boolean),...sources])]:sources;
 const key=JSON.stringify([urls,s.quality,s.theme==="Ink Saver",!!s.allowImageRelay]);
 if(photoCache.has(key))return photoCache.get(key);
 const task=(async()=>{
  // Test original/CDN variants first. A restricted response is never relayed.
  const blocked=new Set();
  for(const url of urls.slice(0,5)){try{return await decodePhoto(await fetchPhoto(url),s)}catch(e){if([401,402,403].includes(e.status))blocked.add(url)}}
  if(s.allowImageRelay){
   for(const url of [...new Set(urls.map(publicImageURL).filter(Boolean))].filter(u=>!blocked.has(u)).slice(0,3)){
    try{return await decodePhoto(await fetchPhoto("https://wsrv.nl/?url="+encodeURIComponent(url)+"&output=jpg&q="+(s.quality==="high"?95:s.quality==="small"?70:85),12000),s)}catch{}
   }
  }
  throw new Error("Image unavailable");
 })();
 photoCache.set(key,task);
 task.then(d=>{if(photoCache.get(key)===task){photoCacheSizes.set(key,d.data.length);trimPhotoCache()}},()=>{if(photoCache.get(key)===task){photoCache.delete(key);photoCacheSizes.delete(key)}});
 trimPhotoCache();
 return task
}
function directPreview(img){
 const urls=imageSources(img,"");
 if(img.complete&&img.naturalWidth){imageShape(img,img.naturalWidth,img.naturalHeight);return Promise.resolve(true)}
 return (async()=>{for(const url of urls.slice(0,4)){
  const ok=await new Promise(resolve=>{let timer;const done=ok=>{clearTimeout(timer);img.removeEventListener("load",loaded);img.removeEventListener("error",failed);resolve(ok)};const loaded=()=>done(true),failed=()=>done(false);img.addEventListener("load",loaded);img.addEventListener("error",failed);timer=setTimeout(failed,4000);img.src=url;if(img.complete&&img.naturalWidth)done(true)});
  if(ok){imageShape(img,img.naturalWidth,img.naturalHeight);return true}
 }return false})()
}
export async function embedImages(root,s,warnings=[],{preview=false}={}){
 const imgs=[...root.querySelectorAll("img")];let next=0;
 async function worker(){while(next<imgs.length){const img=imgs[next++];try{
  const d=await imageData(img,s);img.src=d.data;img.width=d.width;img.height=d.height;img.removeAttribute("loading");img.removeAttribute("srcset");img.removeAttribute("data-folio-sources");imageShape(img,d.width,d.height);
 }catch{
  if(preview&&await directPreview(img)){warnings.push("Visible in preview only: "+(img.alt||"remote photo")+" (download blocked)");continue}
  warnings.push("Image unavailable: "+(img.alt||img.getAttribute("src")||"unknown"));const p=element("p","[Image unavailable: "+(img.alt||"illustration")+"]");p.className="image-unavailable";img.replaceWith(p)
 }}}
 await Promise.all(Array.from({length:Math.min(3,imgs.length)},worker));return root
}
