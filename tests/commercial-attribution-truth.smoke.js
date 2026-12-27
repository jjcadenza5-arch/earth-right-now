import assert from "node:assert/strict";
import fs from "node:fs";
import {telemetryEnvelope,telemetryPolicy} from "../src/telemetry-policy.js";
const policy=telemetryPolicy();
assert.equal(policy.defaultEnabled,false);
assert(policy.allowedEvents.includes("travel_option_opened"));
for(const x of ["booking status","transaction value","revenue","commission amount","payment details"])assert(policy.forbidden.includes(x));
const e=telemetryEnvelope("travel_option_opened",{offerId:"o1",placeId:"p1",intent:"activities",linkScope:"destination",affiliate:true,sponsored:false,bookingId:"secret",revenue:99,email:"x@y.test",lat:1});
assert.deepEqual(e.data,{offerId:"o1",placeId:"p1",intent:"activities",linkScope:"destination",affiliate:true,sponsored:false});
const runtime=fs.readFileSync("src/commercial-attribution-runtime.js","utf8");
assert(runtime.includes('a[data-offer-id]'));
assert(runtime.includes("currentTravelOffer(offer"));
assert(runtime.includes("currentPartner(partner)"));
assert(runtime.includes("sourceEligible(source)"));
assert(runtime.includes("events.travelOption(offer)"));
const planning=fs.readFileSync("src/travel-planning-client.js","utf8");
assert(planning.includes("data.offerId")||planning.includes("dataset.offerId"));
console.log("Stage P commercial attribution remains bounded, verified-offer-only and default-off");

const verifiedAt=new Date().toISOString();
const expiresAt=new Date(Date.now()+864e5).toISOString();
const offer={id:"tour",placeId:"place",title:"Tour",intent:"activities",provider:"Tours",url:"https://tours.example.org/tour",verified:true,verifiedAt,expiresAt,affiliate:true,partnerId:"partner"};
const partner={id:"partner",name:"Tours",intent:"activities",baseUrl:"https://tours.example.org/",enabled:true,affiliate:true,verifiedAt,expiresAt};
const records={
  "/data/travel-offers.json":[offer,{...offer,id:"expired",expiresAt:verifiedAt}],
  "/data/affiliate-partners.json":[partner],
  "/data/sources.json":[{placeId:"place",health:"BROKEN",truth:"EXTERNAL_LIVE"}],
  "/data/search-supplemental.json":[{id:"working-camera",placeId:"place",health:"HEALTHY",truth:"LIVE_VIDEO"}],
};
const sent=[];
const fetched=[];
const handlers=new Map();
globalThis.document={
  querySelector:selector=>selector==="a[data-offer-id]"?{}:null,
  addEventListener:(name,listener)=>handlers.set(name,listener),
};
globalThis.fetch=async url=>{
  fetched.push(url);
  return {ok:true,json:async()=>records[url]||[]};
};
globalThis.ERN_TELEMETRY=payload=>sent.push(payload);
await import("../src/commercial-attribution-runtime.js");
assert.deepEqual(fetched,[],"a lazy hotel link alone must not load the registry on page entry");
const click=(type,button,id)=>handlers.get(type)({type,button,target:{closest:()=>({dataset:{offerId:id}})}});
await click("click",0,"tour");
await click("auxclick",1,"tour");
await click("auxclick",2,"tour");
await click("click",0,"expired");
assert.equal(sent.length,2,"ordinary and middle clicks count only for a current offer with an eligible source");
assert.ok(sent.every(event=>event.data.offerId==="tour"));
