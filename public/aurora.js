/* MOSHAHEER AURORA experience layer — progressive AI + complete admin editor */
(()=>{"use strict";
const $=s=>document.querySelector(s),safe=v=>String(v??"");
let wisdomQuotes=[
 {text:"بنی‌آدم اعضای یکدیگرند، که در آفرینش ز یک گوهرند",author:"سعدی",era:"گلستان · باب اول",region:"ایران",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Sad%27i_standing._Ascribed_to_Bihzad%2C_From_a_copy_of_the_Gulistan_%28Rosegarden%29_by_Sa%27di.jpg"},
 {text:"هیچ چیز به‌خودیِ خود خوب یا بد نیست؛ اندیشه ما به آن چنین معنایی می‌دهد.",author:"ویلیام شکسپیر",era:"هملت · پرده دوم",region:"انگلستان",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Shakespeare.jpg"},
 {text:"حتی تاریک‌ترین شب نیز به پایان می‌رسد و خورشید طلوع خواهد کرد.",author:"ویکتور هوگو",era:"بینوایان",region:"فرانسه",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Victor_Hugo_c1853.jpg"},
 {text:"هیچ چیز پیش نمی‌رود، مگر آنکه خودت دست به کار شوی.",author:"مایا آنجلو",era:"نویسنده و شاعر آمریکایی",region:"ایالات متحده",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Portrait_photograph_of_Maya_Angelou%2C_c._1974.webp"},
 {text:"تخیل از دانش مهم‌تر است.",author:"آلبرت اینشتین",era:"گفت‌وگو با The Saturday Evening Post · 1929",region:"آلمان",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Portrait_of_Albert_Einstein.jpg"},
 {text:"راز هستی انسان تنها زنده‌ماندن نیست؛ یافتن چیزی است که برایش زندگی کند.",author:"فئودور داستایفسکی",era:"برادران کارامازوف",region:"روسیه",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Dosto3.jpg"},
 {text:"ایمان پرنده‌ای است که در دل تاریکیِ سپیده‌دم، روشنایی را حس می‌کند.",author:"رابیندرانات تاگور",era:"آتش‌فشان‌ها · ترجمه آزاد",region:"هند",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Rabindranath_Tagore.jpg"},
 {text:"نیرومندترین جنگاوران، شکیبایی و زمان‌اند.",author:"لئو تولستوی",era:"نقل‌قول منسوب · انتساب نیازمند احتیاط",region:"روسیه",image:"https://commons.wikimedia.org/wiki/Special:FilePath/Leo_Tolstoy%2C_portrait.jpg"}
];
let wisdomIndex=0;
let wisdomDeck=[];
let wisdomSeen=new Set();
function quoteKey(q){return String(q.id||q.text||"").replace(/\s+/g," ").trim()}
function readSeenQuotes(){try{const raw=JSON.parse(sessionStorage.getItem("moshaheer_wisdom_seen")||"[]");wisdomSeen=new Set(Array.isArray(raw)?raw:[])}catch{wisdomSeen=new Set()}}
function refillWisdomDeck(){
 if(!wisdomSeen.size)readSeenQuotes();
 let unseen=wisdomQuotes.filter(q=>!wisdomSeen.has(quoteKey(q)));
 if(!unseen.length){wisdomSeen.clear();try{sessionStorage.removeItem("moshaheer_wisdom_seen")}catch{}unseen=wisdomQuotes.slice()}
 for(let i=unseen.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[unseen[i],unseen[j]]=[unseen[j],unseen[i]]}
 wisdomDeck=unseen;
}
function nextWisdomQuote(){
 if(!wisdomDeck.length)refillWisdomDeck();
 const q=wisdomDeck.pop();wisdomSeen.add(quoteKey(q));
 try{sessionStorage.setItem("moshaheer_wisdom_seen",JSON.stringify([...wisdomSeen].slice(-500)))}catch{}
 wisdomIndex=wisdomQuotes.indexOf(q);return q;
}
const portraitCache=new Map();
function renderWisdomQuote(nextQuote){
 const box=$("#wisdomQuote");if(!box)return;
 const q=nextQuote||wisdomQuotes[wisdomIndex%wisdomQuotes.length];
 box.classList.remove("is-changing");void box.offsetWidth;box.classList.add("is-changing");
 box.querySelector(".wisdom-quote-text").textContent="«"+q.text+"»";
 box.querySelector(".wisdom-quote-author").textContent=q.author;
 box.querySelector(".wisdom-quote-era").textContent=(q.region||q.country||"ادبیات جهان")+" · "+(q.era||q.category||"شعر");
 const avatar=box.querySelector(".wisdom-avatar");
 avatar.className="wisdom-avatar";avatar.alt="پرتره تاریخی یا تصویر مستند "+q.author;avatar.loading="eager";
 avatar.onerror=()=>{avatar.classList.add("portrait-unavailable");avatar.removeAttribute("src")};
 avatar.removeAttribute("src");avatar.classList.remove("portrait-unavailable");
 const key=q.author_en||q.author;
 if(q.image){avatar.src=q.image;}
 else{
  if(!portraitCache.has(key)){
   const task=(async()=>{
    try{const api="https://"+(q.author_en?"en":"fa")+".wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(q.author_en||q.author);const res=await fetch(api);if(res.ok){const data=await res.json();const url=data.thumbnail?.source||data.originalimage?.source;if(url)return url;}}catch{}
    try{const api="https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch="+encodeURIComponent((q.author_en||q.author)+" portrait")+"&prop=imageinfo&iiprop=url&iiurlwidth=420&format=json&origin=*";const res=await fetch(api);if(res.ok){const data=await res.json();const pages=Object.values(data.query?.pages||{});const page=pages.find(p=>p.imageinfo?.[0]?.thumburl||p.imageinfo?.[0]?.url);if(page)return page.imageinfo[0].thumburl||page.imageinfo[0].url;}}catch{}
    return "";
   })();portraitCache.set(key,task);
  }
  portraitCache.get(key).then(url=>{if(url&&box.querySelector(".wisdom-quote-text")?.textContent==="«"+q.text+"»")avatar.src=url;});
 }
 const portraitLink=box.querySelector(".wisdom-portrait-source");if(portraitLink){portraitLink.href=q.image_page||("https://en.wikipedia.org/wiki/"+encodeURIComponent(q.author_en||q.author));portraitLink.textContent=q.image_credit?("اعتبار تصویر: "+q.image_credit):"منبع پرتره";portraitLink.title="مشاهده منبع، پدیدآورنده و مجوز تصویر";}
 const sourceLink=box.querySelector(".wisdom-quote-source");if(sourceLink){sourceLink.href=q.source_url||"https://github.com/aliaslany/persian-quotes";sourceLink.title="منبع و محل انتشار نقل‌قول";}
 box.querySelector(".wisdom-avatar-name").textContent=q.author;
}

function renderWisdomLibrary(){
 const dash=$("#dashboard");if(!dash)return;
 let root=$("#wisdomLibrary");
 if(!root){
  root=document.createElement("section");root.id="wisdomLibrary";root.className="wisdom-library";
  root.innerHTML='<div class="wl-head"><div><span class="wl-kicker">ARCHIVE OF THOUGHT</span><h3>کتابخانه جملات قصار</h3><p>گزیده‌ای از ادبیات جهان، سوررئالیسم و اندیشه مدرن؛ همراه با نام اثر و منبع.</p></div><b class="wl-count"></b></div><div class="wl-controls"><input class="wl-search" type="search" placeholder="جست‌وجوی جمله، نویسنده یا اثر…" aria-label="جست‌وجو در جملات قصار"><select class="wl-category" aria-label="دسته‌بندی"><option value="">همه دسته‌ها</option></select></div><div class="wl-grid"></div><div class="wl-more-wrap"><button type="button" class="wl-more">نمایش جملات بیشتر</button></div>';
  const style=document.createElement("style");style.textContent=`
  .wisdom-library{margin:22px 0;padding:24px;border:1px solid #30415f;border-radius:22px;background:linear-gradient(145deg,#17243b,#101a2d);box-shadow:0 16px 42px #0003}
  .wl-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}.wl-kicker{font-size:10px;letter-spacing:2px;color:#8fdce3;font-weight:800}.wl-head h3{margin:6px 0;font-size:20px}.wl-head p{margin:0;color:#9eacc2;font-size:12px;line-height:1.9}.wl-count{border:1px solid #52648a;border-radius:99px;padding:6px 11px;color:#c6bbff;font-size:12px;white-space:nowrap}
  .wl-controls{display:flex;gap:10px;margin:18px 0;flex-wrap:wrap}.wl-search,.wl-category{min-width:190px;flex:1;background:#0d1729;color:#edf3ff;border:1px solid #344561;border-radius:12px;padding:11px 13px;outline:none}.wl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px}.wl-card{border:1px solid #2b3c58;border-radius:15px;padding:15px;background:#111e33;display:flex;flex-direction:column;min-height:180px}.wl-card blockquote{margin:0;color:#f1f3fc;font-size:14px;line-height:2;font-weight:600;white-space:pre-line}.wl-author{margin-top:13px;color:#a9b9d1;font-size:12px;font-weight:800}.wl-meta{color:#8798b2;font-size:10px;margin-top:4px;line-height:1.8}.wl-note{color:#d5b978;font-size:10px;line-height:1.7;margin-top:8px}.wl-source{margin-top:auto;padding-top:10px;color:#80dce2;font-size:11px;text-decoration:none}.wl-source:hover{text-decoration:underline}.wl-more-wrap{text-align:center;margin-top:16px}.wl-more{background:#273956;color:#eaf1ff;padding:9px 18px;border-radius:10px}.wl-empty{color:#a6b4c8;text-align:center;padding:25px;grid-column:1/-1}
  @media(max-width:600px){.wisdom-library{padding:16px}.wl-head h3{font-size:17px}}
  `;document.head.append(style); 
  const quote=$("#wisdomQuote");if(quote)quote.after(root);else dash.append(root);
  const search=root.querySelector(".wl-search"),category=root.querySelector(".wl-category"),more=root.querySelector(".wl-more");
  search.addEventListener("input",()=>{root.dataset.limit="12";draw()});
  category.addEventListener("change",()=>{root.dataset.limit="12";draw()});
  more.addEventListener("click",()=>{root.dataset.limit=String((Number(root.dataset.limit)||12)+12);draw()});
 }
 const categories=[...new Set(wisdomQuotes.map(q=>q.category||"ادبیات جهان"))].sort((a,b)=>a.localeCompare(b,"fa"));
 const select=root.querySelector(".wl-category"),current=select.value;
 if(select.options.length!==categories.length+1){select.innerHTML='<option value="">همه دسته‌ها</option>'+categories.map(x=>'<option></option>').join("");[...select.options].slice(1).forEach((o,i)=>o.value=o.textContent=categories[i]);select.value=current}
 const term=(root.querySelector(".wl-search").value||"").trim().toLocaleLowerCase("fa");
 const cat=select.value;
 const filtered=wisdomQuotes.filter(q=>(!cat||(q.category||"ادبیات جهان")===cat)&&[q.text,q.author,q.source,q.category,q.country].some(v=>String(v||"").toLocaleLowerCase("fa").includes(term)));
 const limit=Number(root.dataset.limit)||12,grid=root.querySelector(".wl-grid");
 root.querySelector(".wl-count").textContent=wisdomQuotes.length.toLocaleString("fa-IR")+" جمله";
 grid.replaceChildren();
 if(!filtered.length){const empty=document.createElement("div");empty.className="wl-empty";empty.textContent="برای این جست‌وجو جمله‌ای پیدا نشد.";grid.append(empty)}
 filtered.slice(0,limit).forEach(q=>{
  const card=document.createElement("article");card.className="wl-card";
  const quote=document.createElement("blockquote");quote.textContent="«"+q.text+"»";
  const author=document.createElement("div");author.className="wl-author";author.textContent=q.author||"بی‌نام";
  const meta=document.createElement("div");meta.className="wl-meta";meta.textContent=[q.source,q.country,q.category].filter(Boolean).join(" · ");
  card.append(quote,author,meta);
  if(q.attribution_note){const note=document.createElement("div");note.className="wl-note";note.textContent=q.attribution_note;card.append(note)}
  if(q.source_url){const link=document.createElement("a");link.className="wl-source";link.href=q.source_url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="مشاهده منبع ↗";card.append(link)}
  grid.append(card);
 });
 more.hidden=filtered.length<=limit;
}
function addDashboard(){
 const dash=$("#dashboard");if(!dash||dash.querySelector(".aurora-dashboard"))return;
 const hero=document.createElement("section");hero.className="aurora-dashboard";hero.innerHTML='<div class="aurora-dashboard-content"><span class="aurora-dashboard-kicker"><i></i> MOSHAHEER · LIVE OVERVIEW</span><h2>به جهان پویای مشاهیر خوش آمدید</h2><p>مرکز فرماندهی انجمن؛ جایی برای دیدن مسیر رشد، دستاوردها، سخنرانی‌ها و حرکت اعضا به سوی قله‌های تازه.</p></div><div class="aurora-dashboard-orb" aria-hidden="true"></div>';
 dash.prepend(hero);
 const stats=document.createElement("div");stats.className="aurora-quickstats";
 const items=[["اعضای فعال",()=>((state?.members||[]).filter(x=>x.status!=="غیرفعال").length),"♙"],["سخنرانی‌ها",()=>((state?.speeches||[]).length),"✦"],["موضوعات",()=>((state?.topics||[]).length),"◈"],["میانگین امتیاز",()=>{const a=state?.speeches||[];return a.length?Math.round(a.reduce((s,x)=>s+(Number(x.total)||0),0)/a.length):0},"↗"]];
 stats.innerHTML=items.map(([label,fn,ico])=>'<div class="aurora-quickstat"><span>'+ico+'</span><small>'+label+'</small><strong>'+fn()+'</strong></div>').join("");
 hero.after(stats);
 const original=document.querySelector("#dashboard .hero:not(.aurora-dashboard) p");
 if(original&&!$("#wisdomQuote")){
  const quote=document.createElement("div");quote.id="wisdomQuote";quote.className="wisdom-quote";
  quote.innerHTML='<div class="wisdom-quote-copy"><span class="wisdom-quote-kicker">جرعه‌ای از خرد بزرگان · پیام امروز</span><strong class="wisdom-quote-text"></strong><div class="wisdom-quote-by"><b class="wisdom-quote-author"></b><small class="wisdom-quote-era"></small></div><div class="wisdom-quote-links"><a class="wisdom-quote-source" target="_blank" rel="noopener">منبع نقل‌قول</a><a class="wisdom-portrait-source" target="_blank" rel="noopener">منبع پرتره</a></div></div><div class="wisdom-portrait-wrap"><div class="wisdom-flight-orbit"></div><img class="wisdom-avatar" src="" alt="" loading="lazy" referrerpolicy="no-referrer"><small class="wisdom-avatar-name"></small></div><span class="wisdom-quote-spark">✦</span>';
  original.replaceWith(quote);renderWisdomQuote();renderWisdomLibrary();
  fetch("/data/wisdom-quotes.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("quotes unavailable");return r.json()}).then(data=>{if(Array.isArray(data)&&data.length>=25){wisdomQuotes=data;wisdomDeck=[];renderWisdomQuote(nextWisdomQuote());renderWisdomLibrary();}}).catch(err=>console.warn("Wisdom library fallback:",err));
  if(window.__wisdomRotationTimer)clearInterval(window.__wisdomRotationTimer);
  window.__wisdomRotationTimer=setInterval(()=>renderWisdomQuote(nextWisdomQuote()),8500);
 }
}

function refreshDash(){const dash=$("#dashboard"),stats=dash?.querySelector(".aurora-quickstats");if(!stats)return;const a=state?.speeches||[],vals=[(state?.members||[]).filter(x=>x.status!=="غیرفعال").length,a.length,(state?.topics||[]).length,a.length?Math.round(a.reduce((s,x)=>s+(Number(x.total)||0),0)/a.length):0];stats.querySelectorAll("strong").forEach((el,i)=>el.textContent=vals[i].toLocaleString("fa-IR"))}
function adminEditor(){
 if(!admin)return;
 const root=$("#adminPanel");if(!root||root.querySelector("#auroraStateEditor"))return;
 const box=document.createElement("section");box.className="aurora-admin-editor";box.id="auroraStateEditor";
 box.innerHTML='<section class="aurora-admin-ai" id="auroraAdminAI"><div class="aai-heading"><span>✦ هوش مصنوعی اختصاصی مدیریت</span><small>متصل به اطلاعات زنده سامانه، پیام‌ها و گزارش‌ها</small></div><div class="aai-messages" id="aaiMessages" aria-live="polite"><div class="aai-bubble assistant">سلام مدیر! اطلاعات اعضا، سخنرانی‌ها، امتیازها، موضوعات، تقویم، اطلاعیه‌ها، پیام‌های انجمن و گزارش‌های هوش مصنوعی را برای پاسخ‌گویی بررسی می‌کنم. چه کاری انجام دهیم؟</div></div><form class="aai-form" id="aaiForm"><textarea id="aaiQuestion" rows="2" maxlength="3000" placeholder="مثلاً وضعیت اعضا را تحلیل کن، مشکلات سامانه را پیدا کن یا گزارش این هفته را آماده کن…"></textarea><button type="submit" id="aaiSend">ارسال به دستیار مدیریت ✦</button></form><small class="aai-footnote">دستیار داده‌های زنده را تحلیل می‌کند؛ تغییرات حساس را بدون تأیید مدیر انجام نمی‌دهد.</small></section><section class="aurora-system-doctor" id="auroraSystemDoctor"><div class="asd-head"><span>✦ دستیار فنی هوشمند مدیریت</span><small>جدا از گفت‌وگوی اعضا</small></div><p>سلامت پایگاه داده، ساختار اطلاعات، آرشیو و اتصال هوش مصنوعی را بررسی می‌کند. فقط تعمیرهای امن و ازپیش‌تعریف‌شده را خودکار انجام می‌دهد.</p><div class="asd-actions"><button type="button" class="btn secondary" id="asdDiagnose">بررسی هوشمند سامانه</button><button type="button" class="btn" id="asdRepair">اجرای تعمیرهای امن</button></div><div id="asdReport" aria-live="polite">برای شروع، بررسی هوشمند را اجرا کنید.</div></section><h3>مرکز کنترل کامل اطلاعات و قابلیت‌ها</h3><p>تمام داده‌ها و تنظیمات قابل ذخیره سامانه در این ویرایشگر در دسترس مدیر است؛ از اعضا، امتیازها و سخنرانی‌ها تا تقویم، موضوعات، برنامه هفتگی، ساختار سازمانی و گزارش‌ها. قبل از ذخیره، نسخه پشتیبان بگیرید.</p><textarea id="auroraStateJson" spellcheck="false" aria-label="ویرایش کامل اطلاعات سامانه"></textarea><div class="aurora-admin-actions"><button class="btn secondary" id="auroraReloadState">بارگذاری آخرین اطلاعات</button><button class="btn secondary" id="auroraFormatState">مرتب‌سازی JSON</button><button class="btn" id="auroraSaveState">ذخیره همه تغییرات</button></div><div class="aurora-admin-hint">این ابزار داده‌های سامانه را به‌صورت کامل ویرایش می‌کند. ساختار اصلی آرایه‌های اعضا، سخنرانی‌ها، امتیازهای تکمیلی، تقویم و موضوعات را حذف نکنید. رمزها و نشست‌های ورود در این بخش نمایش داده نمی‌شوند.</div>';
 const anchor=root.querySelector("#adminStats")?.parentElement||root.firstElementChild;anchor?anchor.before(box):root.prepend(box);
 const aiForm=$("#aaiForm"),aiField=$("#aaiQuestion"),aiMessagesRoot=$("#aaiMessages"),aiSend=$("#aaiSend");
 const adminHistory=[];
 const appendAdminBubble=(role,content)=>{const node=document.createElement("div");node.className="aai-bubble "+role;node.textContent=content;aiMessagesRoot.append(node);aiMessagesRoot.scrollTop=aiMessagesRoot.scrollHeight;return node};
 aiForm.onsubmit=async event=>{
  event.preventDefault();const question=aiField.value.trim();if(!question||aiSend.disabled)return;
  appendAdminBubble("user",question);aiField.value="";const pending=appendAdminBubble("assistant","در حال بررسی اطلاعات سامانه…");aiSend.disabled=true;
  const history=adminHistory.slice(-8);let answer="";
  try{
   const response=await fetch("/api/admin/assistant",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","Accept":"text/event-stream, application/json"},body:JSON.stringify({question,history})});
   if(!response.ok){const data=await response.json().catch(()=>({}));throw Error(data.error||data.diagnostic||"اتصال به دستیار مدیریت برقرار نشد")}
   const type=response.headers.get("content-type")||"";
   if(response.body&&type.includes("text/event-stream")){
    const reader=response.body.getReader(),decoder=new TextDecoder();let buffer="";
    const parse=line=>{line=line.trim();if(!line.startsWith("data:"))return;const raw=line.slice(5).trim();if(!raw||raw==="[DONE]")return;try{const obj=JSON.parse(raw);answer+=obj.response??obj.choices?.[0]?.delta?.content??obj.delta??""}catch{answer+=raw}pending.textContent=answer;aiMessagesRoot.scrollTop=aiMessagesRoot.scrollHeight};
    while(true){const chunk=await reader.read();if(chunk.done)break;buffer+=decoder.decode(chunk.value,{stream:true});const lines=buffer.split(/\r?\n/);buffer=lines.pop()||"";lines.forEach(parse)}buffer+=decoder.decode();if(buffer.trim())parse(buffer);
   }else{const data=await response.json();answer=String(data.answer||"");pending.textContent=answer}
   if(!answer)throw Error("پاسخی دریافت نشد");
   adminHistory.push({role:"user",content:question},{role:"assistant",content:answer});
  }catch(error){pending.textContent="خطا: "+error.message;pending.classList.add("error")}
  finally{aiSend.disabled=false;aiField.focus();aiMessagesRoot.scrollTop=aiMessagesRoot.scrollHeight}
 };
 const field=$("#auroraStateJson");
 const load=()=>{field.value=JSON.stringify(state||{},null,2)};
 $("#auroraReloadState").onclick=async()=>{try{const r=await fetch("/api/state",{cache:"no-store",credentials:"same-origin"});if(!r.ok)throw Error("دریافت اطلاعات ناموفق بود");state=await r.json();load();window.renderAll?.();window.toast?.("آخرین اطلاعات بارگذاری شد")}catch(e){window.toast?.(e.message)}};
 $("#auroraFormatState").onclick=()=>{try{field.value=JSON.stringify(JSON.parse(field.value),null,2)}catch(e){window.toast?.("ساختار JSON معتبر نیست: "+e.message)}};
 $("#auroraSaveState").onclick=async()=>{try{const next=JSON.parse(field.value);const required=["members","speeches","extras","calendar","topics"];if(!next||required.some(k=>!Array.isArray(next[k])))throw Error("ساختار اصلی اطلاعات ناقص است");if(!confirm("تمام تغییرات ویرایشگر در سامانه ذخیره شود؟"))return;state=next;const ok=await window.save?.();if(ok){load();window.renderAll?.();window.toast?.("همه تغییرات با موفقیت ذخیره شد")}}catch(e){window.toast?.("ذخیره انجام نشد: "+e.message)}};
 const doctor=$("#auroraSystemDoctor"),report=$("#asdReport");
 const runDoctor=async action=>{
  const buttons=doctor.querySelectorAll("button");buttons.forEach(b=>b.disabled=true);report.textContent="در حال بررسی سلامت سامانه…";
  try{const response=await fetch("/api/admin/system-assistant",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({action})});const data=await response.json();if(!response.ok)throw Error(data.error||data.diagnostic||"بررسی ناموفق بود");
   const rows=(data.checks||[]).map(x=>"<div class=\"asd-check\"><b>"+(x.ok?"✓":"⚠")+" "+safe(x.name)+"</b><span>"+safe(x.detail)+"</span></div>").join("");
   const fixes=(data.repairs||[]).map(x=>"<li>"+safe(x)+"</li>").join("");
   report.innerHTML=rows+"<div class=\"asd-ai-note\"><b>تحلیل دستیار هوشمند</b><p>"+safe(data.explanation||"تحلیلی دریافت نشد.")+"</p></div>"+(fixes?"<b>اقدامات انجام‌شده</b><ul>"+fixes+"</ul>":"")+"<small>آخرین بررسی: "+new Date(data.checked_at).toLocaleString("fa-IR")+"</small>";
  }catch(e){report.textContent="خطا: "+(e.message||"ارتباط برقرار نشد");}finally{buttons.forEach(b=>b.disabled=false)}
 };
 $("#asdDiagnose").onclick=()=>runDoctor("diagnose");
 $("#asdRepair").onclick=()=>{if(confirm("فقط تعمیرهای امن پایگاه داده و نمایه‌ها اجرا شوند؟ محتوای اعضا و تنظیمات ورود تغییر نمی‌کند."))runDoctor("repair")};
 load();
}
function particles(){if(matchMedia("(prefers-reduced-motion: reduce)").matches||document.querySelector(".aurora-particle"))return;for(let i=0;i<18;i++){const p=document.createElement("i");p.className="aurora-particle";p.style.left=(Math.random()*100)+"%";p.style.bottom=(-Math.random()*20)+"px";p.style.animationDuration=(12+Math.random()*18)+"s";p.style.animationDelay=(-Math.random()*24)+"s";document.body.append(p)}}
function enhanceAI(){
 const messages=$("#aiMessages");if(!messages||$("#auroraAITools"))return;
 const tools=document.createElement("div");tools.className="ai-tools";tools.id="auroraAITools";
 tools.innerHTML='<button data-prompt="لطفاً موضوع را مرحله‌به‌مرحله و با مثال توضیح بده.">توضیح مرحله‌ای</button><button data-prompt="برای این موضوع یک برنامه عملی و زمان‌بندی‌شده طراحی کن.">برنامه‌ریز هوشمند</button><button data-prompt="نکات کلیدی، اشتباهات رایج و راهکارهای بهتر را فهرست کن.">تحلیل عمیق</button><button data-prompt="برای این موضوع ۱۰ ایده تازه و غیرتکراری پیشنهاد بده.">ایده‌پرداز</button><button data-prompt="پاسخ قبلی را خلاصه و نکات مهم را برجسته کن.">خلاصه‌ساز</button><button id="auroraClearChat">گفت‌وگوی تازه</button>';
 messages.before(tools);
 tools.querySelectorAll("[data-prompt]").forEach(b=>b.onclick=()=>{const f=$("#aiQuestion");if(f){f.value=b.dataset.prompt;f.focus()}});
 $("#auroraClearChat").onclick=()=>{if(confirm("گفت‌وگوی فعلی پاک شود؟")){aiMessages=[];window.renderAIChat?.()}};
}
function addAIMessageActions(){
 const nodes=[...document.querySelectorAll("#aiMessages .ai-message.assistant")];
 nodes.forEach((node,i)=>{if(node.querySelector(".ai-message-actions"))return;const content=node.textContent||"";if(!content.trim())return;const actions=document.createElement("div");actions.className="ai-message-actions";actions.innerHTML='<button type="button">کپی پاسخ</button><button type="button">ادامه و بسط پاسخ</button>';actions.children[0].onclick=()=>navigator.clipboard?.writeText(content).then(()=>window.toast?.("پاسخ کپی شد")).catch(()=>window.toast?.("کپی در این مرورگر در دسترس نیست"));actions.children[1].onclick=()=>{const f=$("#aiQuestion");if(f){f.value="پاسخ قبلی را با جزئیات بیشتر ادامه بده و از تکرار مطالب گفته‌شده خودداری کن.";f.focus()}};node.append(actions)});
}
let aiBusy=false;
async function streamAI(mode){
 if(aiBusy)return;
 const member=currentMember,field=$("#aiQuestion"),typed=field?.value.trim()||"",speech=mode==="speech",topic=aiSelectedTopic||"";
 if(!member){window.showMemberChooser?.();return}
 if(speech&&!topic){window.toast?.("ابتدا یکی از موضوعات اختصاصی خودت را انتخاب کن");return}
 if(!speech&&!typed){window.toast?.("پیامت را بنویس");field?.focus();return}
 const question=speech?(typed||"برای این موضوع یک متن سخنرانی کامل و جذاب آماده کن."):typed;
 const history=(aiMessages||[]).slice(-12).map(m=>({role:m.role,content:m.content}));
 aiMessages.push({role:"user",content:speech?"🎤 تولید متن سخنرانی: "+topic:question});
 const pending={role:"assistant",content:"",pending:true};aiMessages.push(pending);window.renderAIChat?.();if(field)field.value="";
 aiBusy=true;const buttons=document.querySelectorAll(".ai-send-btn,.ai-generate-btn");buttons.forEach(b=>b.disabled=true);
 const controller=new AbortController();let got="";
 try{
  const response=await fetch("/api/assistant",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","Accept":"text/event-stream, application/json"},body:JSON.stringify({question,member_id:member.id,topic_title:topic,mode:speech?"speech":"chat",history}),signal:controller.signal});
  if(!response.ok){const d=await response.json().catch(()=>({}));throw Error([d.error,d.diagnostic].filter(Boolean).join(" — ")||("دستیار فعلاً در دسترس نیست ("+response.status+")"))}
  const type=response.headers.get("content-type")||"";
  if(response.body&&type.includes("text/event-stream")){
   const reader=response.body.getReader(),decoder=new TextDecoder();let buffer="";
   const add=piece=>{if(typeof piece!=="string"||!piece)return;got+=piece;pending.content=got;window.renderAIChat?.();};
   const parseLine=line=>{line=line.trim();if(!line||line.startsWith(":")||line.startsWith("event:")||!line.startsWith("data:"))return;const raw=line.slice(5).trim();if(!raw||raw==="[DONE]")return;try{const obj=JSON.parse(raw);add(obj.response??obj.choices?.[0]?.delta?.content??obj.choices?.[0]?.message?.content??obj.result?.response??obj.delta??"")}catch{add(raw)}};
   while(true){const chunk=await reader.read();if(chunk.done)break;buffer+=decoder.decode(chunk.value,{stream:true});const lines=buffer.split(/\r?\n/);buffer=lines.pop()||"";lines.forEach(parseLine)}
   buffer+=decoder.decode();if(buffer.trim())parseLine(buffer);
  }else{
   const d=await response.json().catch(()=>({}));const answer=String(d.answer||d.response||"");if(!answer)throw Error(d.error||"پاسخی دریافت نشد.");
   // Fallback: reveal the completed response in short readable bursts instead of a sudden jump.
   for(let i=0;i<answer.length;i+=9){got+=answer.slice(i,i+9);pending.content=got;window.renderAIChat?.();await new Promise(resolve=>setTimeout(resolve,12))}
  }
  if(!got)throw Error("پاسخی از مدل دریافت نشد؛ دوباره تلاش کن.");
  pending.content=got;pending.pending=false;
 }catch(e){pending.content=e.name==="AbortError"?"تولید پاسخ متوقف شد":(e.message||"خطا در ارتباط با دستیار");pending.pending=false;pending.error=true}
 finally{aiBusy=false;buttons.forEach(b=>b.disabled=false);window.renderAIChat?.();addAIMessageActions()}
}
window.askInternalAI=streamAI;
// Scoped observers only: never watch the entire document.
// Watching the whole page caused repeated full-chat scans during every DOM update.
function installScopedObservers(){
 const adminRoot=$("#adminPanel");
 if(adminRoot){
  const adminObserver=new MutationObserver(()=>{if(admin){adminEditor();if($("#auroraStateEditor"))adminObserver.disconnect()}});
  adminObserver.observe(adminRoot,{childList:true,subtree:false});
 }
 const messages=$("#aiMessages");
 if(messages){
  enhanceAI();
  const chatObserver=new MutationObserver(records=>{
   for(const record of records){
    for(const node of record.addedNodes){
     if(node.nodeType===1){
      if(node.matches?.(".ai-message.assistant"))addAIMessageActions();
      node.querySelectorAll?.(".ai-message.assistant").forEach(()=>addAIMessageActions());
     }
    }
   }
  });
  chatObserver.observe(messages,{childList:true});
 }
}
function connectDashboardRefresh(){
 const original=window.renderAll;
 if(typeof original==="function"&&!original.__auroraWrapped){
  const wrapped=function(){const value=original.apply(this,arguments);refreshDash();return value};
  wrapped.__auroraWrapped=true;window.renderAll=wrapped;
 }
 refreshDash();
}
document.addEventListener("DOMContentLoaded",()=>{addDashboard();particles();adminEditor();enhanceAI();installScopedObservers();connectDashboardRefresh()});
setTimeout(()=>{addDashboard();particles();adminEditor();enhanceAI();installScopedObservers();connectDashboardRefresh()},500);
})();
