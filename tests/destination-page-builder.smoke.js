import assert from "node:assert/strict";
import fs from "node:fs";
const builder=fs.readFileSync(new URL("../scripts/build-destination-pages.mjs",import.meta.url),"utf8");
assert.match(builder,/sourceAvailabilityState/,"destination pages must inspect source availability schedules");
assert.match(builder,/Outside published live hours/,"scheduled-closed sources need a truthful public section");
assert.match(builder,/embedPlaybackProofCurrent/,"inside-ERN embeds need fresh playback proof on destination pages");
assert.match(builder,/PLAYBACK RECHECK DUE/,"expired playback proof must not retain a live label");
assert.match(builder,/Playback checked/,"inside-ERN destination cards should expose playback proof date separately from source verification");
assert.match(builder,/Open live source/,"verified external live destination cards should use positive live-source wording");
assert.match(builder,/const offers=currentItems\.length\?offerForPlace\(id\):\[\]/,"stale-only pages must not surface affiliate offers");
assert.match(builder,/currentTravelOffer/,"affiliate offers must pass current verification");
assert.match(builder,/activeAffiliatePartner/,"affiliate offers must require an active partner");
assert.match(builder,/Affiliate availability never affects ERN source ranking/,"affiliate ranking independence must be disclosed");
assert.match(builder,/These entries are not paid placements/,"reviewed local entries must remain explicitly non-paid");
assert.match(builder,/x\.address/,"reviewed local-place addresses should appear on destination pages when verified");
assert.match(builder,/const indexable=currentItems\.length>0\|\|scheduledClosedItems\.length>0/,"stale-only destination pages must be noindex");
assert.match(builder,/indexable\?"index,follow":"noindex,follow"/,"destination robots state must follow current/scheduled evidence");
assert.match(builder,/if\(indexable\)urls\.push/,"noindex destination pages must stay out of the sitemap");
assert.match(builder,/Explore current ERN windows/,"non-current destination pages need current-alternative CTA");
assert.match(builder,/const structuredRows=placeRows\.filter\(p=>p\.indexable\)/,"structured place directory must exclude reference-only rows");
assert.match(builder,/Number\(b\.indexable\)-Number\(a\.indexable\)/,"place directory should list current/scheduled destinations before reference-only rows");
assert.match(builder,/placeIndexable\(rows\)/,"related destination links should exclude reference-only stale places");
console.log("Destination pages preserve schedule, playback, local-place and commercial truth boundaries");

assert.match(builder,/Explore related places/,"Phase 6 destination pages should expose related discovery");
assert.match(builder,/never by payment/,"related destination discovery must disclose ranking independence");
assert.match(builder,/preferredCategories/,"related destination discovery should use category similarity");

assert.match(builder,/id="placeFilter"/,"Phase 6 Places directory should provide deterministic filtering");
assert.match(builder,/data-search=/,"Places directory rows should expose local filter text only");
assert.match(builder,/matching place/,"Places directory should report filtered result count accessibly");

assert.match(builder,/discoverDefinitions/,"Phase 6 should define deterministic crawlable discovery categories");
assert.match(builder,/discover\/index\.html/,"Phase 6 should build a crawlable Discover index");
assert.match(builder,/base\+"discover\/"\+def\.id/,"Phase 6 category pages should use stable canonical URLs");
assert.match(builder,/editorialCollectionRows\(structuredRows,def\)/,"Discovery category membership should use the shared deterministic collection engine");
assert.match(builder,/const rows=editorialCollectionRows\(structuredRows,def\)/,"Discovery category pages must only derive from indexable current\/schedule-verified places");
assert.match(builder,/Categories are editorial discovery paths; they never change source truth or paid ranking/,"Discovery index must preserve truth and ranking boundaries");
assert.match(builder,/\.\.\.discoverRows\.map\(x=>\(\{loc:x\.url,lastmod:x\.lastmod\}\)\)/,"Discovery category pages should be included in the sitemap");

assert.match(builder,/EDITORIAL_COLLECTIONS/,"Phase 8 Discover pages should use the shared editorial collection registry");
assert.match(builder,/editorialCollectionRows/,"Phase 8 collection membership should come from the shared deterministic engine");
assert.match(builder,/Share this collection/,"Phase 8 crawlable collection pages should expose channel-neutral sharing");
assert.match(builder,/navigator\.share/,"Collection sharing should prefer native Web Share");
assert.match(builder,/navigator\.clipboard/,"Collection sharing should retain a copy-link fallback");

assert.match(builder,/readSearchSupplemental\(\)/,"crawlable destination build must include the lazy supplemental Search catalog");
assert.match(builder,/const sources=\[\.\.\.coreSources,\.\.\.searchSupplemental\]/,"supplemental Search places should gain destination pages without changing startup catalog loading");

