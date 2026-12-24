import '@fontsource-variable/hanken-grotesk';
import 'maplibre-gl/dist/maplibre-gl.css';
import './style.css';

import {
  CATEGORIES, categoryOf, DEMO_FRIENDSHIPS, DEMO_PEOPLE, DEMO_PINS, filterPins, friendIds, ME, NYC, textOn, visiblePins,
  type Pin,
} from '@pin-it/shared';
import maplibregl from 'maplibre-gl';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const person = (id: string) => DEMO_PEOPLE.find((p) => p.id === id)!;

$('key').append(
  ...CATEGORIES.map((c) => {
    const li = document.createElement('li');
    li.textContent = c.label;
    li.style.cssText = `--c:${c.color};--t:${textOn(c.color)}`;
    return li;
  }),
);

const friends = friendIds(DEMO_FRIENDSHIPS, ME);
const pins = visiblePins(DEMO_PINS, DEMO_FRIENDSHIPS, ME).filter((p) => p.ownerId !== ME);
let owner: string | null = null;
let selected = pins.find((p) => p.title === 'Greenacre Park') ?? pins[0]!;

function renderCard() {
  const title = document.createElement('h3');
  title.textContent = selected.title;
  const by = document.createElement('p');
  by.className = 'by';
  by.textContent = `${categoryOf(selected.category).label}, pinned by ${person(selected.ownerId).name}`;
  const note = document.createElement('p');
  note.textContent = selected.note;
  $('card').replaceChildren(title, by, note);
}

const markerEls = new Map<string, HTMLButtonElement>();

function render() {
  const shown = new Set(filterPins(pins, { ownerId: owner }).map((p) => p.id));
  for (const [id, el] of markerEls) {
    el.style.display = shown.has(id) ? '' : 'none';
    el.classList.toggle('on', id === selected.id);
  }
  for (const b of $('people').querySelectorAll('button')) {
    b.setAttribute('aria-pressed', String((b.dataset.id || null) === owner));
  }
  renderCard();
}

for (const id of [null, ...friends]) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.id = id ?? '';
  b.textContent = id ? person(id).name : 'Everyone';
  b.addEventListener('click', () => {
    owner = id;
    const shown = filterPins(pins, { ownerId: owner });
    if (!shown.includes(selected)) selected = shown[0]!;
    render();
    fit(shown, true);
  });
  $('people').append(b);
}
renderCard();

const map = new maplibregl.Map({
  container: 'map',
  style: 'https://tiles.openfreemap.org/styles/positron',
  center: [NYC.lng, NYC.lat],
  zoom: 11.5,
  // One finger scrolls the page, two move the map.
  cooperativeGestures: true,
  attributionControl: { compact: true },
});

function fit(list: Pin[], animate: boolean) {
  const bounds = new maplibregl.LngLatBounds();
  list.forEach((p) => bounds.extend([p.lng, p.lat]));
  map.fitBounds(bounds, { padding: { top: 100, bottom: 210, left: 50, right: 50 }, maxZoom: 13.5, animate });
}

for (const p of pins) {
  const el = document.createElement('button');
  const label = person(p.ownerId).initials;
  el.type = 'button';
  el.className = `bullet marker${p.category === 'lowkey' ? ' diamond' : ''}`;
  el.style.cssText = `--c:${p.color};--t:${textOn(p.color)}`;
  el.setAttribute('aria-label', `${p.title}, pinned by ${person(p.ownerId).name}`);
  const b = document.createElement('b');
  b.textContent = label;
  el.append(b);
  el.addEventListener('click', () => {
    selected = p;
    render();
  });
  markerEls.set(p.id, el);
  new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map);
}
// Fort Tryon and Sunset Park would zoom the opening view out too far.
fit(pins.filter((p) => p.lat > 40.7 && p.lat < 40.8), false);
render();
