import {readSearchSupplemental} from "./read-search-supplemental.mjs";
import { collectionShareScript } from "./collection-share-runtime.mjs";
import { placeDirectoryRuntime } from "./place-directory-runtime.mjs";
import { approvedPhotos } from "../src/editorial-card-photos.js";
import { currentWindowEyebrow } from "../src/current-window-label.js";
import { currentSource } from "../src/discovery-eligibility.js";
import { sourceAvailabilityState,recencyState } from "../src/source-recency.js";
import { safeHttpUrl } from "../src/url-safety.js";
import { currentTravelOffer } from "../src/travel-offer-verification.js";
import { affiliatePartner,activeAffiliatePartner } from "../src/affiliate-partners.js";
import { currentLocalDirectoryEntry } from "../src/local-directory-status.js";
import { embedPlaybackProofCurrent } from "../src/playback-proof.js";
import { EDITORIAL_COLLECTIONS,editorialCollectionRows,editorialCollectionMatches } from "../src/editorial-collections.js";
import { DISCOVERY_LOCALES,discoveryLocale,localizedCollection } from "../src/editorial-collections-l10n.js";
import fs from "node:fs";

const discoverDefinitions=EDITORIAL_COLLECTIONS;
const coreSources=JSON.parse(fs.readFileSync("data/sources.json","utf8"));
const searchSupplemental=readSearchSupplemental();
const placeSearchAliases=JSON.parse(fs.readFileSync("data/place-search-aliases.json","utf8"));
const placeAliases=id=>Array.isArray(placeSearchAliases?.places?.[id])?placeSearchAliases.places[id]:(securityHolds.find(s=>s.placeId===id)?.searchAliases||[]);
const securityHolds=fs.existsSync("data/source-security-holds.json")?JSON.parse(fs.readFileSync("data/source-security-holds.json","utf8")).filter(s=>s.sourceLinkHold===true&&s.health==="DEGRADED"):[];
const sources=[...coreSources,...searchSupplemental];
sources.push(...securityHolds);
const travelOffers=JSON.parse(fs.readFileSync("data/travel-offers.json","utf8"));
const localDirectory=[...JSON.parse(fs.readFileSync("data/local-directory.json","utf8")),...JSON.parse(fs.readFileSync("data/local-directory-supplemental.json","utf8"))];
const affiliatePartners=JSON.parse(fs.readFileSync("data/affiliate-partners.json","utf8"));
const viewingGuidanceData=JSON.parse(fs.readFileSync("data/destination-viewing-guidance.json","utf8"));
const viewingGuidance=viewingGuidanceData.places;
const visitorQuestionGuides={
  "takayama-miyagawa": {
    "question": "How can I check the weather before visiting Takayama’s Miyagawa Morning Market?",
    "answer": "Start with the Kaji Bridge camera to see the river and nearby streets. Look at the light and how wet the pavement appears, then check the tourism office’s market information before choosing when to go.",
    "tip": "The Miyagawa market runs along the river between Kaji Bridge and Yayoi Bridge. Use Kaji Bridge as a starting point for the riverside walk and check the market hours separately before leaving your hotel.",
    "links": [
      [
        "Kaji Bridge webcam from Hida Takayama Live Camera",
        "https://takayama-live.com/"
      ],
      [
        "Miyagawa Morning Market visitor information",
        "https://www.hida.jp/english/touristattractions/takayamacity/historyandculture/4000162.html"
      ]
    ]
  },
  "nz-lake-tekapo": {
    "question": "How can I check clouds near Lake Tekapo before stargazing?",
    "answer": "Open the north-facing Mount John webcam and look at the sky above Lake Tekapo and the ridgeline. Check the frame time first. In daylight, this gives you a view of cloud around the lake at the time the still was captured.",
    "tip": "For an evening visit, check the forecast for your planned stargazing time. If you've booked a tour, use the operator’s weather update for its final decision. Cloud can change between the webcam capture and your visit.",
    "links": [
      [
        "Mount John north webcam",
        "https://tekapotourism.nz/webcam/north.html"
      ],
      [
        "Dark Sky Project weather and tour decisions",
        "https://www.darkskyproject.co.nz/plan/weather/"
      ]
    ]
  },
  "italy-sirmione-lake": {
    "question": "How can I check the lake view and ferry timetable before visiting Sirmione?",
    "answer": "Open the Sirmione still on MeteoGarda’s webcam page to see Lake Garda near the old town. Check when the image was taken and look at visibility across the lake before deciding when to visit.",
    "tip": "Use Navigazione Laghi’s timetable for your travel date and check the last return sailing. If you’re driving, consult the municipality’s information about vehicle access to the historic centre.",
    "links": [
      [
        "MeteoGarda webcam directory",
        "https://www.meteogarda.it/webcam.php"
      ],
      [
        "Official Lake Garda ferry timetables",
        "https://www.navigazionelaghi.it/en/tickets-and-timetables-lake-garda"
      ],
      [
        "Sirmione historic centre and vehicle access",
        "https://comune.sirmione.bs.it/index.php/it/vivere/centro-storico"
      ]
    ]
  }
};
const base="https://earthrightnow.app/";
const destinationPhotos=approvedPhotos(JSON.parse(fs.readFileSync("data/destination-photo-rights-candidates.json","utf8")));
const winterRoutes=[
  ["Austria","winter-in-austria","Winter in Austria · Skiing, trails and city breaks"],
  ["Germany","winter-in-germany","Winter in Germany · Four Bavarian Alps trips"],
  ["Switzerland","skiing-in-switzerland","Where to ski in Switzerland"],
  ["Japan","winter-in-japan","Winter in Japan · Skiing and hot springs"]
];
function winterNav(exclude=""){
  return '<nav aria-label="Winter guides">'+winterRoutes.filter(([country])=>country!==exclude).map(([,slug,title])=>'<a href="'+base+'discover/'+slug+'/">'+title+'</a>').join(" · ")+'</nav>';
}
function countryGuide(country){
  const row=winterRoutes.find(([key])=>key===country);
  return row?'<p><a href="'+base+'discover/'+row[1]+'/">'+row[2]+' →</a></p>':"";
}
function winterTrail(url,title){
  const itemListElement=[["Earth Right Now",base],["Mountains & Snow",base+"discover/mountains-snow/"],[title,url]].map(([name,item],i)=>({"@type":"ListItem",position:i+1,name,item}));
  return '<script type="application/ld+json">'+JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement})+'</script>';
}
const analyticsScript='<script type="module" src="'+base+'src/analytics-runtime.js"></script><script type="module" src="'+base+'src/commercial-attribution-runtime.js"></script>';
const feedAlternate='<link rel="alternate" type="application/atom+xml" title="Earth Right Now recent updates" href="'+base+'updates.xml">';
const localizedDiscoverUrl=(locale,id="")=>locale==="en"?base+"discover/"+(id?id+"/":""):base+locale+"/discover/"+(id?id+"/":"");
const discoveryAlternates=id=>DISCOVERY_LOCALES.map(locale=>'<link rel="alternate" hreflang="'+locale+'" href="'+localizedDiscoverUrl(locale,id)+'">').join("")+'<link rel="alternate" hreflang="x-default" href="'+localizedDiscoverUrl("en",id)+'">';
const staticLastmod="2026-09-29";
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const xmlEsc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
const slug=s=>String(s).replace(/[^a-zA-Z0-9_-]/g,"-");
const countrySlug=s=>String(s??"").normalize("NFKD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const safe=u=>{try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.toString():""}catch{return""}};
const date=s=>{const d=new Date(s);return Number.isNaN(d.getTime())?"":d.toISOString()};
const pageCurrentSource=(s,now)=>currentSource(s,{now})&&embedPlaybackProofCurrent(s,{now});
const commonAlias=s=>(s.aliases||[]).find(a=>a&&a.length>=3&&!/^(st|mt)\.?\s/i.test(a))||"";
const excerpt=value=>{const text=String(value||"");return text.length<=220?text:text.slice(0,219).replace(/\s+\S*$/,"").trimEnd()+"…";};
const seoName=s=>s.seoName||s.city||(s.region&&!/[\/,]/.test(s.region)&&String(s.title||"").toLowerCase().startsWith(String(s.region).toLowerCase())?s.region:"")||commonAlias(s)||String(s.title||"").split(" — ")[0]||s.title;
const sourceKind=s=>s.truth==="LIVE_VIDEO"?"live video":s.truth==="LIVE_IMAGE"?"current image":s.truth==="EXTERNAL_LIVE"?"official external live source":s.truth==="PARTNER"?"partner source":"reference source";

const latestTimestamp=items=>{
  const times=items.map(s=>Date.parse(s.lastSuccessfulCheck||s.checkedAt||"")).filter(Number.isFinite).sort((a,b)=>b-a);
  return times[0]?new Date(times[0]).toISOString():null;
};
const latestDate=items=>latestTimestamp(items)?.slice(0,10)||null;
const playbackMode=s=>s.playback==="EXTERNAL"&&s.truth==="LIVE_IMAGE"?"provider-hosted refreshed image":s.playback==="EMBED"?"embedded in ERN":s.playback==="EXTERNAL"?"provider-hosted external live source":s.playback==="IMAGE_REFRESH"?"refreshed current image":"provider source";

const map=new Map();
for(const s of sources){
  const id=s.placeId||s.id;
  if(!map.has(id))map.set(id,[]);
  map.get(id).push(s);
}

fs.rmSync("places",{recursive:true,force:true});
fs.mkdirSync("places",{recursive:true});

const decisionGuides=[
  [
    "japan-nozawa-onsen",
    "nozawa-onsen-hotel-or-ryokan",
    "Nozawa Grand Hotel or Kiriya Ryokan?",
    "Compare Nozawa Onsen ski stays by room type, private baths and bedding. Plan the bus from Iiyama and work out how many ski days fit your trip.",
    "Nozawa Onsen, Nagano, Japan",
    "For a private outdoor soak after skiing, start with Nozawa Grand Hotel’s B and C rooms. For a tatami room with a separate sleeping area, look at Kiriya Ryokan’s Japanese-Western option. Compare the exact room names before you compare prices.",
    [
      [
        "Nozawa Grand Hotel for a private outdoor bath",
        "Room B pairs low twin beds with a six-mat tatami space. Room C has twin beds and a larger ten-mat space. Both list a private open-air bath. If a booking site shows only “twin room”, confirm the bath in writing before paying the premium.",
        "https://nozawagrandhotel.com/rooms/en",
        "Hotel room layouts",
        "trip-com-nozawa-grand-hotel"
      ],
      [
        "Kiriya Ryokan for a family or mixed bedding",
        "The Japanese-Western room has a twin bedroom and a tatami side room. Kiriya lists a bathroom for that layout and the Japanese Family room. The Traditional and Standard listings specify a toilet and sink. Ask about bathing arrangements if anyone needs a private shower.",
        "https://kiriya.jp/eng/accommodation",
        "Ryokan room facilities",
        "trip-com-hotel-5152314"
      ],
      [
        "How to compare a two-night stay",
        "Set the same dates and enter each child’s age. Compare the final total for the whole party after meals and fees. If a dinner plan costs ¥12,000 extra for two people over two nights, that works out to ¥3,000 per person per dinner. If your bus gets you there after dinner service, ask whether you can book the meal for the second evening only.",
        "",
        ""
      ],
      [
        "Arriving late or skiing at Hikage?",
        "Nozawa Grand Hotel lists check-in from 3 to 6 p.m. If you expect to arrive later, confirm your arrival with the hotel before reserving and ask about dinner. Kiriya is about three minutes on foot from the Yu-Road moving walkway to the Hikage slopes, according to the ryokan. Check whether it is running on your ski dates and ask Kiriya about late arrival and meals.",
        "https://nozawagrandhotel.com/FAQ/en",
        "Nozawa Grand Hotel arrival information"
      ],
      [
        "From Iiyama Station to your door",
        "Match your train arrival with the bus to Nozawa Onsen. Allow time to collect ski bags and find the stop. Ask your host which village stop to use and whether they can collect you. A short walk on a map can feel much longer uphill with luggage in snow.",
        "https://en.nozawaski.com/access/coming-train-bus/",
        "Resort train and bus connections"
      ],
      [
        "Starting in Tokyo",
        "Pick a train that stops at Iiyama and check the onward bus before settling on your hotel arrival time. Work back from dinner or check-in if you are arriving in the evening.",
        "/discover/tokyo-to-nozawa-onsen-train-bus/",
        "Plan the Tokyo to Nozawa journey"
      ],
      [
        "Two nights can mean one ski day",
        "For an evening arrival and a midday departure, price one full day first. Compare the extra cost of another lift session with the usable time after collecting gear, changing and returning rentals. Check the dates covered by each ticket.",
        "https://en.nozawaski.com/the-mountain/lift-ticket/ticket-prices/",
        "Official lift ticket options"
      ],
      [
        "A winter day away from the slopes",
        "For a snow monkey and Zenkō-ji excursion, verify the departure point in Nozawa and how far you will walk. Keep this day outside your consecutive lift pass if possible. Check the expected return against dinner service at your inn.",
        "",
        "",
        "viator-nozawa-onsen-winter-day-trip"
      ]
    ]
  ],
  [
    "japan-nozawa-onsen",
    "tokyo-to-nozawa-onsen-train-bus",
    "Tokyo to Nozawa Onsen by train and bus",
    "Take the Hokuriku Shinkansen to Iiyama and the Nozawa Onsen Liner into the village. Plan the bus connection, luggage and hotel arrival.",
    "Nozawa Onsen, Nagano, Japan",
    "Book around the time your accommodation can receive you. The Shinkansen takes you to Iiyama. From there, check the bus to Nozawa Onsen and the walk from your village stop before selecting your train.",
    [
      [
        "Choose a train that stops at Iiyama",
        "Search for Tokyo to Iiyama on the Hokuriku Shinkansen for your actual travel date. Check the stops before reserving, and include time to get to the platform at Tokyo Station. If you have ski equipment, check the rail operator’s luggage rules when choosing seats.",
        "https://www.jreast.co.jp/jrewcc/en_nozawa/",
        "JR East route and train information"
      ],
      [
        "Match the train with the Nozawa Onsen Liner",
        "Use the Iiyama-to-Nozawa direction in the operator’s timetable. Confirm which stop your accommodation recommends. Chuo Terminal is the village terminus for the Liner, and some properties are easier to reach from an earlier stop. Leave time to find the bus after getting off the train.",
        "https://nozawaonsen.info/en/nozawa-onsen-liner/",
        "Nozawa Onsen Liner timetable"
      ],
      [
        "Plan a late connection",
        "Check the last bus and the hotel’s check-in and dinner times before paying for the train. If the timing is tight, confirm a taxi or pickup in advance. Give the driver the exact address, your passenger count and the size of any ski bags.",
        "https://en.nozawaski.com/access/coming-train-bus/",
        "Resort train and bus connections"
      ],
      [
        "Arriving at Nozawa Grand Hotel",
        "The hotel lists a walk from Chuo Terminal for Liner passengers and a Nagaden local bus that stops at the hotel. Compare both connections for your arrival date. If you are carrying equipment or expect to arrive late, ask reception which stop and route they recommend.",
        "https://nozawagrandhotel.com/FAQ/en",
        "Nozawa Grand Hotel arrival details",
        "trip-com-nozawa-grand-hotel"
      ],
      [
        "Arriving at Kiriya Ryokan",
        "Ask Kiriya which bus stop is easiest with your bags and whether you can leave luggage before check-in. If you are considering a dinner plan, confirm the time you need to be at the ryokan. For an early departure the next day, arrange gear collection separately.",
        "https://kiriya.jp/eng/",
        "Kiriya Ryokan information",
        "trip-com-hotel-5152314"
      ],
      [
        "Work backwards from your return train",
        "Find a bus in the village-to-Iiyama direction that leaves enough time to reach the train platform. If you start the day on the slopes, include time to return rentals and collect luggage. Compare the two properties’ room layouts and meal options before you reserve.",
        "/discover/nozawa-onsen-hotel-or-ryokan/",
        "Compare the hotel and ryokan"
      ]
    ]
  ],
  [
    "kyoto-fushimi-inari",
    "where-to-stay-in-kyoto-for-fushimi-inari",
    "Where to stay in Kyoto for Fushimi Inari",
    "Compare hotels in Jujo, Sanjo and Kiyomizu-Gojo for Fushimi Inari. Choose a base by the route to the shrine and the rest of your Kyoto plans.",
    "Kyoto, Japan",
    "Choose your hotel around the first and last trips you will make each day. Jujo suits travellers who want to use Kyoto Station. Sanjo makes it easy to combine the shrine with central Kyoto. Kiyomizu-Gojo lets you spend more time in eastern Kyoto and still use the Keihan line.",
    [
      [
        "Jujo for connections through Kyoto Station",
        "Ariston Hotel Kyoto Jujo gives directions via Jujo on the Karasuma subway line. For a shrine visit via Kyoto Station, check the subway and then take a JR Nara Line local to Inari. Allow time for the transfer if this is your first morning or you will be travelling with bags.",
        "https://www.ariston.jp/kyoto/en/access/",
        "Ariston hotel directions",
        "trip-com-hotel-14183577"
      ],
      [
        "Sanjo for an evening in central Kyoto",
        "Hotel Resol Kyoto Kawaramachi Sanjo lists access from Keihan Sanjo Station. This base works well if you want dinner around Kawaramachi and a separate morning at the shrine. On the Keihan line, choose a train that stops at Fushimi-inari and save the hotel’s exit directions for the return.",
        "https://en.www.resol-hotel.jp/kyoto-k/access/",
        "Hotel Resol directions",
        "trip-com-hotel-15790719--kyoto-fushimi-inari"
      ],
      [
        "Kiyomizu-Gojo for eastern Kyoto",
        "NOHGA HOTEL KIYOMIZU KYOTO gives a route from Keihan Kiyomizu-Gojo Station. Choose this area if your other plans include Kiyomizu-dera and the Higashiyama lanes. Check the last part of the walk to your hotel with luggage, then use the Keihan line for your separate shrine visit.",
        "https://www.nohgahotel.com/kiyomizu/en/access/",
        "NOHGA hotel directions",
        "trip-com-hotel-80954893--kyoto-fushimi-inari"
      ],
      [
        "Save the right shrine station",
        "Fushimi Inari Taisha lists two rail approaches. JR Inari is beside the shrine entrance. Keihan Fushimi-inari is a short walk away. Save the name of the station you will use and check the return route before setting out, especially if you plan to come back in the evening.",
        "https://inari.jp/en/access/",
        "Official shrine access"
      ],
      [
        "Put your bags down before the first outing",
        "If you arrive before your room is ready, ask whether your hotel can store luggage. Compare reception, station lockers and a reserved drop-off near the Hachijo Exit. Check the storage hours against the time you plan to return. When booking, use matching dates and room occupancy and check the final total, cancellation terms and last check-in time.",
        "https://kyoto.travel/en/getting-around/comfortable-access-to-fushimi-fushimi-inari-taisha-shrine/",
        "Kyoto’s rail and luggage guidance",
        "radical-storage-kyoto-central-station--kyoto-fushimi-inari"
      ]
    ]
  ],
  [
    "japan-shinchitose2-stv-view",
    "new-chitose-to-niseko-or-kiroro",
    "New Chitose Airport to Niseko or Kiroro?",
    "Compare airport transfers to Niseko, a Sapporo stop before Kiroro and a Hokkaido rental car. Check ski bag space and late arrivals before booking.",
    "New Chitose Airport, Hokkaido, Japan",
    "Start with the exact hotel entrance and the time you expect to leave baggage claim. A direct ride to Niseko and a transfer from Sapporo to Kiroro have different starting points. Check both ends before comparing prices.",
    [
      [
        "Going straight to Niseko",
        "Give the driver your flight number, terminal, accommodation address and the length of your longest ski bag. Ask for a vehicle quote that includes everyone and all equipment. Check when waiting charges begin if your flight lands on time but oversized baggage takes longer.",
        "",
        "",
        "viator-chitose-niseko-private-transfer"
      ],
      [
        "Is a scheduled bus practical?",
        "Find the boarding point for your terminal and check the operator’s seasonal timetable for your date. Compare the final stop with your hotel. If you need another ride, confirm that the hotel can collect you at the scheduled arrival time and ask what happens after delays.",
        "https://www.hokkaido-airports.com/en/new-chitose/access/bus/",
        "Airport bus information"
      ],
      [
        "When to spend the first night in Sapporo",
        "For a late arrival, compare the train and a city hotel with a late private pickup. Factor in a second morning of travel. Before booking a room, confirm late check-in and check where the next day’s driver can stop.",
        "/discover/new-chitose-airport-to-sapporo/",
        "Compare Sapporo train and hotel options",
        "trip-com-train-new-chitose-airport-to-sapporo-hokkaido"
      ],
      [
        "Connecting from Sapporo to Kiroro",
        "The transfer here starts in Sapporo or Kiroro. Select the direction before paying and arrange the airport leg separately. Compare a one-way price with the total for both journeys, especially if your return flight leaves early.",
        "",
        "",
        "viator-kiroro-sapporo-private-transfer--japan-shinchitose2-stv-view"
      ],
      [
        "Staying at Yu Kiroro",
        "Ask the property whether your rate includes any transfers, meals or lift access. Match the check-in time to your arrival and ask where you can store ski gear. Confirm the departure meeting point before your final day.",
        "",
        "",
        "trip-com-hotel-43251834--japan-shinchitose2-stv-view"
      ],
      [
        "Driving between resorts",
        "Price winter equipment, parking and fuel alongside the rental. Allow time for collecting the car, refuelling and returning to the terminal. If winter driving is unfamiliar, compare a transfer with a rental for just the city portion of the trip.",
        "",
        "",
        "trip-com-car-rental-new-chitose-airport"
      ],
      [
        "Check a second rental provider",
        "Use your arrival terminal and rental dates to compare the final total. Check whether winter tyres and space for ski bags are included.",
        "",
        "",
        "economybookings-new-chitose-airport-car-rental"
      ]
    ]
  ],
  [
    "taitung-jinzun",
    "taitung-jinzun-where-to-stay",
    "Where to stay in Taitung – city or Jinzun?",
    "Choose between a Taitung city base and a Jinzun homestay. Compare rail connections, coastal transport and guided east Taiwan itineraries.",
    "Jinzun, Donghe Township, Taiwan",
    "Stay on the coast if your priority is an early morning at Jinzun. Choose a city base if you want more flexibility for dinner and an onward train. The key question is how you will get back after your last coastal stop.",
    [
      [
        "Start with the station and the return ride",
        "Search for your train to Taitung, then plan the separate journey to Donghe Township. Save the accommodation address in Chinese and ask for a pickup landmark. Before committing to a late train, confirm how you will reach the property after dark.",
        "https://tip.railway.gov.tw/tra-tip-web/tip?lang=EN_US&lang=en",
        "Taiwan Railway timetable and reservations"
      ],
      [
        "A night at Moonlit Seaview Homestay",
        "Moonlit Seaview is in Jinzun, in Donghe Township. Trip.com lists check-in from 3 p.m., checkout by 11 a.m. and no breakfast. If you have an early surf lesson, plan breakfast the night before. Confirm late arrival and the room’s view before you pay, then compare the full stay cost with a city hotel plus return rides.",
        "",
        "",
        "trip-com-hotel-19832601"
      ],
      [
        "Plan a morning at Jinzun",
        "Check the official visitor information before choosing a meeting point. A coastal lookout, a beach entrance and a harbour can have different access routes. Send the same map pin to everyone in your party. For water activities, confirm conditions with the operator on the day.",
        "https://www.eastcoast-nsa.gov.tw/en/attractions/detail/76/",
        "Official Jinzun visitor guide"
      ],
      [
        "Four days starting in Taipei",
        "For an eastern Taiwan tour, ask where you sleep each night and how much time the group spends in Taitung. If Jinzun is essential, get the stop confirmed before paying. A county name in an itinerary can cover a long stretch of coastline.",
        "",
        "",
        "viator-eastern-taiwan-private-tour"
      ],
      [
        "Check the paddleboarding departure",
        "This outing starts in Hualien. Confirm the pickup point and the actual water location before arranging accommodation. Ask what equipment is provided and how weather changes affect refunds. If you are already staying in Jinzun, compare the travel time with a locally arranged outing.",
        "",
        "",
        "viator-taitung-paddleboard-from-hualien"
      ]
    ]
  ],
  [
    "nz-okahu-bay",
    "auckland-harbour-hotels-and-tours",
    "Auckland harbour hotels, ferries and tours",
    "Choose a Viaduct Harbour hotel, compare airport transfers and decide between an Auckland cruise, a Waiheke ferry and kayaking from Ōkahu Bay.",
    "Auckland, New Zealand",
    "Start with the address on your first ticket. A downtown hotel works well for a morning ferry. A kayak trip from Ōkahu Bay starts farther east, so plan a separate ride to the beach.",
    [
      [
        "Where to stay for an early sailing",
        "The Sebel Auckland Viaduct Harbour puts you on the city waterfront. Trace the walking route from the entrance to the pier shown on your ticket. If you are checking out before a cruise, ask reception about storing bags until you return. Include the time to collect them before your next departure.",
        "",
        "",
        "trip-com-hotel-2565038--nz-okahu-bay"
      ],
      [
        "AirportLink or a pickup to the waterfront?",
        "Take AirportLink to Puhinui Station, then check Auckland Transport for the city train or replacement bus on your arrival date. Include the final walk or ride from the station to your hotel. For a late flight, check the last connection from Puhinui as well as the airport bus. If you miss the last train, compare a pickup from the terminal.",
        "https://at.govt.nz/bus-train-ferry/bus-services/airport-services/",
        "AirportLink and rail connections",
        "welcome-pickups-okahu-auckland-transfer"
      ],
      [
        "Compare a private pickup for your group",
        "Use the hotel address for a door-to-door quote. Include luggage, child seats, waiting time and extra stops. Divide the full vehicle price by your group size and compare that with each passenger’s public transport cost. If a sailing follows your flight, check how much time you need to leave bags at the hotel and reach the pier.",
        "",
        "",
        "kiwitaxi-auckland-airport-private-transfer--nz-okahu-bay"
      ],
      [
        "A few hours on the harbour",
        "A sightseeing cruise suits a short stay when you want to return to the city for dinner. Check the boarding cut-off, the return pier and sheltered seating. Leave a gap between disembarking and a restaurant reservation, especially if you need to cross the waterfront.",
        "",
        "",
        "viator-auckland-harbour-cruise--nz-okahu-bay"
      ],
      [
        "A full day on Waiheke",
        "The ferry offer below is for one direction. Price the journey back before comparing it with a return fare or a guided island day. Check which sailing your ticket covers and allow time to get from your last stop on Waiheke back to the terminal.",
        "https://at.govt.nz/bus-train-ferry/ferry-services/using-ferries",
        "Auckland Transport ferry information",
        "viator-auckland-waiheke-return-ferry--nz-okahu-bay"
      ],
      [
        "Paddling from Ōkahu Bay",
        "Confirm the launch point with your guide. Ask how much of the day is spent paddling, whether the group walks on Rangitoto and what footwear to bring. The camera gives a view from shore. Your guide decides whether wind and water conditions allow the trip to run.",
        "",
        "",
        "viator-okahu-rangitoto-day-kayak"
      ]
    ]
  ],
  [
    "japan-hakkoda-mountains",
    "hakkoda-where-to-stay",
    "Hakkoda onsen stay or Aomori hotel?",
    "Compare Sukayu Onsen Ryokan with a city stay in Aomori. Plan Hakkoda Ropeway access, mountain transport, dinner times and a day tour.",
    "Aomori Prefecture, Japan",
    "Choose Sukayu if the bath and an unhurried evening are the main reasons for your trip. Aomori makes a practical base when you have an early train or several day trips with different meeting points.",
    [
      [
        "One night at Sukayu Onsen Ryokan",
        "Start with the latest arrival the inn accepts for dinner. Work backwards through the mountain journey before booking your train. Compare the meal plans for your whole party and ask which bathing arrangements are available during your stay. Keep your first evening free if transport connections are tight.",
        "",
        "",
        "trip-com-hotel-1652546"
      ],
      [
        "Two nights in Aomori",
        "For a city itinerary, map Hotel JAL City Aomori against your actual tour pickup point and the station. If you have an early departure, ask when breakfast begins and whether you can leave luggage after checkout. Include the cost of getting back to the city after your mountain visit.",
        "",
        "",
        "trip-com-hotel-1678795"
      ],
      [
        "When to check the ropeway",
        "Check the operator’s hours for your date, including the final ride down. Compare that time with your onward transport. If you have a dinner booking at the inn, choose an earlier descent. Visibility in a mountain photograph tells you little about whether the ropeway is operating.",
        "https://hakkoda-ropeway.jp/en/fare_time/",
        "Hakkoda Ropeway hours and fares"
      ],
      [
        "What to ask a private guide",
        "Send the guide your preferred stops in order of importance. Ask whether the quote includes a vehicle, whether Hakkoda fits the route and whether the driver can finish at Sukayu with your luggage. Confirm any extra charges for a different drop-off point before paying.",
        "",
        "",
        "viator-aomori-hakkoda-custom-selected"
      ],
      [
        "A separate day for Oirase and Lake Towada",
        "Treat this as a separate excursion when comparing itineraries. Check which stops are accessible in your travel month and how much walking is included. If the pickup is in Aomori, reserve the previous night in town or confirm an alternative meeting place with the operator.",
        "",
        "",
        "viator-aomori-oirase-towada-tour"
      ]
    ]
  ],
  [
    "us-smokies-newfound-gap",
    "gatlinburg-to-newfound-gap",
    "Gatlinburg to Newfound Gap by car or tour",
    "Compare driving from Gatlinburg with a guided Smokies tour. Check Newfound Gap Road access, parking, tour stops and pickup before booking.",
    "Great Smoky Mountains, USA",
    "If the overlook is your main reason for visiting, choose a tour that names Newfound Gap or drive when the road is open. A general Smokies sightseeing ticket may follow a different route.",
    [
      [
        "Check the road before choosing a time",
        "Look up US 441, also called Newfound Gap Road, in the park alerts. Check again before leaving Gatlinburg. The mountain camera faces southeast and shows one view from the gap. A clear picture cannot tell you whether the road is open all the way across.",
        "https://www.nps.gov/grsm/planyourvisit/conditions.htm",
        "National Park Service conditions"
      ],
      [
        "What does a guided trip cover?",
        "Read the stop list for the departure you want. Ask whether the driver stops at the overlook long enough for photos or simply passes through. Confirm the meeting address and return time. The link lists Gatlinburg activities, so check the route of the individual tour before paying.",
        "",
        "",
        "viator-great-smoky-mountains-public--us-smokies-newfound-gap"
      ],
      [
        "Driving with a group",
        "Compare the full party’s tour tickets with your vehicle costs, fuel and parking. Check park requirements for your planned stop length. A parking tag does not guarantee a space. Decide how much time you can spend waiting before you need to turn back.",
        "https://www.nps.gov/grsm/planyourvisit/basicinfo.htm",
        "Park visitor information"
      ],
      [
        "Where should you stay?",
        "For an early tour, map the walk from your hotel entrance to the actual pickup point. If driving, check whether you can leave the hotel car park before reception opens and whether you can return after checkout to collect bags."
      ],
      [
        "If the ridge disappears into cloud",
        "Check the capture time first. Compare a second image later to see whether the ridge line is coming back into view. If visibility matters more to you than the date, compare change deadlines before booking. Ask what the guide substitutes if the road closes."
      ]
    ]
  ],
  [
    "bangkok-sukhumvit-road",
    "bangkok-airport-to-sukhumvit",
    "BKK to Sukhumvit by train or taxi?",
    "Bangkok airport to Sukhumvit by train or taxi? Compare the Makkasan connection, hotel entrance, late arrivals and the full cost for your group.",
    "Bangkok, Thailand",
    "Two hotels with Sukhumvit in the name can be a long way apart. Pin the lobby and the nearest station exit before choosing how to get there.",
    [
      [
        "Which Bangkok airport?",
        "Look for BKK on your ticket. At Suvarnabhumi the Airport Rail Link is on level B1 of the main terminal. If your ticket says DMK, use directions from Don Mueang instead.",
        "https://suvarnabhumi.airportthai.co.th/service/airport-guide/detail/Transportation_BKK",
        "Suvarnabhumi transport options"
      ],
      [
        "When rail makes sense",
        "For a hotel near Asok, compare a train to Makkasan and a walk to Phetchaburi MRT for the ride to Sukhumvit. Include the interchange walk and the distance down the side street with your luggage."
      ],
      [
        "When to reserve a car",
        "For a late landing or a family with bags, compare the whole vehicle price with the group’s fares plus any final taxi. Confirm the meeting point, tolls and how long the driver waits after delays.",
        "",
        "",
        "welcome-pickups-bangkok-transfer"
      ],
      [
        "Rent a car at Suvarnabhumi Airport",
        "If you are driving beyond Bangkok, compare pickup at Suvarnabhumi with collecting a car after your city stay. Check parking and toll arrangements.",
        "",
        "",
        "economybookings-bangkok-suvarnabhumi-car-rental"
      ],
      [
        "Keep the first evening flexible",
        "A view of Sukhumvit shows one stretch of road. Before paying for a timed tour, check whether it picks up at your hotel or starts across town. Save a fixed departure for the next morning.",
        "",
        "",
        "klook-bangkok-sukhumvit-road"
      ],
      [
        "How to compare two hotel addresses",
        "For a short stay, put the first morning’s destination on your map alongside the airport route. A hotel beside the right station exit can save you a road crossing twice a day. Ask reception for the entrance pin in Thai and English, especially if the property has a separate driveway for cars."
      ],
      [
        "A quick budget for four people",
        "Add four airport train fares, four onward fares and one shared ride if the last stretch is too far to walk. Compare that total with a single car quote. Count suitcases as well as seats. A larger vehicle can change which route costs less."
      ],
      [
        "Check the street near Soi 11",
        "This alternative camera listing covers the Soi 11 junction. Playback is unverified. Check the player for a moving picture before using it to judge traffic. A single junction cannot tell you how long the airport journey will take.",
        "https://www.skylinewebcams.com/en/webcam/thailand/central-thailand/bangkok/sukhumvit.html",
        "Try the Soi 11 camera at SkylineWebcams"
      ],
      [
        "Flying on to Phuket?",
        "Check which Bangkok airport your Phuket flight leaves from before arranging the return transfer. If you are staying at Karon, check the tour pickup area before reserving an island trip.",
        "https://earthrightnow.app/discover/phuket-airport-to-karon-beach/#island-tours",
        "Check Karon pickups and Phuket tour options"
      ]
    ]
  ],
  [
    "thailand-phuket-karon",
    "phuket-airport-to-karon-beach",
    "Phuket Airport to Karon by bus or taxi?",
    "Find the Phuket Smart Bus stop at Exit 3, compare the walk to your Karon hotel with a taxi ride and check island tour pickup before booking.",
    "Karon, Phuket, Thailand",
    "Choose the Smart Bus if the Karon stop leaves you with an easy walk. A hotel above the beach can make a door-to-door ride worth the extra cost.",
    [
      [
        "Find the airport stop",
        "The Smart Bus operator directs passengers to Exit 3 at the domestic terminal. If you arrive internationally, allow time to reach that terminal before counting on a particular departure.",
        "https://www.phuketsmartbus.com/blog/phuket-smart-bus-stop-at-phuket-airport",
        "Airport boarding directions"
      ],
      [
        "Karon or Kata?",
        "The coastal bus serves both beaches. Ask your hotel which stop is closest to reception, especially near the southern end of Karon. Trace the walking route around resort grounds.",
        "https://phuket.airportthai.co.th/service/transportation/detail/151",
        "Phuket Airport bus route"
      ],
      [
        "Landing late",
        "Compare the last bus with when you expect to leave baggage claim. For a private ride, confirm your Karon hotel is in the drop-off area and check luggage space and the airport meeting point.",
        "",
        "",
        "viator-phuket-airport-to-karon"
      ],
      [
        "Rent a car at Phuket Airport",
        "For a self-drive stay, check pickup instructions and parking at your Karon accommodation. Compare the full rental cost with a shuttle or transfer.",
        "",
        "",
        "economybookings-phuket-airport-car-rental"
      ],
      [
        "Before reserving an island tour",
        "Look for Karon in the pickup area and check whether the advertised start time refers to the hotel or the pier. A beach view cannot tell you whether a boat will sail. Confirm changes with the operator.",
        "",
        "",
        "viator-phuket-public"
      ],
      [
        "A half day away from the beach",
        "Compare a trip to Karon Viewpoint, Wat Chalong and Phuket Old Town. Check whether your Karon accommodation is inside the pickup area and how much time the itinerary leaves in Old Town.",
        "",
        "",
        "viator-phuket-karon-old-town-half-day"
      ],
      [
        "Is a beachfront room worth it?",
        "For a beach holiday, ask where guests actually reach the sand. A room with a sea view may sit uphill, while a garden room near the front gate can shorten every walk. For several early excursions, ask where the tour van waits and whether breakfast starts before pickup."
      ],
      [
        "Plan the ride back to the airport",
        "Save the airport-bound stop separately from your arrival pin. Check the direction with the driver and work backwards from your airline’s check-in deadline. If missing one departure would put your flight at risk, arrange a pickup with reception the evening before and confirm the price for all your luggage."
      ]
    ]
  ],
  [
    "singapore-woodlands-causeway",
    "woodlands-causeway-to-singapore",
    "Johor Bahru to Singapore via Woodlands",
    "Read Woodlands Causeway camera directions, check for queues from Johor Bahru and decide when to book Singapore attraction tickets after crossing.",
    "Woodlands, Singapore",
    "Heading into Singapore from Johor Bahru? The Causeway image marked “Towards Johor” shows the opposite direction. Look at the direction label before judging the queue.",
    [
      [
        "Read the Woodlands views",
        "Open Woodlands Checkpoint and compare the timestamps. The view towards BKE shows traffic heading onward into Singapore. Neither image tells you the time needed to clear both checkpoints.",
        "https://onemotoring.lta.gov.sg/content/onemotoring/home/driving/traffic_information/traffic-cameras.html",
        "LTA traffic cameras"
      ],
      [
        "Allow for the full journey",
        "For a bus trip, include getting to the departure stop, clearing formalities, waiting to board again and the onward ride from Woodlands. A clear stretch of road only answers one part of that calculation."
      ],
      [
        "Which ticket should you buy?",
        "For a same-day crossing, compare open admission with a timed slot. Check the last entry time and whether you must reserve a separate slot after buying a voucher.",
        "",
        "",
        "klook-singapore-woodlands-causeway"
      ],
      [
        "If the show is the reason for the trip",
        "For an early performance with no late seating, consider crossing the night before. On the return journey, check the Johor-bound view again and confirm the last service with your carrier."
      ],
      [
        "Work backwards from the door",
        "Suppose a gallery admits visitors until 4 pm and you want two hours inside before a 5 pm close. Your practical deadline is 3 pm. Subtract the ride from Woodlands and the walk from the station before deciding whether you can afford another wait at the border."
      ],
      [
        "A plan for a delayed arrival",
        "Keep a flexible first stop close to the station you will use in Singapore. If the crossing runs late, skip that stop and go straight to the booked attraction. Save the entrance pin as well as the address. Large venues sometimes have separate entrances for ticket collection and admission."
      ]
    ]
  ],
  [
    "hong-kong-victoria-harbour",
    "victoria-harbour-ferry-or-cruise",
    "Victoria Harbour cruise or Star Ferry?",
    "Choose a Hong Kong Star Ferry crossing to Central or Wan Chai, or compare evening Victoria Harbour cruises by boarding pier, seating and return time.",
    "Hong Kong",
    "Take the Star Ferry if you want to finish on the other side of Victoria Harbour. For an evening on the water, compare cruise routes and where each boat returns.",
    [
      [
        "Choose the right pier",
        "From Tsim Sha Tsui, choose Central or Wan Chai according to what comes next. Check the timetable for that route and direction, especially if you plan to take the ferry back after dinner.",
        "https://starferry.com.hk/en/service",
        "Star Ferry routes and fares"
      ],
      [
        "When a crossing is enough",
        "For a short visit, start on the Kowloon promenade while there is daylight, then cross as the lights come on. Leave time to wait for another sailing if the pier is busy."
      ],
      [
        "What does the cruise include?",
        "Compare time underway, indoor seating, any refreshments and the exact boarding pier. Check whether a sailing returns to its starting point before making a restaurant reservation.",
        "",
        "",
        "viator-victoria-harbour-evening-cruise-selected"
      ],
      [
        "If visibility drops",
        "Check the skyline from shore before committing to a sailing. For a prepaid cruise read the operator’s weather and cancellation terms. Haze can affect the view even when boats are running."
      ],
      [
        "Two ways to plan the same evening",
        "If dinner is in Central, take the crossing from Tsim Sha Tsui and walk onward from the pier. If you are sleeping in Kowloon and want to end the evening there, look for a round trip that disembarks on the Kowloon side. Include the return fare when comparing separate crossings."
      ],
      [
        "Travelling with someone who needs a seat?",
        "Ask whether the ticket reserves a seat or simply admits you aboard. Check whether you can reach the viewing deck without stairs and whether the sheltered seats have a clear view. If photography is the priority, find out whether you can step outside to avoid reflections through glass."
      ]
    ]
  ],
  [
    "japan-noboribetsu-jigokudani",
    "noboribetsu-day-trip-or-overnight",
    "Noboribetsu from Sapporo or overnight?",
    "Visit Noboribetsu from Sapporo or stay at an onsen hotel? Compare Hell Valley walking time, the station bus, dinner plans and Lake Toya tours.",
    "Noboribetsu, Hokkaido, Japan",
    "If the baths and a relaxed dinner are your priorities, stay overnight. If Hell Valley and Lake Toya are the main draw, compare the sightseeing stops on a day tour.",
    [
      [
        "Getting from the station",
        "JR Noboribetsu Station is about eight kilometres from the hot spring town. Match the connecting bus to your train and check the return before setting off for Jigokudani.",
        "https://noboribetsu-spa.jp/en/access/",
        "Noboribetsu transport guide"
      ],
      [
        "One night at Dai-ichi Takimotokan",
        "Compare the room-only and meal plans for your dates. Ask about the latest dinner arrival and luggage storage so a walk through Hell Valley fits around check-in.",
        "",
        "",
        "trip-com-hotel-842622"
      ],
      [
        "Returning to Sapporo the same day",
        "Check how much time the itinerary leaves at each stop. A photo stop in the valley may leave little time for a bath. Confirm admission and towel arrangements separately.",
        "",
        "",
        "viator-noboribetsu-lake-toya-nature--japan-noboribetsu-jigokudani"
      ],
      [
        "Driving from New Chitose",
        "An airport rental makes sense if you are combining several overnight stops. Compare pickup hours, winter equipment and parking at your inn. Leave room for weather delays before a return flight.",
        "",
        "",
        "trip-com-car-rental-new-chitose-airport--japan-noboribetsu-jigokudani"
      ],
      [
        "A slower overnight itinerary",
        "Leave your bag at the inn if storage is available and walk to the valley while there is daylight. Check the posted path conditions before choosing a longer route. Keep the evening for dinner and a bath. The next morning, choose your bus around the train you want to catch."
      ],
      [
        "Compare prices for the same party",
        "Enter the actual number of adults and children before comparing room plans. Check whether the displayed price covers one person or the entire room and which meals each guest receives. If you want a private bath, confirm whether it is in the room or needs a separate reservation at the property."
      ]
    ]
  ],
  [
    "new-york-harbor",
    "brooklyn-waterfront-where-to-stay",
    "Brooklyn waterfront hotels and tours",
    "Plan a New York stay near Brooklyn Bridge Park. Compare a DUMBO walk with a Brooklyn Navy Yard tour and find the ferry stop for Pier 1.",
    "Brooklyn, New York",
    "For a first evening with Manhattan views, head to Brooklyn Bridge Park. For a closer look at the working waterfront in the camera view, choose a Navy Yard visit. The two outings have different entrances and access rules.",
    [
      [
        "Which ferry stop serves Pier 1?",
        "Look for DUMBO/Fulton Ferry on the route map. A map search for Brooklyn Bridge Park can also send you to Pier 6 at Atlantic Avenue. For a short sunset visit, start at Pier 1 and decide how far to walk once you see the light.",
        "https://brooklynbridgepark.org/places-to-see/pier-1/",
        "Find Pier 1 and ferry routes"
      ],
      [
        "Is a waterfront room worth it?",
        "Consider 1 Hotel Brooklyn Bridge if you want to walk back after sunset or return to the park before breakfast. Compare the exact room view with the price of a standard room. If you plan to spend all day out, the public waterfront may give you the view you came for.",
        "",
        "",
        "trip-com-hotel-7618961"
      ],
      [
        "Walk the bridge or meet in DUMBO?",
        "For a guided crossing, check which side of the East River the tour starts on. A walk that ends in Brooklyn works well before dinner in DUMBO. Leave luggage at your hotel and check whether the route uses stairs.",
        "https://brooklynbridgepark.org/plan-your-visit/maps-and-directions/",
        "Park map and directions",
        "viator-brooklyn-bridge-dumbo-walk"
      ],
      [
        "Explore at your own pace",
        "If you prefer an audio tour, filter the New York listings by neighbourhood and language. Check the start point, download instructions and any separate admission before choosing a route.",
        "",
        "",
        "wegotrip-new-york-audio-tours"
      ],
      [
        "Can you walk into the Navy Yard?",
        "Access to the industrial campus is restricted. Buildings 77 and 92 have public areas, but the skyline camera location is not a visitor entrance. For a tour, use the gate on your confirmation and check identification requirements.",
        "https://www.brooklynnavyyard.org/directions-map/",
        "Check Navy Yard access",
        "viator-brooklyn-navy-yard-highlights"
      ],
      [
        "A skyline view from the water",
        "If several people are travelling together, compare the total charter price with the cost of individual sightseeing tickets. Confirm the departure marina, passenger limit and weather policy. A Brooklyn waterfront hotel may still be a subway ride from the boat.",
        "",
        "",
        "viator-brooklyn-private-sailing"
      ],
      [
        "From the airport to Brooklyn",
        "Enter your arrival airport and the full Brooklyn hotel address before comparing transfers. A Manhattan quote can be misleading for a DUMBO stay. Check the luggage allowance, tolls and waiting time, especially if your group is arriving on different flights.",
        "",
        "",
        "viator-new-york-airport-transfers"
      ],
      [
        "Visit the islands or see them from a boat?",
        "Choose an island visit if you want to walk around Liberty Island or explore the Ellis Island museum. Compare the official ferry ticket with the guided option. Check where the guide joins you, whether ferry tickets are included and what access you get. A sightseeing cruise can pass the statue without landing.",
        "https://www.nps.gov/stli/planyourvisit/index.htm",
        "National Park Service visitor information",
        "viator-liberty-ellis-guided"
      ]
    ]
  ],
  [
    "japan-sapporo-station",
    "new-chitose-airport-to-sapporo",
    "New Chitose Airport to Sapporo by train",
    "Compare the airport train and a private transfer to Sapporo, check reserved seating and decide whether to stay by JR Sapporo Station.",
    "Sapporo, Japan",
    "Take the airport train if your hotel is close to JR Sapporo Station and you can manage your bags. For a group with skis or a late arrival, compare the full cost of reaching the hotel door before choosing.",
    [
      [
        "What train ticket do you need?",
        "Search from New Chitose Airport to Sapporo for your arrival date. Allow time to collect bags before choosing a departure. JR Hokkaido requires a reserved seat ticket for the reserved section. Check whether your fare includes that seat before boarding.",
        "https://www.jrhokkaido.co.jp/global/english/travel/airport.html",
        "Check JR Hokkaido train options",
        "trip-com-train-new-chitose-airport-to-sapporo-hokkaido--japan-sapporo-station"
      ],
      [
        "When does a private transfer make sense?",
        "Add up rail fares for the whole group and any onward taxi. Compare that with a vehicle quote that includes your terminal and hotel address. Give the operator the length of ski bags and confirm how long a driver waits if the flight is delayed.",
        "",
        "",
        "viator-sapporo-cts-airport-transfer--japan-sapporo-station"
      ],
      [
        "Should you sleep near the station?",
        "JR Tower Hotel Nikko Sapporo is a useful option for an early rail departure. Compare its rate with a room near your evening plans, including the cost of returning to the station. Ask the hotel for the easiest entrance with luggage.",
        "",
        "",
        "trip-com-hotel-705159"
      ],
      [
        "What if the flight arrives late?",
        "Check the last usable train before paying for a nonrefundable room. Work backwards from your hotel’s latest check-in and leave time for the final walk. If the connection is tight, get written confirmation of late arrival arrangements."
      ],
      [
        "Planning dinner after the train ride",
        "For an evening food walk, compare the meeting point with your hotel on a map. Allow time to leave bags and find the right exit. If your flight lands late in the day, book for the second evening and check dietary requests before paying.",
        "",
        "",
        "viator-sapporo-night-food-walk--japan-sapporo-station"
      ],
      [
        "Back to New Chitose for your flight",
        "A shared airport transfer can save a trip across town with luggage. Confirm your hotel falls in the collection area and check the earliest pickup, possible stops and terminal drop-off. This option runs from the city to the airport.",
        "",
        "",
        "viator-sapporo-shared-airport-departure--japan-sapporo-station"
      ]
    ]
  ],
  [
    "switzerland-bern-casino",
    "bern-old-town-day-trip-or-overnight",
    "Bern Old Town day trip or overnight stay",
    "Plan a Bern Old Town walk from the station, compare a guided tour with an overnight stay and check what the Bern-Ticket covers.",
    "Bern, Switzerland",
    "Choose a day trip for a walk from the station to the clock tower and cathedral. Stay overnight if you want an unhurried evening in the Old Town and a second chance to see the rooftops in clearer weather.",
    [
      [
        "A short walk from Bern station",
        "Follow the Old Town streets towards the Zytglogge, then continue towards the cathedral. If you have a train to catch, set a turnaround time at the clock tower. Seeing the clock from the street and going inside are separate plans.",
        "https://bern.com/en/explore/tourist-attractions/attractions/zytglogge-clock-tower",
        "Check clock tower visits"
      ],
      [
        "When is a guide useful?",
        "Choose a guided walk if you want the stories behind the fountains and arcades. Check the tour language, end point and whether any interiors are included. If your train arrives shortly before the start, allow time to find the meeting point.",
        "https://bern.com/en/news/stories-and-recommendations/bern-walking-tour",
        "Explore a self-guided route",
        "viator-bern-unesco-walk"
      ],
      [
        "What does the Bern-Ticket cover?",
        "Eligible overnight guests in the municipality receive local travel in Libero zones 100 and 101. The booking confirmation covers the local journey to the accommodation on arrival. Ask your host for the activation code. Buy the intercity journey to Bern separately.",
        "https://bern.com/en/inform/bern-ticket/bern-ticket-for-overnight-guests",
        "Check guest ticket rules"
      ],
      [
        "Where to stay for one night",
        "Compare Best Western Plus Hotel Bern with a station-area room for the same dates. Ask whether you can leave bags before check-in and after checkout. That can give you a second morning in the Old Town without carrying luggage.",
        "",
        "",
        "trip-com-hotel-2134821"
      ]
    ]
  ],
  [
    "nz-greymouth",
    "greymouth-to-christchurch-tranzalpine",
    "Greymouth to Christchurch by TranzAlpine",
    "Plan an eastbound TranzAlpine trip from Greymouth. Find the station check-in desk, compare an overnight stay and fit in a West Coast outing.",
    "Greymouth, New Zealand",
    "Confirm the eastbound train on your date before booking a West Coast hotel. If you want to visit the Pancake Rocks too, put that outing on the previous day so a late return cannot cost you the train.",
    [
      [
        "Which direction should you book?",
        "Choose Greymouth as the origin and Christchurch as the destination. Check the travel date, seating category and change terms together. If you need a rental car in Christchurch, confirm collection hours against the train arrival time.",
        "",
        "",
        "viator-greymouth-tranzalpine"
      ],
      [
        "Where do you check in?",
        "Go to the i-SITE inside Greymouth Railway Station at 164 Mackay Street. Collect your boarding pass and luggage labels, then leave labelled bags at the counter. Keep medication, a warm layer and your camera with you. Follow the check-in time on your confirmation.",
        "https://www.greatjourneysnz.com/destinations/greymouth/greymouth-railway-station/",
        "Check station and luggage instructions"
      ],
      [
        "Is it worth staying the night?",
        "An overnight stay gives you more room for delays if you are coming from the glaciers. Compare Copthorne Hotel Greymouth with your other options by asking about bag storage and the route to the station. If returning a car, check the drop-off address first.",
        "",
        "",
        "trip-com-hotel-1372665"
      ],
      [
        "Can you fit in Punakaiki?",
        "For a two-night visit, use the middle day for the Pancake Rocks. With one night, check your arrival against the tour pickup before paying. If the only available tour is on train day, compare its promised return with station check-in, not the departure time.",
        "",
        "",
        "viator-greymouth-punakaiki"
      ]
    ]
  ],
  [
    "wanaka-roys-peak-town-view",
    "wanaka-roys-peak-or-mou-waho",
    "Roys Peak or Mou Waho Island? A Wānaka day trip guide",
    "Compare the Roys Peak hike with a Mou Waho Island water taxi from Wānaka. Check trail closures, departure points and how to plan around the weather.",
    "Wānaka, New Zealand",
    "Choose Roys Peak for a long climb with a view back over town. Choose Mou Waho for a boat crossing and time to explore an island. If you have just one day, pick one before you reserve transport.",
    [
      [
        "Can you hike Roys Peak on your dates?",
        "The Department of Conservation lists a 16 km return walk. The track closes for lambing from 1 October through 10 November each year. Check the latest alerts before making plans, especially for snow or ice on the upper track.",
        "https://www.doc.govt.nz/parks-and-recreation/places-to-go/otago/places/wanaka-area/things-to-do/roys-peak-track/",
        "Check track alerts and access"
      ],
      [
        "Where does the walk start?",
        "Arrange a drop-off at Roys Peak car park on Wānaka–Mount Aspiring Road. If you drive, allow time for a full car park. Agree on a return pickup before leaving town and give yourself time for the descent."
      ],
      [
        "What does the water taxi include?",
        "The Mou Waho water taxi leaves from Wānaka Marina. Check the meeting point on your voucher and how much time you get ashore. For an independent visit, ask about the walk from the landing to the island lake before booking.",
        "https://wanaka.co.nz/listing/wanaka-water-taxi/27381/",
        "Read the local water taxi guide",
        "viator-wanaka-mou-waho-water-taxi--wanaka-roys-peak-town-view"
      ],
      [
        "Can you fit Mou Waho in before a coach departure?",
        "Allow about three hours round trip for Wānaka Water Taxi’s regular Mou Waho outing. Its early Island Express is a shorter option. Compare the expected return time for your specific sailing with your coach departure, including time to collect luggage and reach the stop. If the connection is tight, choose an earlier sailing or visit the day before."
      ],
      [
        "What if the summit is in cloud?",
        "Check the time on the Roys Peak image. Low cloud can hide the view while the waterfront stays clear. Before switching to a boat trip, confirm the sailing with the operator. If both options are uncertain, keep the morning free for a lakeside walk in town."
      ],
      [
        "A shorter trip to Ruby Island",
        "If you have about an hour for a cruise and a short island walk, check the Ruby Island departure from Wānaka. Check walking surfaces and boarding with the operator if anyone in your group needs step-free access.",
        "",
        "",
        "viator-wanaka-ruby-island-cruise"
      ],
      [
        "Cruise and walk on Stevensons Island",
        "Choose this outing if you want a guided walk as part of the cruise. Check the walking requirements and the scheduled return before making onward plans.",
        "",
        "",
        "viator-wanaka-stevensons-island-cruise"
      ],
      [
        "See the lake from a kayak",
        "Choose the half-day paddle if you want to spend the morning on the water. Check the meeting point, what to bring and the weather policy with the provider.",
        "",
        "",
        "viator-lake-wanaka-half-day-kayak"
      ],
      [
        "Fly from Wānaka to Milford Sound",
        "Choose this flight and cruise if you want to include Milford Sound in your Wānaka trip. Confirm the airport meeting point, leave room in your itinerary for weather changes, and check what happens if the flight is cancelled.",
        "",
        "",
        "viator-wanaka-milford-sound-flight-cruise"
      ],
      [
        "Cycle the Lake Dunstan Trail from Wānaka",
        "Choose this option for a cycling day outside Wānaka. Check the bike type, where the shuttle drops you off and collects you, and how much time you have to finish the ride.",
        "",
        "",
        "viator-wanaka-lake-dunstan-bike-shuttle"
      ],
      [
        "Take a guided walk toward Rob Roy Glacier",
        "If you want a guided walking day beyond the lakefront, check the Rob Roy Glacier option. Confirm pickup from your Wānaka accommodation, the walking requirements, and whether current track conditions affect the itinerary.",
        "",
        "",
        "viator-wanaka-rob-roy-guided-walk"
      ],
      [
        "Paddle the Matukituki River",
        "The packrafting trip takes you into the Matukituki Valley. Check what experience the guide expects, what equipment is included, and how river conditions could change the outing.",
        "",
        "",
        "viator-wanaka-matukituki-packraft"
      ],
      [
        "Arriving through Queenstown Airport?",
        "Compare terminal shuttles and private pickup before you reserve a lake outing. If both are on your arrival day, leave time to check in or store your bags first.",
        "/discover/queenstown-airport-to-wanaka/",
        "Plan your transfer to Wānaka"
      ],
      [
        "Driving to the walks and the marina",
        "Compare a rental from Queenstown Airport if you want to reach Roys Peak trailhead and explore beyond town. For Mou Waho, check the operator’s meeting point and allow time to park before your sailing. Compare the total rental cost with the airport shuttle and separate rides.",
        "",
        "",
        "economybookings-queenstown-airport-car-rental"
      ],
      [
        "Stay by the lake",
        "Consider Edgewater Hotel if you want to spend time on the lakefront. Check the distance to the marina if you are booking a morning boat trip.",
        "",
        "",
        "trip-com-hotel-2198195"
      ],
      [
        "Stay in central Wānaka",
        "Compare Wanaka Hotel if you want to be close to shops and dinner. Arrange your ride to the Roys Peak trailhead separately.",
        "",
        "",
        "trip-com-hotel-742932"
      ]
    ]
  ],
  [
    "wanaka-roys-peak-town-view",
    "queenstown-airport-to-wanaka",
    "Queenstown Airport to Wānaka",
    "Compare the Queenstown Airport shuttle, a coach from town and a private transfer to Wānaka. Check pickup points, luggage and the return trip.",
    "Wānaka, New Zealand",
    "Start with SkyDrive if its departure suits your flight and your accommodation is near a Wānaka stop. For door-to-door service, compare a private transfer for your group. Allow time to collect your bags before the scheduled pickup.",
    [
      [
        "Take the shuttle from the terminal",
        "SkyDrive picks up outside Queenstown Airport on Sir Henry Wigley Drive. It lists two stops in Wānaka, at the lakefront on Ardmore Street and the Medical Centre. Select your exact stop and check the walk to your accommodation before booking. Add sports equipment or extra bags when you reserve.",
        "https://www.skydrive.co.nz/queenstown/",
        "Check airport shuttle departures"
      ],
      [
        "Arrange a private pickup at the airport",
        "This option starts at Queenstown Airport and takes you to your Wānaka address. Compare the full cost for your group with the combined shuttle fares. Confirm the meeting point, flight-delay policy and space for your bags or skis.",
        "",
        "",
        "viator-queenstown-airport-to-wanaka"
      ],
      [
        "Rent a car at Queenstown Airport",
        "For a self-drive trip, check the airport pickup instructions before booking. Compare the full rental price, cover and deposit, then confirm luggage space and where you will return the car.",
        "",
        "",
        "economybookings-queenstown-airport-car-rental"
      ],
      [
        "Catch the coach from central Queenstown",
        "If you are spending time in Queenstown first, InterCity lists a town departure from Athol Street and a Wānaka arrival at the lakefront Log Cabin. Check your booked pickup stop and make a separate plan to reach it from the terminal if you are coming straight from a flight.",
        "https://www.intercity.co.nz/south-island-buses/bus-queenstown-to-wanaka",
        "Check the coach from Queenstown"
      ],
      [
        "Book the return to Queenstown Airport",
        "For an early flight, work backwards from your airline’s check-in time. This return transfer picks up at your Wānaka accommodation. Confirm the airport drop-off, pickup time and whether your luggage fits the vehicle you selected.",
        "",
        "",
        "viator-wanaka-to-queenstown-airport"
      ],
      [
        "Choose an outing after you arrive",
        "The guided 4WD trip starts at the Wānaka visitor centre and returns to the same spot. Confirm the meeting point, boarding and cancellation terms when you choose a time. For a lake day, compare the Roys Peak walk and Mou Waho water taxi before fitting either into your onward travel.",
        "/discover/wanaka-roys-peak-or-mou-waho/",
        "Compare the hike and island trip",
        "viator-wanaka-highlights-farm-4wd"
      ],
      [
        "Stay by the lake or in town?",
        "Compare Edgewater Hotel if you want a lakefront stay and check whether you need a ride from the shuttle stop. For an evening in town, compare the walk from Wanaka Hotel to dinner and your next departure.",
        "",
        "",
        "trip-com-hotel-2198195"
      ],
      [
        "A central base on Ardmore Street",
        "If you choose Wanaka Hotel, match the hotel address against your exact shuttle stop. Check after-hours arrival and where you can leave your bags.",
        "",
        "",
        "trip-com-hotel-742932"
      ]
    ]
  ],
  [
    "levi-ski-resort",
    "where-to-stay-in-levi-without-a-car",
    "Where to stay in Levi without a car",
    "Compare three Levi village hotels, plan the transfer from Kittilä Airport and check ski bus stops before booking a car-free trip to Finnish Lapland.",
    "Levi, Finland",
    "For a first trip without a car, start with Levi village. Pick a hotel by the journey you will make every day. A short walk to a ski bus, a restaurant or a pool can matter more than the distance from the airport.",
    [
      [
        "How do you get from Kittilä Airport to Levi?",
        "Look up the airport bus for your arrival date. Match the stop to your hotel entrance and check the walk with luggage. For late arrivals, confirm the last departure and hotel check-in before reserving a room.",
        "https://www.levi.fi/en/info/general/arrival-at-levi/",
        "Check airport connections"
      ],
      [
        "For time off the slopes",
        "Levi Hotel Spa is worth comparing if part of your group wants to swim while others ski. Check whether pool admission is included for each guest and whether the facilities are open on your dates.",
        "https://www.levi.fi/en/services/levi-hotel-spa/",
        "See the spa facilities",
        "trip-com-hotel-2164910"
      ],
      [
        "For a central village base",
        "Break Sokos Hotel Levi puts you in the village centre. If you plan to rent skis, map the route between the hotel, equipment pickup and the slopes. Ask where you can store gear overnight.",
        "https://www.levi.fi/en/services/break-sokos-hotel-levi/",
        "See the hotel location",
        "trip-com-hotel-2156632"
      ],
      [
        "For a group sharing rooms",
        "At Hotel Hullu Poro, compare the room layouts for your group. Check bed arrangements, breakfast and cancellation terms against the same dates at the other hotels before comparing total cost.",
        "https://www.levi.fi/en/services/hotel-hullu-poro/",
        "Compare room options",
        "trip-com-hotel-2145630"
      ],
      [
        "Will the ski bus cover your day?",
        "Use the Zero Point building at the Front Slopes as a reference on the ski bus map. Check the route back from your last lift and whether a ticket is included. Outside ski season, confirm local transport separately.",
        "https://www.levi.fi/en/ski/levi-ski-resort-services/ski-bus/",
        "Check seasonal bus routes"
      ],
      [
        "Evening plans without a car",
        "For a northern lights outing, compare the meeting point with your hotel entrance on a map. Ask where the guide will drop you after the last bus and whether the outing runs under cloud cover. A sighting is never guaranteed.",
        "",
        "",
        "viator-levi-aurora-photo"
      ],
      [
        "A day away from the lifts",
        "If you want to try snowshoeing and visit a reindeer farm in one day, check whether transport from the village is included. Confirm footwear sizes, walking distance and minimum ages before choosing a departure for the whole family.",
        "",
        "",
        "viator-levi-snowshoe-reindeer"
      ],
      [
        "Try driving a husky sled",
        "The 5 km outing gives participants a chance to drive after instruction. Confirm who is allowed to drive, how the operator pairs passengers and drivers, and where the group meets on your date. Allow time to get back to the village after the ride.",
        "https://www.levi.fi/en/news-and-stories/what-to-do-in-levi-in-winter-best-activities-in-levi-finland/",
        "See winter activities in Levi",
        "viator-levi-husky-self-drive-five-km"
      ],
      [
        "Choose the length of a husky farm visit",
        "Compare the 2 km and 5 km ride options with the farm visit included. Check the ride length on your selected ticket, time outdoors, any minimum age, and whether pickup is offered at your hotel or at a shared stop.",
        "",
        "",
        "viator-levi-husky-farm-ride"
      ]
    ]
  ],
  [
    "finland-yllas",
    "where-to-stay-in-yllas",
    "Where to stay in Ylläs without a car",
    "Compare three Ylläs hotels, the Ylläsjärvi gondola and Äkäslompolo village. Check the ski bus and winter tour meeting points before booking.",
    "Ylläs, Finnish Lapland",
    "Choose Ylläsjärvi for easy access to the south gondola or Äkäslompolo for a village base on the north side. Compare the route from your hotel to your first lift, trail or tour meeting point. The villages sit on different sides of the fell.",
    [
      [
        "Stay by the south gondola",
        "Lapland Hotels Saaga is on the Ylläsjärvi side by the ski area. Compare hotel rooms and apartments by their location and check where you pick up rentals. If your group will spend evenings in the village, check the last bus back to your building.",
        "https://yllas.fi/en/accommodation/lapland-hotels-saaga/",
        "See the Saaga location",
        "trip-com-hotel-5931460"
      ],
      [
        "Base yourself in Äkäslompolo",
        "Lapland Hotels Äkäshotelli is a village option on the north side. Map the walk between your room, dinner and the bus before you choose a room or apartment. If you want to start at the south gondola, allow time for the ride around the fell.",
        "https://yllas.fi/en/accommodation/lapland-hotels-akashotelli/",
        "See the Äkäshotelli location",
        "trip-com-hotel-4424839"
      ],
      [
        "Compare another north-side stay",
        "Lapland Hotels Ylläskaltio is also in Äkäslompolo. Compare the actual room layout and meals with Äkäshotelli for the same dates. Find the nearest winter bus stop and check the walk with ski gear before choosing.",
        "https://yllas.fi/en/accommodation/lapland-hotels-yllaskaltio/",
        "See the Ylläskaltio location",
        "trip-com-hotel-2150123"
      ],
      [
        "Plan your arrival and ski bus",
        "Look up the connection from Kittilä Airport or Kolari station for your arrival day. Search by your hotel’s village name. Check the winter Ski Bus schedule separately if you want to ski on both sides and confirm a return trip before setting out.",
        "https://yllas.fi/en/info/getting-around-in-yllas/",
        "Check transport between the villages"
      ],
      [
        "Snowshoe from Äkäslompolo",
        "For a guided trip to Kesänki Fell, confirm where to meet in Äkäslompolo and which equipment is included. If you stay on the south side, check travel time to the meeting point and the ride back after the walk.",
        "https://yllas.fi/en/experience/snowshoeing-adventure-to-kesanki-fell/",
        "See the Kesänki route",
        "viator-yllas-kesanki-snowshoe"
      ],
      [
        "Plan a snowmobile and ice-fishing outing",
        "Check where the operator meets near Ylläsjärvi before booking. Allow time to get there from Äkäslompolo, and verify the driver requirements and what winter gear is included.",
        "",
        "",
        "viator-yllas-snowmobile-ice-fishing"
      ],
      [
        "Leave time for an aurora evening",
        "Compare the pickup area and return time before booking a photography outing. Ask about the policy for cloudy nights and whether the guide lends a tripod or warm clothing. A sighting depends on the sky and aurora activity.",
        "https://yllas.fi/en/activity/northern-lights/",
        "Read the local aurora guide",
        "viator-yllas-northern-lights"
      ]
    ]
  ],
  [
    "thailand-koh-samui-crystal-bay",
    "bangkok-to-koh-samui",
    "Bangkok to Koh Samui by bus, ferry or flight",
    "Compare a Bangkok to Koh Samui bus and ferry ticket, a sleeper train via Surat Thani, and a direct flight. Check the arrival pier before booking your hotel.",
    "Bangkok and Koh Samui, Thailand",
    "Start with the time your hotel can receive you. Work back from its address to the island pier or airport, then choose the Bangkok departure that leaves room for that final ride. An overnight bus can save a hotel night, but an early ferry arrival may leave you with bags before check-in.",
    [
      [
        "When does a through bus and ferry ticket make sense?",
        "A combined ticket simplifies the handoff from road to ferry. Check the exact Bangkok boarding point, which transfers are included and where the ticket ends on Samui. If two listings both say “Koh Samui,” compare the arrival pier and any hotel drop-off before comparing the price.",
        "https://www.visitsamui.org/how-to-get-there",
        "Samui transport overview"
      ],
      [
        "Taking the sleeper train via Surat Thani",
        "Check that the onward ticket starts at Surat Thani railway station and includes the ride to the pier as well as the ferry. If you are booking train and ferry legs separately, leave room for a late train and know which later sailing you could take.",
        "https://www.visitsamui.org/how-to-get-there",
        "See the train and ferry connection"
      ],
      [
        "Flying to the island or the mainland?",
        "A ticket to Koh Samui airport (USM) lands on the island. A ticket to Surat Thani (URT) still leaves a transfer and ferry. Compare both using the total time and cost to your hotel. If you land on the mainland late in the day, check whether there is still an onward connection on your date.",
        "https://www.visitsamui.org/how-to-get-there",
        "Compare airport and ferry arrivals"
      ],
      [
        "Check the pier against your hotel address",
        "Seatran lists Nathon for its Samui crossing from Donsak. Other tickets may use different piers. Give your hotel the pier name and arrival time when arranging pickup. For a stay at Silver Beach, plot the drive to your property before choosing the arrival port.",
        "https://seatranferry.com/booking/trip_list",
        "Check Seatran’s route"
      ],
      [
        "Plan for early arrivals and the return trip",
        "For an overnight journey, ask the hotel about storing bags before the room is ready. Save the check-in deadline for the return ferry and give yourself time to reach the correct pier. If you are catching a separate flight in Bangkok, leave a buffer between tickets."
      ]
    ]
  ]
];
// Editorial shortcuts reuse only the current, place-specific offers already cleared for this page.
const tripChoices={
  "kyoto-fushimi-inari": [
    "Compare the hotel-to-shrine route and check-in hours before choosing your Kyoto base.",
    [
      "trip-com-hotel-14183577",
      "Ariston Hotel Kyoto Jujo rates"
    ],
    [
      "trip-com-hotel-15790719--kyoto-fushimi-inari",
      "Hotel Resol Kawaramachi Sanjo rates"
    ],
    [
      "trip-com-hotel-80954893--kyoto-fushimi-inari",
      "NOHGA Hotel Kiyomizu Kyoto rates"
    ]
  ],
  "thailand-phuket-karon": [
    "Confirm the meeting point at the airport and whether your Karon hotel is covered for pickup or drop-off.",
    [
      "viator-phuket-airport-to-karon",
      "Private airport ride to Karon"
    ],
    [
      "viator-phuket-karon-old-town-half-day",
      "Half-day Phuket city tour"
    ],
    [
      "viator-phuket-public",
      "Explore Phuket tours"
    ]
  ],
  "japan-noboribetsu-jigokudani": [
    "Staying overnight? Check the last dinner seating before choosing your arrival time. For a day trip, confirm the departure point in Sapporo.",
    [
      "trip-com-hotel-842622",
      "Dai-ichi Takimotokan rates"
    ],
    [
      "viator-noboribetsu-lake-toya-nature--japan-noboribetsu-jigokudani",
      "Lake Toya day tour from Sapporo"
    ],
    [
      "trip-com-car-rental-new-chitose-airport--japan-noboribetsu-jigokudani",
      "New Chitose car rental"
    ]
  ],
  "japan-sapporo-station": [
    "For a late arrival, compare the last train with a transfer that allows for baggage collection. Check the hotel’s latest check-in time.",
    [
      "trip-com-train-new-chitose-airport-to-sapporo-hokkaido--japan-sapporo-station",
      "Airport train to Sapporo"
    ],
    [
      "viator-sapporo-cts-airport-transfer--japan-sapporo-station",
      "Private airport transfer"
    ],
    [
      "trip-com-hotel-705159",
      "JR Tower Hotel Nikko rates"
    ]
  ],
  "switzerland-bern-casino": [
    "Compare the end of the walk with your return train. If staying overnight, ask the hotel about luggage storage before check-in.",
    [
      "viator-bern-unesco-walk",
      "Old Town walking tour"
    ],
    [
      "trip-com-hotel-2134821",
      "Best Western Plus Hotel Bern rates"
    ]
  ],
  "nz-greymouth": [
    "Check that the train starts in Greymouth. If adding a Punakaiki tour, confirm the return time before buying a same-day rail ticket.",
    [
      "viator-greymouth-tranzalpine",
      "Train to Christchurch"
    ],
    [
      "trip-com-hotel-1372665",
      "Copthorne Greymouth rates"
    ],
    [
      "viator-greymouth-punakaiki",
      "Punakaiki tour"
    ]
  ],
  "us-smokies-newfound-gap": [
    "If the overlook is your priority, look for Newfound Gap by name in the itinerary. Check the pickup point and cancellation deadline.",
    [
      "viator-great-smoky-mountains-public--us-smokies-newfound-gap",
      "Explore Gatlinburg tours"
    ]
  ],
  "singapore-woodlands-causeway": [
    "Allow time for both checkpoints. Compare last entry times and ticket change rules before booking a same-day visit.",
    [
      "klook-singapore-woodlands-causeway",
      "Explore Singapore activities"
    ]
  ],
  "auckland-viaduct-harbour": [
    "Compare airport pickup times with hotel check-in and leave a buffer before a harbour departure.",
    [
      "trip-com-hotel-2565038",
      "Sebel room rates"
    ],
    [
      "kiwitaxi-auckland-airport-private-transfer",
      "Airport transfer prices"
    ],
    [
      "viator-auckland-activities-pilot",
      "Hobbiton and Waitomo dates"
    ]
  ],
  "nz-okahu-bay": [
    "For an early sailing, check the departure pier before choosing a waterfront hotel.",
    [
      "trip-com-hotel-2565038--nz-okahu-bay",
      "Sebel room rates"
    ],
    [
      "kiwitaxi-auckland-airport-private-transfer--nz-okahu-bay",
      "Airport transfers"
    ],
    [
      "viator-auckland-harbour-cruise--nz-okahu-bay",
      "Harbour cruise dates"
    ],
    [
      "viator-okahu-rangitoto-day-kayak",
      "Rangitoto kayak trip"
    ]
  ],
  "new-york-harbor": [
    "Check the hotel address against your airport drop-off. For island visits, confirm the departure point and landing access.",
    [
      "trip-com-hotel-7618961",
      "1 Hotel Brooklyn Bridge rates"
    ],
    [
      "viator-new-york-airport-transfers",
      "Airport transfers"
    ],
    [
      "viator-liberty-ellis-guided",
      "Liberty and Ellis Island tours"
    ],
    [
      "viator-brooklyn-bridge-dumbo-walk",
      "Brooklyn Bridge walking tour"
    ]
  ],
  "japan-nozawa-onsen": [
    "Compare the same nights and guest count at both properties. Check dinner inclusions and the latest arrival time.",
    [
      "trip-com-nozawa-grand-hotel",
      "Nozawa Grand Hotel rates"
    ],
    [
      "trip-com-hotel-5152314",
      "Kiriya Ryokan rates"
    ],
    [
      "viator-nozawa-onsen-winter-day-trip",
      "Snow monkey and temple trip"
    ]
  ],
  "japan-hakkoda-mountains": [
    "Compare one night in the mountains with a city stay plus return transport. Check which meals the room includes.",
    [
      "trip-com-hotel-1652546",
      "Sukayu Onsen rates"
    ],
    [
      "trip-com-hotel-1678795",
      "Hotel JAL City Aomori rates"
    ],
    [
      "viator-aomori-hakkoda-custom-selected",
      "Custom Aomori tour options"
    ]
  ],
  "japan-shinchitose2-stv-view": [
    "For Niseko, check the vehicle capacity with ski bags. For a late arrival, compare an overnight stop in Sapporo.",
    [
      "viator-chitose-niseko-private-transfer",
      "Private Niseko transfer"
    ],
    [
      "trip-com-train-new-chitose-airport-to-sapporo-hokkaido",
      "Sapporo train fares"
    ],
    [
      "trip-com-hotel-43251834--japan-shinchitose2-stv-view",
      "Yu Kiroro rates"
    ]
  ],
  "taitung-jinzun": [
    "For a coastal stay, arrange the last leg from the station. The four-day tour starts in Taipei.",
    [
      "trip-com-hotel-19832601",
      "Moonlit Seaview rates"
    ],
    [
      "viator-eastern-taiwan-private-tour",
      "Taipei departure dates"
    ],
    [
      "viator-taitung-paddleboard-from-hualien",
      "Paddleboarding from Hualien"
    ]
  ],
  "levi-ski-resort": [
    "Compare rooms for the same dates. For a sled outing, check its meeting point before you book.",
    [
      "trip-com-hotel-2145630",
      "Hotel Hullu Poro rates"
    ],
    [
      "trip-com-hotel-2164910",
      "Levi Hotel Spa rates"
    ],
    [
      "trip-com-hotel-2156632",
      "Break Sokos Hotel rates"
    ],
    [
      "viator-levi-husky-self-drive-five-km",
      "Self-drive husky sled dates"
    ]
  ],
  "finland-yllas": [
    "Choose a hotel by the side of the fell you plan to use most. Check the ski bus if your hotel and tour meet in different villages.",
    [
      "trip-com-hotel-5931460",
      "Saaga rates in Ylläsjärvi"
    ],
    [
      "trip-com-hotel-4424839",
      "Äkäshotelli rates in Äkäslompolo"
    ],
    [
      "trip-com-hotel-2150123",
      "Ylläskaltio rates in Äkäslompolo"
    ],
    [
      "viator-yllas-kesanki-snowshoe",
      "Kesänki snowshoe dates"
    ],
    [
      "viator-yllas-northern-lights",
      "Ylläs northern lights tour dates"
    ]
  ],
  "wanaka-roys-peak-town-view": [
    "Check where your transfer or boat leaves from, how much luggage you can bring and when you will get back.",
    [
      "viator-wanaka-mou-waho-water-taxi--wanaka-roys-peak-town-view",
      "Mou Waho water taxi dates"
    ],
    [
      "viator-wanaka-ruby-island-cruise",
      "Ruby Island cruise dates"
    ],
    [
      "viator-queenstown-airport-to-wanaka",
      "Queenstown Airport to Wānaka"
    ],
    [
      "economybookings-queenstown-airport-car-rental",
      "Queenstown Airport car rental"
    ],
    [
      "viator-wanaka-to-queenstown-airport",
      "Wānaka to Queenstown Airport"
    ],
    [
      "trip-com-hotel-2198195",
      "Edgewater Hotel rates"
    ],
    [
      "trip-com-hotel-742932",
      "Wanaka Hotel rates"
    ]
  ]
};
function tripShortcuts(key,offers,sections){
  const [tip,...choices]=tripChoices[key]||[];
  const links=choices.map(([id,label])=>{
    const offer=offers.find(o=>o.id===id&&o.placeId===key&&o.affiliate&&!o.sponsored);
    if(!offer)return "";
    if(sections){
      const index=sections.findIndex(row=>row[4]===id);
      if(index<0)return "";
      if(offer.intent!=="stay"&&key!=="wanaka-roys-peak-town-view")return '<a href="#'+(id==="viator-phuket-public"?"island-tours":"choice-"+index)+'">'+esc(label)+'</a>';
    }
    return '<a href="'+esc(safeHttpUrl(offer.url))+'" data-offer-id="'+esc(id)+'" target="_blank" rel="sponsored noopener noreferrer">'+esc(label)+' · '+esc(offer.provider)+' ↗</a>';
  }).filter(Boolean);
  if(!links.length)return "";
  if(sections)return '<nav aria-label="Hotel rates and trip options">'+links.join("")+'</nav><p>'+esc(tip)+'</p>';
  return '<aside class="ern-trip" aria-label="Check rates and dates"><strong>Check rates and dates</strong><p>'+esc(tip)+'</p><p class="ern-note">Affiliate links · ERN may earn a commission if you book.</p><div>'+links.join("")+'</div></aside>';
}
function guideLink(key){
  const nearby={
    "auckland-viaduct-harbour":"nz-okahu-bay",
    "nz-grey-lynn-skyline":"nz-okahu-bay",
    "japan-akaigawa-stv-view":"japan-shinchitose2-stv-view",
    "japan-ohdori4-stv-view":"japan-sapporo-station",
    "japan-okurayama-stadium":"japan-sapporo-station",
    "kyoto-hanamikoji":"kyoto-fushimi-inari",
    "kyoto-kiyomizuzaka":"kyoto-fushimi-inari",
    "thailand-koh-samui-lipa-noi-mandarin":"thailand-koh-samui-crystal-bay"
  };
  const place=nearby[key]||key;
  return decisionGuides.filter(([placeId])=>placeId===place)
    .map(([,slug,title])=>'<p><a href="/discover/'+slug+'/">'+esc(title)+' →</a></p>').join("");
}
const placeRows=[];
const urls=[];
const buildNow=new Date();
const activePartners=new Set(affiliatePartners.map(affiliatePartner).filter(Boolean).filter(p=>activeAffiliatePartner(p,{now:buildNow.getTime()})).map(p=>p.id));
const offerForPlace=id=>travelOffers.filter(o=>o?.placeId===id&&o?.verified===true&&safeHttpUrl(o.url)&&currentTravelOffer(o,{now:buildNow.getTime()})&&(!o.affiliate||activePartners.has(String(o.partnerId||""))));
const localForPlace=id=>localDirectory.filter(x=>x?.placeId===id&&currentLocalDirectoryEntry(x,{now:buildNow,maxAgeDays:90})&&safe(x.url));
const scheduledClosedSource=s=>{const a=sourceAvailabilityState(s,{now:buildNow});return a.restricted&&!a.open&&recencyState(s,{now:buildNow})==="CURRENT_CHECK"&&s.health==="HEALTHY"&&embedPlaybackProofCurrent(s,{now:buildNow})};
const placeIndexable=rows=>rows.some(s=>pageCurrentSource(s,buildNow))||rows.some(scheduledClosedSource);
const countryPlaceCounts=new Map();
for(const [,rows] of map){
  if(!placeIndexable(rows))continue;
  const representative=[...rows].sort((a,b)=>(b.quality||0)-(a.quality||0))[0];
  const country=String(representative?.country||"").trim();
  if(country)countryPlaceCounts.set(country,(countryPlaceCounts.get(country)||0)+1);
}
const countryHubEligible=country=>Boolean(country&&countryPlaceCounts.get(country)>=6);

for(const [id,items] of map){
  const currentItems=items.filter(s=>pageCurrentSource(s,buildNow));
  const imageOnly=currentItems.length>0&&currentItems.every(s=>s.truth==="LIVE_IMAGE");
  const scheduledClosedItems=items.filter(scheduledClosedSource);
  const pageViewSuffix=currentItems.length?(imageOnly?" Current Image":" Live Now"):scheduledClosedItems.length?" Scheduled Live Webcam":" Place Information";
  const waitingItems=items.filter(s=>!currentItems.includes(s)&&!scheduledClosedItems.includes(s));
  const indexable=currentItems.length>0||scheduledClosedItems.length>0;
  const preferred=[...(currentItems.length?currentItems:items)].sort((a,b)=>(b.quality||0)-(a.quality||0))[0];
  const title=preferred.title;
  const destinationName=seoName(preferred);
  const pageName=String(title||"").startsWith(destinationName+" — ")?destinationName+" "+String(title).slice((destinationName+" — ").length):destinationName;
  const aliases=[...(preferred.aliases||[]),...placeAliases(id)].filter((x,i,a)=>x&&a.indexOf(x)===i);
  const city=preferred.city||"";
  const state=preferred.state||"";
  const where=[city,state||preferred.region,preferred.country].filter(Boolean).join(", ");
  const story=(preferred.story||("Available Earth Right Now views for "+title)).slice(0,220);
  const leadSource=preferred&&currentItems.includes(preferred)?preferred:null;
  const aucklandCamera=id==="auckland-viaduct-harbour"&&leadSource?.truth==="LIVE_VIDEO"&&leadSource.playback==="EMBED";
  const exactPageName=leadSource?title:pageName;
  const heading=aucklandCamera?"Auckland Viaduct Harbour Live Webcam":exactPageName+(leadSource?(imageOnly?" — current image":" live now"):" — place information");
  const travelCopy={
    "japan-nozawa-onsen":["Nozawa Onsen Webcams","Check snow and visibility at Nozawa Onsen with official Yamabiko D, Paradise and Nagasaka resort webcams, plus the latest resort lift report."],
    "nz-okahu-bay":["Ōkahu Bay Webcam","Check Auckland’s Ōkahu Bay camera and compare harbour cruises, Rangitoto kayak trips and waterfront stays."],
    "japan-hakkoda-mountains":["Hakkoda Webcam","Check visibility in the Hakkoda Mountains and compare a mountain onsen stay with a hotel in Aomori."],
    "japan-noboribetsu-jigokudani":["Noboribetsu Webcam","Check Jigokudani camera status in Hokkaido, then compare a day trip from Sapporo with a night at an onsen hotel."],
    "nz-greymouth":["Greymouth Webcam","Check views in Greymouth, New Zealand, and plan a TranzAlpine train journey or a visit to Punakaiki."],
    "switzerland-bern-casino":["Bern Old Town Webcam","Check Bern’s Old Town camera status, then compare an overnight stay with a guided walk or day trip."],
    "nossob-kgalagadi":["Nossob Webcam","Check the SANParks still from Nossob Rest Camp in Kgalagadi. Compare the image timestamp before looking for wildlife."],
    "finland-himos":["Himos Ski Webcam","Compare Himos slope photographs in Finland. Check the capture time on each view and confirm lift hours before leaving."],
    "antarctica-davis-station":["Davis Station Webcam","See the Australian Antarctic Program’s Davis Station webcam image. Check the local timestamp and compare the latest still with the station time-lapse."],
    "us-smokies-newfound-gap":["Newfound Gap Webcam","Check the National Park Service camera looking south from Newfound Gap. Read the image time before judging visibility."],
    "us-acadia-jordan-pond":["Jordan Pond Webcam","Find the Jordan Pond House camera at Acadia National Park. Check the timestamp and daylight before looking for the lake and mountains."],
    "singapore-woodlands-causeway":["Woodlands Causeway Webcam","Check the Woodlands Causeway view towards Johor, compare the BKE direction on LTA and read the image timestamp before crossing."],
    "thailand-phuket-karon":["Karon Beach Webcam – Phuket","See Karon Beach from Marina Phuket Resort, check the camera status and compare airport bus and taxi options for your hotel."],
    "wanaka-roys-peak-town-view":["Roys Peak Webcam – Wānaka","Check the Roys Peak webcam overlooking Wānaka town in New Zealand. Look at the photo time before comparing lake visibility with conditions on the trail."],
    "south-korea-muju-deogyusan":["Muju Resort Webcam","Check Muju Deogyusan Resort webcam availability and confirm lift operations before planning a ski day in South Korea."],
    "mendoza-plaza-independencia":["Mendoza Plaza Independencia","See Plaza Independencia in Mendoza, Argentina. Check the image time and plan where to meet for a city walk or a tour pickup."],
    "panama-canal-cocoli-locks":["Cocolí Locks Webcam – Panama Canal","Check the Panama Canal Authority camera status for Cocolí Locks. Ship movements vary throughout the day, so check the image time before watching."],
    "japan-sapporo-station":["Sapporo Station Webcam","Check the camera status around Sapporo Station in Hokkaido. Confirm train times with the operator before setting out."],
    "new-york-harbor":["New York Harbor Webcam","Check the Manhattan skyline from New York Harbor and compare Brooklyn waterfront stays, walking tours and ferry plans."],
    "taitung-jinzun":["Jinzun Coast Webcam – Taitung","Check the official Jinzun camera in eastern Taiwan and compare Taitung city hotels with coastal stays before planning your trip."],
    "rio-copacabana":["Copacabana Beach Webcam – Rio","Check the Copacabana Beach camera status in Rio de Janeiro. Look for haze along the shore and check local beach flags before swimming."]
  }[id];
  const searchTitle=travelCopy?travelCopy[0]+(indexable?pageViewSuffix:" Status"):aucklandCamera?heading:exactPageName+pageViewSuffix;
  const desc=travelCopy?(indexable?travelCopy[1]:"No current view verified. "+travelCopy[1]):aucklandCamera
    ?"Watch the live webcam at Auckland Viaduct Harbour, New Zealand. See boats, ferries and waterfront activity, then find arrival and travel details."
    :currentItems.length
    ?(excerpt("See "+destinationName+" now with Earth Right Now. "+story))
    :scheduledClosedItems.length
      ?("ERN has a recently verified source for "+title+", but it is outside the provider's published live hours right now. Check the published schedule or return when the source is open.").slice(0,220)
      :("Explore "+destinationName+" with reviewed place information. ERN has no verified current view right now; check back after source review.").slice(0,220);
  const url=base+"places/"+encodeURIComponent(id)+"/";
  const lat=Number(preferred.lat),lon=Number(preferred.lon);
  const lastChecked=latestTimestamp(items);
  const visitorQuestion=visitorQuestionGuides[id];
  const viewingQuestion=viewingGuidanceData.questions?.[id];
  const editorialLastmod=visitorQuestion?"2026-12-31":viewingQuestion?viewingGuidanceData.questionsUpdatedOn:null;
  const tripQuestions=viewingGuidanceData.tripQuestions?.[id]||[];
  const lastmod=[lastChecked?.slice(0,10),editorialLastmod,tripQuestions.length?viewingGuidanceData.tripQuestionsUpdatedOn:null].filter(Boolean).sort().at(-1)||null;
  const placeData={
    "@type":"Place",
    "@id":url+"#place",
    "name":title,
    ...(title!==destinationName||aliases.length?{"alternateName":[destinationName,...aliases].filter((x,i,a)=>x&&x!==title&&a.indexOf(x)===i)}:{}),
    "description":desc,
    "url":url,
    "mainEntityOfPage":{"@id":url},
    "containedInPlace":{"@type":"Place","name":where||preferred.country||destinationName},
    ...(city||state||preferred.region||preferred.country?{"address":{"@type":"PostalAddress",...(city?{"addressLocality":city}:{}),...(state||preferred.region?{"addressRegion":state||preferred.region}:{}),...(preferred.country?{"addressCountry":preferred.country}:{})}}:{}),
    "additionalProperty":[
      {"@type":"PropertyValue","name":"ERN source status","value":currentItems.length?"Current verified view available":scheduledClosedItems.length?"Verified source outside published live hours":"Reference only / recheck due"},
      {"@type":"PropertyValue","name":"ERN source type","value":sourceKind(preferred)},
      {"@type":"PropertyValue","name":"ERN source provider","value":preferred.provider||"Provider"},
      {"@type":"PropertyValue","name":"ERN playback mode","value":playbackMode(preferred)},
      ...(lastChecked?[{"@type":"PropertyValue","name":"ERN last checked","value":lastChecked}]:[])
    ]
  };
  if(Number.isFinite(lat)&&Number.isFinite(lon))placeData.geo={"@type":"GeoCoordinates","latitude":lat,"longitude":lon};
  const graph={
    "@context":"https://schema.org",
    "@graph":[
      {"@type":"WebPage","@id":url,"url":url,"name":pageName+pageViewSuffix+" | Earth Right Now","description":desc,"isPartOf":{"@id":base+"#website"},"mainEntity":{"@id":url+"#place"},"about":{"@id":url+"#place"},"breadcrumb":{"@id":url+"#breadcrumb"},"citation":[...new Set(items.map(s=>safe(s.officialUrl||s.sourceUrl)).filter(Boolean))],...(lastmod?{"dateModified":lastmod}: {})},
      placeData,
      {"@type":"BreadcrumbList","@id":url+"#breadcrumb","itemListElement":[
        {"@type":"ListItem","position":1,"name":"Earth Right Now","item":base},
        {"@type":"ListItem","position":2,"name":"Places","item":base+"places/"},
        {"@type":"ListItem","position":3,"name":title,"item":url}
      ]}
    ]
  };

  const preferredCategories=new Set(preferred.categories||[]);
  const related=[...map.entries()]
    .filter(([otherId,rows])=>otherId!==id&&placeIndexable(rows))
    .map(([otherId,rows])=>{
      const rep=[...rows].sort((a,b)=>(b.quality||0)-(a.quality||0))[0];
      const overlap=(rep.categories||[]).filter(x=>preferredCategories.has(x)).length;
      const sameCountry=Boolean(preferred.country&&rep.country===preferred.country);
      const sameRegion=Boolean(preferred.region&&rep.region===preferred.region);
      const sameCity=Boolean(preferred.city&&rep.city===preferred.city);
      const score=(sameCountry?5:0)+(sameRegion?3:0)+(sameCity?5:0)+overlap*2+(rep.truth==="LIVE_VIDEO"?1:0);
      return{id:otherId,title:rep.title,country:rep.country||"",score};
    })
    .filter(x=>x.score>0)
    .sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title))
    .slice(0,6);
  if(related.length)graph["@graph"][0].relatedLink=related.map(x=>base+"places/"+encodeURIComponent(x.id)+"/");
  const relatedHtml=related.length
    ?'<h2 id="related-places">Explore related places</h2><p class="ern-note">Chosen by place/category similarity and current ERN availability — never by payment.</p><ul>'+related.map(x=>'<li><a href="'+base+'places/'+encodeURIComponent(x.id)+'/">'+esc(x.title)+'</a>'+(x.country?' — '+esc(x.country):'')+'</li>').join("")+'</ul>'
    :"";

  const cardFor=s=>{
    const externalCurrent=pageCurrentSource(s,buildNow)&&s.playback==="EXTERNAL";
    const externalImage=externalCurrent&&s.truth==="LIVE_IMAGE";
    const verifiedHandoff=externalCurrent&&s.verifiedSourceHandoff===true;
    const href=s.sourceLinkHold===true?null:safe((externalImage||verifiedHandoff)?(s.sourceUrl||s.officialUrl):(s.officialUrl||s.sourceUrl));
    const checked=date(s.lastSuccessfulCheck||s.checkedAt);
    const fresh=checked?' · '+(s.sourceLinkHold===true?"Last successful check":"ERN checked")+' <time datetime="'+esc(checked)+'">'+esc(checked.slice(0,10))+'</time>':" · verification time unavailable";
    const reviewDate=s.sourceLinkHold===true?date(s.checkedAt):null;
    const review=reviewDate&&reviewDate!==checked?' · Latest review <time datetime="'+esc(reviewDate)+'">'+esc(reviewDate.slice(0,10))+'</time>':"";
    const playbackChecked=s.playback==="EMBED"?date(s.playbackVerifiedAt):null;
    const playback=playbackChecked?' · Playback checked <time datetime="'+esc(playbackChecked)+'">'+esc(playbackChecked.slice(0,10))+'</time>':"";
    const mode=s.id==="taiwan-yehliu-live"&&!pageCurrentSource(s,buildNow)?"Playback unverified":s.playback==="EMBED"?"Playback: embedded in ERN":externalImage?"Playback: refreshed current image at source":externalCurrent?"Playback: live stream available at source":s.playback==="IMAGE_REFRESH"?"Playback: refreshed current image":"Playback: provider source";
    const holdReason=securityHolds.some(x=>x.id===s.id)?"security review":s.failureReason==="CAMERA_VIEW_LOCATION_RECONFIRMATION_REQUIRED"?"location review":s.failureReason==="PUBLIC_CAMERA_PLAYERS_PRIVATE_OR_UNAVAILABLE"?"public playback review":"source review";
    const link=s.id==="taiwan-yehliu-live"&&!pageCurrentSource(s,buildNow)&&s.health==="HEALTHY"&&!s.sourceLinkHold&&!securityHolds.some(h=>h.id===s.id)&&s.embedUrl==="https://www.youtube-nocookie.com/embed/ZjuY4qKaj40"?' · <a href="https://www.youtube.com/watch?v=ZjuY4qKaj40" rel="noopener noreferrer">Check the official Yehliu camera on YouTube</a>':s.sourceLinkHold===true?' · Provider link paused pending '+holdReason:href?' · <a '+(s.externalWindowRequired===true?'target="_blank" ':'')+'href="'+esc(href)+'" rel="noopener noreferrer">'+(externalImage?"Open current image source":externalCurrent?"Open live source":"Provider source")+'</a>':"";
    const availability=sourceAvailabilityState(s,{now:buildNow});
    const playbackFresh=embedPlaybackProofCurrent(s,{now:buildNow});
    const truth=s.health==="DEGRADED"&&s.failureReason==="STREAM_UNAVAILABLE"?"PLAYBACK FAILURE REPORTED":!playbackFresh&&s.playback==="EMBED"?"PLAYBACK RECHECK DUE":availability.restricted&&!availability.open?"OUTSIDE LIVE HOURS":currentWindowEyebrow(s,{now:buildNow});
    return '<li><strong>'+esc(s.title)+'</strong> — '+esc(truth)+' · Provider: '+esc(s.provider||"Provider")+' · Source type: '+esc(sourceKind(s))+' · '+esc(mode)+fresh+review+playback+link+'</li>';
  };
  const currentCards=currentItems.map(cardFor).join("");
  const waitingCards=waitingItems.map(cardFor).join("");
  const scheduledClosedCards=scheduledClosedItems.map(cardFor).join("");
  const currentSection=currentItems.length?'<h2>Current verified views</h2><ul>'+currentCards+'</ul>':"";
  const scheduledSection=scheduledClosedItems.length?'<h2>Outside published live hours</h2><p class="ern-note">These sources have current verification but are outside a provider-published live schedule right now. ERN keeps the source visible without calling it currently live.</p><ul>'+scheduledClosedCards+'</ul>':"";
  const waitingSection=waitingItems.length?'<h2>Sources awaiting recheck or recovery</h2><p class="ern-note">These provider sources remain in ERN\'s catalog, but current evidence is incomplete, stale, degraded or otherwise outside the active current-source gate. They are not presented as current until the relevant check recovers.</p><ul>'+waitingCards+'</ul>':"";
  const viewsHtml='<section id="earth-views" aria-label="Earth views">'+currentSection+scheduledSection+waitingSection+'</section>';
  const viewingSource=safeHttpUrl(preferred.sourceUrl||preferred.officialUrl);
  const guidanceHtml=Array.isArray(viewingGuidance[id])
    ? '<section aria-labelledby="viewing-guidance"><h2 id="viewing-guidance">'+esc(viewingQuestion||"What to look for and how to plan")+'</h2>'
      +viewingGuidance[id].map(text=>'<p>'+esc(text)+'</p>').join('')
      +(viewingQuestion&&viewingSource?'<p><a href="'+esc(viewingSource)+'" target="_blank" rel="noopener noreferrer">Open camera provider ↗</a></p>':'')
      +'</section>'
    : '';


  const visitorQuestionHtml=visitorQuestion
    ? '<section aria-labelledby="visitor-question"><h2 id="visitor-question">'+esc(visitorQuestion.question)
      +'</h2><p>'+esc(visitorQuestion.answer)+'</p><p>'+esc(visitorQuestion.tip)+'</p><ul>'
      +visitorQuestion.links.map(([label,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>').join('')
      +'</ul></section>'
    : "";
  const nozawaSnowGuide=id==="japan-nozawa-onsen"
    ? '<section aria-labelledby="nozawa-snow-conditions">'
      +'<h2 id="nozawa-snow-conditions">How to check snow conditions in Nozawa Onsen</h2>'
      +'<p>Open the <a href="https://en.nozawaski.com/the-mountain/moutain-info/livecams/" target="_blank" rel="noopener noreferrer">official Nozawa Onsen Ski Resort webcams</a> and compare an upper slope with the base area. The resort publishes refreshed still images. Check the time on each view separately in Japan Standard Time (JST).</p>'
      +'<ul><li><strong>Yamabiko D</strong> shows an upper-mountain run. Use it to judge whether cloud is obscuring the slope.</li>'
      +'<li><strong>Paradise</strong> gives you a second slope view if Yamabiko is in cloud.</li>'
      +'<li><strong>Nagasaka</strong> shows conditions lower down near the base, which can look quite different from the upper runs.</li></ul>'
      +'<p>Before heading out, read the resort’s <a href="https://en.nozawaski.com/the-mountain/moutain-info/slopes-lifts/" target="_blank" rel="noopener noreferrer">slope and lift status</a> for open runs and operating lifts. If a webcam is dark or fogged in, use the resort report for your decision and check the images again in daylight.</p></section>'
    : "";
  const crossingAdvice=id==="mendoza-plaza-independencia"?'<section><h2>Meeting a tour at Plaza Independencia?</h2><p>Ask for the street corner or a map pin before leaving your hotel. A camera view of the square may show a different entrance from the one your guide uses. For a winery excursion, confirm whether your ticket includes hotel pickup or requires you to meet the van in town.</p></section>':id==="singapore-woodlands-causeway"?'<section><h2>Which direction should I check?</h2><p>Leaving Singapore for Johor Bahru? Use the view towards Johor. For a trip into Singapore, compare the view towards the Bukit Timah Expressway (BKE) on <a href="https://onemotoring.lta.gov.sg/content/onemotoring/home/driving/traffic_information/traffic-cameras.html">LTA traffic cameras</a>. Check both timestamps before comparing the queues.</p><p>If you are travelling by bus, a clear road can still mean a wait inside the checkpoint or at the boarding bay. Leave time for the onward journey from Woodlands to your attraction.</p></section>':id==="us-smokies-newfound-gap"?'<section><h2>Stopping at Newfound Gap?</h2><p>If you plan to park for more than 15 minutes, check the <a href="https://www.nps.gov/grsm/planyourvisit/fees.htm">park parking tag requirements</a> before driving up. A tag does not reserve a space. If you plan a walk, count the whole time your vehicle will be parked, including photo stops.</p></section>':"";
  const offers=currentItems.length?offerForPlace(id):[];
  const locals=localForPlace(id);
  const stayOffer=offers.find(offer=>offer.intent==="stay");
  // Keep the first reviewed offer and the first stay visible. Fill remaining
  // slots with different trip-planning needs before showing repeated options.
  const planningGroup=offer=>["activities","culture","tickets"].includes(offer.intent)?"activities":offer.intent;
  const featuredOffers=new Set([offers[0],stayOffer].filter(Boolean));
  const featuredGroups=new Set([...featuredOffers].map(planningGroup));
  for(const offer of offers){
    if(featuredOffers.size>=3)break;
    const group=planningGroup(offer);
    if(featuredGroups.has(group))continue;
    featuredOffers.add(offer);
    featuredGroups.add(group);
  }
  for(const offer of offers){
    if(featuredOffers.size>=3)break;
    featuredOffers.add(offer);
  }
  const orderedOffers=[
    ...offers.filter(offer=>featuredOffers.has(offer)),
    ...offers.filter(offer=>!featuredOffers.has(offer))
  ];
  const planningShortcuts=new Map();
  const shortcutLabels=new Map([["activities","Tours and activities"],["transport","Transport"],["services","Travel services"]]);
  const planningCards=orderedOffers.map(offer=>{
    const category=planningGroup(offer);
    const firstInCategory=shortcutLabels.has(category)&&!planningShortcuts.has(category);
    if(firstInCategory)planningShortcuts.set(category,shortcutLabels.get(category));
    const anchor=firstInCategory?' id="plan-'+category+'"':"";
    const provider=offer.provider||"Travel provider";
    const title=offer.title||"Plan with "+provider;
    const scope=typeof offer.destinationScope==="string"?offer.destinationScope.trim():"";
    const disclosure=offer.sponsored?"Sponsored":offer.affiliate?"Affiliate link":"External travel link";
    const rel=offer.affiliate||offer.sponsored?'rel="sponsored noopener noreferrer"':'rel="noopener noreferrer"';
    return '<li class="ern-plan-card"'+(offer===stayOffer?' id="where-to-stay"':anchor)+'><h3>'+esc(title)+'</h3>'
      +(scope&&scope!==title?'<p>'+esc(scope)+'</p>':'')
      +'<p class="ern-note">'+esc(provider)+' · '+disclosure+'</p>'
      +'<a href="'+esc(safeHttpUrl(offer.url))+'" data-offer-id="'+esc(offer.id)+'" target="_blank" '+rel
      +' aria-label="'+esc((offer.intent==="stay"?"Check rates and availability for ":"View ")+title+' on '+provider)+'">'+(offer.intent==="stay"?"Check rates and availability on ":"View on ")+esc(provider)+' →</a></li>';
  });
  const extraPlanning=planningCards.length>3
    ?'<details><summary>More trip planning options ('+(planningCards.length-3)+')</summary><ul class="ern-plan-list">'+planningCards.slice(3).join("")+'</ul></details>'
    :"";
  const questionOffers=new Map(offers.filter(o=>o.affiliate&&!o.sponsored).map(o=>[o.id,o]));
  const tripQuestionRows=tripQuestions.map(question=>({
    ...question,
    links:question.offerIds.map(id=>questionOffers.get(id)).filter(Boolean)
  }));
  const tripQuestionsHtml=tripQuestionRows.length
    ? '<section id="trip-questions" aria-labelledby="trip-questions-heading"><h2 id="trip-questions-heading">Plan your trip</h2>'
      +(tripQuestionRows.some(row=>row.links.length)?'<p class="ern-note">ERN’s trip guidance is free. Booking links go to the provider. ERN may earn a commission if you book.</p>':'')
      +tripQuestionRows.map(({question,answer,links})=>'<h3>'+esc(question)+'</h3><p>'+esc(answer)+'</p>'
        +(links.length?'<ul>'+links.map(offer=>'<li><a href="'+esc(safeHttpUrl(offer.url))+'" data-offer-id="'+esc(offer.id)
          +'" target="_blank" rel="sponsored noopener noreferrer">'+esc((offer.intent==="stay"?"Check rates for ":"Check details for ")+offer.title+" · "+offer.provider)+' ↗</a></li>').join('')+'</ul>':'')).join('')
      +'</section>'
    : "";
  const planningHtml=planningCards.length?'<section id="planning-links" aria-labelledby="planning-heading"><h2 id="planning-heading">Plan after looking</h2>'
    +'<p class="ern-note">Select a travel option to check dates, prices and availability directly with the provider. ERN may earn a commission on eligible bookings made through affiliate links. Affiliate availability never affects ERN source ranking.</p>'
    +(planningCards.length>3&&planningShortcuts.size>1?'<nav class="ern-breadcrumb" aria-label="Jump to travel options">'+[...planningShortcuts].map(([category,label])=>'<a href="#plan-'+category+'">'+label+'</a>').join(" · ")+'</nav>':"")
    +'<ul class="ern-plan-list">'+planningCards.slice(0,3).join("")+'</ul>'+extraPlanning+'<p><a href="'+base+'places/?resources=planning">Explore more places with trip planning links →</a></p></section>':"";
  const visitorInfo=locals.filter(x=>x.type==="visitor information");
  const venues=locals.filter(x=>x.type!=="visitor information");
  const visitorHtml=visitorInfo.length?'<section id="before-you-go"><h2>Before you go</h2><p class="ern-note">Reviewed visitor information for this destination. Check the linked operator for current routes, access and service notices. These entries are not paid placements; a camera view does not confirm access or opening hours.</p><ul>'+visitorInfo.map(x=>'<li><a '+(x.externalWindowRequired===true?'target="_blank" ':'')+'href="'+esc(safe(x.url))+'" rel="noopener noreferrer">'+esc(x.name)+'</a> — '+esc(x.summary)+' <span class="ern-note">Visitor information reviewed <time datetime="'+esc(date(x.verifiedAt))+'">'+esc(date(x.verifiedAt).slice(0,10))+'</time>.</span></li>').join("")+'</ul></section>':"";
  const localHtml=venues.length?'<h2 id="local-places">Reviewed local places</h2><p class="ern-note">Reviewed local places are shown for visitor usefulness. These entries are not paid placements.</p><ul>'+venues.slice(0,4).map(x=>'<li><a href="'+esc(safe(x.url))+'" rel="noopener noreferrer">'+esc(x.name)+'</a> — '+esc(x.summary||x.type||"Local place")+(x.address?' · '+esc(x.address):'')+' <span class="ern-note">Local listing reviewed <time datetime="'+esc(date(x.verifiedAt))+'">'+esc(date(x.verifiedAt).slice(0,10))+'</time>.</span></li>').join("")+'</ul>':"";
  const journeyNav='<nav class="ern-breadcrumb" aria-label="On this destination page"><a href="#earth-views">Earth views</a>'+(visitorInfo.length?' · <a href="#before-you-go">Before you go</a>':'')+(venues.length?' · <a href="#local-places">Local places</a>':'')+(tripQuestions.length?' · <a href="#trip-questions">Trip questions</a>':'')+(offers.length?' · <a href="#planning-links">Plan your visit ('+offers.length+')</a>':'')+(stayOffer?' · <a href="#where-to-stay">Where to stay</a>':'')+(related.length?' · <a href="#related-places">Related places</a>':'')+'</nav>';
  const coordinateText=Number.isFinite(lat)&&Number.isFinite(lon)?((preferred.coordinateBasis?"Map reference":"Coordinates")+": "+lat+", "+lon):null;
  const coordinateNote=preferred.coordinateNote?'<p class="ern-note">'+esc(preferred.coordinateNote)+'</p>':"";
  const facts=[city?"City: "+city:null,state?"State/region: "+state:null,!state&&preferred.region?"Region: "+preferred.region:null,preferred.country?"Country: "+preferred.country:null,aliases.length?"Also known as: "+aliases.join(", "):null,preferred.timeZone?"Time zone: "+preferred.timeZone:null,coordinateText].filter(Boolean).join(" · ");
  const categoryLinks=discoverDefinitions.filter(def=>editorialCollectionMatches(preferred,def)).slice(0,3).map(def=>'<a href="'+base+'discover/'+def.id+'/">'+esc(def.title)+'</a>');
  const categoryHtml=categoryLinks.length?'<p class="ern-note">Explore: '+categoryLinks.join(" · ")+'</p>':"";
  const countryHtml=countryHubEligible(preferred.country)?'<p class="ern-note">Country guide: <a href="'+base+'countries/'+countrySlug(preferred.country)+'/">See current ERN places in '+esc(preferred.country)+'</a></p>':"";
  const breadcrumb='<nav class="ern-breadcrumb" aria-label="Breadcrumb"><a href="'+base+'">Earth Right Now</a><span>›</span><a href="'+base+'places/">Places</a><span>›</span><span aria-current="page">'+esc(title)+'</span></nav>';

  const photo=id==="japan-shinchitose2-stv-view"?null:destinationPhotos.get(id);
  const coverPath="assets/card-photos/"+slug(id)+".jpg";
  const coverUrl=photo?.localCover===true&&fs.existsSync(coverPath)?base+coverPath:"";
  const photoLabel=photo?.photoKind==="satellite"?"Archival satellite image":photo?.photoKind==="aerial"?"Archival aerial photo":"Archival photo";
  const providerListing=leadSource?.truth==="EXTERNAL_LIVE"&&leadSource.playback==="EXTERNAL"&&leadSource.permission==="LINK_ONLY"&&leadSource.sourceLinkHold!==true&&["auckland-viaduct-provider","taitung-jinzun-provider","taiwan-yehliu-official-listing"].includes(leadSource.id)?safe(leadSource.sourceUrl):null;
  const leadAction=providerListing?"Open broadcast on YouTube":leadSource?.truth==="LIVE_IMAGE"?"See current image":leadSource?"Watch live":scheduledClosedItems.length?"Check live hours":"Explore current ERN windows";
  const externalImageUrl=leadSource?.truth==="LIVE_IMAGE"&&leadSource.playback==="EXTERNAL"&&leadSource.sourceLinkHold!==true
    ?safe(leadSource.sourceUrl||leadSource.officialUrl)
    :null;
  const leadUrl=providerListing||externalImageUrl||(leadSource?base+'?q='+encodeURIComponent(title)+'#view='+encodeURIComponent(leadSource.id):scheduledClosedItems.length?"#earth-views":base+'?q='+encodeURIComponent(title));
  const leadLinkAttributes=providerListing||externalImageUrl
    ?(leadSource.externalWindowRequired===true?' target="_blank"':'')+' rel="noopener noreferrer"'
    :"";
  const cameraLead='<div class="ern-camera-lead'+(coverUrl?' has-photo':'')+'"><div><p>'+esc(desc)+'</p><a class="ern-cta" href="'+esc(leadUrl)+'"'+leadLinkAttributes+'>'+leadAction+' →</a></div>'
    +(coverUrl?'<figure><img src="'+esc(coverUrl)+'" alt="'+esc(photo.alt||title)+'" width="'+esc(photo.imageWidth)+'" height="'+esc(photo.imageHeight)+'" fetchpriority="high"><figcaption class="ern-note">'+photoLabel+' · '+(photo.dateTaken?esc(photo.dateTaken)+' · ':'')+'<a href="'+esc(photo.filePage)+'">'+esc(photo.creator)+' / '+esc(photo.source)+'</a> · <a href="'+esc(photo.licenseUrl)+'">'+esc(photo.license)+'</a></figcaption></figure>':"")
    +'</div>';
  const factsHtml='<p>'+esc(facts)+'</p>'+categoryHtml+countryHtml+coordinateNote;
  const trustLinks='<p class="ern-note"><a href="'+base+'how-ern-works.html">How ERN works</a> · <a href="'+base+'source-policy.html">Live & current source policy</a> · <a href="'+base+'editorial-principles.html">Editorial principles</a></p>';

  const shareText=currentItems.length?"See "+destinationName+" with Earth Right Now — See before you go.":"Explore "+destinationName+" and its ERN source status.";
  const shareButton='<button class="ern-cta ern-share" id="sharePlace" type="button">Share this place</button>';
  const shareScript='<script>(()=>{const b=document.getElementById("sharePlace");if(!b)return;const payload={title:document.title,text:'+JSON.stringify(shareText)+',url:location.href};b.addEventListener("click",async()=>{try{let shared=false;if(navigator.share){await navigator.share(payload);shared=true}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(payload.url);shared=true;const old=b.textContent;b.textContent="Copied";setTimeout(()=>b.textContent=old,1200)}if(shared)globalThis.ERN_EVENT?.("share_clicked",{placeId:'+JSON.stringify(id)+',route:location.pathname})}catch{}})})()</script>';
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(searchTitle)+' | Earth Right Now</title><meta name="description" content="'+esc(desc)+'"><meta name="robots" content="'+(indexable?"index,follow":"noindex,follow")+'"><meta name="googlebot" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="icon" href="'+base+'assets/ern-icon-512.png" type="image/png" sizes="512x512"><meta property="og:site_name" content="Earth Right Now"><meta property="og:title" content="'+esc(searchTitle)+' | Earth Right Now"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:type" content="website"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Earth Right Now — See before you go."><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(searchTitle)+' | Earth Right Now"><meta name="twitter:description" content="'+esc(desc)+'"><meta name="twitter:image" content="'+base+'assets/ern-social-card.png"><meta name="twitter:image:alt" content="Earth Right Now — See before you go."><meta name="theme-color" content="#062f2b"><link rel="canonical" href="'+url+'">'+feedAlternate+'<script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,"\\u003c")+'</script><style>:root{color-scheme:dark}body{margin:0;background:radial-gradient(circle at 70% 0,#0b4d45,#062f2b 48%,#041f1c);color:#f2f8f6;font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:880px;margin:auto;padding:64px 24px 88px}a{color:#a9d9cd}h1{font-family:Georgia,serif;font-size:clamp(2.4rem,7vw,5rem);font-weight:500;line-height:.98;letter-spacing:-.035em;margin:.25em 0}h2{margin-top:2.4rem;font-size:1.15rem}section[id],h2[id]{scroll-margin-top:24px}a:focus-visible,button:focus-visible{outline:3px solid #fff;outline-offset:4px}ul{padding-left:1.2rem}li{margin:.85rem 0;color:#d8e6e2}.ern-kicker{letter-spacing:.14em;text-transform:uppercase;font-size:.75rem;color:#a9c7bf}.ern-breadcrumb{display:flex;gap:.55rem;flex-wrap:wrap;color:#a8beb8;font-size:.9rem}.ern-cta{display:inline-block;margin:1.6rem .5rem 1.6rem 0;padding:.82rem 1.05rem;border:1px solid rgba(255,255,255,.35);background:#fff;color:#123b34;border-radius:999px;text-decoration:none;font-weight:800}.ern-note{color:#a8beb8;font-size:.9rem}.ern-trip{margin:1rem 0;padding:1rem;border:1px solid #54746e;border-radius:16px}.ern-trip p{margin:.4rem 0}.ern-trip div{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:.8rem}.ern-trip a{background:#d6f5ed;color:#113936;padding:.75rem .9rem;border-radius:12px;font-weight:700;overflow-wrap:anywhere}.ern-camera-lead{margin:1rem 0 1.5rem}.ern-camera-lead.has-photo{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:24px;align-items:center;margin:1rem 0 1.5rem}.ern-camera-lead figure{margin:0}.ern-camera-lead img{display:block;width:100%;height:auto;border-radius:12px}.ern-camera-lead figcaption{margin-top:.35rem}.ern-camera-lead .ern-cta{margin:.4rem 0}.ern-plan-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;list-style:none;padding:0}.ern-plan-card:target{outline:2px solid #a9d9cd;scroll-margin-top:24px}.ern-plan-card{border:1px solid rgba(255,255,255,.22);border-radius:12px;padding:16px;background:rgba(255,255,255,.06)}.ern-plan-card h3,.ern-plan-card p{margin:0 0 .6rem}.ern-plan-card a{display:inline-block;padding:.65rem .8rem;border:1px solid rgba(255,255,255,.35);border-radius:9px;background:rgba(255,255,255,.08);font-weight:650;text-decoration:none}.ern-plan-card a:hover{text-decoration:underline;background:rgba(255,255,255,.15)}</style></head><body><main>'+breadcrumb+'<p class="ern-kicker">Earth Right Now · See before you go.</p><h1>'+esc(heading)+'</h1><p>'+esc(where)+'</p>'+cameraLead+nozawaSnowGuide+visitorQuestionHtml+(viewingQuestion?guidanceHtml:'')+journeyNav+guideLink(id)+tripShortcuts(id,offers)+viewsHtml+crossingAdvice+(id==="finland-himos"?'<section><h2>Choosing a slope view</h2><p>Compare the western and northern slopes on the Himos camera page. Check the time of each photograph separately. The cameras can update at different times, so one image may show older conditions. If you have booked a lesson, confirm the meeting area with the school before parking or collecting equipment.</p><h2>Half day or full day at Himos?</h2><p>Work backwards from the time you need to return your equipment. For a first lesson, ask whether the beginner area requires a separate pass and when the lesson finishes. If the group plans to split up, pick a meeting point everyone can reach on foot and keep a photo of the rental desk location.</p></section>':id==="nossob-kgalagadi"?'<section><h2>Watching wildlife at Nossob</h2><p>Read the date and time in the lower corner of the SANParks photograph. Compare the same patch of ground in successive frames to spot animals near the edge of the view. A quiet frame shows only the area in front of this camera. Wildlife can move through between photographs.</p><h2>When should you check again?</h2><p>Try comparing the view near dawn with the same scene later in the day. Use the time shown on the photograph to plan your next check from another time zone. Look for tracks and shadows around the water before zooming in. If the timestamp has stayed the same, you are still looking at the previous capture.</p></section>':"")+(id==="us-acadia-jordan-pond"?'<section><h2>Planning a meal at Jordan Pond House</h2><p>The camera can update even when the restaurant is closed for the season. Check service dates and reservation options before setting out. Allow time to reach the restaurant from your parking spot or shuttle stop.</p><a href="https://jordanpondhouse.com/">Check Jordan Pond House dining dates and reservations</a></section>':id==="south-korea-muju-deogyusan"?'<section><h2>Which Muju ticket fits your day?</h2><p>For a sightseeing trip to Deogyusan, ask about a return gondola ride for pedestrians and the last downhill departure. For a ski day, compare the lift session with your lesson start time. Leave time to collect boots and skis before the instructor meets you. If one person in the group wants to sightsee, agree on a meeting point at the base before buying tickets.</p><h2>How to read the Seolcheon camera</h2><p>Look for changes in the people near the lift and the outline of the slope. The photo can stay the same through several refresh countdowns. After dark, floodlights show only part of the mountain. Confirm the runs open for your session with the <a href="https://www.mdysresort.com/english/">resort</a>.</p><h2>Staying at Muju</h2><p>For a morning lesson, compare a night at the resort with travelling in on the day. If arriving by bus, ask the hotel which stop serves your building and how to reach reception with luggage. Check the return connection before committing to an evening session.</p><p>Check your ski dates with the resort before choosing a hotel. Confirm the distance from your room to the rental desk and whether the quoted rate includes lift access. A lit slope alone cannot confirm which lifts are running.</p><a href="https://www.mdysresort.com/english/acco/hotel_tirol.asp">View Hotel Tirol at the resort</a></section>':"")+(id==="antarctica-davis-station"?'<section><h2>How to read the Davis Station webcam</h2><p>Open the Australian Antarctic Program page and look for the date and local time below the station photograph. The camera publishes individual stills. A stationary picture is normal between updates. To check whether the view has changed, return later and compare the two capture times.</p><h2>Which image shows conditions now?</h2><p>Start with the dated photograph if you want the most recent view. The time-lapse plays earlier frames in sequence. It is useful for following cloud movement and changes in light, but the scene partway through the recording may be hours older than the photograph above it.</p><p>If you are comparing Davis with another Antarctic station, write down the local date as well as the hour. The same clock reading at different stations can refer to different moments. For a day-to-day comparison, choose frames from a similar local hour and look at the same fixed feature in each image.</p></section>':"")+factsHtml+(viewingQuestion?'':guidanceHtml)+visitorHtml+localHtml+tripQuestionsHtml+planningHtml+relatedHtml+'<p>'+'<a class="ern-cta" href="'+base+'?guide='+encodeURIComponent("Show me "+title)+'">Ask ERN Guide →</a>'+shareButton+'</p>'+countryGuide(preferred.country)+trustLinks+'<p class="ern-note">ERN distinguishes live video, refreshed live images, provider-hosted external live sources and reference images. Reference images are never presented as live. A source check confirms ERN verification at that time; it is not a promise about weather, visibility or uninterrupted provider availability.</p>'+shareScript+'</main>'+analyticsScript+'</body></html>';
  const dir="places/"+slug(id);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(dir+"/index.html",html);

  if(indexable)urls.push({loc:url,lastmod});
  placeRows.push({id,title,destinationName,aliases,city,state,country:preferred.country||"",region:preferred.region||"",story:desc,sourceStory:preferred.story||"",lastmod,videoCount:currentItems.filter(s=>s.truth==="LIVE_VIDEO"||s.truth==="EXTERNAL_LIVE").length,imageCount:currentItems.filter(s=>s.truth==="LIVE_IMAGE").length,current:currentItems.length>0,scheduled:scheduledClosedItems.length>0,indexable,hasPlanning:offers.length>0,planningShortcuts,planningIntents:[...new Set(offers.map(o=>o.intent))],planningSearchTerms:offers.flatMap(o=>[o.title,o.destinationScope,o.intent].filter(Boolean)),stayOffers:offers.filter(o=>o.intent==="stay"),visitorNames:visitorInfo.map(x=>x.name),localNames:venues.slice(0,4).map(x=>x.name),categories:[...(preferred.categories||[])]});
}

placeRows.sort((a,b)=>Number(b.indexable)-Number(a.indexable)||a.country.localeCompare(b.country)||a.title.localeCompare(b.title));
const structuredRows=placeRows.filter(p=>p.indexable);
const planningLabels={
  en:"Plan your visit",th:"วางแผนการเดินทาง (ภาษาอังกฤษ)",de:"Besuch planen (Englisch)",
  fr:"Préparer votre visite (en anglais)",ja:"旅の計画（英語）",
  zh:"规划行程（英文）",es:"Planifica tu visita (en inglés)",
};
const tripPlanningLink=(place,locale="en")=>place.hasPlanning
  ?'<a href="'+base+'places/'+encodeURIComponent(place.id)+'/#planning-links"'
    +(locale==="en"?"":' hreflang="en"')+'>'+planningLabels[locale]+'</a>'
  :"";
const directoryItems=placeRows.map(p=>{
  const placeUrl=base+'places/'+encodeURIComponent(p.id)+'/';
  const guideCount=p.visitorNames.length,localCount=p.localNames.length;
  const [stay,...otherStays]=p.stayOffers;
  const stayName=stay?(stay.title||"Plan with "+(stay.provider||"Travel provider")):"";
  const directStay=stay?.affiliate===true&&stay.sponsored!==true;
  const stayInfo=stayName?'<a'+(directStay?' class="place-hotel-details"':"")+' href="'+placeUrl+'#where-to-stay">Where to stay: '+esc(stayName)+'</a>':"";
  const rateOffers=[...(directStay?[stay]:[]),...otherStays.filter(offer=>offer.partnerId==="trip-com"&&offer.affiliate===true&&offer.sponsored!==true)].slice(0,3);
  const stayRates=rateOffers.map(offer=>'<a class="place-hotel-rate" href="'+esc(safeHttpUrl(offer.url))+'" data-offer-id="'+esc(offer.id)+'" data-lazy-offer target="_blank" rel="sponsored noopener noreferrer">Check rates at '+esc(offer.title||"the hotel")+' on '+esc(offer.provider)+' ↗</a>').join(" · ");
  const resources=[
    guideCount?'<a href="'+placeUrl+'#before-you-go">Before you go ('+guideCount+')</a>':"",
    localCount?'<a href="'+placeUrl+'#local-places">Local places ('+localCount+')</a>':"",
    tripPlanningLink(p),
    ...[...p.planningShortcuts].map(([category,label])=>'<a href="'+placeUrl+'#plan-'+category+'">'+label+'</a>'),
    stayInfo,
    stayRates,
  ].filter(Boolean).join(" · ");
  const names=[...p.visitorNames,...p.localNames,stayName];
  return '<li data-view-state="'+(p.current?'current':p.scheduled?'scheduled':'reference')+'" data-video-count="'+p.videoCount+'" data-image-count="'+p.imageCount+'" data-has-planning="'+p.hasPlanning+'" data-has-stay="'+Boolean(stayName)+'" data-planning-intents="'+esc(p.planningIntents.join(" "))+'" data-guide-count="'+guideCount+'" data-local-count="'+localCount+'" data-search="'+esc([p.title,p.destinationName,p.city,p.state,p.region,p.country,...(p.aliases||[]),p.story,...names,...p.planningSearchTerms].filter(Boolean).join(" ").toLowerCase())+'"><a href="'+placeUrl+'"><strong>'+esc(p.title)+'</strong></a><span>'+esc([p.region,p.country].filter(Boolean).join(", "))+'</span><small>'+(p.current?'Current verified view available · ':p.scheduled?'Verified source, outside published live hours · ':'Awaiting ERN recheck or recovery · ')+esc(p.story)+'</small>'+(resources?'<p class="place-resources">'+resources+'</p>'+(names.length?'<small>Reviewed resources: '+esc(names.join(' · '))+'</small>':''):'')+'</li>';
}).join("");
const directoryData={"@context":"https://schema.org","@graph":[
  {"@type":"CollectionPage","@id":base+"places/","url":base+"places/","name":"Places on Earth Right Now","description":"Browse crawlable destination pages for places with live or current Earth Right Now views.","isPartOf":{"@id":base+"#website"},"mainEntity":{"@id":base+"places/#list"}},
  {"@type":"ItemList","@id":base+"places/#list","name":"Places on Earth Right Now","numberOfItems":structuredRows.length,"itemListElement":structuredRows.map((p,i)=>({"@type":"ListItem","position":i+1,"name":p.title,"url":base+"places/"+encodeURIComponent(p.id)+"/"}))},
  {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Earth Right Now","item":base},{"@type":"ListItem","position":2,"name":"Places","item":base+"places/"}]}
]};
const directoryHtml='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Places — Earth Right Now</title><meta name="description" content="Browse places with truthful live and current Earth Right Now views. See before you go."><meta name="robots" content="index,follow"><meta name="googlebot" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="canonical" href="'+base+'places/">'+feedAlternate+'<meta property="og:site_name" content="Earth Right Now"><meta property="og:title" content="Places — Earth Right Now"><meta property="og:description" content="Browse places with truthful live and current Earth Right Now views. See before you go."><meta property="og:type" content="website"><meta property="og:url" content="'+base+'places/"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><script type="application/ld+json">'+JSON.stringify(directoryData).replace(/</g,"\\u003c")+'</script><style>:root{color-scheme:dark}body{margin:0;background:#062f2b;color:#f2f8f6;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1000px;margin:auto;padding:56px 24px 88px}a{color:#b5e2d7}h1{font:500 clamp(2.8rem,7vw,5rem)/1 Georgia,serif;margin:.25em 0}.intro{max-width:700px;color:#c9dad5}.grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.grid li{border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:16px;background:rgba(255,255,255,.04)}.grid strong,.grid span,.grid small{display:block}.grid span{color:#a9c7bf;margin:.25rem 0}.grid small{color:#c9dad5}.ern-breadcrumb{display:flex;gap:.55rem}.place-filter{display:block;margin:1.5rem 0 .5rem;font-weight:700}.place-filter input,.place-filter select{display:block;width:min(100%,560px);margin-top:.5rem;padding:.8rem 1rem;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.15);color:inherit;font:inherit}.place-resources{margin:.65rem 0}.grid li[hidden],.place-hotel-rate,.grid[data-resources=stays] .place-hotel-details{display:none}.grid[data-resources=stays] .place-hotel-rate{display:inline}.place-filter input:focus-visible,.place-filter select:focus-visible{outline:3px solid #fff;outline-offset:4px}</style></head><body><main><nav class="ern-breadcrumb" aria-label="Breadcrumb"><a href="'+base+'">Earth Right Now</a><span>›</span><span aria-current="page">Places</span></nav><h1>Places on Earth Right Now</h1><p class="intro">Current and schedule-verified destinations are listed first. Reference-only places awaiting recheck remain labeled for source transparency and are not advertised as current discovery pages. Search destinations, reviewed local names and available trip planning options; use the visitor resources filter to narrow results to guides, local listings or trip planning links. Affiliate availability does not affect directory ranking.</p><p><a href="'+base+'updates/">Recently updated →</a> · <a href="'+base+'countries/">Browse countries →</a> · <a href="'+base+'places/?resources=planning">Find trip planning options →</a></p><label class="place-filter">Find a place<input id="placeFilter" type="search" placeholder="Search place, country, hotel, activity or local name" autocomplete="off"></label><label class="place-filter">View availability<select id="placeAvailability"><option value="all">All listed places</option><option value="current">Current verified views</option><option value="video">Current live video</option><option value="image">Current refreshed images</option><option value="verified">Current and schedule-verified sources</option><option value="reference">Awaiting current-view verification</option></select></label><label class="place-filter">Visitor resources<select id="placeResources"><option value="all">All listed places</option><option value="guides">With before-you-go guides</option><option value="local">With reviewed local places</option><option value="planning">With trip planning links</option><option value="stays">With places to stay</option><option value="activities">With tours, tickets or activities</option><option value="transport">With transport options</option><option value="services">With travel services</option><option value="any">With any visitor resource</option></select></label><p id="placeFilterStatus" class="intro" aria-live="polite"></p><p id="placeFilterEmpty" class="intro" hidden>No matching place in this directory. Try a shorter name or choose All listed places in both filters. <a id="placeSearchMore" href="'+base+'">Search ERN →</a></p><p id="placeHotelDisclosure" class="intro" hidden>ERN may earn a commission if you book through a hotel rate link.</p><ul class="grid" id="placeGrid">'+directoryItems+'</ul><script>('+placeDirectoryRuntime.toString()+')()</script></main>'+analyticsScript+'</body></html>';
fs.writeFileSync("places/index.html",directoryHtml);


fs.rmSync("countries",{recursive:true,force:true});
fs.mkdirSync("countries",{recursive:true});
const countryGroups=new Map();
for(const p of structuredRows){
  const country=String(p.country||"").trim();
  if(!countryHubEligible(country))continue;
  if(!countryGroups.has(country))countryGroups.set(country,[]);
  countryGroups.get(country).push(p);
}
const countryRows=[];
for(const [country,rowsRaw] of [...countryGroups.entries()].sort((a,b)=>a[0].localeCompare(b[0]))){
  const rows=[...rowsRaw].sort((a,b)=>Number(b.current)-Number(a.current)||a.title.localeCompare(b.title));
  const itineraries=decisionGuides.filter(([key])=>placeRows.some(p=>p.id===key&&p.country.trim()===country));
  const tripNav=itineraries.length?'<nav aria-label="Trip planning guides"><h2>Plan a trip in '+esc(country)+'</h2><ul>'+itineraries.map(([,slug,title])=>'<li><a href="/discover/'+slug+'/">'+esc(title)+'</a></li>').join("")+'</ul></nav>':"";
  const id=countrySlug(country),url=base+"countries/"+id+"/";
  const currentCount=rows.filter(x=>x.current).length,scheduledCount=rows.filter(x=>x.scheduled).length;
  const categoryCounts=new Map();
  for(const p of rows)for(const c of p.categories||[])categoryCounts.set(c,(categoryCounts.get(c)||0)+1);
  const topCategories=[...categoryCounts.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,6).map(([name])=>name);
  const description=("See "+country+" now through "+rows.length+" truthful Earth Right Now destination pages with live/current source status, provider attribution and related places. See before you go.").slice(0,220);
  const itemHtml=rows.map(p=>'<li><a href="'+base+'places/'+encodeURIComponent(p.id)+'/"><strong>'+esc(p.title)+'</strong></a><span>'+esc(p.region||p.country)+'</span><small>'+(p.current?'Current verified view available':p.scheduled?'Verified source, outside published live hours':'ERN source')+'</small>'+tripPlanningLink(p)+'</li>').join("");
  const data={"@context":"https://schema.org","@graph":[
    {"@type":"CollectionPage","@id":url,"url":url,"name":"Live and current places in "+country+" — Earth Right Now","description":description,"isPartOf":{"@id":base+"#website"},"mainEntity":{"@id":url+"#list"}},
    {"@type":"ItemList","@id":url+"#list","name":"Earth Right Now places in "+country,"numberOfItems":rows.length,"itemListElement":rows.map((p,i)=>({"@type":"ListItem","position":i+1,"name":p.title,"url":base+"places/"+encodeURIComponent(p.id)+"/"}))},
    {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Earth Right Now","item":base},{"@type":"ListItem","position":2,"name":"Countries","item":base+"countries/"},{"@type":"ListItem","position":3,"name":country,"item":url}]}
  ]};
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(country)+' Live & Current Places | Earth Right Now</title><meta name="description" content="'+esc(description)+'"><meta name="robots" content="index,follow"><meta name="googlebot" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="canonical" href="'+url+'">'+feedAlternate+'<meta property="og:site_name" content="Earth Right Now"><meta property="og:title" content="'+esc(country)+' Live & Current Places | Earth Right Now"><meta property="og:description" content="'+esc(description)+'"><meta property="og:type" content="website"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(country)+' Live & Current Places | Earth Right Now"><meta name="twitter:description" content="'+esc(description)+'"><meta name="twitter:image" content="'+base+'assets/ern-social-card.png"><script type="application/ld+json">'+JSON.stringify(data).replace(/</g,"\\u003c")+'</script><style>:root{color-scheme:dark}body{margin:0;background:#062f2b;color:#f2f8f6;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1000px;margin:auto;padding:56px 24px 88px}a{color:#b5e2d7}h1{font:500 clamp(2.8rem,7vw,5rem)/1 Georgia,serif;margin:.25em 0}.intro{max-width:760px;color:#c9dad5}.grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.grid li{border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:16px;background:rgba(255,255,255,.04)}.grid strong,.grid span,.grid small{display:block}.grid span{color:#a9c7bf;margin:.25rem 0}.grid small{color:#c9dad5}.ern-breadcrumb{display:flex;gap:.55rem;flex-wrap:wrap}.ern-note{color:#a8beb8;font-size:.92rem}.share-country{border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:inherit;border-radius:999px;padding:.65rem .9rem;font:inherit;cursor:pointer}</style></head><body><main><nav class="ern-breadcrumb" aria-label="Breadcrumb"><a href="'+base+'">Earth Right Now</a><span>›</span><a href="'+base+'countries/">Countries</a><span>›</span><span aria-current="page">'+esc(country)+'</span></nav><h1>See '+esc(country)+' right now</h1>'+countryGuide(country)+'<p class="intro">'+esc(description)+'</p><p class="ern-note">'+currentCount+' current verified place'+(currentCount===1?'':'s')+(scheduledCount?' · '+scheduledCount+' schedule-verified place'+(scheduledCount===1?'':'s'):'')+(topCategories.length?' · Common ERN views: '+esc(topCategories.join(", ")):'')+'.</p><p><button class="share-country" id="shareCountry" type="button">Share '+esc(country)+'</button></p>'+tripNav+'<ul class="grid">'+itemHtml+'</ul><p><a href="'+base+'places/">Browse all ERN places →</a> · <a href="'+base+'discover/">Discover by place type →</a></p><p class="ern-note">These pages are grouped from ERN source truth. Payment or affiliate availability never changes which places appear here.</p><script>(()=>{const b=document.getElementById("shareCountry");if(!b)return;const payload={title:document.title,text:"See what Earth Right Now can show in '+esc(country)+' — See before you go.",url:location.href};b.addEventListener("click",async()=>{try{let shared=false;if(navigator.share){await navigator.share(payload);shared=true}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(payload.url);shared=true;const old=b.textContent;b.textContent="Copied";setTimeout(()=>b.textContent=old,1200)}if(shared)globalThis.ERN_EVENT?.("share_clicked",{route:location.pathname})}catch{}})})()</script></main>'+analyticsScript+'</body></html>';
  const dir="countries/"+id;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+"/index.html",html);
  countryRows.push({country,id,url,count:rows.length,currentCount,lastmod:latestDate(rows)||latestDate(sources)||staticLastmod});
}
const countriesIndexUrl=base+"countries/";
const countriesIndexDescription="Browse countries with substantial Earth Right Now live/current coverage. Each country hub contains at least six current or schedule-verified ERN destinations.";
const countriesIndexData={"@context":"https://schema.org","@graph":[
  {"@type":"CollectionPage","@id":countriesIndexUrl,"url":countriesIndexUrl,"name":"Countries on Earth Right Now","description":countriesIndexDescription,"isPartOf":{"@id":base+"#website"},"mainEntity":{"@id":countriesIndexUrl+"#list"}},
  {"@type":"ItemList","@id":countriesIndexUrl+"#list","name":"Countries on Earth Right Now","numberOfItems":countryRows.length,"itemListElement":countryRows.map((x,i)=>({"@type":"ListItem","position":i+1,"name":x.country,"url":x.url}))}
]};
const countriesIndexItems=countryRows.map(x=>'<li><a href="'+x.url+'"><strong>'+esc(x.country)+'</strong></a><span>'+x.count+' current/schedule-verified ERN place'+(x.count===1?'':'s')+'</span><small>'+x.currentCount+' currently verified now</small></li>').join("");
const countriesIndexHtml='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Countries — Earth Right Now</title><meta name="description" content="'+esc(countriesIndexDescription)+'"><meta name="robots" content="index,follow"><meta name="googlebot" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="canonical" href="'+countriesIndexUrl+'">'+feedAlternate+'<meta property="og:site_name" content="Earth Right Now"><meta property="og:title" content="Countries — Earth Right Now"><meta property="og:description" content="'+esc(countriesIndexDescription)+'"><meta property="og:type" content="website"><meta property="og:url" content="'+countriesIndexUrl+'"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><script type="application/ld+json">'+JSON.stringify(countriesIndexData).replace(/</g,"\\u003c")+'</script><style>:root{color-scheme:dark}body{margin:0;background:#062f2b;color:#f2f8f6;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1000px;margin:auto;padding:56px 24px 88px}a{color:#b5e2d7}h1{font:500 clamp(2.8rem,7vw,5rem)/1 Georgia,serif;margin:.25em 0}.intro{max-width:760px;color:#c9dad5}.grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.grid li{border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:16px;background:rgba(255,255,255,.04)}.grid strong,.grid span,.grid small{display:block}.grid span{color:#a9c7bf;margin:.25rem 0}.grid small{color:#c9dad5}</style></head><body><main><p><a href="'+base+'">← Earth Right Now</a></p><h1>Countries on Earth Right Now</h1><p class="intro">'+esc(countriesIndexDescription)+' This directory exists for useful browsing, not to manufacture thin search pages.</p><ul class="grid">'+countriesIndexItems+'</ul>'+'<p><a href="'+base+'places/">Browse all places →</a> · <a href="'+base+'discover/">Discover by place type →</a></p></main>'+analyticsScript+'</body></html>';
fs.writeFileSync("countries/index.html",countriesIndexHtml);

fs.rmSync("discover",{recursive:true,force:true});
fs.mkdirSync("discover",{recursive:true});
const languageNav=(currentLocale,id="")=>'<nav class="language-nav" aria-label="Language">'+DISCOVERY_LOCALES.map(locale=>{const lc=discoveryLocale(locale);return '<a'+(locale===currentLocale?' aria-current="page"':'')+' href="'+localizedDiscoverUrl(locale,id)+'">'+esc(lc.languageName)+'</a>'}).join("")+'</nav>';
// Swiss ski guide. Resort reports stay external and do not confer ERN camera status.
const skiUrl=base+"discover/skiing-in-switzerland/";
const skiAreas=[
  [
    "Zermatt",
    "Matterhorn views",
    "Compare the Sunnegga and Gornergrat cameras before choosing a side. If you want to ski into Italy, check the return crossing and pass coverage first.",
    "Stay near the station for the Gornergrat railway or near the Sunnegga funicular for an early start there.",
    "zermatt-matterhorn",
    "www.matterhornparadise.ch/en/information/webcams",
    "www.matterhornparadise.ch/en/information/lifts-and-pistes"
  ],
  [
    "Grindelwald",
    "Two routes from one village",
    "Choose First for a compact day on one side of the valley. For the Eiger Express, start at Grindelwald Terminal. Check the report for the side you choose.",
    "Book near the First gondola for First, or search around Grindelwald Terminal for the Eiger Express. These are separate departures.",
    "",
    "www.jungfrau.ch/en-gb/live/webcams/grindelwald-first/",
    "www.jungfrau.ch/en-gb/jungfrau-ski-region/slope-report/"
  ],
  [
    "St. Moritz",
    "A town stay with mountain access",
    "Start with Corviglia if your group wants to meet back in town. Compare visibility at the top with the lower slopes before agreeing on a meeting point.",
    "Compare hotels in Dorf near the Chantarella funicular with those in Bad near the Signal cable car. Include the transfer from St. Moritz station.",
    "st-moritz",
    "www.engadin.ch/en/reports/webcams",
    "www.engadin.ch/en/reports/snowsports-report"
  ],
  [
    "Davos",
    "Snowparks and rail access",
    "Look at Jakobshorn for freestyle skiing. Check the park status separately, since an open lift does not guarantee that every feature is ready.",
    "For Jakobshorn, look near Davos Platz. For Parsenn, compare stays around Davos Dorf instead. Select the matching station when checking trains.",
    "davos-jakobshorn",
    "www.davosklostersmountains.ch/de/mountains/winter/live-info/webcams",
    "www.davosklostersmountains.ch/en/mountains/winter/live-info/current-operating-infos?active=facilities"
  ],
  [
    "Aletsch Arena",
    "A car-free village stay",
    "Compare Bettmeralp village with Bettmerhorn. Cloud can hide the upper slopes while the village is clear. Check connecting pistes before heading toward Riederalp.",
    "Take the cable car from Betten Talstation to Bettmeralp. Check the last ascent and ask your hotel about luggage transport across the snow.",
    "swiss-bettmerhorn",
    "www.aletscharena.ch/en/here-now/live/webcams",
    "www.aletscharena.ch/en/here-now/live/status-report/status-report-winter"
  ],
  [
    "Engelberg",
    "A day trip from Lucerne",
    "Compare the Titlis summit with Trübsee. If wind affects the upper lifts, check which lower runs suit your group before buying a pass.",
    "Check trains to Engelberg and allow time for the transfer to the Titlis valley station. Stay near the railway for an easy return or near the gondola for an early start.",
    "swiss-titlis-summit",
    "www.titlis.ch/en/webcams",
    "www.titlis.ch/en/live"
  ],
  [
    "Gstaad",
    "A mixed group of skiers and walkers",
    "Compare Eggli and the Saanenmöser area for a local ski day. Glacier 3000 is a separate outing, so check its own access before making plans.",
    "Choose Gstaad village for restaurants and walks or Saanenmöser for access to its slopes. Check the bus to Col du Pillon separately for Glacier 3000.",
    "switzerland-glacier3000",
    "www.gstaad.ch/en/quick-links/weather-webcams",
    "www.gstaad.ch/en/quick-links/live-info"
  ]
];
const skiAreaViews={
  Zermatt:[
    ["zermatt-matterhorn","Zermatt village"],
    ["swiss-gornergrat","Gornergrat"],
    ["swiss-sunnegga","Sunnegga"]
  ],
  Grindelwald:[
    ["swiss-grindelwald-first","Grindelwald-First"],
    ["swiss-maennlichen","Männlichen"],
    ["swiss-kleine-scheidegg","Kleine Scheidegg"],
    ["swiss-eigergletscher","Eigergletscher"]
  ],
  "Aletsch Arena":[["swiss-bettmeralp-village","Bettmeralp"],["swiss-riederalp-village","Riederalp"],["swiss-bettmerhorn","Bettmerhorn"]]
};
const skiCards=skiAreas.map(([name,fit,tip,stay,id,cam,report],i)=>{
  const options=skiAreaViews[name]||[[id,name==="Gstaad"?"Glacier 3000":name]];
  const links=options.map(([key,label])=>{
    const place=key&&placeRows.find(p=>p.id===key);
    if(!place?.current)return "";
    const url=base+"places/"+key+"/";
    const view='<a href="'+url+'">'+label+' camera</a>';
    if(!place.hasPlanning)return view;
    const offers=offerForPlace(key);
    const pick=offers.find(o=>o.affiliate&&!o.sponsored&&o.intent==="stay"&&o.destinationScope?.startsWith("In "+label+" "))||offers.find(o=>o.affiliate&&!o.sponsored&&o.intent==="activities");
    const direct=pick?'<a href="'+esc(safeHttpUrl(pick.url))+'" data-offer-id="'+esc(pick.id)+'" rel="sponsored noopener noreferrer" target="_blank">'+esc(pick.title)+(pick.intent==="stay"?" · Check rates on ":" · ")+esc(pick.provider)+' ↗</a>':"";
    return view+'<a href="'+url+'#planning-links">'+label+' travel options ('+offers.length+')</a>'+direct;
  }).join("");
  return '<article id="area-'+i+'"><small>'+fit+'</small><h2>'+name+'</h2><p>'+tip+'</p><p><strong>Where to stay</strong> '+stay+'</p><div><a href="https://'+cam+'">Resort webcams ↗</a><a href="https://'+report+'">Lifts &amp; conditions ↗</a>' +links+'</div></article>';
}).join("");
const winterCss='*{box-sizing:border-box}body{margin:0;background:#edf5f5;color:#123740;font:17px/1.55 system-ui,sans-serif}main{max-width:1060px;margin:auto;padding:clamp(16px,4vw,46px)}header{background:linear-gradient(120deg,#0e3548,#11655e);color:white;padding:clamp(20px,4vw,44px);border-radius:24px;margin:22px 0}h1{font-size:clamp(34px,6vw,64px);line-height:1.06;letter-spacing:-.04em;margin:.35em 0}p{max-width:68ch}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,365px),1fr));gap:18px}article{padding:24px;background:white;border-radius:18px;display:flex;flex-direction:column;scroll-margin:16px}h2{margin:4px 0;font-size:29px}article p{margin:6px 0 14px}small{color:#106761;font-weight:700}a{color:#075e61;font-weight:650;text-underline-offset:3px}div,nav{display:flex;flex-wrap:wrap;gap:10px}div{margin-top:auto;padding-top:10px}div a,nav a{padding:10px 13px;border-radius:12px;background:#e2f3ef;text-decoration:none;font-size:15px}a:hover{text-decoration:underline}a:focus-visible{outline:3px solid #d78915}footer{padding:20px 0}';
const alpineStops=[
  [
    "Ramsau am Dachstein",
    "Cross-country skiing",
    "Look for groomed tracks on the plateau before choosing a loop. Start with the stadium trail if you want to check the surface close to the start. The Lindenhof camera shows snow around the village, while grooming varies by trail.",
    "Stay in Ramsau for an early start. If you sleep in Schladming, check the bus back from the plateau before collecting rental equipment.",
    "www.schladming-dachstein.at/en/activities/tours/Stadium-XC-Trail_tour_120814",
    "Stadium trail details",
    "austria-ramsau-lindenhof",
    "trip-com-hotel-10950784"
  ],
  [
    "Innsbruck and Nordkette",
    "A mountain morning from the city",
    "Compare the lower and upper stations before leaving the old town. Cloud over Innsbruck can clear higher up. Check each lift section to see how far you can travel and whether the descent you want is open.",
    "For a mixed group, agree on a meeting point in town. Sightseers and skiers can then return at different times.",
    "nordkette.com/en/lifts-slopes/",
    "Lifts and slopes",
    "innsbruck-nordkette",
    ""
  ],
  [
    "Kühtai",
    "A full day on downhill skis",
    "Choose Kühtai if skiing comes first. Check the operating hours for the lifts nearest your accommodation and ask the ski school which meeting point to use before choosing a rental shop.",
    "Stay in the village for consecutive ski days. From Innsbruck, allow time to return equipment before the last bus.",
    "www.kuehtai.info/en/winter/hours-of-operation/",
    "Lift operating hours",
    "innsbruck-kuhtai",
    ""
  ],
  [
    "Graz and Schlossberg",
    "A winter break without skis",
    "Take the funicular up for the hillside approach or use the lift inside the hill for a shorter visit. Look at the skyline before setting out. On a cloudy day, save the viewpoint for later and start at the Kunsthaus.",
    "A base near the Mur puts the old town and museum within the same walking day. Check the return service if you plan to stay for sunset.",
    "www.graztourismus.at/en/getting-there-and-public-transport/mobility-in-graz/schlossberg-lift-and-schlossbergbahn-funicular",
    "Lift and funicular",
    "austria-graz-schlossberg-view",
    "trip-com-hotel-1619693"
  ],
  [
    "Zugspitze and Eibsee",
    "High mountain views",
    "Choose between a summit visit and a ski day before buying a ticket. The summit cable car and the lifts on the ski plateau serve different parts of the mountain. Check each one separately.",
    "For the cable car, plan your journey to Eibsee. A hotel near Badersee in Grainau still requires onward transport.",
    "zugspitze.de/en/Service-information/Facilities",
    "Mountain facilities",
    "germany-zugspitze-summit",
    "trip-com-hotel-3169089"
  ],
  [
    "Tegelberg and Schwangau",
    "Castles and a cable car",
    "If you have timed entry to Neuschwanstein, plan around that first. Leave a separate block for Tegelberg. Compare the snowy trees in the foreground with the view toward the lake to see where the cloud sits.",
    "Stay in Schwangau for a flexible start. From Füssen, check the bus stop for each attraction before leaving the station.",
    "www.tegelbergbahn.de/de/winter/info-preise",
    "Winter information",
    "germany-tegelberg",
    "trip-com-hotel-9036835"
  ],
  [
    "Berchtesgaden and Königssee",
    "A valley day below the peaks",
    "The Stöhrhaus camera looks out from high on the Untersberg. Use it to see the cloud layer. For a lower outing, check departures from Königssee and the last boat back before choosing a stop.",
    "Base yourself in Berchtesgaden for a choice of outings. Confirm the bus to the lake separately. The mountain camera gives no assurance of winter hut access.",
    "www.berchtesgaden.de/koenigssee",
    "Königssee visitor guide",
    "germany-untersberg-stoehrhaus",
    "trip-com-hotel-9917979"
  ],
  [
    "Kampenwand and Chiemsee",
    "Winter walks above the lake",
    "Check the cable car and prepared winter paths at Aschau before heading uphill. When cloud hides the lake, consider a shore visit instead. Leave island sightseeing for a day with enough time for the return boat.",
    "Rosenheim works as a rail base. Allow for the onward journey to Aschau and the transfer to the valley station.",
    "www.kampenwand.de/winter",
    "Winter paths and lifts",
    "germany-kampenwand-chiemsee",
    "trip-com-hotel-9045347--germany-kampenwand-chiemsee"
  ]
];
for(const [index,[country,slug,title]] of winterRoutes.slice(0,2).entries()){
  const url=base+"discover/"+slug+"/";
  const stops=alpineStops.slice(index*4,index*4+4);
  const intro=index===0?"For cross-country skiing, start in Ramsau. Choose Kühtai for downhill skiing or Innsbruck for a cable car trip from the city. Graz suits a weekend of museums and hilltop views.":"Choose Zugspitze for a summit trip, Schwangau for castles and Tegelberg, Berchtesgaden for Königssee or Kampenwand for a winter walk above Chiemsee.";
  const advice=index===0?"For two days in Tyrol, keep the clearer day free for Nordkette and check the ski report for Kühtai. Ramsau and Graz are in Styria. Plan them as a separate trip.":"For a short stay, pick one side of Bavaria. Group Schwangau with the Zugspitze in the west or Chiemsee with Berchtesgaden in the east. Allow a day for each stop.";
  const cards=stops.map(([name,fit,tip,stay,official,action,key,offerId],i)=>{
    const place=placeRows.find(p=>p.id===key);
    const destination=base+"places/"+key+"/";
    const offers=place?.current&&place.hasPlanning?offerForPlace(key):[];
    const pick=offers.find(o=>o.id===offerId&&o.affiliate&&!o.sponsored&&o.intent==="stay");
    const direct=pick?'<a class="booking" href="'+esc(safeHttpUrl(pick.url))+'" data-offer-id="'+esc(pick.id)+'" rel="sponsored noopener noreferrer" target="_blank">'+esc(pick.title)+(pick.intent==="stay"?" · Check rates on ":" · ")+esc(pick.provider)+' ↗</a>':"";
    const view=place?.current?'<a href="'+destination+'">'+esc(place.title)+' camera</a>':"";
    const more=offers.length?'<a href="'+destination+'#planning-links">Travel options ('+offers.length+')</a>':"";
    return '<article id="stop-'+i+'"><small>'+esc(fit)+'</small><h2>'+esc(name)+'</h2><p>'+esc(tip)+'</p><p><strong>Where to stay</strong> '+esc(stay)+'</p><div><a href="https://'+esc(official)+'">'+esc(action)+' ↗</a>'+view+more+direct+'</div></article>';
  }).join("");
  const heading=index===0?"Where to go in Austria in winter":"Winter in Germany’s Bavarian Alps";
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | Earth Right Now</title><meta name="description" content="'+esc(intro)+'"><link rel="canonical" href="'+url+'">'+winterTrail(url,heading)+'<style>'+winterCss+'header{background:'+(index===0?'#55304a':'#184968')+'}.booking{background:#104d4b;color:white}article{border-top:4px solid #86bdb8}footer nav{margin-top:14px}</style></head><body><main><a href="/">Earth Right Now</a> / <a href="/discover/mountains-snow/">Mountains &amp; Snow</a><header>WINTER GUIDE &nbsp; / &nbsp; '+country.toUpperCase()+'<h1>'+heading+'</h1><p>'+esc(intro)+'</p><nav aria-label="Choose a destination">'+stops.map(([name],i)=>'<a href="#stop-'+i+'">'+esc(name)+'</a>').join("")+'</nav></header><p><strong>Planning two days?</strong> '+esc(advice)+'</p><p>Check the camera timestamp and confirm opening times with the operator. Snow in a photo cannot tell you whether a route is open.</p><p><small>Trip.com hotel links are affiliate links. ERN may earn a commission if you book through them.</small></p><section>'+cards+'</section><footer>More winter guides'+winterNav(country)+'</footer></main>'+analyticsScript+'</body></html>';
  fs.mkdirSync("discover/"+slug,{recursive:true});
  fs.writeFileSync("discover/"+slug+"/index.html",html);
}
const japanUrl=base+"discover/winter-in-japan/";
const japanStops=[
  [
    "Kiroro",
    "Ski from a resort base",
    "Stay in Akaigawa if you want to start near the lifts. From Sapporo, arrange both legs of the transfer before buying a day pass. Compare the base camera with the upper lift report before choosing a lesson time.",
    "Kiroro resort",
    "www.kiroro.co.jp/dashboard/",
    "Snow and lifts",
    "trip-com-hotel-107951613",
    "japan-akaigawa-stv-view"
  ],
  [
    "Niseko",
    "Fly in with ski bags",
    "Choose your arrival area before booking a ride. A hotel in Annupuri and a hotel in Hirafu need different drop-offs. Confirm your terminal, ski bag space and the policy for delayed flights. The airport camera only shows the runway.",
    "New Chitose Airport",
    "www.niseko.ne.jp/en/niseko-lift-status/",
    "Lift status",
    "viator-chitose-niseko-private-transfer",
    "japan-shinchitose2-stv-view"
  ],
  [
    "Rusutsu",
    "Start from Sapporo",
    "Compare a return day trip with a night at the resort. Work backwards from your return pickup to allow time for rental returns. When comparing private transfers, check whether the fare covers a return. Confirm the pickup address separately from the station shown on camera.",
    "Sapporo Station",
    "rusutsu.com/en/lift-and-trail-status/",
    "Trails and lifts",
    "viator-rusutsu-sapporo-private-transfer--japan-sapporo-station",
    "japan-sapporo-station"
  ],
  [
    "Sapporo",
    "A snow day without downhill skiing",
    "Start with the view down the ski jump at Okurayama. For a day on foot, check a guided snowshoe outing and confirm the meeting point, footwear and included equipment. Treat the stadium as a separate sightseeing stop.",
    "Okurayama ski jump",
    "www.jrhokkaido.co.jp/global/english/travel/airport.html",
    "Airport trains",
    "viator-sapporo-snowshoe--japan-okurayama-stadium",
    "japan-okurayama-stadium"
  ],
  [
    "Hakkoda",
    "Mountain scenery and an onsen",
    "Choose Aomori city for transport flexibility or Sukayu for a mountain stay. Check the ropeway and return bus before setting out. The Okawara camera shows the mountain outline from a distance. It cannot establish safe ski routes.",
    "Okawara",
    "hakkoda-ropeway.jp/en/fare_time/",
    "Ropeway hours",
    "trip-com-hotel-1652546",
    "japan-hakkoda-mountains"
  ],
  [
    "Noboribetsu",
    "Hot springs after skiing",
    "Allow about 15 minutes by bus from JR Noboribetsu Station to the onsen area, plus waiting time. Stay near Jigokudani to explore in daylight before your bath. Follow local signs if snow or ice closes a path.",
    "Jigokudani valley",
    "www.visit-hokkaido.jp/en/spa/spot/detail_10157.html",
    "Valley access",
    "trip-com-hotel-842622",
    "japan-noboribetsu-jigokudani"
  ],
  [
    "Takayama",
    "A slow day in the Japanese Alps",
    "Use the Miyagawa river view to decide whether to start with a walk or breakfast indoors. Stay near the station for an early onward train, or closer to the old town for a short walk back after dinner. Leave room for winter travel delays.",
    "Miyagawa and Kaji Bridge",
    "www.japan.travel/en/sports/snow/snow-travel/hida-takayama/",
    "Hida winter guide",
    "trip-com-hotel-99850696",
    "takayama-miyagawa"
  ],
  [
    "Kibune, Kyoto",
    "A forest outing from Kyoto",
    "Check the Kifune Shrine view before leaving central Kyoto. Snow is occasional. Allow for the onward journey via Demachiyanagi and Kibuneguchi, and check the last bus back. A Tokyo–Kyoto train ticket covers only the intercity leg.",
    "Kifune Shrine",
    "kyoto.travel/en/getting-around/comfortable-access-to-kurama-kibune/",
    "Local connections",
    "trip-com-train-tokyo-to-kyoto--kyoto-kifune-shrine",
    "kyoto-kifune-shrine"
  ]
];
japanStops.push(["Nozawa Onsen","Ski and stay in a hot spring village","Check the bus from Iiyama before choosing a dinner plan. If a private outdoor bath is important, compare the B and C room descriptions at Nozawa Grand Hotel with the bathroom arrangements at Kiriya Ryokan.","Nozawa Onsen","en.nozawaski.com/access/coming-train-bus/","Train and bus connections","trip-com-nozawa-grand-hotel","japan-nozawa-onsen"]);
const japanCards=japanStops.map(([name,fit,tip,label,official,action,offerId,key],i)=>{
  const place=placeRows.find(p=>p.id===key);
  const url=base+"places/"+key+"/";
  const offers=place?.current&&place.hasPlanning?offerForPlace(key):[];
  const bookingIds=key==="japan-nozawa-onsen"?[offerId,"trip-com-hotel-5152314"]:[offerId];
  const picks=bookingIds.map(id=>offers.find(o=>o.id===id&&o.affiliate&&!o.sponsored)).filter(Boolean);
  const direct=picks.map(pick=>'<a class="booking" href="'+esc(safeHttpUrl(pick.url))+'" data-offer-id="'+esc(pick.id)+'" rel="sponsored noopener noreferrer" target="_blank">'+esc(pick.title)+(pick.intent==="stay"?" · Check rates on ":" · ")+esc(pick.provider)+' ↗</a>').join("");
  const camera=place?.current?'<a href="'+url+'">'+esc(label)+' camera</a>':"";
  const more=offers.length?'<a href="'+url+'#planning-links">'+esc(label)+' travel options ('+offers.length+')</a>':"";
  const extra=i===1?'<a href="https://www.niseko.ne.jp/en/livecamera/">Niseko webcams ↗</a>':i===0?'<a href="https://www.kiroro.co.jp/livecamera/">Slope cameras ↗</a>':"";
  return '<article id="stop-'+i+'"><small>'+esc(fit)+'</small><h2>'+esc(name)+'</h2><p>'+esc(tip)+'</p><div>'+camera+extra+'<a href="https://'+esc(official)+'">'+esc(action)+' ↗</a>'+more+direct+'</div></article>';
}).join("");
const japanHtml='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Winter in Japan – Ski Resorts and Onsen | Earth Right Now</title><meta name="description" content="Compare Kiroro, Niseko and Rusutsu, plan an onsen break or explore Takayama and Kyoto in winter with cameras, transport tips and resort reports."><link rel="canonical" href="'+japanUrl+'">'+winterTrail(japanUrl,"Winter in Japan")+'<style>'+winterCss+'header{background:linear-gradient(125deg,#112f48,#275879)}.booking{background:#114e54;color:white}article{border-top:4px solid #84c8c0}</style></head><body><main><a href="/">Earth Right Now</a> / <a href="/discover/mountains-snow/">Mountains &amp; Snow</a><header>JAPAN &nbsp; / &nbsp; WINTER GUIDE<h1>Where to go in Japan this winter</h1><p>For a ski holiday, compare Kiroro, Niseko and Rusutsu. For a slower trip, pair Sapporo with a night in Noboribetsu. Already on Honshu? Look at Hakkoda, Takayama or Kibune.</p><nav aria-label="Choose a destination">'+japanStops.map(([name],i)=>'<a href="#stop-'+i+'">'+esc(name)+'</a>').join("")+'</nav></header>'+
'<p>Check camera timestamps in Japan time. Use the resort report for open runs and the transport operator for departures. City and airport views only show local conditions.</p><p><small>Booking links to Trip.com and Viator are affiliate links. ERN may earn a commission if you book through them.</small></p><section><h2>Plan your ski stay</h2><p>On Honshu, check how the bus from Iiyama fits your check-in time. In Hokkaido, match your flight to a resort transfer before choosing a room.</p>'+guideLink("japan-nozawa-onsen")+guideLink("japan-shinchitose2-stv-view")+'</section><section>'+japanCards+'</section><footer>'+winterNav("Japan")+'<a href="/places/?resources=planning">Explore more destinations →</a></footer></main>'+analyticsScript+'</body></html>';
fs.mkdirSync("discover/winter-in-japan",{recursive:true});
fs.writeFileSync("discover/winter-in-japan/index.html",japanHtml);
const skiHtml='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Where to ski in Switzerland | 7 resorts, webcams &amp; snow reports | Earth Right Now</title><meta name="description" content="Compare seven Swiss ski resorts by train access, where to stay and skiing style. Check official webcams, lift status and snow reports before you leave."><link rel="canonical" href="'+skiUrl+'">'+winterTrail(skiUrl,"Where to ski in Switzerland")+'<style>'+
winterCss+'</style></head><body><main><a href="/">Earth Right Now</a> / <a href="/discover/mountains-snow/">Mountains &amp; Snow</a><header>SWITZERLAND &nbsp; / &nbsp; SKI GUIDE<h1>Where to ski in Switzerland</h1><p>Coming from Lucerne for the day? Start with Engelberg. For a car-free week, look at Bettmeralp in the Aletsch Arena. For a snowpark near the train, try Davos.</p><nav aria-label="Jump to a resort">'+skiAreas.map(([name],i)=>'<a href="#area-'+i+'">'+name+'</a>').join("")+'</nav></header>'+
'<p>Open the resort webcam and check its timestamp. Then confirm open runs, lift hours and your route back on the official report. A clear view alone cannot tell you whether a piste is open.</p><p><a href="https://www.sbb.ch/en">Check train and bus connections with SBB ↗</a></p><p><small>Travel partner links on this guide and destination pages are affiliate links. ERN may earn a commission if you book through them.</small></p><section>'+skiCards+'</section><footer>'+winterNav("Switzerland")+'<a href="/places/?resources=planning">Explore more destinations with travel options →</a></footer></main>'+analyticsScript+'</body></html>';
fs.mkdirSync("discover/skiing-in-switzerland",{recursive:true});
fs.writeFileSync("discover/skiing-in-switzerland/index.html",skiHtml);

const discoverRows=[];
const drivePilotCollections=new Set(["islands-coastal-escapes","harbours-waterfronts","lakes-waterfalls-fjords","mountains-snow","cities-streets"]);
const drivePilotScript=`<script nowprocket data-noptimize="1" data-cfasync="false" data-wpfc-render="false" seraph-accel-crit="1" data-no-defer="1" data-cmp-ab="2">
document.addEventListener("DOMContentLoaded", function () {
  var button = document.getElementById("enable-travelpayouts-offers");
  var status = document.getElementById("travelpayouts-offers-status");
  if (!button || !status) return;
  button.addEventListener("click", function () {
    button.disabled = true;
    status.textContent = "Loading booking offers…";
    var script = document.createElement("script");
    script.async = 1;
    script.setAttribute("data-cmp-ab","2");
    script.src = 'https://emrldtp.com/NTc4OTE3.js?t=578917';
    script.addEventListener("load", function () {
      status.textContent = "Booking tool loaded. Available offers may appear on this page.";
    }, { once: true });
    script.addEventListener("error", function () {
      status.textContent = "Booking tool unavailable. Try again.";
      script.remove();
      button.disabled = false;
    }, { once: true });
    document.head.appendChild(script);
  });
});
</script>`;
const drivePilotDisclosure='<p><small><button id="enable-travelpayouts-offers" type="button">Show booking offers</button> <span id="travelpayouts-offers-status" role="status"></span> Travelpayouts Drive uses cookies and browsing data to select offers and track referrals. ERN may earn a commission. <a href="https://support.travelpayouts.com/hc/en-us/articles/42058019787794-Travelpayouts-Tools-Privacy-Policy">Travelpayouts privacy information</a>.</small></p>';
for(const def of discoverDefinitions){
  const rows=editorialCollectionRows(structuredRows,def).sort((a,b)=>Number(b.current)-Number(a.current)||a.country.localeCompare(b.country)||a.title.localeCompare(b.title));
  const url=base+"discover/"+def.id+"/";
  const items=rows.map(p=>'<li><a href="'+base+'places/'+encodeURIComponent(p.id)+'/"><strong>'+esc(p.title)+'</strong></a><span>'+esc([p.region,p.country].filter(Boolean).join(", "))+'</span><small>'+(p.current?'Current verified view available':p.scheduled?'Verified source, outside published live hours':'ERN source')+'</small>'+tripPlanningLink(p)+'</li>').join("");
  const data={"@context":"https://schema.org","@graph":[
    {"@type":"CollectionPage","@id":url,"url":url,"name":def.title+" — Earth Right Now","description":def.description,"isPartOf":{"@id":base+"#website"},"mainEntity":{"@id":url+"#list"}},
    {"@type":"ItemList","@id":url+"#list","name":def.title,"numberOfItems":rows.length,"itemListElement":rows.map((p,i)=>({"@type":"ListItem","position":i+1,"name":p.title,"url":base+"places/"+encodeURIComponent(p.id)+"/"}))},
    {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Earth Right Now","item":base},{"@type":"ListItem","position":2,"name":"Discover","item":base+"discover/"},{"@type":"ListItem","position":3,"name":def.title,"item":url}]}
  ]};
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(def.title)+' — Earth Right Now</title><meta name="description" content="'+esc(def.description)+'"><meta name="robots" content="index,follow"><meta name="googlebot" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="canonical" href="'+url+'">'+feedAlternate+''+discoveryAlternates(def.id)+'<meta property="og:site_name" content="Earth Right Now"><meta property="og:title" content="'+esc(def.title)+' — Earth Right Now"><meta property="og:description" content="'+esc(def.description)+'"><meta property="og:type" content="website"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><script type="application/ld+json">'+JSON.stringify(data).replace(/</g,"\\u003c")+'</script><style>:root{color-scheme:dark}body{margin:0;background:#062f2b;color:#f2f8f6;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1000px;margin:auto;padding:56px 24px 88px}a{color:#b5e2d7}h1{font:500 clamp(2.8rem,7vw,5rem)/1 Georgia,serif;margin:.25em 0}.intro{max-width:720px;color:#c9dad5}.grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.grid li{border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:16px;background:rgba(255,255,255,.04)}.grid strong,.grid span,.grid small{display:block}.grid span{color:#a9c7bf;margin:.25rem 0}.grid small{color:#c9dad5}.ern-breadcrumb{display:flex;gap:.55rem;flex-wrap:wrap}.discover-nav,.language-nav{display:flex;gap:.6rem;flex-wrap:wrap;margin:1.5rem 0}.discover-nav a,.language-nav a{border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:.5rem .75rem;text-decoration:none}.language-nav a[aria-current="page"]{background:#fff;color:#123b34}.collection-share{border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#f2f8f6;border-radius:999px;padding:.65rem .9rem;font:inherit;cursor:pointer}</style></head><body><main><nav class="ern-breadcrumb" aria-label="Breadcrumb"><a href="'+base+'">Earth Right Now</a><span>›</span><a href="'+base+'discover/">Discover</a><span>›</span><span aria-current="page">'+esc(def.title)+'</span></nav>'+languageNav("en",def.id)+'<h1>'+esc(def.title)+'</h1><p class="intro">'+esc(def.description)+' ERN only lists destinations whose current/scheduled truth passes the same fail-closed discovery rules used elsewhere.</p>'+(def.id==="mountains-snow"?winterNav():"")+'<nav class="discover-nav" aria-label="Explore categories">'+discoverDefinitions.filter(x=>x.id!==def.id).map(x=>'<a href="'+base+'discover/'+x.id+'/">'+esc(x.title)+'</a>').join("")+'</nav><p><button class="collection-share" type="button">Share this collection</button></p><ul class="grid">'+items+'</ul>'+collectionShareScript('Copied','Explore this Earth Right Now collection.')+'</main>'+analyticsScript+'</body></html>';
  const drivePilot=drivePilotCollections.has(def.id)&&!/data-offer-id=|rel="sponsored/.test(html);
  const page=drivePilot?html.replace("</head>",drivePilotScript+"</head>").replace('<ul class="grid">',drivePilotDisclosure+'<ul class="grid">'):html;
  const dir="discover/"+def.id;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+"/index.html",page);
  discoverRows.push({id:def.id,title:def.title,description:def.description,count:rows.length,url,lastmod:latestDate(rows)||latestDate(sources)||staticLastmod});
}
const discoverIndexData={"@context":"https://schema.org","@graph":[
 {"@type":"CollectionPage","@id":base+"discover/","url":base+"discover/","name":"Discover Earth Right Now","description":"Browse truthful current Earth views by place type and mood.","isPartOf":{"@id":base+"#website"},"mainEntity":{"@id":base+"discover/#list"}},
 {"@type":"ItemList","@id":base+"discover/#list","name":"Discover Earth Right Now","numberOfItems":discoverRows.length,"itemListElement":discoverRows.map((x,i)=>({"@type":"ListItem","position":i+1,"name":x.title,"url":x.url}))}
]};
const discoverIndexItems=discoverRows.map(x=>'<li><a href="'+x.url+'"><strong>'+esc(x.title)+'</strong></a><span>'+x.count+' current/schedule-verified place'+(x.count===1?'':'s')+'</span><small>'+esc(x.description)+'</small></li>').join("");
// Editorial choices remain visible independently of affiliate eligibility.
const tripIdeas=[
  [
    "farchant-zugspitze",
    "Farchant and Zugspitze, Germany",
    "Use Grainau as a regional base",
    "Das Badersee is in Grainau. Check the onward route to Farchant and allow time for a separate trip to the Zugspitze.",
    "trip-com-hotel-3169089--farchant-zugspitze"
  ],
  [
    "nz-orewa-beach",
    "Ōrewa Beach, New Zealand",
    "Visit Ōrewa from Auckland",
    "The hotel is on Auckland’s Viaduct Harbour. Plan the separate trip north to Ōrewa Beach.",
    "trip-com-hotel-2565038--nz-orewa-beach"
  ],
  [
    "nz-muriwai-golf-links",
    "Muriwai, New Zealand",
    "Plan a coastal trip from Auckland",
    "The hotel is in central Auckland. Check transport to Muriwai and confirm any golf arrangements with the club.",
    "trip-com-hotel-2565038--nz-muriwai-golf-links"
  ],
  [
    "takayama-miyagawa",
    "Miyagawa and Kaji Bridge, Takayama, Japan",
    "Stay in Takayama",
    "Compare an old-town stay with hotels closer to your arrival point. The camera looks across the Miyagawa at Kaji Bridge.",
    "trip-com-hotel-45765538",
    "trip-com-hotel-99850696",
    "trip-com-hotel-21850710"
  ],
  [
    "us-ski-santa-fe",
    "Ski Santa Fe, New Mexico",
    "Use Santa Fe as your base",
    "Both hotels are in Santa Fe. Plan the separate trip to the ski area and check transport and operating hours before setting out.",
    "trip-com-hotel-2872060",
    "trip-com-hotel-2872170"
  ],
  [
    "swiss-bettmerhorn",
    "Bettmerhorn, Switzerland",
    "Stay in Bettmeralp village",
    "Choose a village base and check the cable car schedule for the separate trip to Bettmerhorn.",
    "trip-com-hotel-9837840",
    "trip-com-hotel-1611607"
  ],
  [
    "swiss-moosfluh-aletsch",
    "Moosfluh and the Aletsch Glacier, Switzerland",
    "Use Brig as a valley base",
    "These hotels are in Brig. Plan the onward journey to Riederalp and check the Moosfluh lift schedule.",
    "trip-com-hotel-9032724",
    "trip-com-hotel-25660987"
  ],
  [
    "nz-ruapehu",
    "Mount Ruapehu, New Zealand",
    "Compare Whakapapa Village and Waimarino",
    "Check where each hotel is, then plan onward transport to the places you want to visit around Ruapehu.",
    "trip-com-hotel-3445826",
    "trip-com-hotel-747071"
  ],
  [
    "swiss-engstligenalp",
    "Engstligenalp, Switzerland",
    "Stay in Adelboden village",
    "Check the onward route to the Engstligenalp cable car when choosing a hotel in Adelboden.",
    "trip-com-hotel-2564588",
    "trip-com-hotel-4233269"
  ],
  [
    "swiss-tschentenalp",
    "Tschentenalp, Switzerland",
    "Stay below Tschentenalp",
    "Choose a village hotel and check the walking route to the Tschentenalp gondola.",
    "trip-com-hotel-4340218",
    "trip-com-hotel-4224373"
  ],
  [
    "swiss-sillerenbuehl",
    "Sillerenbühl, Switzerland",
    "Plan your trip from Adelboden",
    "These hotels are in Adelboden village. Check how you’ll reach the Sillerenbahn and confirm operating hours.",
    "trip-com-hotel-9704544",
    "trip-com-hotel-9675506"
  ],
  [
    "japan-akaigawa-stv-view",
    "Kiroro and Akaigawa, Japan",
    "Stay at Kiroro",
    "Compare the route from your accommodation to the lifts you want to use and confirm how you’ll get to the resort.",
    "trip-com-hotel-107951613",
    "trip-com-hotel-43251834"
  ],
  [
    "japan-grandeco-resort",
    "Grandeco and Urabandai, Japan",
    "Compare resort and Urabandai stays",
    "Check whether your hotel is at Grandeco or elsewhere in Urabandai. Allow time for onward travel to the ski area.",
    "trip-com-hotel-107746793",
    "trip-com-hotel-4494248",
    "trip-com-hotel-1483374"
  ],
  [
    "nz-fox-glacier",
    "Fox Glacier, New Zealand",
    "Stay in nearby Franz Josef",
    "The hotel is in Franz Josef. Plan the separate drive to Fox Glacier and check the route before travelling.",
    "trip-com-hotel-2197384--nz-fox-glacier"
  ],
  [
    "ch-faulensee-lake",
    "Faulensee, Switzerland",
    "Stay on Lake Thun",
    "Check how you’ll reach your hotel and the lakeshore if you arrive by public transport.",
    "trip-com-hotel-2547575"
  ],
  [
    "germany-untersberg-stoehrhaus",
    "Untersberg and Berchtesgaden, Germany",
    "Stay in central Berchtesgaden",
    "Plan the separate journey to your chosen mountain access point. Check the forecast and trail conditions before setting out.",
    "trip-com-hotel-9917979"
  ],
  [
    "germany-kampenwand-chiemsee",
    "Kampenwand and Chiemsee, Germany",
    "Use Rosenheim as a base",
    "These hotels are in Rosenheim. Allow time to reach Aschau and check the cable car’s operating hours before travelling.",
    "trip-com-hotel-9045347--germany-kampenwand-chiemsee",
    "trip-com-hotel-11068205--germany-kampenwand-chiemsee",
    "trip-com-hotel-75487263--germany-kampenwand-chiemsee"
  ],
  [
    "ca-sun-peaks-resort",
    "Sun Peaks, Canada",
    "Stay in the resort village",
    "Compare the walk to the lifts, luggage arrangements and your transport into the village.",
    "trip-com-hotel-2219838",
    "trip-com-hotel-71957308",
    "trip-com-hotel-2219818"
  ],
  [
    "austria-ramsau-lindenhof",
    "Ramsau am Dachstein, Austria",
    "A village base near the Dachstein",
    "Check the hotel’s location against the trail or lift you plan to use.",
    "trip-com-hotel-10950784"
  ],
  [
    "germany-zugspitze-summit",
    "Zugspitze, Germany",
    "Stay below the summit in Grainau",
    "Stay near Badersee and plan the separate trip to the Eibsee cable car. Check summit visibility and operating hours.",
    "trip-com-hotel-3169089"
  ],
  [
    "germany-tegelberg",
    "Tegelberg and Schwangau, Germany",
    "Stay in Schwangau",
    "Check the route from the hotel to the cable car and confirm its operating hours before heading out.",
    "trip-com-hotel-9036835"
  ],
  [
    "japan-tsurumi-garan",
    "Mount Tsurumi and Beppu, Japan",
    "Stay near Beppu Station",
    "Use Beppu as your base and plan the separate trip to the mountain area.",
    "trip-com-hotel-112864248"
  ],
  [
    "japan-mount-tokachi",
    "Mount Tokachi, Hokkaido, Japan",
    "Stay in Shirogane Onsen",
    "Check the road and seasonal access to the mountain before planning an outing from Shirogane Onsen.",
    "trip-com-hotel-1483456"
  ],
  [
    "japan-ito-ohara-coast",
    "Itō and the Ōhara coast, Japan",
    "Stay in central Itō",
    "Compare the hotel’s location with the shoreline you want to visit and allow time for the onward trip.",
    "trip-com-hotel-5529110"
  ],
  [
    "italy-sirmione-lake",
    "Sirmione, Italy",
    "Stay in the historic centre",
    "Ask the hotel about arrival and parking if you plan to drive into Sirmione’s old town.",
    "trip-com-hotel-3485468"
  ],
  [
    "nz-gisborne-river-marina",
    "Gisborne River & Marina, New Zealand",
    "Stay near the river and port",
    "Choose a central base for the waterfront and check the rental desk’s hours if you’re flying into Gisborne.",
    "trip-com-hotel-744904",
    "trip-com-car-rental-gisborne-airport--nz-gisborne-river-marina"
  ],
  [
    "nz-gisborne-wainui-beach",
    "Wainui Beach, New Zealand",
    "Visit the beach from Gisborne",
    "The hotel is in central Gisborne. Plan onward travel to the beach and check daylight conditions before setting out.",
    "trip-com-hotel-744904--nz-gisborne-wainui-beach",
    "trip-com-car-rental-gisborne-airport--nz-gisborne-wainui-beach"
  ],
  [
    "swiss-bettmeralp-village",
    "Bettmeralp, Switzerland",
    "Stay in the mountain village",
    "Compare the hotel’s route from the cable car station and ask how to handle luggage for a late arrival.",
    "trip-com-hotel-4375608",
    "trip-com-hotel-9477070"
  ],
  [
    "swiss-riederalp-village",
    "Riederalp, Switzerland",
    "Stay near Riederfurka",
    "Compare the walk from your cable car arrival station and check the hotel’s luggage arrangements.",
    "trip-com-hotel-9851404",
    "trip-com-hotel-9851402"
  ],
  [
    "switzerland-glacier3000",
    "Glacier 3000, Switzerland",
    "Stay in Les Diablerets",
    "Plan the separate trip to the cable car at Col du Pillon. Check operating hours and transport before booking your stay.",
    "trip-com-hotel-22825513"
  ],
  [
    "nz-whakapapa",
    "Whakapapa, New Zealand",
    "Stay below Mount Ruapehu",
    "Compare a stay in Whakapapa Village with a base in Waimarino. Check the resort report and onward transport before choosing where to stay.",
    "trip-com-hotel-3445826--nz-whakapapa",
    "trip-com-hotel-747071--nz-whakapapa"
  ],
  [
    "nz-napier",
    "Napier, New Zealand",
    "Stay by Marine Parade",
    "If you plan to walk the waterfront and the Art Deco centre, compare the hotel location with the route you want to take.",
    "trip-com-hotel-743746"
  ],
  [
    "nz-omaka",
    "Omaka and Blenheim, New Zealand",
    "A Blenheim base for Omaka",
    "Use Blenheim as a base and plan the separate trip to Omaka. Check the aviation centre’s opening hours before setting out.",
    "trip-com-hotel-743682"
  ],
  [
    "mendoza-plaza-independencia",
    "Mendoza, Argentina",
    "City sights and a winery outing",
    "Start around Plaza Independencia and set aside another part of your visit for Luján de Cuyo. Confirm the pickup point separately for each outing.",
    "viator-mendoza-plaza-independencia-city-tour",
    "viator-mendoza-lujan-de-cuyo-winery-tour"
  ],
  [
    "japan-mount-aso",
    "Mount Aso, Kyushu, Japan",
    "Kusasenri from Fukuoka or Kumamoto",
    "Choose the trip that starts where you are staying. Ask the operator about the day’s itinerary and check official access information before travelling.",
    "viator-fukuoka-aso-kusasenri-day-trip",
    "viator-kumamoto-aso-takachiho-private-day-trip"
  ],
  [
    "reykjavik",
    "Reykjavík, Iceland",
    "Old Harbour cruise and city stay",
    "Check the marine forecast before choosing a sailing. If you are flying in, compare airport rental pickup hours and the drive to your hotel.",
    "viator-reykjavik-old-harbour-whale-watching",
    "trip-com-hotel-2564571",
    "economybookings-keflavik-airport-car-rental"
  ],
  [
    "nz-dunedin-city",
    "Dunedin, New Zealand",
    "Historic city on foot",
    "Start with a city walk if your time is limited. If you're also heading out to the peninsula, compare pickup locations and leave time for the drive.",
    "viator-dunedin-darkest-heritage-walk",
    "trip-com-hotel-3803606",
    "economybookings-dunedin-car-rental"
  ],
  [
    "finland-himos",
    "Himos, Finland",
    "Stay near the ski area",
    "Compare the apartment address with the lifts you plan to use. Check check-in instructions and how you will get there with your ski gear.",
    "trip-com-hotel-5241031"
  ],
  [
    "auckland-viaduct-harbour",
    "Auckland Viaduct Harbour, New Zealand",
    "Stay near the waterfront",
    "Compare a room at The Sebel with your plans for the harbour. Check the exact boarding pier for any cruise and leave enough time to walk from the hotel.",
    "trip-com-hotel-2565038",
    "economybookings-auckland-car-rental",
    "viator-auckland-harbour-yacht-sailing",
    "viator-auckland-half-day-shore-excursion"
  ],
  [
    "nz-okahu-bay",
    "Auckland, New Zealand",
    "Harbour stay and city transfers",
    "The camera looks across Ōkahu Bay. The Sebel is at Viaduct Harbour in the city centre. Check the pier on your cruise ticket and use your hotel address for airport pickup.",
    "trip-com-hotel-2565038--nz-okahu-bay",
    "viator-auckland-harbour-cruise--nz-okahu-bay",
    "welcome-pickups-okahu-auckland-transfer"
  ],
  [
    "new-york-harbor",
    "Brooklyn, New York",
    "Two waterfront routes",
    "The skyline camera overlooks the East River from the Navy Yard. Choose a guided visit there or a public walk in Brooklyn Bridge Park. Allow travel time between the two.",
    "viator-brooklyn-navy-yard-highlights",
    "trip-com-hotel-7618961"
  ],
  [
    "japan-hakkoda-mountains",
    "Hakkoda, Japan",
    "Mountain inn or Aomori base",
    "Choose Sukayu for an onsen stay or Aomori for a city departure. Confirm that your custom tour includes Hakkoda and ask where the driver can collect you.",
    "trip-com-hotel-1652546",
    "trip-com-hotel-1678795",
    "viator-aomori-hakkoda-custom-selected"
  ],
  [
    "japan-nozawa-onsen",
    "Nozawa Onsen, Nagano, Japan",
    "Ski village stays",
    "Choose your room around the first and last hours of your day. A skier with an early lesson needs a short route to the rental desk. A family arriving late needs a check-in time that works with the last bus.",
    "trip-com-nozawa-grand-hotel",
    "trip-com-hotel-5152314",
    "viator-nozawa-onsen-snowboard-companion"
  ],
  [
    "japan-shinchitose2-stv-view",
    "New Chitose Airport, Hokkaido, Japan",
    "Hokkaido ski transfers",
    "Start with the exact hotel entrance and the time you expect to leave baggage claim. A direct ride to Niseko and a transfer from Sapporo to Kiroro have different starting points. Check both ends before comparing prices.",
    "viator-chitose-niseko-private-transfer",
    "trip-com-train-new-chitose-airport-to-sapporo-hokkaido"
  ],
  [
    "taitung-jinzun",
    "Jinzun, Donghe Township, Taiwan",
    "Taiwan coast stays",
    "Stay on the coast if your priority is an early morning at Jinzun. Choose a city base if you want more flexibility for dinner and an onward train. The key question is how you will get back after your last coastal stop.",
    "trip-com-hotel-19832601",
    "viator-eastern-taiwan-private-tour"
  ],
  [
    "swiss-titlis-summit",
    "Engelberg, Switzerland",
    "Titlis from Lucerne or overnight",
    "For an early mountain start, compare these two Engelberg hotels. If you stay in Lucerne, check the train and lift package before buying separate tickets.",
    "trip-com-hotel-2488690",
    "trip-com-hotel-3122134",
    "viator-titlis-lucerne-train-and-lift"
  ],
  [
    "nz-lake-tekapo",
    "Lake Tekapo, New Zealand",
    "A night under the stars",
    "Check your return time from Mount John before choosing accommodation. If cloud threatens, compare the indoor astronomy experience and the outdoor cancellation terms.",
    "trip-com-hotel-747036",
    "viator-tekapo-mount-john-observatory-selected",
    "viator-tekapo-indoor-dark-sky",
    "viator-tekapo-mt-cook-return-shuttle"
  ],
  [
    "davos-jakobshorn",
    "Davos, Switzerland",
    "A base for Jakobshorn",
    "Compare the hotel location with your excursion meeting point. Check whether you need separate transport to the lift and whether tickets are included.",
    "trip-com-hotel-2214725",
    "viator-davos-jakobshorn-activities"
  ],
  [
    "nz-franz-josef-glacier",
    "Franz Josef, New Zealand",
    "Glacier flight and overnight stay",
    "Confirm the departure village and weather policy before reserving a flight. An overnight stay gives you another chance to fly if the operator can reschedule.",
    "trip-com-hotel-2197384",
    "viator-franz-josef-helicopter"
  ],
  [
    "us-smokies-newfound-gap",
    "Newfound Gap, USA",
    "Smoky Mountains from Gatlinburg",
    "Check US 441 conditions and confirm the overlook is on your itinerary before choosing a tour.",
    "viator-great-smoky-mountains-public--us-smokies-newfound-gap"
  ],
  [
    "bangkok-sukhumvit-road",
    "Bangkok, Thailand",
    "Bangkok airport to Sukhumvit hotels",
    "Two hotels with Sukhumvit in the name can be a long way apart. Pin the lobby and the nearest station exit before choosing how to get there.",
    "welcome-pickups-bangkok-transfer",
    "klook-bangkok-sukhumvit-road"
  ],
  [
    "thailand-phuket-karon",
    "Karon, Phuket, Thailand",
    "Phuket airport to Karon Beach",
    "Choose the Smart Bus if the Karon stop leaves you with an easy walk. A hotel above the beach can make a door-to-door ride worth the extra cost.",
    "viator-phuket-public",
    "economybookings-phuket-airport-car-rental"
  ],
  [
    "singapore-woodlands-causeway",
    "Woodlands, Singapore",
    "Woodlands Causeway to Singapore",
    "Heading into Singapore from Johor Bahru? The Causeway image marked “Towards Johor” shows the opposite direction. Look at the direction label before judging the queue.",
    "klook-singapore-woodlands-causeway"
  ],
  [
    "japan-noboribetsu-jigokudani",
    "Noboribetsu, Hokkaido, Japan",
    "Noboribetsu day trip or onsen stay?",
    "If the baths and a relaxed dinner are your priorities, stay overnight. If Hell Valley and Lake Toya are the main draw, compare the sightseeing stops on a day tour.",
    "trip-com-hotel-842622",
    "viator-noboribetsu-lake-toya-nature--japan-noboribetsu-jigokudani",
    "trip-com-car-rental-new-chitose-airport--japan-noboribetsu-jigokudani"
  ],
  [
    "wanaka-roys-peak-town-view",
    "Wānaka, New Zealand",
    "From the airport to the lake",
    "Compare pickups from Queenstown Airport and check which Wānaka stop is closest to your accommodation. Use the Roys Peak view and the sailing schedule when choosing a lake outing.",
    "viator-queenstown-airport-to-wanaka",
    "economybookings-queenstown-airport-car-rental",
    "viator-wanaka-mou-waho-water-taxi--wanaka-roys-peak-town-view",
    "trip-com-hotel-2198195",
    "trip-com-hotel-742932"
  ],
  [
    "levi-ski-resort",
    "Levi, Finland",
    "A village base",
    "For a trip without a car, compare the walk from your hotel to the village centre with the pickup point for your outing. Check which activities run on your dates.",
    "trip-com-hotel-2164910",
    "viator-levi-husky-self-drive-five-km"
  ],
  [
    "finland-yllas",
    "Ylläs, Finland",
    "Choose your side of the fell",
    "Compare a gondola-side hotel in Ylläsjärvi with a village stay in Äkäslompolo. Use the winter bus timetable to work out whether you can reach your first lift or trail.",
    "trip-com-hotel-5931460",
    "trip-com-hotel-4424839",
    "trip-com-hotel-2150123",
    "viator-yllas-kesanki-snowshoe",
    "viator-yllas-snowmobile-ice-fishing"
  ],
  [
    "taiwan-yehliu",
    "Yehliu, Taiwan",
    "North coast on foot",
    "Choose an overnight stay near the park for an early start. For a day trip from Taipei, check the last return bus and leave time for the walk back to the stop.",
    "kkday-yehliu-geopark-admission",
    "trip-com-hotel-1012342"
  ],
  [
    "nz-greymouth",
    "Greymouth, New Zealand",
    "West Coast by rail",
    "For a train journey east to Christchurch, check the departure day before reserving a room. Ask your hotel about luggage storage if you plan a walk before boarding.",
    "viator-greymouth-tranzalpine",
    "trip-com-hotel-1372665"
  ],
  [
    "japan-sapporo-station",
    "Sapporo, Japan",
    "Airport to city",
    "Compare your arrival time at New Chitose with the last train to Sapporo. If you have an early departure the next day, check the route from the hotel to the platform.",
    "trip-com-train-new-chitose-airport-to-sapporo-hokkaido--japan-sapporo-station",
    "trip-com-hotel-705159"
  ],
  [
    "switzerland-bern-casino",
    "Bern, Switzerland",
    "Old Town on foot",
    "Start with the cathedral skyline, then choose a walk through the Old Town. If you arrive by train, check the meeting point before taking your bags to the hotel.",
    "viator-bern-unesco-walk",
    "trip-com-hotel-2134821"
  ],
  [
    "hong-kong-victoria-harbour",
    "Hong Kong",
    "Evening on the harbour",
    "Check visibility across the water before choosing an evening cruise. Confirm which side of the harbour your boat leaves from and whether it returns to the same pier.",
    "viator-victoria-harbour-evening-cruise-selected"
  ]
];
const drivePilotGuides=new Set([
  "bangkok-to-koh-samui",
  "where-to-stay-in-kyoto-for-fushimi-inari",
  "new-chitose-to-niseko-or-kiroro",
  "auckland-harbour-hotels-and-tours",
  "bangkok-airport-to-sukhumvit",
  "victoria-harbour-ferry-or-cruise",
  "brooklyn-waterfront-where-to-stay",
  "bern-old-town-day-trip-or-overnight",
  "greymouth-to-christchurch-tranzalpine",
  "where-to-stay-in-levi-without-a-car",
  "hakkoda-where-to-stay",
  "gatlinburg-to-newfound-gap",
  "woodlands-causeway-to-singapore",
  "noboribetsu-day-trip-or-overnight",
  "new-chitose-airport-to-sapporo"
]);
for(const [key,slug,title,description,region,intro,sections] of decisionGuides){
  const place=placeRows.find(row=>row.id===key);
  if(!place)continue;
  const offers=place.current&&place.hasPlanning?offerForPlace(key):[];
  const url=base+"discover/"+slug+"/";
  const cards=sections.map(([heading,body,source,label,id],index)=>{
    const offer=offers.find(o=>o.id===id&&o.affiliate&&!o.sponsored);
    const partner=offer?'<a href="'+esc(safeHttpUrl(offer.url))+'" data-offer-id="'+esc(id)+'" target="_blank" rel="sponsored noopener noreferrer">'+(/^Explore /i.test(offer.title)?"":offer.intent==="stay"?"Check rates for ":offer.intent==="transport"?"Check prices for ":"Check dates for ")+esc(offer.title)+' · '+esc(offer.provider)+' ↗</a>':"";
    return '<article'+(id==="viator-phuket-public"?' id="island-tours"':tripChoices[key]?' id="choice-'+index+'"':'')+'><h2>'+esc(heading)+'</h2><p>'+esc(body)+'</p><div>'+(source?'<a href="'+esc(source)+'">'+esc(label)+'</a>':"")+partner+'</div></article>';
  }).join("");
  const shortcuts=tripShortcuts(key,offers,sections);
  const drivePilot=drivePilotGuides.has(slug)&&![cards,shortcuts].some(html=>html.includes('rel="sponsored'));
  const onward={
    "japan-shinchitose2-stv-view":["japan-sapporo-station","japan-noboribetsu-jigokudani"],
    "japan-sapporo-station":["japan-shinchitose2-stv-view","japan-noboribetsu-jigokudani"],
    "japan-noboribetsu-jigokudani":["japan-sapporo-station","japan-shinchitose2-stv-view"],
    "japan-nozawa-onsen":["japan-hakkoda-mountains"],
    "japan-hakkoda-mountains":["japan-nozawa-onsen"],
    "levi-ski-resort":["finland-yllas"],
    "finland-yllas":["levi-ski-resort"],
    "bangkok-sukhumvit-road":["thailand-phuket-karon"],
    "thailand-phuket-karon":["bangkok-sukhumvit-road"]
  }[key]||[];
  const relatedTrips=onward.filter(id=>placeRows.some(row=>row.id===id)).map(guideLink).join("");
  const shortTitle=slug==="wanaka-roys-peak-or-mou-waho"?"Wānaka: Roys Peak or Mou Waho Island?":title;
  const trail={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[["Earth Right Now",base],["Year-round trip ideas",base+"discover/#year-round"],[title,url]].map(([name,item],i)=>({"@type":"ListItem",position:i+1,name,item}))};
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(shortTitle)+' | Earth Right Now</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+url+'"><meta name="robots" content="index,follow"><script type="application/ld+json">'+JSON.stringify(trail).replace(/</g,"\\u003c")+'</script><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+url+'"><meta property="og:type" content="article"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><style>'+winterCss+'</style>'+(drivePilot?drivePilotScript:'')+'</head><body><main><nav><a href="/">Earth Right Now</a><a href="/discover/#year-round">Year-round trip ideas</a></nav><header>'+esc(region)+'<h1>'+esc(title)+'</h1><p>'+esc(intro)+'</p></header><a href="/places/'+key+'/">Check the camera status in '+esc(region)+' →</a><p><small>Earth Right Now may earn a commission on eligible bookings through affiliate links. Check prices and availability with the provider.</small></p>'+(drivePilot?drivePilotDisclosure:'')+shortcuts+'<section>'+cards+'</section><footer>'+relatedTrips+'<a href="/discover/#year-round">Compare other destinations →</a></footer></main>'+analyticsScript+'</body></html>';
  fs.mkdirSync("discover/"+slug,{recursive:true});
  fs.writeFileSync("discover/"+slug+"/index.html",html);
}
const tripCards=tripIdeas.map(([key,name,theme,tip,...ids])=>{
  const place=placeRows.find(row=>row.id===key);
  if(!place)return "";
  const eligible=place.current&&place.hasPlanning?offerForPlace(key):[];
  const links=ids.map(id=>eligible.find(o=>o.id===id&&o.affiliate&&!o.sponsored)).filter(Boolean).map(o=>
    '<a href="'+esc(safeHttpUrl(o.url))+'" target="_blank" rel="sponsored noopener noreferrer" data-offer-id="'+esc(o.id)+'">'+esc(o.title)+' · '+esc(o.provider)+' ↗</a>').join("");
  return '<li><small>'+esc(theme)+'</small><h3><a href="'+base+'places/'+encodeURIComponent(key)+'/">'+esc(name)+' →</a></h3><p>'+esc(tip)+'</p>'+guideLink(key)+ (links?'<div class="trip-links">'+links+'</div>':'')+'</li>';
}).join("");
const tripGuideGroups=[
  [
    "Japan",
    [
      "nozawa-onsen-hotel-or-ryokan",
      "tokyo-to-nozawa-onsen-train-bus",
      "where-to-stay-in-kyoto-for-fushimi-inari",
      "new-chitose-to-niseko-or-kiroro"
    ]
  ],
  [
    "Thailand, Taiwan and Hong Kong",
    [
      "bangkok-airport-to-sukhumvit",
      "bangkok-to-koh-samui",
      "taitung-jinzun-where-to-stay",
      "victoria-harbour-ferry-or-cruise"
    ]
  ],
  [
    "New Zealand",
    [
      "auckland-harbour-hotels-and-tours",
      "greymouth-to-christchurch-tranzalpine",
      "queenstown-airport-to-wanaka",
      "wanaka-roys-peak-or-mou-waho"
    ]
  ],
  [
    "Finland, Switzerland and New York",
    [
      "where-to-stay-in-yllas",
      "where-to-stay-in-levi-without-a-car",
      "bern-old-town-day-trip-or-overnight",
      "brooklyn-waterfront-where-to-stay"
    ]
  ]
];
const tripGuideNavigation=tripGuideGroups.map(([region,slugs])=>{
  const links=slugs.flatMap(slug=>decisionGuides.filter(([key,guideSlug])=>guideSlug===slug&&placeRows.some(row=>row.id===key)).map(([,guideSlug,title])=>'<a href="/discover/'+guideSlug+'/">'+esc(title)+'</a>'));
  return links.length?'<p><strong>'+esc(region)+'</strong><br>'+links.join(" · ")+'</p>':"";
}).join("");
const tripSection='<section id="year-round" aria-labelledby="trip-title"><h2 id="trip-title">Year-round trip ideas</h2><nav aria-label="Travel guides by destination">'+tripGuideNavigation+'</nav><p>Choose a destination to check its camera status. Confirm schedules and seasonal availability with the provider.</p><p><small>Hotel, transport and activity links below are affiliate links. Earth Right Now may earn a commission on eligible bookings.</small></p><ul class="grid">'+tripCards+'</ul></section>';
const beforeYouGoLinks=[
  "us-ski-santa-fe",
  "nz-orewa-beach",
  "japan-akaigawa-stv-view",
  "swiss-moosfluh-aletsch",
  "nz-fox-glacier",
  "wanaka-roys-peak-town-view",
  "japan-mount-aso",
  "farchant-zugspitze",
  "us-yellowstone-north-entrance",
  "us-yellowstone-mammoth-terraces",
  "us-acadia-jordan-pond",
  "us-smokies-newfound-gap"
]
  .filter(id=>placeRows.some(row=>row.id===id&&row.current&&row.indexable)&&viewingGuidanceData.questions?.[id])
  .map(id=>'<li><a href="'+base+'places/'+encodeURIComponent(id)+'/">'+esc(viewingGuidanceData.questions[id])+'</a></li>')
  .join("");
const beforeYouGoSection=beforeYouGoLinks
  ? '<section aria-labelledby="see-before-you-go"><h2 id="see-before-you-go">See before you go</h2><ul class="grid">'+beforeYouGoLinks+'</ul></section>'
  : "";
const discoverTripQuestions=[
  "japan-nozawa-onsen",
  "takayama-miyagawa",
  "nz-lake-tekapo",
  "italy-sirmione-lake",
  "wanaka-roys-peak-town-view",
  "japan-akaigawa-stv-view",
  "reykjavik",
  "us-ski-santa-fe",
  "auckland-viaduct-harbour",
  "taitung-jinzun",
  "us-yellowstone-west-entrance",
  "chamonix-mont-blanc",
  "oeschinensee",
  "taiwan-yehliu",
  "zermatt-matterhorn",
  "ch-felsenegg-zurich-lake"
]
  .filter(id=>placeRows.some(row=>row.id===id&&row.current&&row.indexable&&row.hasPlanning))
  .map(id=>{
    const options=viewingGuidanceData.tripQuestions?.[id]||[];
    const choice=options.find(question=>question.offerIds.some(offerId=>offerForPlace(id).some(offer=>offer.id===offerId&&offer.affiliate&&!offer.sponsored)));
    return choice?'<li><a href="'+base+'places/'+encodeURIComponent(id)+'/#trip-questions">'+esc(choice.question)+'</a></li>':"";
  }).join("");
const discoverTripQuestionSection=discoverTripQuestions
  ? '<section aria-labelledby="decide-before-you-go"><h2 id="decide-before-you-go">Where to stay and how to get there</h2><ul class="grid">'+discoverTripQuestions+'</ul></section>'
  : "";
const discoverIndexHtml='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Discover Earth Right Now</title><meta name="description" content="Browse truthful current Earth views by place type and mood."><meta name="robots" content="index,follow"><meta name="googlebot" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="canonical" href="'+base+'discover/">'+feedAlternate+''+discoveryAlternates("")+'<meta property="og:site_name" content="Earth Right Now"><meta property="og:title" content="Discover Earth Right Now"><meta property="og:description" content="Browse truthful current Earth views by place type and mood."><meta property="og:type" content="website"><meta property="og:url" content="'+base+'discover/"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><script type="application/ld+json">'+JSON.stringify(discoverIndexData).replace(/</g,"\\u003c")+'</script><style>:root{color-scheme:dark}body{margin:0;background:#062f2b;color:#f2f8f6;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1000px;margin:auto;padding:56px 24px 88px}a{color:#b5e2d7}h1{font:500 clamp(2.8rem,7vw,5rem)/1 Georgia,serif;margin:.25em 0}.intro{max-width:720px;color:#c9dad5}.grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.grid li{border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:16px;background:rgba(255,255,255,.04)}.grid strong,.grid span,.grid small{display:block}.grid span{color:#a9c7bf;margin:.25rem 0}.grid small{color:#c9dad5}#year-round{margin-top:3rem}#year-round h3{margin:.25rem 0}.trip-links a{display:block;padding:.65rem 0;border-top:1px solid #41605e;font-size:.94rem}.language-nav{display:flex;gap:.6rem;flex-wrap:wrap;margin:1rem 0}.language-nav a{border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:.5rem .75rem;text-decoration:none}.language-nav a[aria-current="page"]{background:#fff;color:#123b34}</style></head><body><main><p><a href="'+base+'">← Earth Right Now</a></p>'+languageNav("en")+'<h1>Discover Earth Right Now</h1><p><a href="/places/?availability=current&amp;resources=stays">Find places with hotel rates →</a> · <a href="#year-round">Explore year-round trip ideas ↓</a></p><p class="intro">Choose a type of place or mood, then move into current ERN destination pages. Categories are editorial discovery paths; they never change source truth or paid ranking.</p><ul class="grid">'+discoverIndexItems+'</ul>'+beforeYouGoSection+discoverTripQuestionSection+winterNav()+tripSection+'<p><a href="'+base+'places/">Browse all places →</a></p></main>'+analyticsScript+'</body></html>';
fs.writeFileSync("discover/index.html",discoverIndexHtml);

const localizedDiscoverRows=[];
for(const locale of DISCOVERY_LOCALES.filter(x=>x!=="en")){
  const copy=discoveryLocale(locale),rootDir=locale+"/discover";
  fs.rmSync(rootDir,{recursive:true,force:true});fs.mkdirSync(rootDir,{recursive:true});
  const localeRows=[];
  for(const def of discoverDefinitions){
    const rows=editorialCollectionRows(structuredRows,def).sort((a,b)=>Number(b.current)-Number(a.current)||a.country.localeCompare(b.country)||a.title.localeCompare(b.title));
    const localized=localizedCollection(def.id,locale)||{title:def.title,description:def.description};
    const url=localizedDiscoverUrl(locale,def.id);
    const items=rows.map(p=>'<li><a href="'+base+'places/'+encodeURIComponent(p.id)+'/"><strong>'+esc(p.title)+'</strong></a><span>'+esc([p.region,p.country].filter(Boolean).join(", "))+'</span><small>'+(p.current?esc(copy.current):p.scheduled?esc(copy.scheduled):'ERN source')+'</small>'+tripPlanningLink(p,locale)+'</li>').join("");
    const data={"@context":"https://schema.org","@graph":[
      {"@type":"CollectionPage","@id":url,"url":url,"inLanguage":locale,"name":localized.title+" — Earth Right Now","description":localized.description,"isPartOf":{"@id":base+"#website"},"mainEntity":{"@id":url+"#list"}},
      {"@type":"ItemList","@id":url+"#list","name":localized.title,"numberOfItems":rows.length,"itemListElement":rows.map((p,i)=>({"@type":"ListItem","position":i+1,"name":p.title,"url":base+"places/"+encodeURIComponent(p.id)+"/"}))}
    ]};
    const categoryNav='<nav class="discover-nav" aria-label="Collections">'+discoverDefinitions.filter(x=>x.id!==def.id).map(x=>{const t=localizedCollection(x.id,locale)||{title:x.title};return '<a href="'+localizedDiscoverUrl(locale,x.id)+'">'+esc(t.title)+'</a>'}).join("")+'</nav>';
    const shareScript=collectionShareScript(copy.copied,copy.discoverDescription);
    const html='<!doctype html><html lang="'+locale+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(localized.title)+' — Earth Right Now</title><meta name="description" content="'+esc(localized.description)+'"><meta name="robots" content="index,follow"><meta name="googlebot" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="canonical" href="'+url+'">'+feedAlternate+''+discoveryAlternates(def.id)+'<meta property="og:site_name" content="Earth Right Now"><meta property="og:title" content="'+esc(localized.title)+' — Earth Right Now"><meta property="og:description" content="'+esc(localized.description)+'"><meta property="og:type" content="website"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><script type="application/ld+json">'+JSON.stringify(data).replace(/</g,"\\u003c")+'</script><style>:root{color-scheme:dark}body{margin:0;background:#062f2b;color:#f2f8f6;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1000px;margin:auto;padding:56px 24px 88px}a{color:#b5e2d7}h1{font:500 clamp(2.8rem,7vw,5rem)/1 Georgia,serif;margin:.25em 0}.intro{max-width:720px;color:#c9dad5}.grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.grid li{border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:16px;background:rgba(255,255,255,.04)}.grid strong,.grid span,.grid small{display:block}.grid span{color:#a9c7bf;margin:.25rem 0}.grid small{color:#c9dad5}.discover-nav,.language-nav{display:flex;gap:.6rem;flex-wrap:wrap;margin:1rem 0}.discover-nav a,.language-nav a{border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:.5rem .75rem;text-decoration:none}.language-nav a[aria-current="page"]{background:#fff;color:#123b34}.collection-share{border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#f2f8f6;border-radius:999px;padding:.65rem .9rem;font:inherit;cursor:pointer}</style></head><body><main><p><a href="'+localizedDiscoverUrl(locale)+'">← '+esc(copy.discoverTitle)+'</a></p>'+languageNav(locale,def.id)+'<h1>'+esc(localized.title)+'</h1><p class="intro">'+esc(localized.description)+'</p>'+categoryNav+'<p><button class="collection-share" type="button">'+esc(copy.share)+'</button></p><ul class="grid">'+items+'</ul>'+shareScript+'</main>'+analyticsScript+'</body></html>';
    const dir=rootDir+"/"+def.id;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+"/index.html",html);
    const lastmod=latestDate(rows)||latestDate(sources)||staticLastmod;
    localeRows.push({id:def.id,title:localized.title,description:localized.description,count:rows.length,url,lastmod});
    localizedDiscoverRows.push({loc:url,lastmod});
  }
  const indexUrl=localizedDiscoverUrl(locale);
  const indexData={"@context":"https://schema.org","@type":"CollectionPage","@id":indexUrl,"url":indexUrl,"inLanguage":locale,"name":copy.discoverTitle,"description":copy.discoverDescription,"isPartOf":{"@id":base+"#website"}};
  const items=localeRows.map(x=>'<li><a href="'+x.url+'"><strong>'+esc(x.title)+'</strong></a><span>'+x.count+'</span><small>'+esc(x.description)+'</small></li>').join("");
  const indexHtml='<!doctype html><html lang="'+locale+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(copy.discoverTitle)+'</title><meta name="description" content="'+esc(copy.discoverDescription)+'"><meta name="robots" content="index,follow"><meta name="googlebot" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="canonical" href="'+indexUrl+'">'+discoveryAlternates("")+'<meta property="og:site_name" content="Earth Right Now"><meta property="og:title" content="'+esc(copy.discoverTitle)+'"><meta property="og:description" content="'+esc(copy.discoverDescription)+'"><meta property="og:type" content="website"><meta property="og:url" content="'+indexUrl+'"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><script type="application/ld+json">'+JSON.stringify(indexData).replace(/</g,"\\u003c")+'</script><style>:root{color-scheme:dark}body{margin:0;background:#062f2b;color:#f2f8f6;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1000px;margin:auto;padding:56px 24px 88px}a{color:#b5e2d7}h1{font:500 clamp(2.8rem,7vw,5rem)/1 Georgia,serif;margin:.25em 0}.intro{max-width:720px;color:#c9dad5}.grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.grid li{border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:16px;background:rgba(255,255,255,.04)}.grid strong,.grid span,.grid small{display:block}.grid span{color:#a9c7bf;margin:.25rem 0}.grid small{color:#c9dad5}.language-nav{display:flex;gap:.6rem;flex-wrap:wrap;margin:1rem 0}.language-nav a{border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:.5rem .75rem;text-decoration:none}.language-nav a[aria-current="page"]{background:#fff;color:#123b34}</style></head><body><main><p><a href="'+base+'">← Earth Right Now</a></p>'+languageNav(locale)+'<h1>'+esc(copy.discoverTitle)+'</h1><p class="intro">'+esc(copy.discoverIntro)+'</p><ul class="grid">'+items+'</ul><p><a href="'+base+'places/">'+esc(copy.browsePlaces)+'</a></p></main>'+analyticsScript+'</body></html>';
  fs.writeFileSync(rootDir+"/index.html",indexHtml);
  localizedDiscoverRows.push({loc:indexUrl,lastmod:latestDate(sources)||staticLastmod});
}

const recentFeedRows=structuredRows.filter(p=>p.lastmod).sort((a,b)=>String(b.lastmod).localeCompare(String(a.lastmod))||a.title.localeCompare(b.title)).slice(0,50);
const recentUpdatesUrl=base+"updates/";
fs.rmSync("updates",{recursive:true,force:true});fs.mkdirSync("updates",{recursive:true});
const recentUpdatesDescription="Recently updated Earth Right Now destination pages, ordered by source-verification freshness. A recent update means ERN refreshed source evidence; it does not mean a place is breaking news or newly live.";
const recentUpdatesItems=recentFeedRows.map(p=>'<li><a href="'+base+'places/'+encodeURIComponent(p.id)+'/"><strong>'+esc(p.title)+'</strong></a><span>'+esc([p.region,p.country].filter(Boolean).join(", "))+'</span><small>ERN source evidence updated '+esc(p.lastmod)+'</small></li>').join("");
const recentUpdatesData={"@context":"https://schema.org","@graph":[
 {"@type":"CollectionPage","@id":recentUpdatesUrl,"url":recentUpdatesUrl,"name":"Recently updated on Earth Right Now","description":recentUpdatesDescription,"isPartOf":{"@id":base+"#website"},"mainEntity":{"@id":recentUpdatesUrl+"#list"}},
 {"@type":"ItemList","@id":recentUpdatesUrl+"#list","name":"Recently updated Earth Right Now places","numberOfItems":recentFeedRows.length,"itemListElement":recentFeedRows.map((p,i)=>({"@type":"ListItem","position":i+1,"name":p.title,"url":base+"places/"+encodeURIComponent(p.id)+"/"}))}
]};
const recentUpdatesHtml='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Recently Updated Places | Earth Right Now</title><meta name="description" content="'+esc(recentUpdatesDescription)+'"><meta name="robots" content="index,follow"><meta name="googlebot" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="canonical" href="'+recentUpdatesUrl+'">'+feedAlternate+'<link rel="icon" href="'+base+'assets/ern-icon-512.png" type="image/png" sizes="512x512"><meta property="og:site_name" content="Earth Right Now"><meta property="og:title" content="Recently Updated Places | Earth Right Now"><meta property="og:description" content="'+esc(recentUpdatesDescription)+'"><meta property="og:type" content="website"><meta property="og:url" content="'+recentUpdatesUrl+'"><meta property="og:image" content="'+base+'assets/ern-social-card.png"><script type="application/ld+json">'+JSON.stringify(recentUpdatesData).replace(/</g,"\\u003c")+'</script><style>:root{color-scheme:dark}body{margin:0;background:#062f2b;color:#f2f8f6;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1000px;margin:auto;padding:56px 24px 88px}a{color:#b5e2d7}h1{font:500 clamp(2.8rem,7vw,5rem)/1 Georgia,serif;margin:.25em 0}.intro{max-width:760px;color:#c9dad5}.grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}.grid li{border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:16px;background:rgba(255,255,255,.04)}.grid strong,.grid span,.grid small{display:block}.grid span{color:#a9c7bf;margin:.25rem 0}.grid small{color:#c9dad5}</style></head><body><main><p><a href="'+base+'">← Earth Right Now</a> · <a href="'+base+'places/">All places</a></p><h1>Recently updated on Earth Right Now</h1><p class="intro">'+esc(recentUpdatesDescription)+'</p><ul class="grid">'+recentUpdatesItems+'</ul><p><a href="'+base+'updates.xml">Follow the machine-readable updates feed →</a></p></main>'+analyticsScript+'</body></html>';
fs.writeFileSync("updates/index.html",recentUpdatesHtml);

const guidesUpdatedDecember27=new Set([
  "queenstown-airport-to-wanaka",
  "where-to-stay-in-yllas",
  "where-to-stay-in-levi-without-a-car",
  "nozawa-onsen-hotel-or-ryokan",
  "tokyo-to-nozawa-onsen-train-bus",
  "where-to-stay-in-kyoto-for-fushimi-inari",
  "wanaka-roys-peak-or-mou-waho",
  "phuket-airport-to-karon-beach"
]);
const staticUrls=[
  ...winterRoutes.slice(0,2).map(([,slug])=>({loc:base+"discover/"+slug+"/",lastmod:"2026-12-21"})),
  ...decisionGuides.filter(([key])=>placeRows.some(row=>row.id===key)).map(([,slug])=>({loc:base+"discover/"+slug+"/",lastmod:guidesUpdatedDecember27.has(slug)?"2026-12-27":["bangkok-to-koh-samui","taitung-jinzun-where-to-stay"].includes(slug)?"2026-12-26":slug==="nozawa-onsen-hotel-or-ryokan"?"2026-12-25":slug==="wanaka-roys-peak-or-mou-waho"?"2026-12-24":["taitung-jinzun-where-to-stay","hakkoda-where-to-stay","brooklyn-waterfront-where-to-stay","phuket-airport-to-karon-beach","noboribetsu-day-trip-or-overnight","new-chitose-airport-to-sapporo","bern-old-town-day-trip-or-overnight","greymouth-to-christchurch-tranzalpine","wanaka-roys-peak-or-mou-waho","gatlinburg-to-newfound-gap","woodlands-causeway-to-singapore","nozawa-onsen-hotel-or-ryokan","auckland-harbour-hotels-and-tours"].includes(slug)?"2026-12-23":["new-chitose-to-niseko-or-kiroro","taitung-jinzun-where-to-stay","hakkoda-where-to-stay","gatlinburg-to-newfound-gap","where-to-stay-in-levi-without-a-car","bangkok-airport-to-sukhumvit","phuket-airport-to-karon-beach","woodlands-causeway-to-singapore","victoria-harbour-ferry-or-cruise","noboribetsu-day-trip-or-overnight","brooklyn-waterfront-where-to-stay","new-chitose-airport-to-sapporo","bern-old-town-day-trip-or-overnight","greymouth-to-christchurch-tranzalpine"].includes(slug)?"2026-12-22":"2026-12-21"})),
  {loc:japanUrl,lastmod:"2026-12-23"},
  {loc:skiUrl,lastmod:"2026-12-21"},
  {loc:base,lastmod:staticLastmod},
  {loc:base+"places/",lastmod:latestDate(sources)||staticLastmod},
  {loc:base+"countries/",lastmod:latestDate(sources)||staticLastmod},
  {loc:recentUpdatesUrl,lastmod:recentFeedRows[0]?.lastmod||staticLastmod},
  ...countryRows.map(x=>({loc:x.url,lastmod:x.lastmod})),
  {loc:base+"discover/",lastmod:latestDate(sources)||staticLastmod},
  ...discoverRows.map(x=>({loc:x.url,lastmod:x.lastmod})),
  ...localizedDiscoverRows,
  {loc:base+"about.html",lastmod:staticLastmod},
  {loc:base+"contact.html",lastmod:"2026-12-23"},
  {loc:base+"partners.html",lastmod:"2026-12-23"},
  {loc:base+"how-ern-works.html",lastmod:staticLastmod},
  {loc:base+"source-policy.html",lastmod:staticLastmod},
  {loc:base+"editorial-principles.html",lastmod:staticLastmod},
  {loc:base+"faq.html",lastmod:staticLastmod},
  {loc:base+"privacy.html",lastmod:staticLastmod},
  {loc:base+"for-places.html",lastmod:"2026-12-23"},
  {loc:base+"now-moments.html",lastmod:staticLastmod},
  {loc:base+"stories.html",lastmod:staticLastmod},
  {loc:base+"press.html",lastmod:"2026-12-23"}
];
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...staticUrls,...urls].map(u=>'  <url><loc>'+u.loc.replace(/&/g,"&amp;")+'</loc>'+(u.lastmod?'<lastmod>'+u.lastmod+'</lastmod>':'')+'</url>').join("\n")+'\n</urlset>\n';
fs.writeFileSync("sitemap.xml",xml);
const feedUpdated=(recentFeedRows[0]?.lastmod||staticLastmod)+"T00:00:00Z";
const atom='<?xml version="1.0" encoding="UTF-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom">\n'
 +'<title>Earth Right Now — recent place updates</title>\n'
 +'<id>'+base+'updates.xml</id>\n'
 +'<updated>'+feedUpdated+'</updated>\n'
 +'<link rel="self" href="'+base+'updates.xml"/>\n'
 +'<link rel="alternate" href="'+base+'"/>\n'
 +'<subtitle>Recently updated crawlable Earth Right Now destination pages with truthful current-source status.</subtitle>\n'
 +recentFeedRows.map(p=>'<entry><title>'+xmlEsc(p.title)+'</title><id>'+base+'places/'+encodeURIComponent(p.id)+'/</id><link href="'+base+'places/'+encodeURIComponent(p.id)+'/"/><updated>'+p.lastmod+'T00:00:00Z</updated><summary>'+xmlEsc(p.story)+'</summary></entry>').join("\n")
 +'\n</feed>\n';
fs.writeFileSync("updates.xml",atom);
const referenceOnlyCount=placeRows.filter(p=>!p.indexable).length;console.log("Generated "+urls.length+" indexable destination pages + "+referenceOnlyCount+" reference-only noindex pages plus /places/, "+countryRows.length+" substantial country hubs, and "+discoverRows.length+" /discover/ category pages");
