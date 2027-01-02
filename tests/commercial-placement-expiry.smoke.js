import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const partners=JSON.parse(readFileSync("data/affiliate-partners.json","utf8"));
const trip=partners.find(partner=>partner.id==="trip-com");
assert.ok(trip,"fixture requires the reviewed Trip.com program");
const afterReview=Math.max(Date.now(),Date.parse(trip.expiresAt)+1);
const clock="data:text/javascript,"+encodeURIComponent(`Date.now=()=>${afterReview};`);
const result=spawnSync(process.execPath,["--import",clock,"scripts/commercial-placement-preflight.mjs"],{encoding:"utf8"});
assert.equal(result.status,0,result.stderr||result.stdout);
const report=JSON.parse(result.stdout);
assert.equal(report.ok,true);
assert.ok(report.reviewDue.partnerIds.includes(trip.id));
assert.ok(report.reviewDue.offerIds.some(id=>id.startsWith("trip-com-")));
assert.ok(!report.activePartners.includes(trip.id));
assert.equal(report.publicRevenueActive.byProgram[trip.id],undefined);
console.log("Expired partner reviews stay out of current placements and allow the release preflight to finish");
