import {events} from "./telemetry.js";
import {activeAffiliatePartner,affiliatePartner} from "./affiliate-partners.js";
import {currentTravelOffer} from "./travel-offer-verification.js";

let offersPromise=null,partnersPromise=null,sourcesPromise=null;
async function json(path){return fetch(path,{cache:"no-store"}).then(r=>r.ok?r.json():[]).catch(()=>[])}
async function offers(){if(!offersPromise)offersPromise=json("/data/travel-offers.json");const list=await offersPromise;return Array.isArray(list)?list:[]}
async function partners(){if(!partnersPromise)partnersPromise=json("/data/affiliate-partners.json");const list=await partnersPromise;return Array.isArray(list)?list:[]}
async function sources(){if(!sourcesPromise)sourcesPromise=Promise.all([json("/data/sources.json"),import("./search-extra-catalog.js").then(m=>m.loadSupplemental(fetch,"/data/")).catch(()=>[])]).then(([core,supplemental])=>[...(Array.isArray(core)?core:[]),...(Array.isArray(supplemental)?supplemental:[])]);return sourcesPromise}
function sourceEligible(source){return Boolean(source)&&source.health==="HEALTHY"&&["LIVE_VIDEO","LIVE_IMAGE","EXTERNAL_LIVE"].includes(source.truth)}
function currentPartner(raw){const parsed=affiliatePartner(raw);return Boolean(parsed&&activeAffiliatePartner(parsed,{now:Date.now()}))}
async function attributable(offer){
  if(!currentTravelOffer(offer,{now:Date.now()}))return false;
  const [partnerList,sourceList]=await Promise.all([partners(),sources()]);
  const partner=partnerList.find(x=>String(x?.id||"")===String(offer?.partnerId||""));
  if(!currentPartner(partner))return false;
  return sourceList.some(source=>String(source?.placeId||source?.id||"")===String(offer?.placeId||"")&&sourceEligible(source));
}
// Load eligibility evidence while the visitor reads the destination page.
if(typeof globalThis.ERN_TELEMETRY==="function"&&document.querySelector("a[data-offer-id]:not([data-lazy-offer])")){
  void offers();
  void partners();
  void sources();
}

async function trackOfferClick(event){
  if(typeof globalThis.ERN_TELEMETRY!=="function")return;
  if(event.type==="auxclick"&&event.button!==1)return;
  const link=event.target?.closest?.("a[data-offer-id]");
  if(!link)return;
  const id=String(link.dataset.offerId||"");
  if(!id)return;
  const offer=(await offers()).find(x=>String(x?.id||"")===id);
  if(!offer||!(await attributable(offer)))return;
  events.travelOption(offer);
}
document.addEventListener("click",trackOfferClick,{capture:true});
document.addEventListener("auxclick",trackOfferClick,{capture:true});
