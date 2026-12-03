// Approved exact-place photos fill empty card covers.
export function approvedPhotoLicense(photo){
  const licenses={"CC BY-SA 2.5":"https://creativecommons.org/licenses/by-sa/2.5/","CC BY 4.0":"https://creativecommons.org/licenses/by/4.0/","CC BY-SA 4.0":"https://creativecommons.org/licenses/by-sa/4.0/","CC BY-SA 2.0":"https://creativecommons.org/licenses/by-sa/2.0/","CC BY 2.0":"https://creativecommons.org/licenses/by/2.0/","CC BY-SA 3.0":"https://creativecommons.org/licenses/by-sa/3.0/","CC BY 3.0":"https://creativecommons.org/licenses/by/3.0/","CC0 1.0":"https://creativecommons.org/publicdomain/zero/1.0/","Public domain":"https://creativecommons.org/publicdomain/mark/1.0/","Taiwan Open Government Data License 1.0":"https://data.gov.tw/license"};
  return Object.hasOwn(licenses,photo?.license)&&licenses[photo.license]===photo.licenseUrl;
}
function approvedPhotoSource(photo){
  if(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(photo.filePage)){
    return /^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(photo.imageUrl);
  }
  if(photo.localCover!==true)return false;
  if(photo.source==="LINZ"){
    return photo.license==="CC BY 4.0"&&photo.photoKind==="aerial"
      &&/^https:\/\/nz-imagery\.s3\.ap-southeast-2\.amazonaws\.com\/[a-z0-9-]+\/[a-z0-9_.-]+\/rgb\/2193\/[A-Z]{2}\d{2}_5000_\d{4}\.json$/.test(photo.filePage)
      &&photo.imageUrl===photo.filePage.replace(/\.json$/,".tiff");
  }
  if(photo.source==="USGS"){
    return photo.license==="Public domain"&&photo.photoKind==="aerial"
      &&/^https:\/\/basemap\.nationalmap\.gov\/arcgis\/rest\/services\/USGSImageryOnly\/MapServer\/export\?bbox=[-\d.%2C]+&bboxSR=4326&imageSR=3857&size=820%2C533&format=jpg&f=image$/.test(photo.filePage)
      &&photo.imageUrl===photo.filePage;
  }
  if(photo.source==="Taiwan Tourism Administration"){
    return photo.license==="Taiwan Open Government Data License 1.0"
      &&/^https:\/\/media\.taiwan\.net\.tw\/zh-tw\/portal\/media\/collection\/\d+_ph_\d{8}$/.test(photo.filePage)
      &&/^https:\/\/media\.taiwan\.net\.tw\/zh-tw\/Portal\/Media\/EncryptedCoverImage\?f=[A-Za-z0-9%]+$/.test(photo.imageUrl);
  }
  if(photo.source!=="Flickr"||!['CC BY 2.0','CC BY-SA 2.0'].includes(photo.license))return false;
  const page=typeof photo.filePage==="string"
    ? photo.filePage.match(/^https:\/\/www\.flickr\.com\/photos\/[a-zA-Z0-9_@-]+\/(\d+)$/)
    : null;
  const image=typeof photo.imageUrl==="string"
    ? photo.imageUrl.match(/^https:\/\/live\.staticflickr\.com\/\d+\/(\d+)_[a-f0-9]+(?:_[a-z0-9]+)?\.jpg$/)
    : null;
  return Boolean(page&&image&&page[1]===image[1]);
}
export function approvedPhotos(register){
  if(register?.publicActivationAllowed!==true||register.homepageActivationAllowed!==true)return new Map();
  return new Map((register.candidates||[]).filter(p=>p.publicActivationAllowed===true&&p.homepageActivationAllowed===true&&p.status==="APPROVED_EDITORIAL_DESTINATION_PAGE_ONLY"&&p.placeId&&p.creator&&approvedPhotoLicense(p)&&approvedPhotoSource(p)).map(p=>[p.placeId,p]));
}
export function eligibleVisual(card,photo){
  if(photo?.preferForCard===true&&photo.localCover===true){
    return card.querySelector('.result-visual[data-visual-kind="unavailable"],.wander-visual[data-visual-kind="unavailable"],.card-visual[data-visual-kind="unavailable"],.result-visual[data-visual-kind="current"],.wander-visual[data-visual-kind="current"],.card-visual[data-visual-kind="current"]');
  }
  return card.querySelector('.result-visual[data-visual-kind="unavailable"],.wander-visual[data-visual-kind="unavailable"],.card-visual[data-visual-kind="unavailable"]');
}
function credit(photo){
  const p=document.createElement("p");p.className="photo-credit";p.append(photo.photoKind==="aerial"?"Archival aerial photo · ":photo.dateTaken?`Photo dated ${photo.dateTaken} · `:"Archival photo · ","Not live · Photo: ");
  for(const [label,url] of [[photo.creator,photo.filePage],[photo.license,photo.licenseUrl]]){
    const a=document.createElement("a");a.textContent=label;a.href=url;a.target="_blank";a.rel="noopener noreferrer";p.append(a," · ");
  }
  p.append("Display crop");return p;
}
async function start(){
  const registerUrl=new URL("../data/destination-photo-rights-candidates.json",import.meta.url);
  registerUrl.search=new URL(import.meta.url).search;
  const response=await fetch(registerUrl);
  if(!response.ok)return;
  const photos=approvedPhotos(await response.json()),attempted=new WeakSet();let queued=false;
  const scan=()=>{
    queued=false;
    document.querySelectorAll(".result-card[data-place],.wander-card[data-place],.window-card[data-place]").forEach(card=>{
      const photo=photos.get(card.dataset.place),visual=eligibleVisual(card,photo);
      if(!photo||!visual||attempted.has(visual))return;
      attempted.add(visual);
      const img=new Image();img.alt=photo.alt||`Editorial photograph of ${photo.placeId.replaceAll("-"," ")}`;img.decoding="async";
      if(Number.isFinite(photo.homepageFocusY)&&photo.homepageFocusY>=0&&photo.homepageFocusY<=100)img.style.objectPosition=`50% ${photo.homepageFocusY}%`;
      img.onload=()=>{
        if(!card.isConnected||eligibleVisual(card,photo)!==visual)return;
        const wrapper=document.createElement("div");wrapper.className="editorial-card";
        card.before(wrapper);wrapper.append(card,credit(photo));
        visual.querySelectorAll("img").forEach(old=>old.remove());visual.append(img);visual.dataset.visualKind="editorial";
      };
      // An unavailable photo leaves the existing cover untouched.
      img.onerror=()=>{};
      img.src=photo.localCover===true&&/^[a-z0-9-]+$/.test(photo.placeId)
        ?new URL("../assets/card-photos/"+photo.placeId+".jpg",import.meta.url).href
        :photo.imageUrl;
    });
  };
  const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(scan)}});
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["data-visual-kind"]});scan();
}
if(typeof document!=="undefined")start().catch(()=>{});
