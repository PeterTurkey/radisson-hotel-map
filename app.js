'use strict';
const map=L.map('map',{worldCopyJump:true}).setView([24,12],2);
  
  // Remove red highlight when a hotel popup closes
map.on('popupclose', () => {
  clearHotelHighlight();
});
  
  // World View button
const WorldViewControl = L.Control.extend({
  options: {
    position: 'topright'
  },

  onAdd: function () {
    const button = L.DomUtil.create(
      'button',
      'world-view-button'
    );

    button.innerHTML = '🌍 World View (0)';
button.id = 'worldViewButton';
    
    button.title = 'Return to world map';

    L.DomEvent.disableClickPropagation(button);

    L.DomEvent.on(button, 'click', function () {
      map.setView([24, 12], 2);
    });

    return button;
  }
});

map.addControl(new WorldViewControl());
  
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
const $=id=>document.getElementById(id), layer=L.markerClusterGroup({showCoverageOnHover:false,spiderfyOnMaxZoom:true,chunkedLoading:true}).addTo(map);
let hotels=[],markers=[],selected={countries:new Set(),brands:new Set(),categories:new Set(),services:new Set(),subs:new Set()};
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function option(container,label,type,value){const l=document.createElement('label');l.className='option';const input=document.createElement('input');input.type='checkbox';input.checked=selected[type].has(value);input.addEventListener('change',()=>{if(input.checked)selected[type].add(value);else selected[type].delete(value);renderMarkers();
drawActiveFilters();

if (type === 'countries') {

  // Collapse filters on mobile
  if (window.innerWidth <= 680) {
    const sidebar = document.querySelector('aside');

    sidebar.classList.add('filters-collapsed');

    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }

  // Zoom to matching hotels
  setTimeout(() => {
    zoomToMatchingHotels();
  }, 200);

}
                                                                                                                                                                                                                                                       });l.append(input,document.createTextNode(label));container.append(l);}
// Cache for hotel filter counts
const filterCountCache = new Map();

