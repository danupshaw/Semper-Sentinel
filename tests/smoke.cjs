const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const m=JSON.parse(fs.readFileSync('hacs.json','utf8'));
assert.equal(m.name,'Semper Sentinel');
const manifest=JSON.parse(fs.readFileSync('custom_components/semper_sentinel/manifest.json','utf8'));
assert.equal(manifest.config_flow,true);
assert.equal(manifest.version,'1.4.1');
const registry=new Map();
const window={};
class HTMLElement extends EventTarget{attachShadow(){this.shadowRoot=new EventTarget();}}
class TestCustomEvent extends Event {constructor(type, options){super(type, options);this.detail=options.detail;}}
const context={window,HTMLElement,CustomEvent:TestCustomEvent,URL,location:{origin:'https://ha.example'},customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)}};
vm.runInNewContext(fs.readFileSync('custom_components/semper_sentinel/frontend/semper-sentinel.js','utf8'),context);
assert.ok(registry.get('semper-sentinel-panel'));
const Card=registry.get('semper-sentinel-content');assert.ok(Card);
assert.equal(Card.getStubConfig().settings_id,'default');
const card=new Card();
card._hass={states:{'camera.front':{attributes:{friendly_name:'Front'}},'camera.back':{attributes:{friendly_name:'Back'}},'light.x':{}}};
assert.deepEqual(Array.from(card._cameras()),['camera.back','camera.front']);
assert.deepEqual(Array.from(card._shown()),['camera.back','camera.front']);
card.p.items['camera.front']={enabled:false};assert.deepEqual(Array.from(card._shown()),['camera.back']);
card.p.items['camera.back']={favorite:true,interval:15};card.p.filter='favorites';assert.deepEqual(Array.from(card._shown()),['camera.back']);assert.equal(card._interval('camera.back'),15);card.p.mode='eco';assert.equal(card._interval('camera.back'),120);
console.log('Registration, discovery, visibility, favorites, refresh interval checks passed');

card.p.filter='all';
card.screen='phone';
assert.equal(card._profileValue('camera.front'),'default');
assert.deepEqual(Array.from(card._shown()),['camera.back']);
card._save=()=>{};card._render=()=>{};
card._setProfile('phone','camera.front','show');
card._setProfile('phone','camera.back','hide');
assert.deepEqual(Array.from(card._shown()),['camera.front']);
card.screen='tablet';assert.deepEqual(Array.from(card._shown()),['camera.back']);
card.screen='desktop';assert.deepEqual(Array.from(card._shown()),['camera.back']);
card.screen='phone';card._bulkProfile('phone','default');
assert.deepEqual(Array.from(card._shown()),['camera.back']);
card._bulkProfile('phone','hide');assert.deepEqual(Array.from(card._shown()),[]);
card._setProfile('phone','camera.front','show');card.p.filter='favorites';assert.deepEqual(Array.from(card._shown()),[]);
card.p.filter='all';card._hass.states['camera.new']={attributes:{friendly_name:'New'}};
assert.deepEqual(Array.from(card._shown()),['camera.front','camera.new']);
window.innerWidth=599;const small=new Card();assert.equal(small.screen,'phone');
window.innerWidth=600;const medium=new Card();assert.equal(medium.screen,'tablet');
window.innerWidth=1023;assert.equal(new Card().screen,'tablet');
window.innerWidth=1024;assert.equal(new Card().screen,'desktop');
window.innerWidth=599;medium._render=()=>{};medium._resize();assert.equal(medium.screen,'phone');
console.log('Screen profile, override, inheritance, new camera and breakpoint checks passed');

card._hass.states['camera.front'].attributes.entity_picture='/api/camera_proxy/camera.front?token=test-token';
assert.equal(card._streamUrl('camera.front'),'https://ha.example/api/camera_proxy_stream/camera.front?token=test-token');
card._hass.states['camera.front'].attributes.entity_picture='https://other.example/api/camera_proxy/camera.front?token=test-token';assert.equal(card._streamUrl('camera.front'),null);
console.log('Panel registration and local stream fallback checks passed');


