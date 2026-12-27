import assert from "node:assert/strict";
import fs from "node:fs";
import { runInNewContext } from "node:vm";
const app=fs.readFileSync(new URL("../src/app-lite.js",import.meta.url),"utf8");
const start=app.indexOf("function guideResponse("),end=app.indexOf("function renderGuideResult",start);
const body=app.slice(start,end);
assert.match(body,/let pool=placeMatches\.length\?\[\.\.\.placeMatches\]:dc\(\)\.filter\(guideEligible\)/,"place+intent queries must constrain ranking to matched geography across the unified catalog");
assert.match(body,/offers:intent\.planning&&items\.length\?TP\.guideOffers\(state\.travelOffers,items\[0\],state\.affiliatePartners\):\[\]/,"planning links must derive after constrained intent ranking");
const place={id:"nozawa",title:"Nozawa Onsen"};
const normalizeSearch=text=>String(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const {guidePlaceMatches,guideResponse}=runInNewContext(
  app.slice(app.indexOf("function guideIntent("),end)+"\n({guidePlaceMatches,guideResponse})",
  {normalizeSearch,dc:()=>[place],guideEligible:()=>true,sst:source=>normalizeSearch(source.title),
    baseScore:()=>0,guideMsg:key=>key,localDirectoryMatch:()=>[{id:"reviewed-local"}]}
);
for(const token of ["morning","evening","daylight"]){
  assert.equal(guidePlaceMatches(token+" in Nozawa")[0]?.id,place.id);
}
for(const query of [
  "Hotels in Nozawa Onsen",
  "Where to stay near Nozawa Onsen?",
  "Nozawa Onsen hotel rates",
  "Can you find a hotel in Nozawa Onsen?"
]){
  assert.equal(guideResponse(query).link?.href,"./places/?resources=stays&q=nozawa%20onsen",query);
}
assert.equal(guideResponse("Hotels near me").link,undefined);
assert.equal(guideResponse("Webcam at a hotel in Nozawa").link,undefined);
assert.equal(guideResponse("Submit my hotel in Nozawa").link?.href,"./for-places.html");
assert.equal(guideResponse("Nozawa Grand Hotel").locals?.[0]?.id,"reviewed-local");
console.log("Deterministic Guide keeps place+intent queries geographically constrained");