function clearFilterCountCache() {
  filterCountCache.clear();
}

  
function countHotelsForFilter(type, value) {

  const cacheKey = JSON.stringify([type, value]);

if (filterCountCache.has(cacheKey)) {
  return filterCountCache.get(cacheKey);
}
  
  const fieldMap = {
    countries: 'country',
    brands: 'brand',
    categories: 'brandCategory'
  };

  const field = fieldMap[type];
  if (!field) return 0;

const count = hotels.filter(h => {
    if (h[field] !== value) return false;

    const text = $('search').value.trim().toLowerCase();

    if (
      text &&
      !String(
        h.name + ' ' + 
        h.country + ' ' + 
        h.brand + ' ' +
        h.brandCategory
      )
        .toLowerCase().includes(text)
    ) return false;

    if (
      type !== 'countries' &&
      selected.countries.size &&
      !selected.countries.has(h.country)
    ) return false;

    if (
      type !== 'brands' &&
      selected.brands.size &&
      !selected.brands.has(h.brand)
    ) return false;

    if (
      type !== 'categories' &&
      selected.categories.size &&
      !selected.categories.has(h.brandCategory)
    ) return false;

    for (const service of selected.services) {
      if (!Object.prototype.hasOwnProperty.call(
        h.services || {}, service
      )) return false;
    }

    for (const item of selected.subs) {
      const [service, sub] = JSON.parse(item);

      if (!(h.services?.[service] || []).includes(sub)) {
        return false;
      }
    }

       return true;
  }).length;

  // Store the calculated result
  filterCountCache.set(cacheKey, count);

  // Return the result
  return count;
}
  
  
  function drawOptions(id, values, type, search = '') {
  const target = $(id);
  target.replaceChildren();

  let n = 0;

  for (const value of values) {
    if (!String(value).toLowerCase().includes(search.toLowerCase())) {
      continue;
    }

    const hotelCount = countHotelsForFilter(type, value);

    option(
      target,
      value + ' (' + hotelCount + ' hotels)',
      type,
      value
    );

    n++;
  }

  if (!n) {
    const e = document.createElement('p');
    e.className = 'empty';
    e.textContent = 'No matching options';
    target.append(e);
  }
}
function drawServices(){const target=$('services'),query=$('serviceSearch').value.trim().toLowerCase();const openServices=new Set([...target.querySelectorAll('details[data-service]')].filter(d=>d.open).map(d=>d.dataset.service));const hadServices=target.querySelector('details[data-service]')!==null;target.replaceChildren();const serviceMap=new Map();for(const h of hotels){for(const [service,subs] of Object.entries(h.services||{})){if(!serviceMap.has(service))serviceMap.set(service,new Set());for(const sub of subs)serviceMap.get(service).add(sub);}}
 for(const [service,subSet] of [...serviceMap].sort((a,b)=>a[0].localeCompare(b[0]))){const subs=[...subSet].sort((a,b)=>a.localeCompare(b));const shown=subs.filter(s=>!query||s.toLowerCase().includes(query)||service.toLowerCase().includes(query));if(query&&!shown.length)continue;const d=document.createElement('details');d.dataset.service=service;d.open=!!query||(hadServices&&openServices.has(service));const summary=document.createElement('summary');const hotelCount = hotels.filter(h =>
  matchesExcept(h, service, null) &&
  Object.prototype.hasOwnProperty.call(h.services || {}, service)
).length;
summary.textContent = service + ' (' + hotelCount + ' hotels)';d.append(summary);const opts = document.createElement('div');
opts.className = 'options';
opts.id = 'service-' + service.replace(/[^a-zA-Z0-9]/g, '-');
                                                                                      option(opts,'Any '+service+' service','services',service);for (const sub of shown) {
  const subKey = JSON.stringify([service, sub]);

const subHotelCount = hotels.filter(h =>
  matchesExcept(h, null, subKey) &&
  (h.services?.[service] || []).includes(sub)
).length;

const isSelected = selected.subs.has(subKey);

const previousCount = opts.children.length;

option(
  opts,
  sub + ' (' + subHotelCount + ' hotels)',
  'subs',
  subKey
);

if (subHotelCount === 0 && !isSelected) {
  const label = opts.children[previousCount];
  const checkbox = label.querySelector('input');

  checkbox.disabled = true;
  label.style.opacity = '0.4';
  label.style.cursor = 'not-allowed';
}
  
}d.append(opts);target.append(d);}}
  function matchesExcept(h, excludeService = null, excludeSub = null) {

  const text = $('search').value.trim().toLowerCase();

  if (
    text &&
    !String(h.name + ' ' + h.country + ' ' + h.brand + ' ' + h.brandCategory)
      .toLowerCase()
      .includes(text)
  ) return false;

  if (
    selected.countries.size &&
    !selected.countries.has(h.country)
  ) return false;

  if (
    selected.brands.size &&
    !selected.brands.has(h.brand)
  ) return false;

  if (
    selected.categories.size &&
    !selected.categories.has(h.brandCategory)
  ) return false;

  for (const service of selected.services) {
    if (service === excludeService) continue;

    if (!Object.prototype.hasOwnProperty.call(
      h.services || {}, service
    )) return false;
  }

  for (const item of selected.subs) {
    if (item === excludeSub) continue;

    const [service, sub] = JSON.parse(item);

    if (!(h.services?.[service] || []).includes(sub)) {
      return false;
    }
  }

  return true;
}
function matches(h, ignoreVisibleArea = false){
  if (!ignoreVisibleArea && $('visibleAreaOnly').checked) {
    
  const bounds = map.getBounds();

  if (!bounds.contains([h.latitude, h.longitude])) {
    return false;
  }
}
  const text=$('search').value.trim().toLowerCase();if(text&&!String(h.name+' '+h.country+' '+h.brand+' '+h.brandCategory).toLowerCase().includes(text))return false;if(selected.countries.size&&!selected.countries.has(h.country))return false;if(selected.brands.size&&!selected.brands.has(h.brand))return false;if(selected.categories.size&&!selected.categories.has(h.brandCategory))return false;for(const s of selected.services)if(!Object.prototype.hasOwnProperty.call(h.services||{},s))return false;for(const item of selected.subs){const [s,sub]=JSON.parse(item);if(!(h.services?.[s]||[]).includes(sub))return false;}return true;}