// Dispatch through the same shadow-root listeners used by the dashboard.
function fireControl(card, type, dataset, value) {
  const event = new Event(type);
  const control = {dataset, value, closest: selector => selector === 'button' ? control : null};
  Object.defineProperty(event, 'target', {get: () => control});
  card.shadowRoot.dispatchEvent(event);
}
for (const tab of ['manager', 'settings', 'guide', 'overview']) {
  fireControl(card, 'click', {tab});
  assert.equal(card.tab, tab);
}
const opened = [];
card.addEventListener('hass-more-info', event => {
  assert.ok(event.bubbles && event.composed);
  opened.push(event.detail.entityId);
});
fireControl(card, 'change', {pref: 'mode'}, 'paused');
assert.equal(card.p.mode, 'paused');
card._openViewer=id=>card._details(id);
fireControl(card, 'click', {act: 'open-camera', id: 'camera.front'});
assert.deepEqual(opened, ['camera.front']);
console.log('Navigation, preferences and native camera dialog events passed');

card.p.items['camera.front'].category='Outdoor';
card.searchQuery='outdoor FRONT';
assert.equal(card._matchesCamera('camera.front'),true);
assert.equal(card._matchesCamera('camera.back'),false);
card._bulkProfile('desktop','hide');
assert.equal(card._profileValue('camera.front','desktop'),'hide');
assert.equal(card._profileValue('camera.back','desktop'),'default');
card._change({target:{dataset:{profile:'phone',id:'camera.front'},checked:false}});
assert.equal(card._visible('camera.front','phone'),false);
card._click({target:{closest:()=>({dataset:{act:'inherit',id:'camera.front'}})}});
assert.equal(card._profileValue('camera.front','phone'),'default');
assert.equal(card._profileValue('camera.front','desktop'),'default');
const tokens=new Map();
card.style={setProperty:(key,value)=>tokens.set(key,value)};
card.shadowRoot.querySelector=()=>null;
card._change({target:{dataset:{theme:'dark'},value:'forest'}});
card._hass.themes={darkMode:true};
card._applyTheme();
assert.equal(card.style.colorScheme,'dark');
assert.equal(tokens.get('--primary-color'),'#71D8C5');
card._change({target:{dataset:{theme:'control'},value:'primary'}});
card._applyTheme();
assert.equal(card.style.colorScheme,'light');
card._click({target:{closest:()=>({dataset:{act:'reset-theme'}})}});
assert.equal(card.p.theme.dark,'sand');
console.log('Camera search, scoped bulk changes, inherited screen settings and appearance checks passed');

const orderCard=new Card();
orderCard._render=()=>{};
orderCard._save=()=>{};
orderCard._hass={states:Object.fromEntries(['a','b','c','d'].map(name=>['camera.'+name,{attributes:{}}]))};
orderCard.p.items['camera.b']={enabled:false};
orderCard._click({target:{closest:()=>({dataset:{act:'arrange'}})}});
assert.equal(orderCard.arranging,true);
const target={dataset:{id:'camera.a'},classList:{add(){},remove(){}}};
const handle={dataset:{grip:'camera.d'},setPointerCapture(){}};
const pointer={pointerId:5,isPrimary:true,button:0,target:{closest:()=>handle}};
orderCard.shadowRoot.elementFromPoint=()=>({closest:()=>target});
orderCard._startDrag(pointer);
orderCard._endDrag(pointer);
assert.deepEqual(Array.from(orderCard._ordered()),['camera.d','camera.b','camera.a','camera.c']);
orderCard._click({target:{closest:()=>({dataset:{act:'arrange'}})}});
assert.equal(orderCard.arranging,false);
orderCard._startDrag(pointer);
assert.equal(orderCard.drag,null);
orderCard._click({target:{closest:()=>({dataset:{act:'down',id:'camera.d'}})}});
assert.deepEqual(Array.from(orderCard._ordered()),['camera.b','camera.d','camera.a','camera.c']);
console.log('Overview drag, hidden camera position, arrangement lock and shared Manager order passed');

