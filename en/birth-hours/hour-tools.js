// Public guide enhancement. It never receives a birthday or a location.
// Clock inputs live only in this document. Shared URLs use the public canonical.
export const animals=["Rat","Ox","Tiger","Rabbit","Dragon","Snake","Horse","Goat","Monkey","Rooster","Dog","Pig"];
const clockLabel=minutes=>{
 const n=(minutes+1440)%1440;
 return (Math.floor(n/60)%12||12)+":"+String(n%60).padStart(2,"0")+(n<720?" am":" pm");
};
export function atTime(value){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))return null;
 const t=Number(value.slice(0,2))*60+Number(value.slice(-2)),i=Math.floor((t+60)/120)%12;
 const start=i*120-60;
 return {slot:i,name:animals[i],from:clockLabel(start),to:clockLabel(start+119),next:animals[(i+1)%12],boundary:clockLabel(start+120)};
}
export function shareAddress(canonical){
 const u=new URL(canonical);
 u.search="?src=shared";u.hash="";
 return u.href;
}
// Pass a public directory label through to the calculator. Never forward a
// referring URL, the clock entry or any other parameters.
export function guideChannel(href,referrer){
 const allowed=new Set(["pinterest","instagram","youtube","facebook","reddit","google","bing","github","threads","tiktok","linkedin","x","shared","bluesky","producthunt","techtools","astrodir","nosignup"]);
 const u=new URL(href),src=u.searchParams.get("src")||u.searchParams.get("utm_source");
 if(allowed.has(src))return src;
 try{
   const host=new URL(referrer).hostname;
   if(/(^|\.)nosignuptools\.com$/.test(host))return "nosignup";
   if(/(^|\.)techtools\.cz$/.test(host))return "techtools";
   if(/(^|\.)theastrologydirectory\.com$/.test(host))return "astrodir";
 }catch{/* A referrer may be unavailable. */}
 return null;
}
export function startGuide(doc,nav,href){
 const input=doc.querySelector("#clock-time"),result=doc.querySelector("#clock-result");
 const options=Array.from(doc.querySelectorAll("[data-time]"));
 const compare=doc.querySelector("#sample-copy");
 const defaultTime=doc.querySelector("#clock-default");
 function draw(){
  const current=atTime(input.value);
  for(const o of options)o.setAttribute("aria-pressed",String(o.dataset.time===input.value));
  if(!current){
   result.textContent="Choose a time to find its two-hour window.";
   if(compare)compare.hidden=true;
   return;
  }
  const heading=doc.createElement("strong"),range=doc.createElement("span"),next=doc.createElement("small");
  heading.textContent=current.name+" hour";
  range.textContent=current.from+" – "+current.to;
  next.textContent="The "+current.next+" hour starts at "+current.boundary+".";
  result.replaceChildren(heading,range,next);
  if(defaultTime)defaultTime.hidden=false;
  if(compare){
   const active=options.find(o=>o.dataset.time===input.value);
   compare.hidden=!active;
   if(active)compare.textContent=active.dataset.copy;
  }
 }
 if(input){
  input.addEventListener("input",draw);input.addEventListener("change",draw);
  for(const o of options)o.addEventListener("click",()=>{input.value=o.dataset.time;draw()});
  if(defaultTime)defaultTime.addEventListener("click",()=>{input.value="";draw();defaultTime.hidden=true;input.focus()});
  draw();doc.querySelector("#guide-clock").hidden=false;
 }
 const canonical=doc.querySelector('link[rel="canonical"]').href;
 const url=shareAddress(canonical);
 const share=doc.querySelector("#share-clock"),status=doc.querySelector("#share-status"),fallback=doc.querySelector("#share-link");
 share.hidden=false;
 share.addEventListener("click",async()=>{
   status.textContent="";fallback.hidden=true;
   if(nav.share){
    try{await nav.share({title:doc.title,url});return}catch(e){if(e.name==="AbortError")return}
   }
   try{await nav.clipboard.writeText(url);status.textContent="Link copied. No personal details included."}
   catch{fallback.value=url;fallback.hidden=false;fallback.select();status.textContent="Copy the link above. No personal details included."}
 });
 const src=guideChannel(href,doc.referrer);
 for(const a of doc.querySelectorAll("a[data-other],a.go,figure>a,header>a")){
   const dest=new URL(a.getAttribute("href"),canonical);
   if(src)dest.search="?src="+src;
   else dest.search="";
   a.href=dest.href;
 }
}
if(typeof document!=="undefined")startGuide(document,navigator,location.href);