function drawActiveFilters(){const box=$('activeFilters');box.replaceChildren();const tags=document.createElement('div');tags.className='filter-tags';let total=0;for(const [type,set] of Object.entries(selected)){for(const value of set){total++;const b=document.createElement('button');b.type='button';b.className='filter-tag';let label=value;if(type==='subs'){const [service,sub]=JSON.parse(value);label=service+': '+sub;}else if(type==='services')label='Any '+value+' service';b.textContent=label+' ×';b.setAttribute('aria-label','Remove filter '+label);b.addEventListener('click',()=>{set.delete(value);drawOptions('countries',[...new Set(hotels.map(h=>h.country))].sort(),'countries',$('countrySearch').value);drawOptions('brands',[...new Set(hotels.map(h=>h.brand))].sort(),'brands');drawOptions('categories',[...new Set(hotels.map(h=>h.brandCategory))].sort(),'categories');drawServices();renderMarkers();drawActiveFilters();});tags.append(b);}}if(total){const title=document.createElement('p');title.className='filter-note';title.textContent=total+' active filter'+(total===1?'':'s')+' (click a tag to remove)';box.append(title,tags);}}

  function zoomToMatchingHotels() {
  const matchingMarkers = markers
    .filter(({ hotel }) => matches(hotel, true))
    
    .map(({ marker }) => marker);

  if (matchingMarkers.length === 0) return;

  const bounds = L.featureGroup(matchingMarkers).getBounds();

  map.fitBounds(bounds, {
    padding: [30, 30],
    maxZoom: 10
  });
}
  
let highlightedMarker = null;

function highlightHotelMarker(marker) {

  // Remove the previous red marker
  if (highlightedMarker) {
    map.removeLayer(highlightedMarker);
  }

  // Create a red marker
  const redIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  highlightedMarker = L.marker(marker.getLatLng(), {
    icon: redIcon,
    zIndexOffset: 1000
  }).addTo(map);

}

  function clearHotelHighlight() {

  if (highlightedMarker) {
    map.removeLayer(highlightedMarker);
    highlightedMarker = null;
  }

}
  
  let hotelListLimit = 50;
  function updateHotelList() {
  const matchingHotels = markers
    .filter(({ hotel }) => matches(hotel));

    const listSearch = $('hotelListSearch').value
  .trim()
  .toLowerCase();

const filteredListHotels = matchingHotels.filter(({ hotel }) =>
  (hotel.name + ' ' + hotel.brand + ' ' + hotel.country)
    .toLowerCase()
    .includes(listSearch)
);

    // Update the hotel list progress counter
const totalListHotels = filteredListHotels.length;

const displayedHotels = Math.min(
  hotelListLimit,
  totalListHotels
);

$('hotelListProgress').textContent =
  'Showing ' + displayedHotels +
  ' of ' + totalListHotels + ' hotels';

    const sortOrder = $('hotelListSort').value;

if (sortOrder === 'az') {
  filteredListHotels.sort((a, b) =>
    a.hotel.name.localeCompare(b.hotel.name)
  );
}

if (sortOrder === 'za') {
  filteredListHotels.sort((a, b) =>
    b.hotel.name.localeCompare(a.hotel.name)
  );
}

  $('hotelListCount').textContent = matchingHotels.length;

  const list = $('hotelList');
  list.replaceChildren();

  filteredListHotels.slice(0, hotelListLimit).forEach
(({ hotel, marker }) => {

    const item = document.createElement('div');
    item.className = 'hotel-list-item';

    const name = document.createElement('strong');
    name.textContent = hotel.name;

    const details = document.createElement('div');
    details.textContent = hotel.brand + ' · ' + hotel.country;

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Show on map';

button.addEventListener('click', () => {

  // Collapse filters on mobile
  if (window.innerWidth <= 680) {
    document.querySelector('aside')
      .classList.add('filters-collapsed');
  }

  // Highlight the selected marker
  highlightHotelMarker(marker);

  // Update map size
  map.invalidateSize();

  // Move to the selected hotel
  map.setView(marker.getLatLng(), 14);

  // Reveal the marker after clustering finishes
  map.once('moveend', () => {
    layer.zoomToShowLayer(marker, () => {
      marker.openPopup();
    });
  });

});

    item.append(name, details, button);
    list.append(item);

  });


const loadMoreButton = $('loadMoreHotels');

loadMoreButton.style.display =
  filteredListHotels.length > hotelListLimit
    ? 'block'
    : 'none';  
}  
  $('hotelListSearch').addEventListener('input', updateHotelList);

  $('hotelListSort').addEventListener('change', updateHotelList);
  // Load another 50 hotels