const grouped=new Card();
grouped._hass={states:{'camera.front_live':{state:'idle',attributes:{}},'camera.front_snapshot':{state:'idle',attributes:{}}},entities:{'camera.front_live':{device_id:'front'},'camera.front_snapshot':{device_id:'front'}},devices:{front:{name:'Front'}}};
assert.deepEqual(Array.from(grouped._cameras()),['front']);
assert.equal(grouped._source('front','snapshot'),'camera.front_snapshot');
assert.equal(grouped._source('front','live'),'camera.front_live');
grouped.labels={front:{name:'Porch',category:'Exterior'}};
assert.equal(grouped._name('front'),'Porch');
grouped.cache.set('front',{success:Date.now()});
grouped.p.clock='off';
assert.equal(grouped._status('front')[0],'');
grouped.p.clock='24';
assert.match(grouped._status('front')[0],/^\d{2}\/\d{2}\/\d{2} \d{2}:\d{2}$/);
const helpers=new Card();
helpers._hass={states:Object.fromEntries(['camera.cami4snapshot','camera.shop_cami4_hd_stream','camera.shop_cami4_sd_stream','camera.cami40snapshot'].map(k=>[k,{attributes:{}}])),entities:{'camera.shop_cami4_hd_stream':{device_id:'shop'},'camera.shop_cami4_sd_stream':{device_id:'shop'}},devices:{shop:{name:'Basement Shop (Cami4)'}}};
assert.deepEqual(Array.from(helpers._cameras()),['camera.cami40snapshot','shop']);
assert.equal(helpers._source('shop','snapshot'),'camera.cami4snapshot');
assert.equal(helpers._source('shop','live'),'camera.shop_cami4_hd_stream');
helpers._hass.devices.second={name:'Other Cami4'};
assert.ok(helpers._cameras().includes('camera.cami4snapshot'));
helpers.labels={'camera.cami4snapshot':{parent:'shop'}};
helpers._cameras();
assert.ok(helpers._sources('shop').includes('camera.cami4snapshot'));
const aliasCamera=new Card();
aliasCamera._hass={states:{'camera.entry_hd':{attributes:{friendly_name:'Entry HD (CamI1)'}},'camera.cami1snapshot':{attributes:{friendly_name:'CamI1Snapshot'}}},entities:{'camera.entry_hd':{device_id:'device-key'}},devices:{'device-key':{name:'Entry'}}};
assert.deepEqual(Array.from(aliasCamera._cameras()),['device-key']);
assert.equal(aliasCamera._sourceLabel('device-key'),'Entry HD (CamI1)');

// The sampler compares decoded pixels and optional response metadata.
const sampleCard=new Card();
let shade=80;
context.document={createElement:()=>({getContext:()=>({
  drawImage(){},
  getImageData:()=>({data:new Uint8ClampedArray(32*18*4).fill(shade)})
})})};
const fixed='Fri, 11 Dec 2026 15:00:00 GMT';
let sample={};
function observe(now,modified,source='camera.test'){
  const observation=sampleCard._observeFrame({},source,modified,sample,now,60);
  sample={observation,success:now};
  return observation.label;
}
assert.equal(observe(0,null),'');
assert.equal(observe(60000,null),'');
assert.equal(observe(120000,null),'Still scene');
assert.equal(observe(180000,fixed),'Still scene');
assert.equal(observe(240000,fixed),'Still scene');
assert.equal(observe(300000,fixed),'Possibly frozen');
assert.equal(observe(360000,'Fri, 11 Dec 2026 15:06:00 GMT'),'Still scene');
shade=200;
assert.equal(observe(420000,fixed),'');
assert.equal(observe(480000,fixed,'camera.other'),'');
assert.equal(observe(700000,fixed,'camera.other'),'');
sample.error='HTTP 500';
assert.equal(observe(760000,fixed,'camera.other'),'');
assert.equal(sample.observation.count,1);
console.log('Still scenes, repeated and advancing timestamps, movement, source changes, gaps and recovery passed');

const zonesCard=new Card();
zonesCard._hass={states:{'camera.a':{attributes:{}},'camera.b':{attributes:{}}}};
zonesCard.labels={'camera.a':{zones:'Inside, Basement'},'camera.b':{zones:'Basement, Inside'}};
zonesCard._cameras();zonesCard.p.group='zone';
assert.deepEqual(JSON.parse(JSON.stringify(zonesCard._groups(['camera.a','camera.b']))),[['Inside',['camera.a']],['Basement',['camera.b']]]);
zonesCard._save=()=>{};zonesCard._render=()=>{};
zonesCard.searchQuery='camera.a';
zonesCard.shadowRoot.querySelectorAll=()=>[{dataset:{bulkProfile:'phone'},value:'hide'},{dataset:{bulkProfile:'tablet'},value:'default'}];
zonesCard.p.profiles={phone:{},tablet:{'camera.a':true,'camera.b':false},desktop:{}};
zonesCard._applyVisibility();
assert.equal(zonesCard.p.profiles.phone['camera.a'],false);
assert.equal(zonesCard.p.profiles.phone['camera.b'],undefined);
assert.equal(zonesCard.p.profiles.tablet['camera.a'],undefined);
assert.equal(zonesCard.p.profiles.tablet['camera.b'],false);
