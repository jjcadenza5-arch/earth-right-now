// Serialized into the static Places page; no homepage dependency or catalog fetch.
export function placeDirectoryRuntime(){
  const input=document.getElementById("placeFilter"),availability=document.getElementById("placeAvailability"),status=document.getElementById("placeFilterStatus"),empty=document.getElementById("placeFilterEmpty"),more=document.getElementById("placeSearchMore");
  if(!input||!availability||!status)return;
  // Fold Latin accents only: Thai and other scripts retain meaningful marks.
  const fold=value=>String(value||"").normalize("NFC").toLowerCase().split(/(\s+)/).map(token=>/[a-zÀ-ž]/i.test(token)?token.normalize("NFD").replace(/[\u0300-\u036f]/g,"").normalize("NFC"):token).join("");
  const resources=document.getElementById("placeResources");
  const grid=document.getElementById("placeGrid");
  const hotelDisclosure=document.getElementById("placeHotelDisclosure");
  const rows=[...document.querySelectorAll("#placeGrid>li")].map(row=>({row,text:fold(row.dataset.search)}));
  const run=()=>{
    const q=input.value.trim(),tokens=fold(q).split(/\s+/).filter(Boolean),mode=availability.value,resourceMode=resources?.value||"all";
    let shown=0,current=0,scheduled=0,reference=0;
    for(const {row,text}of rows){
      const state=row.dataset.viewState;
      const guides=Number(row.dataset.guideCount)||0,locals=Number(row.dataset.localCount)||0;
      const planning=row.dataset.hasPlanning==="true";
      const intents=new Set(String(row.dataset.planningIntents||"").split(/\s+/));
      const hasResources=resourceMode==="guides"?guides>0:resourceMode==="local"?locals>0:resourceMode==="planning"?planning:resourceMode==="stays"?row.dataset.hasStay==="true":resourceMode==="activities"?planning&&(intents.has("activities")||intents.has("culture")||intents.has("tickets")):resourceMode==="transport"?planning&&intents.has("transport"):resourceMode==="services"?planning&&intents.has("services"):resourceMode==="any"?guides>0||locals>0||planning:true;
      const ok=hasResources&&tokens.every(t=>text.includes(t))&&(mode==="current"?state==="current":mode==="verified"?state==="current"||state==="scheduled":mode==="reference"?state==="reference":mode==="video"?state==="current"&&Number(row.dataset.videoCount)>0:mode==="image"?state==="current"&&Number(row.dataset.imageCount)>0:true);
      row.hidden=!ok;
      if(ok){shown++;if(state==="current")current++;else if(state==="scheduled")scheduled++;else reference++;}
    }
    status.textContent=shown+" matching place"+(shown===1?"":"s")+" · "+current+" current · "+scheduled+" outside published live hours · "+reference+" awaiting recheck or recovery";
    if(grid)grid.dataset.resources=resourceMode;
    if(hotelDisclosure)hotelDisclosure.hidden=resourceMode!=="stays"||!grid?.querySelector("li:not([hidden]) .place-hotel-rate");
    if(empty)empty.hidden=shown!==0;
    if(more)more.href="https://earthrightnow.app/?q="+encodeURIComponent(q);
  };
  const params=new URLSearchParams(location.search);
  input.value=params.get("q")||"";
  const mode=params.get("availability");
  if(["all","current","verified","reference","video","image"].includes(mode))availability.value=mode;
  const resourceMode=params.get("resources");
  if(resources&&["all","guides","local","planning","stays","activities","transport","services","any"].includes(resourceMode))resources.value=resourceMode;
  resources?.addEventListener("change",run);
  input.addEventListener("input",run);availability.addEventListener("change",run);run();
}