$('loadMoreHotels').addEventListener('click', () => {
  hotelListLimit += 50;
  updateHotelList();
});

// Scroll hotel list back to the top
$('hotelListTop').addEventListener('click', () => {
  $('hotelList').scrollTo({
    top: 0,
    behavior: 'smooth'
  });
});
  
  function renderMarkers() {

    clearFilterCountCache();

      hotelListLimit = 50;
    
  const loading = document.getElementById('filterLoading');
loading.style.display = 'block';

  const sidebar = document.querySelector('aside');
const sidebarScroll = sidebar.scrollTop;

const filterScrollPositions = {};

document.querySelectorAll('.options').forEach(el => {
  if (el.id) {
    filterScrollPositions[el.id] = el.scrollTop;
  }
});
  // Clear existing map markers
layer.clearLayers();

// Collect all matching markers
const matchingMarkers = [];

for (const { hotel, marker } of markers) {
  if (matches(hotel)) {
    matchingMarkers.push(marker);
  }
}

// Add matching markers in one batch
layer.addLayers(matchingMarkers);

// Update hotel count
const n = matchingMarkers.length;
    

  $('counter').textContent =
    n + ' / ' + hotels.length + ' hotels';

    updateHotelList();

    const mobileFilterButton = document.getElementById('toggleFilters');

if (mobileFilterButton) {
  mobileFilterButton.textContent = '☰ Filters (' + n + ' hotels)';
}

    const worldButton = document.getElementById('worldViewButton');

if (worldButton) {
  worldButton.textContent = '🌍 World View (' + n + ')';
}

    document.title = n + ' Hotels | Radisson Hotel Explorer';

  const noResults = document.getElementById('noResults');

if (noResults) {
  noResults.style.display = n === 0 ? 'block' : 'none';
}

  const all = field =>
    [...new Set(hotels.map(h => h[field]).filter(Boolean))]
      .sort((a, b) => String(a).localeCompare(String(b)));

  drawOptions(
    'countries',
    all('country'),
    'countries',
    $('countrySearch').value
  );

  drawOptions(
    'brands',
    all('brand'),
    'brands'
  );

  drawOptions(
    'categories',
    all('brandCategory'),
    'categories'
  );

  drawServices();
  // Restore scroll positions after rebuilding filters
sidebar.scrollTop = sidebarScroll;

document.querySelectorAll('.options').forEach(el => {
  if (el.id && filterScrollPositions[el.id] !== undefined) {
    el.scrollTop = filterScrollPositions[el.id];
  }
});
loading.style.display = 'none';
}
function saveFilterUrl(){const state={};for(const [k,v] of Object.entries(selected))if(v.size)state[k]=[...v];const text=$('search').value.trim();if(text)state.search=text;const u=new URL(location.href);if(Object.keys(state).length)u.searchParams.set('filters',JSON.stringify(state));else u.searchParams.delete('filters');return u;}
function loadFilterUrl(){try{const raw=new URL(location.href).searchParams.get('filters');if(!raw)return;const state=JSON.parse(raw);for(const [key,set] of Object.entries(selected)){if(Array.isArray(state[key]))for(const value of state[key])if(typeof value==='string')set.add(value);}if(typeof state.search==='string')$('search').value=state.search.slice(0,200);}catch(e){console.warn('Invalid shared filters ignored');}}
function init(data){hotels=data;loadFilterUrl();const all=(field)=>[...new Set(hotels.map(h=>h[field]).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b)));drawOptions('countries',all('country'),'countries');drawOptions('brands',all('brand'),'brands');drawOptions('categories',all('brandCategory'),'categories');drawServices();const bounds=[];for(const h of hotels){const lat=Number(h.latitude),lon=Number(h.longitude);if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)continue;const marker=L.marker([lat,lon]);
                                                                                                                                                                                                                                                                                                                                                                                           // Highlight hotel when its marker is clicked