assert.match(builder,/ERN source provider/,"structured destination facts should expose provider");
assert.match(builder,/ERN playback mode/,"structured destination facts should expose playback mode");
assert.match(builder,/ERN last checked/,"structured destination facts should expose reliable verification time when available");
assert.match(builder,/relatedLink/,"related destination links should also be machine-readable");
assert.match(builder,/place-search-aliases\.json/,"crawlable destination pages must consume multilingual alias sidecar");
assert.match(builder,/safe\(s\.officialUrl\|\|s\.sourceUrl\)/,"crawlable destination source and citation links must prefer official provider pages over raw current-image endpoints");
console.log("Destination understanding enrichment contract passed");

// Exercise real generated HTML with bounded fixtures, independent of wall-clock freshness.
const {mkdtempSync,rmSync,mkdirSync,writeFileSync,readFileSync}=fs;
const {tmpdir}=await import('node:os');
const {join}=await import('node:path');
const {spawnSync}=await import('node:child_process');
const {fileURLToPath}=await import('node:url');
const fixture=mkdtempSync(join(tmpdir(),'ern-destination-local-'));
try{
  mkdirSync(join(fixture,'data'));
  const realSources=JSON.parse(readFileSync(new URL('../data/sources.json',import.meta.url),'utf8'));
  const original=realSources.find(s=>s.placeId==='rovaniemi-santa-claus-village');
  assert.ok(original,'fixture destination must exist');
  // Keep the healthy fixture independent of the live catalog's latest owner outcome.
  const current={...original,health:'HEALTHY',lastFailedCheck:undefined,failureReason:undefined,checkedAt:'2026-10-10T03:00:00Z',lastSuccessfulCheck:'2026-10-10T03:00:00Z',playbackVerifiedAt:'2026-10-10T03:01:00Z'};
  const lake={...realSources.find(s=>s.placeId==='oeschinensee'),checkedAt:current.checkedAt,lastSuccessfulCheck:current.lastSuccessfulCheck};
  const externalImage={...current,id:'fixture-current-image',placeId:'fixture-current-image',title:'Fixture Panorama',truth:'LIVE_IMAGE',playback:'EXTERNAL',permission:'LINK_ONLY',sourceUrl:'https://camera.example.test/panorama/',officialUrl:'https://operator.example.test/cameras/'};
  const externalVideo={...externalImage,id:'fixture-external-video',placeId:'fixture-external-video',truth:'EXTERNAL_LIVE'};
  const verifiedVideo={...externalVideo,id:'fixture-verified-video',placeId:'fixture-verified-video',verifiedSourceHandoff:true,externalWindowRequired:true};
  const refreshedImage={...externalImage,id:'fixture-refreshed-image',placeId:'fixture-refreshed-image',playback:'IMAGE_REFRESH',permission:'EMBED_ALLOWED',sourceUrl:'https://camera.example.test/current.jpg'};
  const held={...current,id:'fixture-security-hold',placeId:'fixture-security-hold',title:'Fixture Fjord — held source',health:'DEGRADED',sourceLinkHold:true,sourceUrl:'https://www.utsav.gov.in/livedarshan',officialUrl:undefined};
  const playbackHold={...externalVideo,id:"fixture-playback-hold",placeId:"fixture-playback-hold",health:"DEGRADED",sourceLinkHold:true,failureReason:"PUBLIC_CAMERA_PLAYERS_PRIVATE_OR_UNAVAILABLE",checkedAt:"2026-10-10T04:00:00Z"};
  const prefix='See Fixture Meadow now with Earth Right Now. ';
  const filler=('A quiet meadow. '.repeat(30)).slice(0,220-prefix.length-5)+' ';
  const meadow={...externalVideo,id:'fixture-meadow',placeId:'fixture-meadow',title:'Fixture Meadow',seoName:'Fixture Meadow',aliases:[],city:undefined,categories:['Parks','Nature'],region:'Inland',country:'Testland',story:filler+'seasonal services are checked separately.'};
  const coast={...meadow,id:'fixture-late-coast',placeId:'fixture-late-coast',title:'Fixture Viewpoint',seoName:'Fixture Viewpoint',story:'A quiet viewpoint. '.repeat(20)+'The camera overlooks the coast.'};
  const stale={...current,id:'fixture-stale',placeId:'fixture-stale',title:'Fixture Lake — stale source',checkedAt:'2025-01-01T00:00:00Z',lastSuccessfulCheck:'2025-01-01T00:00:00Z',playbackVerifiedAt:'2025-01-01T00:00:00Z'};
  const good=JSON.parse(readFileSync(new URL('../data/local-directory-supplemental.json',import.meta.url),'utf8')).find(x=>x.id==='local-santa-claus-office');
  const row=(id,changes={})=>({...good,id,name:id,...changes});
  const inputs={'sources.json':[current,stale,lake,externalImage,externalVideo,verifiedVideo,playbackHold,meadow,coast],'source-security-holds.json':[held],'search-supplemental-2.json':[refreshedImage],'search-supplemental.json':[],'place-search-aliases.json':{places:{}},'travel-offers.json':[],'affiliate-partners.json':[],'destination-photo-rights-candidates.json':JSON.parse(readFileSync(new URL('../data/destination-photo-rights-candidates.json',import.meta.url),'utf8')),'local-directory.json':[], 'local-directory-supplemental.json':[row('Supplemental visitor help'),...Array.from({length:5},(_,i)=>row('Venue '+i)),row('Official arrival help',{type:'visitor information',externalWindowRequired:true}),row('Expired arrival help',{type:'visitor information',verifiedAt:'2025-01-01T00:00:00Z'}),row('Expired local help',{verifiedAt:'2025-01-01T00:00:00Z'}),row('Paid local help',{paidPlacement:true}),row('Affiliate local help',{affiliate:true}),row('Unapproved local help',{status:'PENDING'}),row('Wrong destination help',{placeId:'elsewhere'}),row('Held source local help',{placeId:'fixture-playback-hold'}),row('Held expired local help',{placeId:'fixture-playback-hold',verifiedAt:'2025-01-01T00:00:00Z'}),row('Held paid local help',{placeId:'fixture-playback-hold',paidPlacement:true}),row('Held affiliate local help',{placeId:'fixture-playback-hold',affiliate:true}),row('Stale source local help',{placeId:'fixture-stale'}),row('Stale source arrival help',{placeId:'fixture-stale',type:'visitor information'}),row('Expired stale arrival help',{placeId:'fixture-stale',type:'visitor information',verifiedAt:'2025-01-01T00:00:00Z'})]};
  const reviewedOffer={id:"fixture-tour",placeId:externalVideo.placeId,intent:"activities",title:"Walk the waterfront",provider:"Fixture Tours",url:"https://tours.example.test/waterfront",destinationScope:"Meet at the harbour & check the <route>.",verified:true,verifiedAt:"2026-10-09T05:00:00Z"};
  inputs["travel-offers.json"]=[reviewedOffer,{...reviewedOffer,id:"fixture-coast-tour",placeId:coast.placeId,intent:"stay",title:"Fixture Inn & Spa"},{...reviewedOffer,id:"fixture-expired",expiresAt:"2026-10-10T04:00:00Z"},{...reviewedOffer,id:"fixture-stale-placement",placeId:stale.placeId},{...reviewedOffer,id:"fixture-unsafe",url:"javascript:alert(1)"}];
  const hotelPartner={id:"fixture-stays",name:"Fixture Stays",intent:"stay",baseUrl:"https://stays.example.test/",affiliate:true,enabled:true,verifiedAt:reviewedOffer.verifiedAt,expiresAt:"2026-11-01T00:00:00Z"};
  const hotel={...reviewedOffer,id:"fixture-ridge-stay",placeId:externalImage.placeId,intent:"stay",title:"Fixture Ridge Lodge",provider:hotelPartner.name,url:"https://stays.example.test/ridge?ref=ern",affiliate:true,partnerId:hotelPartner.id,expiresAt:hotelPartner.expiresAt};
  inputs["affiliate-partners.json"].push(hotelPartner);
  inputs["travel-offers.json"].push(hotel,{...hotel,id:"fixture-stale-hotel",placeId:stale.placeId},{...hotel,id:"fixture-expired-hotel",placeId:externalVideo.placeId,expiresAt:"2026-10-10T04:00:00Z"});
  inputs['destination-viewing-guidance.json']={places:{'fixture-stale':['Reference guidance <script>must remain text</script>']}};
  for(const [name,value]of Object.entries(inputs))writeFileSync(join(fixture,'data',name),JSON.stringify(value));
  const builderPath=fileURLToPath(new URL('../scripts/build-destination-pages.mjs',import.meta.url));
  const code=`const NativeDate=Date;globalThis.Date=class extends NativeDate{constructor(...a){super(...(a.length?a:['2026-10-10T05:00:00Z']))}static now(){return NativeDate.parse('2026-10-10T05:00:00Z')}};await import(${JSON.stringify(builderPath)});`;
  const result=spawnSync(process.execPath,['--input-type=module','-e',code],{cwd:fixture,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const html=readFileSync(join(fixture,'places',current.placeId,'index.html'),'utf8');
  const imageHtml=readFileSync(join(fixture,'places',externalImage.placeId,'index.html'),'utf8');
  assert.ok(imageHtml.includes('Playback: refreshed current image at source'));
  assert.ok(imageHtml.includes(' Current Image | Earth Right Now</title>'));
  assert.match(imageHtml, /class="ern-cta" href="https:\/\/camera\.example\.test\/panorama\/" rel="noopener noreferrer">See current image/);
  assert.ok(imageHtml.includes(' — current image</h1>'));
  assert.ok(!imageHtml.slice(0,imageHtml.indexOf('</head>')).includes(' Live Now'),'image-only title and share previews must not promise live video');
  assert.ok(imageHtml.includes('href="https://camera.example.test/panorama/" rel="noopener noreferrer">Open current image source'));
  assert.ok(!imageHtml.includes('live stream available at source'),'a refreshed panorama must not become a continuous-live claim');
  assert.ok(!imageHtml.includes('>Open live source</a>'));
  assert.ok(imageHtml.includes('provider-hosted refreshed image'),'structured playback facts must preserve image truth');
  const externalHtml=readFileSync(join(fixture,'places',externalVideo.placeId,'index.html'),'utf8');
  assert.match(externalHtml,/href="#planning-links">Plan your visit/);
  assert.match(externalHtml,/Meet at the harbour &amp; check the &lt;route&gt;\./);
  assert.match(externalHtml,/data-offer-id="fixture-tour" target="_blank" rel="noopener noreferrer" aria-label="View Walk the waterfront on Fixture Tours"/);
  assert.doesNotMatch(externalHtml,/fixture-expired|fixture-unsafe/);
  assert.doesNotMatch(readFileSync(join(fixture,"places",stale.placeId,"index.html"),"utf8"),/fixture-stale-placement|href="#planning-links"/);
  assert.ok(externalHtml.includes('Playback: live stream available at source'));
  assert.match(externalHtml, /#view=fixture-external-video[^>]*>Watch live/);
  assert.ok(externalHtml.includes(' Live Now | Earth Right Now</title>'),'verified live video keeps its live title');
  assert.ok(externalHtml.includes('href="https://operator.example.test/cameras/" rel="noopener noreferrer">Open live source'));
  const verifiedHtml=readFileSync(join(fixture,'places',verifiedVideo.placeId,'index.html'),'utf8');
  assert.ok(verifiedHtml.includes('<a target="_blank" href="https://camera.example.test/panorama/" rel="noopener noreferrer">Open live source'),'explicitly verified current source handoff must reach the reviewed player without framing');
  assert.ok(!verifiedHtml.includes('href="https://operator.example.test/cameras/" rel="noopener noreferrer">Open live source'),'current verified player must not fall back to a different provider panel');
  const refreshedHtml=readFileSync(join(fixture,'places',refreshedImage.placeId,'index.html'),'utf8');
  assert.ok(refreshedHtml.includes('href="https://operator.example.test/cameras/" rel="noopener noreferrer">Provider source'),'direct refreshed image endpoints retain official context links');

  assert.doesNotMatch(html,/EDITORIAL PHOTO|Santa_Claus_Village_11\.jpg/,'archival photography must stay off destination pages');
  assert.ok(html.includes('Supplemental visitor help'),'approved supplemental help must reach the generated destination');
  assert.ok(html.includes('Local listing reviewed <time datetime='),'local business listings must disclose their editorial review date');
  assert.ok(html.includes('href="#local-places"')&&html.includes('id="local-places"'),'destination navigation must reach eligible local listings');
  assert.ok(!html.includes('href="#planning-links"'),'no offer must mean no dangling optional-planning link');
  assert.ok(html.includes('with Earth Right Now — See before you go.'),'current destination sharing should name the place without an unsupported moving-video claim');
  assert.ok(html.includes('id="before-you-go"'),'arrival guidance must have a reachable section');
  assert.ok(html.includes('Official arrival help'),'arrival information must survive the venue display limit');
  assert.ok(html.includes('<a target="_blank" href=')&&html.includes('Official arrival help'),'required new-window visitor links must preserve review and source gates');
  assert.ok(html.includes('href="#before-you-go"'),'destination navigation must lead to arrival advice');
  assert.ok(html.includes('Visitor information reviewed'),'visitor review date must be distinguished from playback verification');
  for(const name of ['Expired arrival help','Expired local help','Paid local help','Affiliate local help','Unapproved local help','Wrong destination help'])assert.ok(!html.includes(name),name+' must stay excluded');
  const directoryHtml=readFileSync(join(fixture,'places','index.html'),'utf8');
  assert.ok(directoryHtml.includes('id="placeResources"'),'directory exposes visitor-resource filtering');
  assert.ok(directoryHtml.includes('data-guide-count="1" data-local-count="4"'),'directory resource counts match actual capped destination sections');
  assert.ok(directoryHtml.includes('places/'+current.placeId+'/#before-you-go'),'directory guide link reaches destination section');
  assert.ok(directoryHtml.includes('places/'+current.placeId+'/#local-places'),'directory local link reaches destination section');
  assert.ok(directoryHtml.includes('places/'+externalVideo.placeId+'/#planning-links'));
  assert.ok(!directoryHtml.includes('places/'+stale.placeId+'/#planning-links'));
  assert.ok(directoryHtml.includes('value="planning"'));
  assert.ok(directoryHtml.includes('official arrival help'),'reviewed guide names become searchable');
  assert.ok(directoryHtml.includes('supplemental visitor help'),'displayed local names become searchable');
  for(const name of ['Expired arrival help','Expired local help','Paid local help','Affiliate local help','Unapproved local help','Wrong destination help','Venue 3','Venue 4'])assert.ok(!directoryHtml.toLowerCase().includes(name.toLowerCase()),name+' must not be promoted or searchable in directory');
  const waterHtml=readFileSync(join(fixture,'discover','beaches-water','index.html'),'utf8');
  assert.ok(!waterHtml.includes('places/fixture-meadow/'),'a clipped seasonal preview must not classify an inland meadow as water');
  assert.ok(directoryHtml.includes('places/fixture-late-coast/#where-to-stay">Where to stay: Fixture Inn &amp; Spa</a>'));
  assert.ok(directoryHtml.includes('class="place-hotel-details" href="https://earthrightnow.app/places/'+externalImage.placeId+'/#where-to-stay"'));
  assert.ok(directoryHtml.includes('class="place-hotel-rate" href="https://stays.example.test/ridge?ref=ern" data-offer-id="fixture-ridge-stay" data-lazy-offer target="_blank" rel="sponsored noopener noreferrer">Check rates at Fixture Ridge Lodge on Fixture Stays'));
  assert.doesNotMatch(directoryHtml,/data-offer-id="fixture-(?:coast-tour|stale-hotel|expired-hotel)"/);
  assert.ok(directoryHtml.includes('id="placeHotelDisclosure" class="intro" hidden>ERN may earn a commission'));
  assert.ok(readFileSync(join(fixture,'places','fixture-late-coast','index.html'),'utf8').includes('id="where-to-stay"'));
  assert.ok(!directoryHtml.includes('places/'+externalVideo.placeId+'/#where-to-stay'));
  assert.match(directoryHtml,/data-search="[^"]*fixture inn &amp; spa[^"]*"/);
  assert.ok(waterHtml.includes('places/fixture-late-coast/#planning-links">Plan your visit</a>'));
  const thaiWater=readFileSync(join(fixture,'th','discover','beaches-water','index.html'),'utf8');
  assert.ok(thaiWater.includes('places/fixture-late-coast/#planning-links" hreflang="en">วางแผนการเดินทาง (ภาษาอังกฤษ)</a>'));
  assert.ok(waterHtml.includes('places/fixture-late-coast/'),'genuine source context beyond a short preview must remain discoverable');
  const meadowHtml=readFileSync(join(fixture,'places','fixture-meadow','index.html'),'utf8');
  const meadowDescription=meadowHtml.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(meadowDescription&&meadowDescription.length<=220);
  assert.ok(!/\bseas(?:…)?$/.test(meadowDescription),'previews must not turn a clipped seasonal word into seas');
  for(const locale of ['th','de','fr','ja','zh','es'])assert.ok(!readFileSync(join(fixture,locale,'discover','beaches-water','index.html'),'utf8').includes('places/fixture-meadow/'),'localized collection must use the same full source context: '+locale);
  const lakeHtml=readFileSync(join(fixture,'places','oeschinensee','index.html'),'utf8');
  const lakeCollection=readFileSync(join(fixture,'discover','lakes-waterfalls-fjords','index.html'),'utf8');
  assert.ok(lakeCollection.includes('places/oeschinensee/'),'current lake must be discoverable');
  assert.ok(!lakeCollection.includes('places/fixture-stale/'),'stale sources must stay out of collection');
  assert.ok(!lakeCollection.includes('places/fixture-security-hold/'),'held sources must stay out of collection');
  assert.ok(lakeCollection.includes('hreflang="th"'),'new collection must offer reciprocal existing-language routes');
  assert.ok(lakeCollection.includes('share_clicked'),'English collections must include the successful-share event');
  assert.ok(fs.readFileSync(join(fixture,'th/discover/lakes-waterfalls-fjords/index.html'),'utf8').includes('share_clicked'),'localized collections must use the same successful-share event');

  for(const text of ['Paolo Sgarbanti','2021-06-30','Oeschinensee_lake.jpg','width="960" height="525"','EDITORIAL PHOTO · NOT LIVE'])assert.ok(!lakeHtml.includes(text),'archival lake photo must stay off the destination page: '+text);
  assert.ok(!lakeHtml.includes('Santa_Claus_Village_11.jpg'),'lake page must not inherit another destination photo');
  const heldHtml=readFileSync(join(fixture,'places','fixture-security-hold','index.html'),'utf8');
  assert.ok(heldHtml.includes('Provider link paused pending security review'));
  assert.ok(heldHtml.includes('Place Information | Earth Right Now'));
  assert.ok(heldHtml.includes('— place information</h1>'));
  assert.ok(!heldHtml.includes('Live View | Earth Right Now'));
  assert.ok(!heldHtml.includes('Open the provider source directly'),'held pages must not invite a security-held handoff');
  assert.ok(!heldHtml.includes('href="https://www.utsav.gov.in/livedarshan"'),'security-held provider URL must not be clickable');
  assert.ok(heldHtml.includes('noindex,follow'),'security-held source cannot produce an indexable current page');
  const staleHtml=readFileSync(join(fixture,'places','fixture-stale','index.html'),'utf8');
  assert.ok(staleHtml.includes('What to look for and how to plan')&&staleHtml.includes('&lt;script&gt;must remain text&lt;/script&gt;'),'visitor guidance stays escaped and useful on reference pages');
  assert.ok(staleHtml.includes('content="noindex,follow"'),'visitor copy alone cannot promote stale evidence');
  assert.ok(!staleHtml.includes('EDITORIAL PHOTO · NOT LIVE'),'unrelated destination must not inherit another place photo');
  assert.ok(staleHtml.includes('Stale source local help'),'independently reviewed unpaid businesses remain useful when a camera needs rechecking');
  assert.ok(staleHtml.includes('Stale source arrival help')&&staleHtml.includes('Visitor information reviewed'),'independently reviewed visitor information must remain useful when a camera needs rechecking');
  assert.ok(directoryHtml.includes('stale source arrival help'),'visitor information at a stale-camera destination must be searchable');
  assert.ok(directoryHtml.includes('stale source local help'),'independently reviewed businesses remain discoverable at a stale-camera destination');
  assert.ok(!staleHtml.includes('Expired stale arrival help'),'expired visitor advice must remain excluded');
  assert.ok(staleHtml.includes('href="#local-places"'),'information-only destinations retain navigation to reviewed businesses');
  const playbackHoldHtml=readFileSync(join(fixture,'places','fixture-playback-hold','index.html'),'utf8');
  assert.ok(playbackHoldHtml.includes('Provider link paused pending public playback review'));
  assert.ok(!playbackHoldHtml.includes('pending security review'),'unavailable playback is not a security incident');
  assert.ok(playbackHoldHtml.includes('Last successful check')&&playbackHoldHtml.includes('Latest review'),'failed review must not renew successful verification');
  assert.ok(playbackHoldHtml.includes('Held source local help'),'held camera retains independently reviewed business information');
  for(const label of ['Held expired local help','Held paid local help','Held affiliate local help'])assert.ok(!playbackHoldHtml.includes(label),'held source must preserve independent local-entry gates: '+label);
  assert.ok(!playbackHoldHtml.includes('Open live source'),'private playback cannot become a public live handoff');
  assert.ok(staleHtml.includes('and its ERN source status.'),'reference-only share must describe source status rather than current availability');
  assert.match(staleHtml, />Explore current ERN windows/);
  assert.doesNotMatch(staleHtml, />Watch live/);
  assert.ok(!staleHtml.includes('See this current Earth Right Now place'),'reference share must not call the source current');
  const photoInput=inputs['destination-photo-rights-candidates.json'];
  for(const change of [{publicActivationAllowed:false},{status:'PENDING'},{license:'UNVERIFIED'}]){
    const held={...photoInput,candidates:photoInput.candidates.map(p=>({...p,...change}))};
    writeFileSync(join(fixture,'data','destination-photo-rights-candidates.json'),JSON.stringify(held));
    const rerun=spawnSync(process.execPath,['--input-type=module','-e',code],{cwd:fixture,encoding:'utf8'});
    assert.equal(rerun.status,0,rerun.stderr);
    assert.ok(!readFileSync(join(fixture,'places',current.placeId,'index.html'),'utf8').includes('EDITORIAL PHOTO · NOT LIVE'),'held or unverified photo must not render');
  }
  console.log('Generated destination HTML includes supplemental help while preserving review, place and source gates');
}finally{rmSync(fixture,{recursive:true,force:true});}

// Run the exact serialized directory code with visitor inputs, not source-text assertions.
const {runInNewContext}=await import('node:vm');
const {placeDirectoryRuntime}=await import('../scripts/place-directory-runtime.mjs');
const handlers={};
const input={value:'',addEventListener:(name,fn)=>handlers[name]=fn};
const availability={value:'all',addEventListener:(name,fn)=>handlers[name]=fn};
const status={},empty={},more={};
const rows=[
 {dataset:{search:'Flåm Aurlandsfjord Norway',viewState:'current'}},
 {dataset:{search:'Oeschinensee Switzerland',viewState:'scheduled'}},
 {dataset:{search:'เชียงใหม่ Thailand',viewState:'reference'}},
 {dataset:{search:'เชยงใหม Thailand',viewState:'current'}}
];
const elements={placeFilter:input,placeAvailability:availability,placeFilterStatus:status,placeFilterEmpty:empty,placeSearchMore:more};
runInNewContext('('+placeDirectoryRuntime.toString()+')()',{URLSearchParams,location:{search:'?q=Norway%20Flam&availability=current'},document:{getElementById:id=>elements[id],querySelectorAll:()=>rows}});
assert.equal(rows[0].hidden,false,'accentless reordered words must match the destination');
assert.equal(rows[1].hidden,true);assert.match(status.textContent,/1 matching place · 1 current/);
input.value='';availability.value='verified';handlers.change();
assert.deepEqual(rows.map(r=>r.hidden),[false,false,true,false],'verified filter includes schedules but excludes reference-only rows');
input.value='เชียงใหม่';availability.value='all';handlers.input();
assert.deepEqual(rows.map(r=>r.hidden),[true,true,false,true],'Thai marks must distinguish different search text');
input.value='<script> & nowhere';handlers.input();
assert.equal(empty.hidden,false);assert.ok(more.href.endsWith(encodeURIComponent(input.value)),'fallback search uses an encoded query');
input.value='';handlers.input();assert.equal(empty.hidden,true);assert.ok(rows.every(r=>!r.hidden),'clearing query restores all rows');
console.log('Places directory accent/token search, availability gates, Thai marks and empty recovery passed');
// Compose real search, source-status and visitor-resource filters in serialized code.
function resourceDirectory(search=''){
  const callbacks={};
  const control=(id,value)=>({value,addEventListener:(event,fn)=>{callbacks[id+':'+event]=fn}});
  const input=control('query',''),availability=control('availability','all'),resources=control('resources','all');
  const status={},empty={},more={};
  const rows=[
    {dataset:{search:'Sorobon Bonaire Dunkerbeck Pro Center Reef Bar',viewState:'current',videoCount:'1',imageCount:'0',guideCount:'2',localCount:'3'}},
    {dataset:{search:'Bonaire Donkey Sanctuary',viewState:'scheduled',guideCount:'2',localCount:'0'}},
    {dataset:{search:'Reference island',viewState:'reference',guideCount:'0',localCount:'0'}},
    {dataset:{search:'Current square Fixture Inn & Spa',hasPlanning:'true',hasStay:'true',viewState:'current',videoCount:'0',imageCount:'1',guideCount:'0',localCount:'0'}}
  ];
  const grid={dataset:{},querySelector:selector=>selector==="li:not([hidden]) .place-hotel-rate"&&!rows[3].hidden?{}:null};
  const hotelDisclosure={hidden:true};
  const elements={placeFilter:input,placeAvailability:availability,placeResources:resources,placeFilterStatus:status,placeFilterEmpty:empty,placeSearchMore:more,placeGrid:grid,placeHotelDisclosure:hotelDisclosure};
  runInNewContext('('+placeDirectoryRuntime.toString()+')()',{URLSearchParams,location:{search},document:{getElementById:id=>elements[id],querySelectorAll:()=>rows}});
  return {input,availability,resources,status,empty,more,rows,callbacks,grid,hotelDisclosure};
}
const resourceSearch=resourceDirectory('?q=Center%20Dunkerbeck&resources=local&availability=verified');
assert.deepEqual(resourceSearch.rows.map(r=>r.hidden),[false,true,true,true],'business name search composes with current/source and resource filters');
resourceSearch.input.value='';resourceSearch.resources.value='guides';resourceSearch.callbacks['resources:change']();
assert.deepEqual(resourceSearch.rows.map(r=>r.hidden),[false,false,true,true],'scheduled sources retain eligible visitor guides');
resourceSearch.availability.value='current';resourceSearch.callbacks['availability:change']();
assert.deepEqual(resourceSearch.rows.map(r=>r.hidden),[false,true,true,true],'current filter still excludes scheduled sources even with guides');
resourceSearch.resources.value='local';resourceSearch.input.value='Donkey';resourceSearch.callbacks['query:input']();
assert.equal(resourceSearch.empty.hidden,false,'guide-only destination does not claim local venues');
resourceSearch.input.value='';resourceSearch.resources.value='any';resourceSearch.availability.value='all';resourceSearch.callbacks['resources:change']();
assert.deepEqual(resourceSearch.rows.map(r=>r.hidden),[false,false,true,false],'any resource filter excludes sources without reviewed resources');
const planningSearch=resourceDirectory('?resources=planning&availability=current');
assert.deepEqual(planningSearch.rows.map(r=>r.hidden),[true,true,true,false]);
const staysSearch=resourceDirectory('?q=Spa%20Inn&resources=stays&availability=current');
assert.deepEqual(staysSearch.rows.map(r=>r.hidden),[true,true,true,false]);
assert.equal(staysSearch.grid.dataset.resources,"stays");
assert.equal(staysSearch.hotelDisclosure.hidden,false);
staysSearch.input.value="No match";staysSearch.callbacks['query:input']();
assert.equal(staysSearch.hotelDisclosure.hidden,true);
staysSearch.input.value="";staysSearch.resources.value="all";staysSearch.callbacks['resources:change']();
assert.equal(staysSearch.grid.dataset.resources,"all");
assert.equal(staysSearch.hotelDisclosure.hidden,true);
const unknownResource=resourceDirectory('?resources=unsupported&availability=unsupported');
assert.equal(unknownResource.resources.value,'all');assert.equal(unknownResource.availability.value,'all');
assert.ok(unknownResource.rows.every(r=>!r.hidden),'unsupported query filters keep safe default directory state');
console.log('Directory business discovery and composed guide/local/source filters passed');


const {collectionShareScript}=await import('../scripts/collection-share-runtime.mjs');
async function exerciseCollectionShare(navigator, {tracking=true}={}){
  let click;const events=[],timers=[];const button={textContent:'แชร์คอลเลกชันนี้',addEventListener:(name,fn)=>{assert.equal(name,'click');click=fn}};
  const context={document:{title:'ERN collection',querySelector:()=>button},location:{href:'https://earthrightnow.app/th/discover/harbours-waterfronts/',pathname:'/th/discover/harbours-waterfronts/'},navigator,setTimeout:fn=>timers.push(fn)};
  if(tracking)context.ERN_EVENT=(name,data)=>events.push({name,data});
  const html=collectionShareScript('คัดลอกแล้ว','Explore these ERN places.');
  runInNewContext(html.slice(8,-9),context);await click();return {events,button,timers};
}
let nativePayload;const native=await exerciseCollectionShare({share:async p=>{nativePayload=p}});
assert.equal(nativePayload.url,'https://earthrightnow.app/th/discover/harbours-waterfronts/');
assert.equal(native.events.length,1);assert.equal(native.events[0].name,'share_clicked');
assert.equal(native.events[0].data.route,'/th/discover/harbours-waterfronts/');
assert.equal('placeId' in native.events[0].data,false,'collections must not fabricate a destination ID');
let copiedUrl;const copied=await exerciseCollectionShare({clipboard:{writeText:async url=>{copiedUrl=url}}});
assert.equal(copiedUrl,nativePayload.url);assert.equal(copied.events.length,1);assert.equal(copied.button.textContent,'คัดลอกแล้ว');copied.timers[0]();assert.equal(copied.button.textContent,'แชร์คอลเลกชันนี้');
assert.equal((await exerciseCollectionShare({share:async()=>{throw new Error('AbortError')}})).events.length,0,'cancelled native shares must not be counted');
assert.equal((await exerciseCollectionShare({clipboard:{writeText:async()=>{throw new Error('denied')}}})).events.length,0,'failed copies must not be counted');
assert.equal((await exerciseCollectionShare({})).events.length,0,'unsupported sharing must not be counted');
assert.equal((await exerciseCollectionShare({share:async()=>{}},{tracking:false})).events.length,0,'sharing works when the privacy-gated event hook is absent');
assert.equal((collectionShareScript('</script>','x').match(/<\/script>/g)||[]).length,1,'serialized labels must not terminate inline scripts');
console.log('Collection native/copy success, cancellation, localized feedback and privacy boundaries passed');

const referenceSearch=resourceDirectory('?availability=reference');
assert.deepEqual(referenceSearch.rows.map(r=>r.hidden),[true,true,false,true],'awaiting-verification filter excludes both current and schedule-verified sources');
assert.equal(referenceSearch.availability.value,'reference','shareable query initializes the awaiting-verification filter');
referenceSearch.resources.value='guides';referenceSearch.callbacks['resources:change']();
assert.equal(referenceSearch.empty.hidden,false,'source-state filter composes with independently reviewed visitor guides');

const videoSearch=resourceDirectory('?availability=video');
assert.deepEqual(videoSearch.rows.map(r=>r.hidden),[false,true,true,true],'live-video filter excludes images, reference sources and outside-hours sources');
const imageSearch=resourceDirectory('?availability=image');
assert.deepEqual(imageSearch.rows.map(r=>r.hidden),[true,true,true,false],'image filter distinguishes refreshed views from playable video');
imageSearch.resources.value='guides';imageSearch.callbacks['resources:change']();
assert.equal(imageSearch.empty.hidden,false,'image resource filter retains truthful empty recovery');
