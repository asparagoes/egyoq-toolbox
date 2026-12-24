import {defaults,formats,ext,page,element,extract,fromURL,fromFile,purify,documentFor,applyStyle,filename,download,safeURL,ensureFont,themeCSS,embedImages,imageShape} from "./core.js?v=20261224-hd2";
import {convert,zipLib} from "./export.js?v=20261224-hd2";
const $=id=>document.getElementById(id),key="folio.preferences.v1";
const clone=v=>JSON.parse(JSON.stringify(v));
function read(){try{return JSON.parse(localStorage.getItem(key)||"{}")}catch{return {}}}
function validated(v={}){v=v||{};const s={...defaults};for(const e of document.querySelectorAll("[data-key]")){const k=e.dataset.key,x=v[k];if(e.type==="checkbox"){if(typeof x==="boolean")s[k]=x}else if(e.type==="number"||e.type==="range"){if(x!==""&&Number.isFinite(+x))s[k]=Math.max(+e.min,Math.min(+e.max,+x))}else if(e.tagName==="SELECT"){if([...e.options].some(o=>o.value===x))s[k]=x}else if(typeof x==="string")s[k]=x.slice(0,300)}if(Array.isArray(v.zip))s.zip=formats.filter(f=>v.zip.includes(f));return s}
let store=read(),s=validated(store.last?.remember?store.last:store.default),profiles=store.profiles&&typeof store.profiles==="object"?store.profiles:{};
let items=[],selected=-1,removed=false,busy=false,stop=false,controller=null;
function save(){try{localStorage.setItem(key,JSON.stringify({...store,profiles,last:s.remember?s:null}))}catch{}}
function notice(t){$("status").textContent=t}
function exportNotice(t){$("exportStatus").textContent=t}
function updateSettings(refresh=true){for(const e of document.querySelectorAll("[data-key]")){const v=s[e.dataset.key];if(e.type==="checkbox")e.checked=v;else e.value=v}
 $("zipFormats").replaceChildren(...formats.map(f=>{const l=element("label");l.className="check";const c=element("input");c.type="checkbox";c.checked=s.zip.includes(f);c.onchange=()=>{s.zip=c.checked?[...new Set([...s.zip,f])]:s.zip.filter(x=>x!==f);save()};l.append(c,document.createTextNode(f));return l}));
 $("export").textContent="Export "+s.format;$("filenamePreview").textContent=filename(items[selected]||{title:"The Art of Attention",author:"Jane Smith",date:"2026-12-13",publication:"Sunday Journal"},s,s.format,Math.max(1,selected+1));
 $("serifChoice").hidden=s.family!=="serif";
 $("sansChoice").hidden=s.family!=="sans";
 $("qualityValue").textContent=s.jpegQuality+"%";
 $("pdfOptions").hidden=!(s.format==="PDF"||s.format==="ZIP");
 $("flattenEncodingChoice").hidden=!(s.flatten&&(s.format==="PDF"||s.format==="ZIP"));
 $("rasterOptions").hidden=!(["PNG","JPEG","ZIP"].includes(s.format)||(s.format==="PDF"&&s.flatten));
 if(refresh)render();else if(items[selected]){previewRevision++;$("previewStatus").textContent="Settings changed";$("updatePreview").classList.add("primary");$("applyPreview").classList.add("primary")}
}
function profileOptions(){const el=$("profile");el.replaceChildren(new Option("Current settings",""),...Object.keys(profiles).sort().map(n=>new Option(n,n)))}
function queue(){const el=$("queue");el.replaceChildren();$("count").textContent=items.length+" article"+(items.length===1?"":"s");items.forEach((a,i)=>{const row=element("div");row.className="queue-item"+(i===selected?" active":"");const b=element("button",a.title);b.className="choose";b.onclick=()=>{selected=i;queue();render()};const edit=element("button","Edit");edit.onclick=()=>{const title=prompt("Article title",a.title);if(title===null)return;const author=prompt("Author",a.author);if(author===null)return;const date=prompt("Publication date",a.date);if(date===null)return;const publication=prompt("Publication",a.publication);if(publication===null)return;Object.assign(a,{title:title||a.title,author,date,publication});queue();render()};const up=element("button","↑");up.setAttribute("aria-label","Move article up");up.disabled=i===0;up.onclick=()=>{[items[i-1],items[i]]=[items[i],items[i-1]];selected=i-1;queue();render()};const del=element("button","×");del.setAttribute("aria-label","Remove article");del.onclick=()=>{items.splice(i,1);selected=Math.min(selected,items.length-1);queue();render()};row.append(b,edit,up,del);el.append(row)});$("export").disabled=busy||!items.length;$("print").disabled=busy||!items.length}
const documentThemeStyle=element("style");documentThemeStyle.id="document-theme-style";document.head.append(documentThemeStyle);
let previewRevision=0,previewTask=Promise.resolve();
function render(){
 const revision=++previewRevision;$("previewStatus").textContent="";$("updatePreview").classList.remove("primary");$("applyPreview").classList.remove("primary");
 const root=$("document"),item=items[selected],settings=clone(s);$("previewStatus").title="";$("empty").hidden=!!item;root.hidden=!item;$("undo").disabled=!item?.history.length;
 if(!item){root.replaceChildren();previewTask=Promise.resolve();return previewTask}
 const doc=documentFor(item,settings);root.replaceChildren(...doc.childNodes);applyStyle(root,settings);documentThemeStyle.textContent=themeCSS(settings,"#document[data-theme]");
 root.classList.toggle("remove-mode",removed);
 for(const img of root.querySelectorAll("img")){img.addEventListener("load",()=>imageShape(img,img.naturalWidth,img.naturalHeight));if(img.complete)imageShape(img,img.naturalWidth,img.naturalHeight)}
 $("filenamePreview").textContent=filename(item,settings,settings.format,selected+1);
 $("previewStatus").textContent="Loading font and photos…";
 // Work with the specific render's nodes, so stale requests cannot mutate a new preview.
 const warnings=[];
 const fontTask=ensureFont(settings).then(()=>true,()=>false);
 const imagesTask=embedImages(root,settings,warnings,{preview:true}).catch(()=>warnings.push("Some photos could not be loaded"));
 previewTask=Promise.all([fontTask,imagesTask]).then(([fontOK])=>{if(revision===previewRevision)$("previewStatus").textContent=settings.theme+(warnings.length?" · "+warnings.length+" photo warning"+(warnings.length===1?"":"s"):" · Up to date")+(fontOK?"":" · Font fallback");if(revision===previewRevision)$("previewStatus").title=warnings.join("\n")});
 return previewTask
}
function add(item){if(item.source&&items.some(x=>x.source===item.source)){notice("Duplicate skipped: "+item.title);return false}items.push(item);selected=items.length-1;queue();render();return true}
async function runImport(list,fn){if(busy)return;busy=true;stop=false;controller=new AbortController();$("cancel").hidden=false;queue();const errors=[];let added=0;try{for(let i=0;i<list.length&&!stop;i++){notice("Importing "+(i+1)+" of "+list.length+"…");try{if(add(await fn(list[i],controller.signal)))added++}catch(e){if(e.name==="AbortError")break;errors.push((list[i].name||list[i])+": "+e.message)}}}finally{busy=false;controller=null;$("cancel").hidden=true;queue();notice((stop?"Stopped. ":"")+added+" added."+(items.some(a=>a.importMethod)?" Public article relay used.":"")+(errors.length?"\n"+errors.join("\n"):""))}}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{for(const t of document.querySelectorAll(".tab"))t.hidden=t.id!==b.dataset.tab;for(const n of document.querySelectorAll("[data-tab]"))n.setAttribute("aria-pressed",String(n===b))});
$("importUrls").onclick=()=>runImport([...new Set($("urlInput").value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))],(url,signal)=>fromURL(url,signal,$("allowProxy").checked));
$("pasteInput").addEventListener("paste",async e=>{e.preventDefault();const html=e.clipboardData.getData("text/html"),plain=e.clipboardData.getData("text/plain");try{const cleaned=html?await purify(html):null;if(cleaned){const div=element("div");div.innerHTML=cleaned;$("pasteInput").append(...div.childNodes)}else $("pasteInput").append(document.createTextNode(plain))}catch{$("pasteInput").append(document.createTextNode(plain))}});
$("importPaste").onclick=async()=>{const input=$("pasteInput");const raw=input.innerHTML.trim();if(!raw)return notice("Paste article content first.");try{let content=raw;const plain=input.textContent.trim();let kind="html";if(!input.querySelector("*")){if(/^https?:\/\/\S+$/.test(plain)){return runImport([plain],(url,signal)=>fromURL(url,signal,$("allowProxy").checked))}if(/^\s*<(?:!doctype|html|article|div|p|h1)/i.test(plain))content=plain;else{content=plain;kind="text"}}const item=await extract(content,$("source").value,"Untitled article",kind);if(add(item)){input.replaceChildren();notice("Article added.")}}catch(e){notice(e.message)}};
$("fileInput").onchange=e=>{runImport([...e.target.files],fromFile);e.target.value=""};
$("drop").ondragover=e=>{e.preventDefault()};$("drop").ondrop=e=>{e.preventDefault();runImport([...e.dataTransfer.files],fromFile)};
document.querySelectorAll("[data-key]").forEach(e=>e.addEventListener("change",()=>{const k=e.dataset.key;s=validated({...s,[k]:e.type==="checkbox"?e.checked:(e.type==="number"||e.type==="range")?Number(e.value):e.value});save();updateSettings(k==="theme")}));
$("updatePreview").onclick=render;
$("applyPreview").onclick=render;
document.querySelector('[data-key="jpegQuality"]').addEventListener("input",e=>{$("qualityValue").textContent=e.target.value+"%"});
$("reset").onclick=()=>{s=clone(defaults);save();updateSettings()};
$("setDefault").onclick=()=>{store.default=clone(s);save();notice("Current settings saved as default.")};
$("saveProfile").onclick=()=>{const name=prompt("Name this profile");if(!name?.trim())return;profiles={...profiles,[name.trim()]:clone(s)};save();profileOptions();$("profile").value=name.trim();notice("Profile saved.")};
$("deleteProfile").onclick=()=>{const n=$("profile").value;if(n&&confirm("Delete profile "+n+"?")){delete profiles[n];save();profileOptions()}};
$("profile").onchange=()=>{const n=$("profile").value;if(n&&Object.hasOwn(profiles,n)){s=validated(profiles[n]);save();updateSettings()}};
$("backup").onclick=()=>download(new Blob([JSON.stringify({default:store.default||s,last:s,profiles},null,2)],{type:"application/json"}),"folio-settings.json");
$("restore").onchange=async e=>{try{const v=JSON.parse(await e.target.files[0].text());if(!v||typeof v!=="object")throw new Error("Invalid settings file");store.default=validated(v.default);profiles=Object.fromEntries(Object.entries(v.profiles||{}).map(([n,p])=>[n,validated(p)]));s=validated(v.last||v.default);save();profileOptions();updateSettings();notice("Settings imported.")}catch(err){notice(err.message)}e.target.value=""};
$("appearance").onclick=()=>{document.documentElement.classList.toggle("dark");try{localStorage.setItem("folio.appearance",document.documentElement.classList.contains("dark")?"dark":"light")}catch{}};
try{const theme=localStorage.getItem("folio.appearance");document.documentElement.classList.toggle("dark",theme?theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches)}catch{}
$("removeMode").onclick=()=>{removed=!removed;$("removeMode").setAttribute("aria-pressed",String(removed));render()};
$("document").onclick=e=>{const a=e.target.closest("a");if(!removed){if(a&&a.getAttribute("href")?.startsWith("#")){e.preventDefault();const t=document.getElementById(a.getAttribute("href").slice(1));t?.scrollIntoView({block:"center"})}return}e.preventDefault();const target=e.target.closest("figure,p,li,blockquote,table,h2,h3,img");const item=items[selected];if(!target||!item||!target.closest(".body"))return;const original=element("div");original.innerHTML=item.html;const path=[];let n=target;while(n&&!n.classList.contains("body")){path.unshift([...n.parentElement.children].indexOf(n));n=n.parentElement}let t=original;for(const i of path)t=t?.children[i];if(!t||t===original)return;item.history.push(item.html);t.remove();item.html=original.innerHTML;render()};
$("undo").onclick=()=>{const a=items[selected];if(a?.history.length){a.html=a.history.pop();render()}};
$("cancel").onclick=()=>{stop=true;controller?.abort();exportNotice("Stopping after current export…")};
$("print").onclick=async()=>{if(!items.length)return;await render();const style=element("style");style.textContent="@page{size:"+s.paper+" "+s.orientation+";margin:"+s.margin+"mm}";document.head.append(style);const cleanup=()=>style.remove();window.addEventListener("afterprint",cleanup,{once:true});window.print();setTimeout(cleanup,120000)};
function unique(name,used){let n=name,i=2;while(used.has(n)){const dot=name.lastIndexOf(".");n=name.slice(0,dot)+" ("+(i++)+")"+name.slice(dot)}used.add(n);return n}
async function exportBatch(){if(busy||!items.length)return;busy=true;stop=false;queue();$("cancel").hidden=false;render();const settings=clone(s),all=items.slice(),warn=[],errors=[],outputs=[],used=new Set();try{
 const fList=settings.format==="ZIP"?settings.zip:[settings.format];if(!fList.length)throw new Error("Choose at least one ZIP format.");const groups=settings.batch==="merge"?[all]:all.map(a=>[a]);let total=groups.length*fList.length,n=0;
 for(let i=0;i<groups.length&&!stop;i++){for(const f of fList){if(stop)break;const group=groups[i];exportNotice("Exporting "+(++n)+"/"+total+" · "+f);try{const result=await convert(group,settings,f,warn);const meta=group.length===1?group[0]:{title:"Article collection",author:"",date:"",publication:""};let name=filename(meta,settings,f,i+1);if(result.extension!==ext[f])name=name.replace(/\.[^.]+$/,"."+result.extension);name=unique(name,used);outputs.push({name,blob:result.blob,group:i})}catch(e){errors.push(group[0].title+" ("+f+"): "+e.message)}}}
 if(outputs.length){if(settings.format==="ZIP"||settings.batch==="zip"||outputs.length>1){const zip=await zipLib();for(const o of outputs)zip.file(o.name,o.blob);if(warn.length||errors.length)zip.file("export-notes.txt",[...warn,...errors].join("\n"));download(await zip.generateAsync({type:"blob"}),groups.length===1?filename(groups[0][0],settings,"ZIP"):"folio-articles.zip");if(settings.batch==="separate"&&outputs.length>1&&settings.format!=="ZIP")warn.push("Multiple downloads packaged into ZIP to avoid browser download blocking.")}else download(outputs[0].blob,outputs[0].name)}
 exportNotice((stop?"Stopped · ":"")+outputs.length+" exported"+(errors.length?" · "+errors.length+" failed":""));notice([...warn,...errors].join("\n")||"Export complete.");
 }catch(e){exportNotice("Export failed");notice(e.message)}finally{busy=false;$("cancel").hidden=true;queue()}}
$("export").onclick=exportBatch;
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key==="Enter"){e.preventDefault();exportBatch()}});
profileOptions();updateSettings();queue();