marker.on('click', () => {
  highlightHotelMarker(marker);
});
                                                                                                                                                                                                                                                                                                                                                                                           
                                                                                                                                                                                                                                                                                                                                                                                           let link='';try{const u=new URL(h.website);if(['https:','http:'].includes(u.protocol))link='<br><a href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">Visit hotel website ↗</a>';}catch(e){}const servicesHtml=Object.entries(h.services||{}).sort((a,b)=>a[0].localeCompare(b[0])).map(([service,subs])=>'<details><summary>'+esc(service)+' ('+subs.length+')</summary><ul>'+subs.map(sub=>'<li>'+esc(sub)+'</li>').join('')+'</ul></details>').join('');const popup='<div class="hotel-popup"><strong>'+esc(h.name)+'</strong><p>'+esc(h.brand)+'<br>'+esc(h.brandCategory)+'<br>'+esc(h.country)+'</p><b>Available services</b><div class="popup-services">'+(servicesHtml||'<p>No service information listed</p>')+'</div>'+link+'</div>';marker.bindPopup(popup,{
  maxWidth:340,
  minWidth:240,
  autoClose:true,
  closeOnClick:true,
  autoPan:true,
  autoPanPadding:[30,30]
});markers.push({hotel:h,marker});bounds.push([lat,lon]);}if(bounds.length)map.fitBounds(bounds,{padding:[25,25],maxZoom:5});renderMarkers();drawActiveFilters();
                   document.getElementById('initialLoading').style.display = 'none';}
$('fitResults').addEventListener('click', () => {
  const matchingMarkers = markers
    .filter(({ hotel }) => matches(hotel, true))
    .map(({ marker }) => marker);

  if (matchingMarkers.length === 0) {
    alert('No hotels match your current filters.');
    return;
  }

  const bounds = L.featureGroup(matchingMarkers).getBounds();

  map.fitBounds(bounds, {
    padding: [30, 30],
    maxZoom: 10
  });
});

// Toggle fullscreen map

  // My Location functionality
let userLocationMarker = null;

