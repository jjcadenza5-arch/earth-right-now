import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const app=readFileSync(new URL("../src/app-lite.js",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/styles-lite.css",import.meta.url),"utf8")+
  readFileSync(new URL("../src/premium-cards.css",import.meta.url),"utf8");
const build=readFileSync(new URL("../scripts/build-release-snapshot.mjs",import.meta.url),"utf8");

assert.match(app,/function wanderCard\(s\)[\s\S]*setCardVisual\(v,s\)/);
assert.match(app,/if\(!currentTruthClaim\(s\)\)return ""/);
assert.match(app,/hqdefault_live\.jpg/);
const posterCode=app.slice(app.indexOf("function watchPosterUrl"),app.indexOf("function createMediaFrame"));
const watchPosterUrl=runInNewContext(posterCode+";watchPosterUrl",{URL,currentInside:()=>true,currentTruthClaim:()=>true,cleanUrl:url=>url});
assert.equal(watchPosterUrl({truth:"LIVE_VIDEO",embedUrl:"https://www.youtube.com/embed/live_stream?channel=UCfNoVlW5-BHsoCKTGs_F0WQ"}),"");
assert.equal(watchPosterUrl({truth:"LIVE_VIDEO",embedUrl:"https://www.youtube-nocookie.com/embed/a5jEZeNTAsE"}),"https://i.ytimg.com/vi/a5jEZeNTAsE/hqdefault_live.jpg");

assert.doesNotMatch(app,/function scenicPoster|s\.thumbnailUrl/);
assert.match(app,/visual\.dataset\.visualKind="unavailable"/);
assert.match(css,/\.wander-card\{position:relative;display:block;min-height:210px/,
  "More places cards should keep premium image-led composition");
assert.match(css,/\.my-earth \.result-card>\.result-visual,.search-section \.result-card>\.result-visual\{width:100%;height:150px/,
  "Search and saved cards should keep editorial image-led composition");
assert.doesNotMatch(css,/content:"(?:ARTWORK|PHOTO|VIDEO POSTER|Illustrative)"/i,"card images should remain free of media-type badges");

assert.match(css,/scenic-poster\[data-scene="island"\]/,"island fallback art should exist");
assert.match(css,/scenic-poster\[data-scene="city"\][\s\S]*#e8c37b/,
  "city fallback art should include visible light detail");
assert.match(css,/scenic-poster\[data-scene="water"\][\s\S]*#8ed3e4/,
  "water fallback art should be visibly brighter than a flat panel");
assert.doesNotMatch(readFileSync(new URL("../src/premium-cards.css",import.meta.url),"utf8"),/photo-(1771945484043|1784536424390|1767749505538|1759128312246)/,"generic remote photos must not stand in for unrelated destinations");
assert.match(css,/right:auto;bottom:auto/,"badges must clear inherited opposite edges");
assert.match(css,/\.wander-card>\.wander-visual\{position:absolute;inset:0\}/,"fallback layer must retain full-card positioning");
assert.match(build,/editorial-card-photos\.js/,"lazy photo module must ship in release");
const {approvedPhotos,eligibleVisual,approvedPhotoLicense}=await import("../src/editorial-card-photos.js");
const register=JSON.parse(readFileSync(new URL("../data/destination-photo-rights-candidates.json",import.meta.url),"utf8"));
assert.ok(approvedPhotos(register).size>=48,"retain the previously approved photographic coverage as new exact-place covers are added");
for(const id of ["kyoto-hanamikoji","kyoto-kiyomizuzaka","mpala-watering-hole","new-york-harbor","volcan-tajogaite"]){
 const photo=approvedPhotos(register).get(id);assert.ok(photo,"rotation destination needs an approved cover: "+id);
 assert.ok(photo.dateTaken&&photo.previewInspectedAt&&photo.sourceRevisionUrl,"new covers need dated visual and licence provenance");
 assert.match(photo.note,/not.*(current|camera|verification)/i,"archival cover must not become camera evidence");
}
assert.ok(approvedPhotos(register).has("wengen-bellevue"));
for(const id of ["levi-ski-resort","plitvice-lakes","brussels-grand-place"])assert.ok(approvedPhotos(register).has(id));
assert.ok(approvedPhotos(register).has("oeschinensee")&&approvedPhotos(register).has("flam-aurlandsfjord"));
assert.ok(approvedPhotos(register).has("slovenia-bohinj-lake-colnarna")&&approvedPhotos(register).has("austria-zell-am-see-kaprun"));
assert.ok(approvedPhotos(register).has("south-africa-camps-bay")&&approvedPhotos(register).has("san-marino-piazza-liberta"));
assert.ok(approvedPhotos(register).has("taiwan-yehliu")&&approvedPhotos(register).has("lithuania-vilnius-cathedral-square"));
assert.ok(approvedPhotos(register).has("madeira-camara-de-lobos"));
assert.ok(approvedPhotos(register).has("us-grand-teton-national-park"));
for(const id of ["gudauri-ski-area","thailand-koh-samui-crystal-bay"])assert.ok(approvedPhotos(register).has(id));
assert.ok(approvedPhotos(register).has("canada-tofino-mackenzie-beach"));
assert.ok(approvedPhotos(register).has("japan-sakurajima"));
for(const id of ["guernsey-harbour","us-shenandoah-big-meadows","longyearbyen-adventfjorden","norway-nordkapp"])assert.ok(approvedPhotos(register).has(id));
const northChesterman=approvedPhotos(register).get("canada-tofino-north-chesterman");
assert.equal(northChesterman?.filePage,"https://commons.wikimedia.org/wiki/File:Wickaninnish_Inn_(7032433943).jpg","North Chesterman needs a cover verified at the north end of the beach");
assert.equal(approvedPhotos({...register,homepageActivationAllowed:false}).size,0);
assert.equal(approvedPhotos({...register,candidates:[{...register.candidates[0],imageUrl:"https://example.com/photo.jpg"}]}).size,0);
assert.equal(approvedPhotos(register).has("unrelated-place"),false);
for(const [id,source] of [
 ["nz-moutoa-floodgates","LINZ"],
 ["au-lake-augusta","Copernicus Sentinel-2"],
 ["aitutaki-tamanu-beach","Copernicus Sentinel-2"],
 ["us-acadia-mcfarland-hill","USGS"],
 ["changhua-white-dolphin-house","Changhua County Government"],
 ["taiwan-green-island-fanchuanbi","Taiwan Tourism Administration"]
]){
 const photo=approvedPhotos(register).get(id);
 assert.equal(photo?.source,source);
 for(const override of [{localCover:false},{imageUrl:"https://example.com/photo.jpg"},{filePage:"https://example.com/photo"}]){
  assert.equal(approvedPhotos({...register,candidates:[{...photo,...override}]}).size,0);
 }
}
const flickr=approvedPhotos(register).get("meads-bay-anguilla");
assert.equal(flickr?.source,"Flickr","licensed and reviewed Flickr photos render from local copies");
for(const change of [
 {localCover:false},
 {imageUrl:"https://live.staticflickr.com/8690/12345678_29690cacb9_b.jpg"},
 {filePage:"https://www.flickr.com.example.com/photos/45457437@N00/16132280984"},
 {license:"CC BY-ND 2.0",licenseUrl:"https://creativecommons.org/licenses/by-nd/2.0/"}
]){
 assert.equal(approvedPhotos({...register,candidates:[{...flickr,...change}]}).size,0);
}

let selector;eligibleVisual({querySelector:s=>{selector=s;return null}});
assert.equal(selector,'.result-visual[data-visual-kind="unavailable"],.wander-visual[data-visual-kind="unavailable"],.card-visual[data-visual-kind="unavailable"]',"archival covers may fill only empty card visuals");
for(const kind of ["current","editorial","unavailable"]){
 const card={querySelector:query=>query.includes('[data-visual-kind="'+kind+'"]')?kind:null};
 assert.equal(eligibleVisual(card),kind==="unavailable"?kind:null);
}

assert.match(build,/premium-cards\.css/,"static release must include premium card stylesheet");
assert.match(css,/ern-fuji-mockup-hero\.jpg/,"approved Mount Fuji hero image must remain active");
assert.doesNotMatch(css,/commons\.wikimedia\.org\/wiki\/Special:Redirect\/file\/FujiSunriseKawaguchiko2025WP/,
  "hero must not depend on a remote Wikimedia redirect");
console.log("Current camera card media and photo history checks passed");

for(const license of ["CC BY-SA 4.0","CC BY-SA 2.0","CC BY 2.0","CC BY-SA 2.5","CC BY 4.0","CC BY-SA 3.0","CC BY 3.0","CC0 1.0","Public domain"]){
 const photo=register.candidates.find(p=>p.license===license);assert.ok(photo&&approvedPhotoLicense(photo));
 assert.equal(approvedPhotoLicense({...photo,licenseUrl:"https://creativecommons.org/licenses/by-nc/4.0/"}),false);
 assert.equal(approvedPhotos({...register,candidates:[{...photo,status:"PENDING"}]}).size,0);
}
assert.equal(approvedPhotoLicense({license:"CC BY-NC 4.0",licenseUrl:"https://creativecommons.org/licenses/by-nc/4.0/"}),false);
assert.equal(approvedPhotoLicense({license:"toString",licenseUrl:"anything"}),false);

assert.match(build,/editorial-card-photos\\.js|editorial-card-photos\.js/,"release must retain deferred cover module");
const versioning=build.match(/html=html[\s\S]*?;\n/)[0];
const releaseHtml=runInNewContext(`${versioning}html`,{html:readFileSync(new URL("../index.html",import.meta.url),"utf8"),ERN_BUILD_CACHE_BUST:"regression123"});
assert.match(releaseHtml,/import\("\.\/src\/editorial-card-photos\.js\?v=[^"\s]+"\)/);

assert.equal(approvedPhotoLicense({license:"CC BY 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/"}),false);
assert.equal(approvedPhotoLicense({license:"CC BY-SA 2.5",licenseUrl:"https://creativecommons.org/licenses/by-sa/2.0/"}),false);

// Exercise the actual URL construction so a cached previous register cannot hide new metadata.
const photoModule=readFileSync(new URL("../src/editorial-card-photos.js",import.meta.url),"utf8");
const registerUrlCode=photoModule.match(/const registerUrl=new URL[\s\S]*?registerUrl\.search=new URL\(import\.meta\.url\)\.search;/)[0];
const registerRequest=runInNewContext(registerUrlCode.replaceAll("import.meta.url","moduleUrl")+"registerUrl.href",{URL,moduleUrl:"https://earthrightnow.app/src/editorial-card-photos.js?v=release123"});
assert.equal(registerRequest,"https://earthrightnow.app/data/destination-photo-rights-candidates.json?v=release123");