$('myLocation').addEventListener('click', () => {

  if (!navigator.geolocation) {
    alert('Your browser does not support location services.');
    return;
  }

  navigator.geolocation.getCurrentPosition(

    position => {

      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      // Remove previous location marker
      if (userLocationMarker) {
        map.removeLayer(userLocationMarker);
      }

      // Display current location
      userLocationMarker = L.circleMarker([lat, lon], {
        radius: 8,
        color: '#ffffff',
        weight: 3,
        fillColor: '#2563eb',
        fillOpacity: 1
      }).addTo(map);

      userLocationMarker.bindPopup('Your current location');

      // Zoom to current location
      map.setView([lat, lon], 12);

    },

    error => {
      alert('Unable to determine your location. Please check your browser permissions.');
    },

    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000
    }

  );

});
  
  $('fullscreenMap').addEventListener('click', () => {

  const isFullscreen =
    document.body.classList.toggle('map-fullscreen');

  const button = $('fullscreenMap');

  button.textContent = isFullscreen
    ? '⛶ Exit fullscreen'
    : '⛶ Fullscreen';

  button.setAttribute('aria-pressed', String(isFullscreen));

  // Refresh Leaflet after layout changes
  setTimeout(() => {
    map.invalidateSize();
  }, 100);

});
  
  
  $('toggleFilters').addEventListener('click', () => {
  const sidebar = document.querySelector('aside');

  sidebar.classList.toggle('filters-collapsed');

  setTimeout(() => {
    map.invalidateSize();
  }, 100);
});
  
  // Update hotels when the visible-area filter changes
$('visibleAreaOnly').addEventListener('change', () => {
  renderMarkers();
});

// Update hotels after moving or zooming the map
map.on('moveend', () => {
  if ($('visibleAreaOnly').checked) {
    renderMarkers();
  }
});
  
  
  $('share').addEventListener('click',async()=>{const u=saveFilterUrl();try{await navigator.clipboard.writeText(u.href);$('shareStatus').textContent='Link copied!';}catch(e){window.prompt('Copy this link:',u.href);$('shareStatus').textContent='Copy the link above to share your results.';}});

  const clearSearchButton = document.getElementById('clearSearch');

function updateClearSearchButton() {
  clearSearchButton.style.display =
    $('search').value ? 'block' : 'none';
}

clearSearchButton.addEventListener('click', () => {
  $('search').value = '';
  updateClearSearchButton();
  renderMarkers();
  $('search').focus();
});
  
  
  let searchZoomTimer;

$('search').addEventListener('input', () => {

  updateClearSearchButton();

  // Update results immediately
  renderMarkers();

  // Cancel the previous zoom timer
  clearTimeout(searchZoomTimer);

  // Zoom after the user stops typing
  searchZoomTimer = setTimeout(() => {
    zoomToMatchingHotels();
  }, 600);

});
  $('serviceSearch').addEventListener('input',drawServices);
  
  $('countrySearch').addEventListener('input', () => {
  drawOptions(
    'countries',
    [...new Set(hotels.map(h => h.country))].sort(),
    'countries',
    $('countrySearch').value
  );
});

$('clearNoResults').addEventListener('click', () => {
  $('reset').click();
});
  
  
  $('reset').addEventListener('click',()=>{for(const set of Object.values(selected))set.clear();$('search').value='';$('serviceSearch').value='';$('countrySearch').value='';drawOptions('countries',[...new Set(hotels.map(h=>h.country))].sort(),'countries');drawOptions('brands',[...new Set(hotels.map(h=>h.brand))].sort(),'brands');drawOptions('categories',[...new Set(hotels.map(h=>h.brandCategory))].sort(),'categories');drawServices();renderMarkers();drawActiveFilters();});
fetch('./locations.json')
  .then(r => {
    if (!r.ok) {
      throw Error('locations.json returned ' + r.status);
    }
    return r.json();
  })
  .then(init)
  .catch(e => {

    // Display the existing error message
    $('error').style.display = 'block';
    $('error').textContent =
      'Could not load hotel data: ' + e.message;

    $('counter').textContent = 'Data unavailable';

    // Update the initial loading message
    const loadingMessage = document.getElementById('initialLoading');

    if (loadingMessage) {
      loadingMessage.textContent = 'Unable to load hotel data.';
    }

  });
