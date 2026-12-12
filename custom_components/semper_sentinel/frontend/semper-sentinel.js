// Semper Sentinel v1.4.1 — Home Assistant integration panel
(function sentinel(){
"use strict";
const VERSION="1.4.1";
const THEMES=Object.freeze({
  coastal:{name:"Coastal Slate",light:["#F2F7F9","#E2EEF3","#FFFFFF","#087C9E","#183141","#B7CCD7"],dark:["#101B24","#1C303E","#263F4E","#66D4EB","#E9F3F8","#385464"]},
  forest:{name:"Forest Teal",light:["#F4F8F6","#DCEDE7","#FFFFFF","#087F7A","#18382F","#B6D0C6"],dark:["#101D1C","#203630","#29473E","#71D8C5","#E6F5ED","#406357"]},
  sand:{name:"Sand & Midnight",light:["#F7F3EB","#EDE4D4","#FFFCF6","#166E96","#283541","#D5C5AF"],dark:["#141C2B","#212F43","#30435B","#71CFEF","#EAF2F9","#445B76"]},
  indigo:{name:"Indigo Mist",light:["#F5F3FA","#E7E2F3","#FFFFFF","#276F95","#33304A","#CBC3DC"],dark:["#191B2D","#292D45","#373E59","#8ED8F0","#F0EEFC","#505975"]}
});
const THEME_DEFAULTS=Object.freeze({light:"sand",dark:"sand",primary:"light",control:"ha"});
function normalizeTheme(value){
  const v=value&&typeof value==="object"?value:{};
  return {light:Object.hasOwn(THEMES,v.light)?v.light:THEME_DEFAULTS.light,
    dark:Object.hasOwn(THEMES,v.dark)?v.dark:THEME_DEFAULTS.dark,
    primary:["light","dark"].includes(v.primary)?v.primary:THEME_DEFAULTS.primary,
    control:["ha","primary"].includes(v.control)?v.control:THEME_DEFAULTS.control};
}
function themeMode(value,hass){
  const t=normalizeTheme(value);
  return t.control==="ha"&&typeof hass?.themes?.darkMode==="boolean"?(hass.themes.darkMode?"dark":"light"):t.primary;
}
function themeTokens(value,hass){
  const t=normalizeTheme(value),mode=themeMode(t,hass),[page,section,card,accent,text,line]=THEMES[t[mode]][mode];
  const dark=mode==="dark";
  return {mode,name:THEMES[t[mode]].name,vars:{
    "--primary-background-color":page,"--lovelace-background":page,"--secondary-background-color":section,
    "--card-background-color":card,"--ha-card-background":card,"--primary-text-color":text,
    "--secondary-text-color":dark?"#C0CEDD":"#52606A","--primary-color":accent,"--accent-color":accent,
    "--divider-color":line,"--app-header-background-color":card,"--app-header-text-color":text,
    "--success-color":dark?"#75D78A":"#287F43","--warning-color":dark?"#FFBD57":"#996000",
    "--error-color":dark?"#FF8580":"#B93430","--ss-palette-section":section,
    "--ss-palette-raised":card,"--ss-palette-line":line,"--ss-palette-base":card,
    "--ss-palette-page":page,"--ha-card-border-color":line,"--mdc-theme-primary":accent,
    "--mdc-theme-surface":card,"--mdc-theme-on-surface":text,"--ha-color-text-primary":text,
    "--ha-color-text-secondary":dark?"#C0CEDD":"#52606A"
  }};
}
const TABS=[["overview","Overview"],["manager","Camera Manager"],["settings","Appearance"],["guide","User Guide"]];
const SCREEN_PROFILES=[["phone","Small / phone","Under 600 px"],["tablet","Medium / tablet","600–1023 px"],["desktop","Large / desktop","1024 px and above"]];
const screenProfile=width=>width<600?"phone":width<1024?"tablet":"desktop";
const defaults={mode:"snapshot",columns:0,compact:false,interval:30,group:"none",filter:"all",items:{},profiles:{phone:{},tablet:{},desktop:{}},rotation:0};
const clamp=(v,min,max,def)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Math.round(Number(v)))):def;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icon=(name)=>`<ha-icon icon="mdi:${name}"></ha-icon>`;
const css=`
:host{display:block;--ss-accent:var(--primary-color,#03a9f4);--ss-bg:var(--card-background-color,#fff);--ss-muted:var(--secondary-text-color,#777);--ss-line:var(--divider-color,#8883);color:var(--primary-text-color,#222);font-family:var(--paper-font-body1_-_font-family,Roboto,sans-serif)}
*{box-sizing:border-box}ha-card{display:block;padding:18px;border-radius:var(--ha-card-border-radius,16px);overflow:visible}h2,h3,p{margin:0}h2{font-size:23px;line-height:1.2}h3{font-size:17px;margin:16px 0 10px;color:var(--ss-accent)}small,.muted{color:var(--ss-muted);font-size:12px}.header,.bar,.tabs,.tilefoot,.manage,.actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.header{margin-bottom:16px}.grow{flex:1;min-width:0}.logo{width:48px;height:48px;flex:none}button,select,input{font:inherit;color:inherit}button,select,input[type=text],input[type=number]{background:var(--ss-bg);border:1px solid var(--ss-line);border-radius:12px;padding:8px 11px;min-height:36px}button{cursor:pointer}button:hover{border-color:var(--ss-accent)}button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--ss-accent);outline-offset:2px}button.active{background:color-mix(in srgb,var(--ss-accent) 17%,var(--ss-bg));border-color:var(--ss-accent);color:var(--ss-accent);font-weight:600}button:disabled{opacity:.4;cursor:default}button ha-icon{--mdc-icon-size:18px;vertical-align:middle}.tabs{position:sticky;top:var(--ss-nav-top,0px);z-index:4;background:var(--ss-bg);padding:8px 0;border-bottom:1px solid var(--ss-line);margin-bottom:13px}.tabs button{flex:1}.bar{margin-bottom:14px}.bar label{display:flex;align-items:center;gap:5px;font-size:12px;color:var(--ss-muted)}.grid{display:grid;gap:12px;grid-template-columns:repeat(var(--ss-cols,3),minmax(0,1fr))}.grid.auto{grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr))}.grid.compact{gap:7px}.grid.compact.auto{grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr))}.tile{border:1px solid var(--ss-line);border-radius:13px;overflow:hidden;min-width:0;background:var(--ss-bg)}.reorder{display:flex;align-items:center;gap:8px;padding:6px}.reorder [data-grip]{cursor:grab;touch-action:none;user-select:none;padding:8px}.tile.drop-target{outline:3px solid var(--ss-accent);outline-offset:-3px}.tile.chosen{border-color:var(--ss-accent)}.image{position:relative;aspect-ratio:16/9;background:#20252b;display:grid;place-items:center;overflow:hidden;color:#c0c5cc}.image img,.image .livehost{width:100%;height:100%;position:absolute;inset:0;object-fit:contain}.image img[hidden]{display:none}.image .placeholder{padding:12px;text-align:center;font-size:12px}.image .open{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0;background:transparent;z-index:1}.chip{position:absolute;top:7px;left:7px;z-index:2;background:#111c;color:#fff;border-radius:14px;padding:4px 8px;font-size:10px;pointer-events:none}.chip.warn{background:#8b410a;color:white}.tilefoot{padding:9px 10px;flex-wrap:nowrap}.tilefoot strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.tilefoot button{padding:5px 7px;min-height:28px;border:0}.compact .tilefoot{padding:5px 7px}.compact .tilefoot strong{font-size:12px}.compact .tilefoot small{font-size:10px}.star{color:#e6a23c}.focus{margin-bottom:14px;max-width:100%;border:1px solid var(--ss-line);border-radius:14px;overflow:hidden}.focus .viewer{background:#20252b;min-height:100px}.viewer hui-picture-entity-card{display:block}.viewer img{display:block;width:100%;max-height:70vh;object-fit:contain;aspect-ratio:16/9}.livehost img{width:100%;height:100%;object-fit:contain}.livehost .live-error,.viewer .live-error{position:relative;color:#fff;background:#20252b;padding:12px;z-index:2}.livehost .live-error{font-size:11px}.viewer .live-error button{margin-left:8px}.focus .actions{padding:10px}.focus:fullscreen{background:#101216;display:flex;flex-direction:column;justify-content:center;color:white}.focus:fullscreen .viewer{max-height:calc(100vh - 65px);overflow:auto}.focus:fullscreen .actions{color:var(--primary-text-color);background:var(--ss-bg)}.manage{border:1px solid var(--ss-line);border-radius:12px;padding:11px;margin-bottom:8px}.manage .fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;width:100%}.fields label{display:grid;gap:4px;font-size:12px;color:var(--ss-muted)}.fields input,.fields select{min-width:0;width:100%}.empty{padding:26px;text-align:center;color:var(--ss-muted);border:1px dashed var(--ss-line);border-radius:12px}.manage[hidden]{display:none}.screens{display:flex;flex-wrap:wrap;gap:10px;align-items:center;border:1px solid var(--ss-line);border-radius:8px}.previews{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:10px;margin:14px 0}.preview{padding:12px;border:1px solid;border-radius:10px}.preview div,.preview span{display:block;padding:8px;margin-top:6px;border-radius:6px}.manage,.profile{background:var(--ss-palette-section)}input[type=search]{height:30px;min-height:0;box-sizing:border-box;padding:2px 8px;border:1px solid var(--ss-line);border-radius:8px;background:var(--ss-bg);max-width:100%}.guide{line-height:1.6}.guide h3{margin-top:16px}.note{padding:10px;background:color-mix(in srgb,var(--ss-accent) 8%,transparent);border-radius:10px;margin:9px 0}.status{white-space:nowrap}.profile{border:1px solid var(--ss-line);border-radius:14px;padding:12px;margin:12px 0}.profile h3{margin:0 0 4px}.profile-row{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--ss-line)}.profile-row select{max-width:50%}.tabs button{min-width:110px}.bottom{margin-top:12px;font-size:11px;color:var(--ss-muted)}@media(max-width:550px){ha-card{padding:10px}.grid:not(.auto){grid-template-columns:repeat(var(--ss-cols),minmax(0,1fr))}.bar{gap:6px}.bar button,.bar select{padding:6px}.tilefoot{padding:6px}.header{gap:6px}}
.view-controls{margin-bottom:12px}.view-controls summary{cursor:pointer;padding:8px 0}.grid .tilefoot .grow{overflow:hidden}.status{display:block;white-space:normal;overflow-wrap:anywhere}.camera-heading{width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px}
.camera-heading .camera-identity{text-align:left;border:0;background:transparent;padding:4px;min-width:0;overflow-wrap:anywhere}.camera-name{display:block;font-size:clamp(20px,2vw,26px);font-weight:700;line-height:1.2}
.camera-heading label{display:flex;align-items:center;gap:4px;font-size:14px}
ha-card select,ha-card input:is([type=text],[type=number],[type=search]){box-sizing:border-box;height:28px;min-height:0;line-height:1.2;padding:2px 8px}
.manage .fields{gap:14px 12px;align-items:start}.fields label,.manage>label,.membership{display:grid;gap:6px;min-width:0;align-content:start}.manage>label input,.manage>label select{max-width:100%}.membership>button,.camera-heading .camera-identity{white-space:normal;height:auto;max-width:100%;overflow-wrap:anywhere}.membership>button{text-align:left;min-width:0}.membership-menu{position:fixed;inset:auto;margin:0;width:min(240px,calc(100vw - 16px));overflow:auto;padding:10px;border:1px solid var(--ss-line);border-radius:10px;color:inherit;background:var(--ss-palette-section,var(--card-background-color,#fff))}.membership-menu .membership-options label{display:flex;align-items:center;gap:8px;padding:5px}.membership-options input[type=checkbox]{width:auto;margin:0}.membership-menu button{min-height:0;height:auto;line-height:18px;padding:3px 9px;margin:6px 6px 0 0}.bar label{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.timings,.bulk-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}.timings label,.group-editor{display:grid;gap:6px}.timings input,.timings select{max-width:100%}.bulk-row{grid-template-columns:1fr 1fr auto}.bulk-row button{min-width:0;padding:4px;font-size:13px}.group-editor{margin:12px 0;max-width:42rem}.group-editor fieldset label{display:block;padding:4px}.focus .viewer{touch-action:pan-y}#bulk-help{margin:0 0 12px;padding:10px 12px;border:1px solid var(--ss-line);border-radius:10px;background:var(--ss-palette-section);font-size:14px}@media(max-width:600px){input:not([type=checkbox]){font-size:16px}ha-card select,ha-card .bar select{font-size:13px;line-height:16px;padding-block:1px}}.guide li{margin:5px 0}

.overview-buttons,.control-fields,.filter-row,.group-selectors{display:grid;gap:10px;margin:12px 0;grid-template-columns:repeat(3,minmax(0,1fr))}
.filter-row{grid-template-columns:auto repeat(3,minmax(0,1fr));align-items:end}
.control-fields label,.filter-row label,.group-selectors label,.camera-search{display:grid;gap:6px;min-width:0}
.control-fields select,.filter-row select,.group-selectors select,.camera-search input{width:100%;min-width:0;max-width:100%}
.overview-buttons button{min-height:40px;margin:0}
.group-selectors{grid-template-columns:repeat(2,minmax(0,1fr))}
.snapshot-clock{display:grid;gap:6px;margin:12px 0 18px;max-width:280px}
.camera-header-actions{display:grid;justify-items:end;align-self:start;gap:10px}
.camera-header-actions button{min-width:44px;min-height:44px}
[data-search-count]{text-align:center;font-size:15px;margin:14px 0}
@media(max-width:600px){.filter-row{grid-template-columns:repeat(3,minmax(0,1fr))}.filter-row>strong{grid-column:1/-1}}
@media(max-width:340px){.control-fields{grid-template-columns:1fr}.filter-row{grid-template-columns:1fr}.camera-heading{grid-template-columns:minmax(0,1fr) 130px}}
`;
class SemperSentinel extends HTMLElement{
 constructor(){super();this.attachShadow({mode:"open"});
 this.shadowRoot.addEventListener("toggle",e=>{if(e.target.id==="group-manager")this.groupOpen=e.target.open;},true);
 let swipe;
 this.shadowRoot.addEventListener("touchstart",e=>{
   swipe=this.p.mode==="focus"&&e.touches.length===1&&e.target.closest?.(".focus .viewer")?e.touches[0]:null;
 },{passive:true,capture:true});
 this.shadowRoot.addEventListener("touchcancel",()=>{swipe=null;});
 this.shadowRoot.addEventListener("touchend",e=>{
   if(!swipe)return;
   const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
   swipe=null;
   if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))this.shadowRoot.querySelector(dx<0?'[data-act="next"]':'[data-act="prev"]')?.click();
 },{passive:true,capture:true});
 this.shadowRoot.addEventListener("click", event => this._click(event));
 this.shadowRoot.addEventListener("change", event => this._change(event));
 this.arranging=false;
 this.dropId=null;
 this.shadowRoot.addEventListener("pointerdown",event=>this._startDrag(event));
 this.shadowRoot.addEventListener("pointermove",event=>this._dragOver(event));
 this.shadowRoot.addEventListener("pointerup",event=>this._endDrag(event));
 this.shadowRoot.addEventListener("pointercancel",()=>this._cancelDrag());
 this.expanded=new Set();
 this.searchQuery="";
 this.shadowRoot.addEventListener("input", event => {
   if(event.target.matches("[data-camera-search]")){
     this.searchQuery=event.target.value;
     this._filterRows();
   }
 });
 this.cfg={};this.p={...defaults,items:{}};this.tab="overview";this.screen=screenProfile(window.innerWidth||1024);this._resize=()=>{const next=screenProfile(window.innerWidth||1024);if(next!==this.screen){this.screen=next;this._render();}};this.cache=new Map();this.tiles=new Map();this.pending=new Set();this.activeRequests=new Map();this.queue=[];this.focusId=null;this.liveCards=new Map();this.liveGeneration=0;this._lastRotation=0;this._visibility=()=>{if(document.hidden)this._suspend();else this._resume();};this._storage=e=>{if(e.key===this.key){this._load();this._render();}};this._sync=e=>{if(e.detail?.key===this.key&&e.detail?.sender!==this){this._load();this._render();}};this._tick=this._tick.bind(this);}
 setConfig(c){this.cfg={...c};this.key=null;this._load();if(["overview","manager","settings","guide"].includes(c.view))this.tab=c.view;this._render();}
 static getStubConfig(){return {title:"Semper Sentinel",view:"overview",settings_id:"default"};}
 getCardSize(){return 8;}
 getGridOptions(){return {columns:12,min_columns:6,rows:8,min_rows:3};}
 set hass(h){this._hass=h;if(this.dialogCard)this.dialogCard.hass=h;this._connectCatalog();const key="semper-sentinel:0:"+String(h.user?.id||"anonymous")+":"+String(this.cfg.settings_id||"default");if(key!==this.key){this.key=key;this._load();this._signature=null;}this._applyTheme();const ids=this._cameras();const sig=JSON.stringify(ids.map(id=>[id,this._sources(id),this._name(id),h.states[id]?.attributes?.friendly_name,h.entities?.[id]?.area_id,h.devices?.[h.entities?.[id]?.device_id]?.area_id]));if(sig!==this._signature){this._signature=sig;this._render();}for(const card of this.liveCards.values())if(card.tagName!=="IMG")card.hass=h;this._updateStatus();}
 get hass(){return this._hass;}
 connectedCallback(){this._connectCatalog();this.screen=screenProfile(window.innerWidth||1024);window.addEventListener("resize",this._resize);document.addEventListener("visibilitychange",this._visibility);window.addEventListener("storage",this._storage);window.addEventListener("semper-sentinel-settings",this._sync);this._observer=new IntersectionObserver(entries=>{this.visible=entries.some(e=>e.isIntersecting);if(this.visible)this._resume();else this._suspend();});this._observer.observe(this);this.visible=true;this._render();this._timer=setInterval(this._tick,1000);this._tick();}
 disconnectedCallback(){this.streamDialog?.close();this.catalogConnection=null;this.unsubscribeLabels?.();this.unsubscribeLabels=null;window.removeEventListener("resize",this._resize);clearInterval(this._timer);this._observer?.disconnect();document.removeEventListener("visibilitychange",this._visibility);window.removeEventListener("storage",this._storage);window.removeEventListener("semper-sentinel-settings",this._sync);this._suspend();for(const v of this.cache.values())if(v.url)URL.revokeObjectURL(v.url);this.cache.clear();this.tiles.clear();}
 _load(){let saved={};try{if(this.key)saved=JSON.parse(localStorage.getItem(this.key)||"{}")||{};}catch(e){}this.p={...defaults,...(this.cfg.defaults||{}),...saved,items:{...(this.cfg.defaults?.items||{}),...(saved.items||{})}};this.p.profiles=Object.fromEntries(SCREEN_PROFILES.map(([k])=>[k,{...(this.cfg.defaults?.profiles?.[k]||{}),...(saved.profiles?.[k]||{})}]));this.p.interval=clamp(this.p.interval,5,300,30);this.p.columns=clamp(this.p.columns,0,6,0);}
 _save(){try{if(this.key)localStorage.setItem(this.key,JSON.stringify(this.p));}catch(e){this.storageError=true;}window.dispatchEvent(new CustomEvent("semper-sentinel-settings",{detail:{key:this.key,sender:this}}));}
 _connectCatalog(){
   const h=this._hass;
   if(!this.isConnected||!h?.connection||this.catalogConnection===h.connection)return;
   const conn=this.catalogConnection=h.connection;
   const reload=()=>h.callWS({type:"semper_sentinel/catalog"}).then(labels=>{
     if(this.catalogConnection===conn){this.labels=labels;this.catalogError=false;this._importLabels();this._render();}
   }).catch(()=>{if(this.catalogConnection===conn)this.catalogError=true;});
   conn.subscribeEvents(reload,"semper_sentinel_labels_updated").then(unsub=>{
     if(this.catalogConnection===conn)this.unsubscribeLabels=unsub;else unsub();
   }).catch(()=>{});
   reload();
 }
 _groupsByDevice(){
   const groups=new Map();
   for(const id of Object.keys(this._hass?.states||{}).filter(k=>k.startsWith("camera.")).sort()){
     const key=this._hass.entities?.[id]?.device_id||id;
     if(!groups.has(key))groups.set(key,[]);
     groups.get(key).push(id);
   }
   // Standalone snapshot helpers often share a camera code with the device
   // even though their integration supplies no device-registry link.
   const devices=this._hass?.devices||{};
   const codes=text=>String(text||"").toLowerCase().match(/(?:^|[^a-z0-9])(cam[a-z]?\d+)(?=snapshot|[^a-z0-9]|$)/g)?.map(v=>v.replace(/^[^a-z0-9]/,""))||[];
   const owners=new Map();
   for(const key of new Set([...Object.keys(devices),...groups.keys()])){
     if(key.startsWith("camera.") && /snapshot/i.test(key))continue;
     const aliases=[devices[key]?.name,devices[key]?.name_by_user,this.labels?.[key]?.name];
     for(const entity of groups.get(key)||[]){
       const registry=this._hass.entities?.[entity];
       aliases.push(entity,this._hass.states?.[entity]?.attributes?.friendly_name,registry?.name,registry?.original_name,...(registry?.aliases||[]));
     }
     for(const code of aliases.flatMap(codes)){
       if(!owners.has(code))owners.set(code,new Set());
       owners.get(code).add(key);
     }
   }
   for(const [id] of groups){
     if(!id.startsWith("camera."))continue;
     const manual=this.labels?.[id]?.parent;
     const found=owners.get(codes(id)[0]);
     const target=manual && (devices[manual]||groups.has(manual))?manual:
       /snapshot/i.test(id)&&found?.size===1?[...found][0]:null;
     if(target && target!==id){
       if(!groups.has(target))groups.set(target,[]);
       groups.get(target).push(id);
       groups.delete(id);
     }
   }
   return groups;
 }
 _cameras(){this.members=this._groupsByDevice();return Array.from(this.members.keys()).sort();}
 _sources(id){return this.members?.get(id)||[id];}
 _source(id,role){
   const ids=this._sources(id),saved=this._item(id)[role];
   return ids.includes(saved)?saved:ids.find(x=>role==="snapshot"?/snapshot/i.test(x):!/snapshot/i.test(x))||ids[0];
 }
 _item(id){
   const legacy=this._sources(id).map(source=>this.p.items[source]||{});
   return Object.assign({},...legacy.reverse(),this.p.items[id],this.labels?.[id]);
 }
 async _importLabels(){
   if(this.importing || !this._hass?.user?.is_admin)return;
   this.importing=true;
   try{
     for(const id of this._cameras()){
       for(const field of ["name","category"]){
         if(Object.hasOwn(this.labels[id]||{},field))continue;
         const value=this._item(id)[field];
         if(value)this.labels=await this._hass.callWS({type:"semper_sentinel/label",camera:id,field,value,if_missing:true});
       }
     }
   }catch{this.catalogError=true;}finally{this.importing=false;}
 }
 async _share(id,field,value){
   try{
     this.labels=await this._hass.callWS({type:"semper_sentinel/label",camera:id,field,value});
     this.catalogError=false;
   }catch{this.catalogError=true;}
   this._render();
 }
 _name(id){return this._item(id).name||this._hass?.devices?.[id]?.name_by_user||this._hass?.devices?.[id]?.name||this._hass?.states[this._sources(id)[0]]?.attributes?.friendly_name||id;}
 _area(id){const h=this._hass;const e=h?.entities?.[this._sources(id)[0]];const a=e?.area_id||h?.devices?.[e?.device_id]?.area_id;return h?.areas?.[a]?.name||a||"Unassigned";}
 _ordered(){return this._cameras().sort((a,b)=>(this._item(a).order??9999)-(this._item(b).order??9999)||this._name(a).localeCompare(this._name(b)));}
 _profileValue(id,profile=this.screen){const values=this.p.profiles?.[profile]||{};const value=values[id]??this._sources(id).map(k=>values[k]).find(v=>v!==undefined);return value===true?"show":value===false?"hide":"default";}
 _visible(id,profile=this.screen){const v=this._profileValue(id,profile);return v==="default"?this._item(id).enabled!==false:v==="show";}
 _names(id,field){
   const item=this._item(id);
   if(field==="zones")return (item.zones||"").split(",").map(name=>name.trim()).filter(Boolean);
   if(item.categories){try{const list=JSON.parse(item.categories);if(Array.isArray(list))return list.filter(name=>typeof name==="string"&&name.trim());}catch{}}
   return item.category?[item.category]:[];
 }
 _choices(field){
   const names=new Map();
   for(const id of this._cameras())for(const name of this._names(id,field)){
     const key=name.trim().toLowerCase();
     if(key&&!names.has(key))names.set(key,name.trim());
   }
   return [...names.values()].sort((a,b)=>a.localeCompare(b));
 }
 _matchesName(id,field,value){
   return !value||this._names(id,field).some(name=>name.trim().toLowerCase()===value.toLowerCase());
 }
 _picker(id,field){
   const zones=field==="zones", title=zones?"Zones":"Custom categories";
   const choices=this._choices(field), selected=choices.filter(name=>this._matchesName(id,field,name));
   const key=esc("membership-"+id+"-"+field);
   return `<div class="membership"><span>${title}</span>
     <button data-act="membership-menu" popovertarget="${key}" aria-label="${title}: ${esc(selected.join(", ")||"Choose")}">${esc(selected.join(", ")||"Choose")} ▾</button>
     <div popover="auto" id="${key}" class="membership-menu" role="group" aria-label="${title}">
       <div class="membership-options">${choices.map(name=>`<label><input type="checkbox" value="${esc(name)}" ${selected.includes(name)?"checked":""}> ${esc(name)}</label>`).join("")}</div>
       <button data-act="new-membership" data-kind="${field}">Add new ${zones?"zone":"category"}…</button>
       <button data-act="save-membership" data-id="${esc(id)}" data-kind="${field}">Apply</button><small role="status"></small>
     </div></div>`;
 }
 _newMembership(button){
   const zones=button.dataset.kind==="zones";
   const name=window.prompt(zones?"New zone name":"New category name")?.trim();
   if(!name)return;
   const menu=button.closest("[popover]");
   if(zones&&name.includes(",")){menu.querySelector("small").textContent="Enter one zone name at a time.";return;}
   const options=menu.querySelector(".membership-options");
   let input=Array.from(options.querySelectorAll("input")).find(el=>el.value.toLowerCase()===name.toLowerCase());
   if(!input){
     const label=document.createElement("label");
     input=document.createElement("input");input.type="checkbox";input.value=name;
     label.append(input,document.createTextNode(name));options.append(label);
   }
   input.checked=true;
 }
 _saveMembership(button,id){
   const field=button.dataset.kind, picker=button.closest("[popover]");
   const names=Array.from(picker.querySelectorAll("input:checked"),input=>input.value);
   const value=field==="zones"?names.join(", "):JSON.stringify(names);
   if(value.length>255){picker.querySelector("small").textContent="Shorten the names to fit the 255-character limit.";return;}
   this._share(id,field,value);
 }
 _shown(){return this._ordered().filter(id=>this._matchesName(id,"zones",this.activeZone)&&this._matchesName(id,"categories",this.activeCategory)&&this._visible(id)&&(this.p.filter!=="favorites"||this._item(id).favorite));}
 _setProfile(profile,id,value){if(!SCREEN_PROFILES.some(([k])=>k===profile)||!this._cameras().includes(id)||!["default","show","hide"].includes(value))return;const entries={...(this.p.profiles?.[profile]||{})};if(value==="default"){for(const key of [id,...this._sources(id)])delete entries[key];}else entries[id]=value==="show";this.p.profiles={...this.p.profiles,[profile]:entries};this._save();this._render();}
 _applyVisibility(){
   const choices=Array.from(this.shadowRoot.querySelectorAll("[data-bulk-profile]"),el=>[el.dataset.bulkProfile,el.value]).filter(([,value])=>value);
   if(!choices.length)return;
   const ids=this._cameras().filter(id=>this._matchesCamera(id));
   const profiles={...this.p.profiles};
   for(const [profile,value] of choices){
     const entries={...(profiles[profile]||{})};
     for(const id of ids){
       if(value==="default"){for(const key of [id,...this._sources(id)])delete entries[key];}
       else entries[id]=value==="show";
     }
     profiles[profile]=entries;
   }
   this.p.profiles=profiles;this._save();this._render();
 }
 _bulkProfile(profile,value){if(!SCREEN_PROFILES.some(([k])=>k===profile)||!["default","show","hide"].includes(value))return;const entries={...(this.p.profiles?.[profile]||{})};for(const id of this._cameras().filter(id=>this._matchesCamera(id))){if(value==="default"){for(const key of [id,...this._sources(id)])delete entries[key];}else entries[id]=value==="show";}this.p.profiles={...this.p.profiles,[profile]:entries};this._save();this._render();}
 _set(k,v){this.p[k]=v;this._save();this._render();}
 _edit(id,k,v,rerender=true){this.p.items[id]={...this._item(id),[k]:v};this._save();if(rerender)this._render();}
 _suspend(){this.liveGeneration++;for(const c of this.activeRequests.values())c.abort("suspend");this.queue=[];this.pending.clear();for(const card of this.liveCards.values()){if(card.tagName==="IMG")card.removeAttribute("src");card.remove();}this.liveCards.clear();}
 _resume(){if(!this.isConnected||document.hidden||!this.visible)return;this._mountLive();this._tick();}
 _canRun(){return this.isConnected&&this.visible&&!document.hidden&&this.tab==="overview";}
 _interval(id){const n=this._item(id).interval;return this.p.mode==="eco"?Math.max(120,Number(n)||this.p.interval):Number(n)||this.p.interval;}
 _tick(){if(!this._canRun())return;this._updateStatus();const ids=this._shown();if(!this.arranging&&this.p.rotation>0&&this.p.mode==="focus"&&ids.length>1&&Date.now()-this._lastRotation>=this.p.rotation*1000){this._lastRotation=Date.now();this.focusId=ids[(ids.indexOf(this.focusId)+1)%ids.length];this._render();return;}if(this.p.mode==="paused")return;for(const id of ids){const v=this.cache.get(id);if(!this.pending.has(id)&&!this.activeRequests.has(id)&&(!v?.attempt||Date.now()-v.attempt>=this._interval(id)*1000))this._enqueue(id);}this._pump();}
 _enqueue(id){if(this.pending.has(id)||this.activeRequests.has(id))return;this.pending.add(id);this.queue.push(id);}
 _pump(){if(!this._canRun())return;while(this.activeRequests.size<2&&this.queue.length){const id=this.queue.shift();this.pending.delete(id);if(!this._shown().includes(id))continue;this._snapshot(id);}}
 // Keep a small visual sample per camera, in memory only.
 _observeFrame(image,source,modified,old,now,interval){
   try{
     const canvas=document.createElement("canvas");
     canvas.width=32;
     canvas.height=18;
     const ctx=canvas.getContext("2d");
     ctx.drawImage(image,0,0,canvas.width,canvas.height);
     const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
     const previous=old.observation;
     const sameSource=previous?.source===source && !old.error && now-old.success<=Math.max(30000,2*interval*1000);
     const timestamp=Date.parse(modified);
     let similar=false;
     if(sameSource){
       let changed=0;
       for(let i=0;i<pixels.length;i+=4){
         if([0,1,2].some(c=>Math.abs(pixels[i+c]-previous.pixels[i+c])>10))changed++;
       }
       similar=changed<=2;
     }
     const start=similar?previous.start:now;
     const count=similar?previous.count+1:1;
     const repeated=similar && Number.isFinite(timestamp) && timestamp===previous.timestamp;
     const repeatedSince=repeated?previous.repeatedSince:now;
     const repeats=repeated?previous.repeats+1:1;
     let label="";
     if(count>=3 && now-start>=120000)label="Still scene";
     if(repeats>=3 && now-repeatedSince>=120000)label="Possibly frozen";
     return {source,pixels:similar?previous.pixels:pixels,start,count,timestamp,repeatedSince,repeats,label};
   }catch{return null;} // Sampling is optional. A decoded snapshot is still usable.
 }
 async _snapshot(id){const old=this.cache.get(id)||{};const h=this._hass;const source=this._source(id,"snapshot");const state=h?.states[source];const controller=new AbortController();this.activeRequests.set(id,controller);this.cache.set(id,{...old,attempt:Date.now()});let timeout=setTimeout(()=>controller.abort("timeout"),12000);try{
 if(!state||["unavailable","unknown"].includes(state.state))throw Error("Unavailable");
 const picture=state.attributes.entity_picture;let u=new URL(picture||("/api/camera_proxy/"+encodeURIComponent(source)),location.origin);if(u.origin!==location.origin||!u.pathname.startsWith("/api/"))throw Error("Unsupported camera picture URL");u.searchParams.set("_ss",String(Date.now()));
 const headers={};if(!picture&&h.auth?.data?.access_token)headers.Authorization="Bearer "+h.auth.data.access_token;
 const response=await fetch(u,{headers,cache:"no-store",credentials:"same-origin",signal:controller.signal});if(!response.ok)throw Error("HTTP "+response.status);const blob=await response.blob();if(!blob.type.startsWith("image/")||!blob.size)throw Error("No image received");if(controller.signal.aborted||!this._canRun())return;const url=URL.createObjectURL(blob);const img=new Image();try{img.src=url;await img.decode();}catch(e){URL.revokeObjectURL(url);throw Error("Image decode failed");}if(controller.signal.aborted||!this._canRun()){URL.revokeObjectURL(url);return;}const now=Date.now();const observation=this._observeFrame(img,source,response.headers.get("Last-Modified"),old,now,this._interval(id));this.cache.set(id,{url,observation,attempt:now,success:now,error:null});this._updateTile(id);if(old.url)URL.revokeObjectURL(old.url);
 }catch(e){if(this._canRun()&&controller.signal.reason!=="suspend")this.cache.set(id,{...old,attempt:Date.now(),error:controller.signal.aborted?"Request timed out":String(e.message||e)});}
 finally{clearTimeout(timeout);this.activeRequests.delete(id);this._updateTile(id);setTimeout(()=>this._pump(),200);}}
 _refresh(){if(this.p.mode==="paused")return;for(const id of this._shown())this._enqueue(id);this._pump();}
 _status(id){const v=this.cache.get(id);const s=this._hass?.states[this._source(id,"snapshot")]?.state;if(!s||["unavailable","unknown"].includes(s))return ["Unavailable",true];if(v?.error)return [v.url?"Stale · "+v.error:v.error,true];if(!v?.success)return [this.p.mode==="paused"?"Paused":"Awaiting image",false];const age=Math.max(0,Math.floor((Date.now()-v.success)/1000));const stamp=new Date(v.success);
 const date=stamp.toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"2-digit"});
 const time=stamp.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit",hourCycle:this.p.clock==="24"?"h23":"h12"});
 const stale=this.p.mode!=="paused"&&age>Math.max(30,this._interval(id)*2);
 const observation=v.observation;
 const scene=this.p.mode!=="paused" && this.p.mode!=="live" && observation?.source===this._source(id,"snapshot")?observation.label:"";
 return [[stale?"Stale":scene,this.p.clock==="off"?"":date+" "+time].filter(Boolean).join(" · "),stale || scene==="Possibly frozen"];}

 _updateTile(id){const v=this.cache.get(id);const [status,bad]=this._status(id);const t=this.tiles.get(id);if(!t)return;const img=t.querySelector("img");if(v?.url&&img){if(img.getAttribute("src")!==v.url)img.src=v.url;img.hidden=false;}const label=t.querySelector(".status");if(label){if(label.textContent!==status)label.textContent=status;label.title=status;}const chip=t.querySelector(".chip");if(chip){chip.classList.toggle("warn",bad);chip.title=status;chip.textContent=this.p.mode==="live"&&this.liveCards.has(id)?"LIVE":bad?"CHECK":this.p.mode==="paused"?"PAUSED":"SNAPSHOT";}}
 _updateStatus(){if(!this.tiles)return;for(const id of this.tiles.keys())this._updateTile(id);}
 _switchTab(tab) {
   this._cancelDrag();
   this.arranging=false;
   this.expanded.clear();
   this.tab=tab;
   this.focusId=null;
   this._lastRotation=Date.now();
   this._render();
 }
 _moveCamera(id,target,visibleOnly) {
   const all=this._ordered();
   const subset=visibleOnly?this._shown():all.slice();
   const from=subset.indexOf(id), to=subset.indexOf(target);
   if(from<0 || to<0 || from===to)return;
   const included=new Set(subset);
   subset.splice(from,1);
   subset.splice(to,0,id);
   let next=0;
   all.forEach((entry,order)=>{
     const camera=included.has(entry)?subset[next++]:entry;
     this.p.items[camera]={...this._item(camera),order};
   });
   this._save();
   this._render();
 }
 _startDrag(event) {
   const handle=event.target.closest?.("[data-grip]");
   if(!handle || !this.arranging || !event.isPrimary || event.button!==0)return;
   this.drag={id:handle.dataset.grip,pointer:event.pointerId};
   handle.setPointerCapture(event.pointerId);
 }
 _dragOver(event) {
   if(!this.drag || event.pointerId!==this.drag.pointer)return;
   const tile=this.shadowRoot.elementFromPoint(event.clientX,event.clientY)?.closest(".tile");
   const id=tile?.dataset.id;
   if(this.dropId!==id){
     this.tiles.get(this.dropId)?.classList.remove("drop-target");
     this.dropId=id;
     tile?.classList.add("drop-target");
   }
 }
 _cancelDrag() {
   this.tiles.get(this.dropId)?.classList.remove("drop-target");
   this.drag=null;
   this.dropId=null;
 }
 _endDrag(event) {
   if(!this.drag || event.pointerId!==this.drag.pointer)return;
   this._dragOver(event);
   const id=this.drag.id,target=this.dropId;
   this._cancelDrag();
   this._moveCamera(id,target,true);
 }
 _arrangeControls(id) {
   return `<div class="reorder"><span data-grip="${esc(id)}" title="Drag to another camera">⠿ Drag</span><button data-act="earlier" data-id="${esc(id)}" aria-label="Move ${esc(this._name(id))} earlier">←</button><button data-act="later" data-id="${esc(id)}" aria-label="Move ${esc(this._name(id))} later">→</button></div>`;
 }
 _tile(id){const item=this._item(id);return `<article class="tile ${id===this.focusId?"chosen":""}" data-id="${esc(id)}"><div class="image"><span class="placeholder">${icon("cctv")}<br>Waiting for snapshot</span><img hidden alt="${esc(this._name(id))}">${this.p.mode==="live"?'<div class="livehost"></div>':""}<button class="open" data-act="open-camera" data-id="${esc(id)}" aria-label="Open ${esc(this._name(id))} live view"></button><span class="chip">SNAPSHOT</span></div><div class="tilefoot"><div class="grow"><strong title="${esc(this._name(id))}">${esc(this._name(id))}</strong><small class="status">Awaiting image</small></div><button class="${item.favorite?"star":""}" data-act="favorite" data-id="${esc(id)}" aria-label="Toggle favorite">${icon(item.favorite?"star":"star-outline")}</button></div>${this.arranging?this._arrangeControls(id):""}</article>`;}
 _groups(ids){
   const groups=new Map(), categories=this.p.group==="category"?this._choices("categories"):[];
   for(const id of ids){
     const names=this.p.group==="category"?categories.filter(name=>this._matchesName(id,"categories",name)): [this.p.group==="area"?this._area(id):""];
     // Keep one tile per camera when memberships overlap.
     const firstZone=this._names(id,"zones")[0];
     const label=this.p.group==="zone"?(this._choices("zones").find(n=>n.toLowerCase()===firstZone?.toLowerCase())||"Unassigned"):names.join(", ")|| (this.p.group==="category"?"Unassigned":"");
     if(!groups.has(label))groups.set(label,[]);
     groups.get(label).push(id);
   }
   return [...groups];
 }
 _options(values,current){return values.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(current)?"selected":""}>${esc(l)}</option>`).join("");}
 _overview(){for(const [field,key] of [["zones","activeZone"],["categories","activeCategory"]]){
   if(this[key]&&!this._choices(field).some(name=>name.toLowerCase()===this[key].toLowerCase()))this[key]="";
 }const ids=this._shown();const maxColumns=this.screen==="phone"?3:6;const columns=Math.min(maxColumns,this.p.columns);if(this.focusId&&!ids.includes(this.focusId))this.focusId=null;if(this.p.mode==="focus"&&!this.focusId){this.focusId=ids[0]||null;this._lastRotation=Date.now();}const focus=!this.arranging&&this.focusId?`<section class="focus" aria-label="Selected camera"><div class="viewer"></div><div class="actions"><strong class="grow">${esc(this._name(this.focusId))}</strong><button data-act="prev" aria-label="Previous camera">${icon("chevron-left")}</button><button data-act="next" aria-label="Next camera">${icon("chevron-right")}</button><button data-act="fullscreen">${icon("fullscreen")} Fullscreen</button><button data-act="details">${icon("information-outline")}</button><button data-act="close">${icon("close")}</button></div></section>`:"";
 const filters=[["zones","activeZone","Zone","All Zones"],["categories","activeCategory","Category","All Categories"]];
 const zoneBar='<div class="filter-row"><strong>Filter</strong>'+filters.map(([field,key,label,all])=>{
 const choices=this._choices(field);
 return `<label>${label}<select data-list-filter="${key}">${this._options([["",all],...choices.map(name=>[name,name])],choices.find(name=>name.toLowerCase()===this[key]?.toLowerCase())||"")}</select></label>`;
 }).join("")+`<label>Favorites<select data-pref="filter">${this._options([["all","All cameras"],["favorites","Favorites"]],this.p.filter)}</select></label></div>`;
 return `${zoneBar}<details class="view-controls" ${this.controlsOpen?"open":""}><summary>View controls</summary><div class="overview-buttons"><button data-act="arrange" aria-pressed="${this.arranging}">${this.arranging?"Done arranging":"Arrange"}</button><button data-act="compact" class="${this.p.compact?"active":""}">Compact</button><button data-act="refresh" ${this.p.mode==="paused"?"disabled":""}>Refresh</button></div><div class="control-fields"><label>Mode<select data-pref="mode">${this._options([["snapshot","Snapshot"],["focus","Focus"],["live","All live"],["eco","Eco"],["paused","Paused"]],this.p.mode)}</select></label><label>Columns<select data-pref="columns">${this._options([[0,"Auto"],[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]].slice(0,maxColumns+1),columns)}</select></label><label>Group<select data-pref="group">${this._options([["none","None"],["area","Area"],["category","Category"],["zone","Zone"]],this.p.group)}</select></label></div></details>${focus}${ids.length?(this.arranging?[["",ids]]:this._groups(ids)).map(([name,list])=>`${name?`<h3>${esc(name)} · ${list.length}</h3>`:""}<div class="grid ${columns?"":"auto"} ${this.p.compact?"compact":""}" style="--ss-cols:${columns||3}">${list.map(id=>this._tile(id)).join("")}</div>`).join(""):`<div class="empty">No visible cameras. Open Camera Manager to select cameras.</div>`}`;}
 _matchesCamera(id) {
   const item=this._item(id);
   const haystack=[this._name(id),...this._sources(id),this._hass?.states[id]?.attributes?.friendly_name,id,this._area(id),...this._names(id,"categories")].join(" ").toLowerCase();
   return this.searchQuery.toLowerCase().trim().split(/\s+/).every(word=>haystack.includes(word));
 }
 _filterRows() {
   const rows=this.shadowRoot.querySelectorAll(".manage[data-camera]");
   let count=0;
   for(const row of rows){
     row.hidden=!this._matchesCamera(row.dataset.camera);
     if(!row.hidden)count++;
   }
   const status=this.shadowRoot.querySelector("[data-search-count]");
   if(status)status.textContent=count+" of "+rows.length+(rows.length===1?" camera listed":" cameras listed");
 }
 _screenChecks(id) {
   const labels={phone:"Phone",tablet:"Tablet",desktop:"Desktop"};
   const checks=SCREEN_PROFILES.map(([key,,range])=>`<label title="${esc(range)}"><input type="checkbox" data-profile="${key}" data-id="${esc(id)}" ${this._visible(id,key)?"checked":""}> ${labels[key]}</label>`).join("");
   return `<fieldset class="screens"><legend>Show on</legend>${checks}<button data-act="inherit" data-id="${esc(id)}">Use “Show by default” for all three screens</button></fieldset>`;
 }
 _sourceLabel(id){
   const entity=this._source(id,"live");
   return this._hass?.states?.[entity]?.attributes?.friendly_name||
     this._hass?.entities?.[entity]?.name||
     entity.replace(/^camera\./,"").replaceAll("_"," ");
 }
 _associate(id){
   const helpers=this._sources(id).filter(k=>!this._hass?.entities?.[k]?.device_id);
   const options=[["","Automatic"],...Array.from(this.members.keys()).filter(key=>!key.startsWith("camera.")||! /snapshot/i.test(key)).map(key=>[key,this._name(key)])];
   if(!helpers.length)return "";
   return "<details><summary>Fix a misplaced camera source</summary><p>A snapshot may appear as a separate camera if Home Assistant does not link it to its physical device. Choose the camera that produced this image to list the source there. Leave Automatic selected if the source already appears under the right camera.</p>"+helpers.map(k=>`<label>Group ${esc(k)} with camera<select data-parent="${esc(k)}">${this._options(options,this.labels?.[k]?.parent||"")}</select></label>`).join("")+"</details>";
 }
 _groupManager(ids){
   const field=this.groupField||"zones", choices=this._choices(field);
   const name=choices.includes(this.groupName)?this.groupName:"";
   return `<details id="group-manager" ${this.groupOpen?"open":""}><summary>Zone and category manager</summary>
   <div class="group-editor"><div class="group-selectors"><label>Manage <select data-group-field>${this._options([["zones","Zones"],["categories","Categories"]],field)}</select></label>
   <label>Group <select data-group-name>${this._options([["","Create new…"],...choices.map(n=>[n,n])],name)}</select></label>
   </div><label>Name <input data-group-title maxlength="100" value="${esc(name)}"></label>
   <fieldset><legend>Cameras in this group</legend>${ids.map(id=>`<label><input data-member="${esc(id)}" type="checkbox" ${name&&this._matchesName(id,field,name)?"checked":""}> ${esc(this._name(id))}</label>`).join("")}</fieldset>
   <button data-act="group-save">Save group</button>${name?`<button data-act="group-delete">Delete group</button>
   <label>Move checked cameras to <select data-destination>${this._options([["","Choose destination"],...choices.filter(n=>n!==name).map(n=>[n,n])],"")}</select></label><button data-act="group-move">Move checked cameras</button>`:""}</div></details>`;
 }
 async _groupAction(action){
   const box=this.shadowRoot.querySelector("#group-manager"), field=this.groupField||"zones";
   const old=box.querySelector("[data-group-name]").value;
   const move=action==="group-move", remove=action==="group-delete";
   const target=(move?box.querySelector("[data-destination]").value:box.querySelector("[data-group-title]").value).trim();
   if(!remove&&(!target||(field==="zones"&&target.includes(",")))){window.alert("Choose a name or destination first. Zone names cannot contain commas.");return;}
   if(remove&&!window.confirm("Delete "+old+" from all its cameras?"))return;
   const changes={};
   const checks=Array.from(box.querySelectorAll("[data-member]"));
   if(!remove&&!checks.some(el=>el.checked)&&!old){window.alert("Select at least one camera.");return;}
   for(const el of checks){
     const id=el.dataset.member, names=this._names(id,field);
     const belongs=old&&this._matchesName(id,field,old);
     if(move?(!el.checked||!belongs):(!belongs&&(remove||!el.checked)))continue;
     const next=names.filter(n=>!old||n.toLowerCase()!==old.toLowerCase());
     if(!remove&&el.checked&&!next.some(n=>n.toLowerCase()===target.toLowerCase()))next.push(target);
     const after=field==="zones"?next.join(", "):JSON.stringify(next);
     if(after.length>255){window.alert("Membership names exceed the length limit for "+this._name(id));return;}
     changes[id]={before:this.labels?.[id]?.[field]??null,after};
   }
   try{
     this.labels=await this._hass.callWS({type:"semper_sentinel/memberships",field,changes});
     this.groupOpen=true;this.groupName=remove?"":target;this._render();
   }catch(error){window.alert(error.message||"Could not save group changes.");}
 }
 _manager(){const ids=this._ordered();return `<a href="#group-manager" data-group-jump>Manage zones and categories ↓</a><div class="timings"><label>Snapshot refresh (seconds) <input type="number" min="5" max="300" value="${this.p.interval}" data-pref="interval"></label><label>Focus rotation interval <select data-pref="rotation">${this._options([[0,"Off"],[15,"15 s"],[30,"30 s"],[60,"60 s"]],this.p.rotation)}</select></label></div><div class="bulk-row"><button data-act="all">Show listed by default</button><button data-act="none">Hide listed by default</button><button data-act="bulk-help" aria-controls="bulk-help" aria-expanded="false" aria-label="About listed cameras">ⓘ</button></div><p hidden id="bulk-help">These actions affect the cameras listed by your search, or all cameras when search is empty. A screen-specific choice takes priority over the camera default.</p><label class="camera-search">Search cameras <input type="search" data-camera-search value="${esc(this.searchQuery)}" placeholder="Name, room, category or entity ID"></label><details class="visibility-actions"><summary>Set visibility by screen size</summary><div class="control-fields">${[["phone","Small / Phone"],["tablet","Medium / Tablet"],["desktop","Large / Desktop"]].map(([key,label])=>`<label>${label}<select data-bulk-profile="${key}">${this._options([["","Choose action"],["show","Show listed cameras"],["hide","Hide listed cameras"],["default","Use camera defaults"]],"")}</select></label>`).join("")}</div><button data-act="apply-visibility" disabled>Apply visibility changes</button><details><summary>About these actions</summary><p>Actions affect cameras matching the current search. Use camera defaults removes overrides for that screen so each camera follows Show by default.</p></details></details><div data-search-count aria-live="polite"></div>${ids.map((id,i)=>{const o=this._item(id);return `<div class="manage" data-camera="${esc(id)}"><div class="camera-heading"><button class="camera-identity" data-act="expand" data-id="${esc(id)}" aria-expanded="${this.expanded.has(id)}"><strong class="camera-name">${this.expanded.has(id)?"▾":"▸"} ${esc(this._name(id))}</strong><div class="muted">${esc(this._sourceLabel(id))} · ${esc(this._area(id))}</div></button><div class="camera-header-actions"><label><input type="checkbox" data-field="enabled" data-id="${esc(id)}" ${o.enabled!==false?"checked":""}> Show by default</label><button data-act="favorite" data-id="${esc(id)}" class="${o.favorite?"star":""}" aria-label="Favorite">${icon(o.favorite?"star":"star-outline")}</button></div></div>${this.expanded.has(id)?`<button data-act="up" data-id="${esc(id)}" ${i===0?"disabled":""} aria-label="Move up">${icon("arrow-up")}</button><button data-act="down" data-id="${esc(id)}" ${i===ids.length-1?"disabled":""} aria-label="Move down">${icon("arrow-down")}</button>${this._screenChecks(id)}<div class="fields">${["snapshot","live"].map(role=>`<label>${role==="snapshot"?"Overview snapshot source":"Open camera stream"}<select data-field="${role}" data-id="${esc(id)}">${this._options(this._sources(id).map(k=>[k,this._hass.states[k]?.attributes?.friendly_name||k]),this._source(id,role))}</select></label>`).join("")}<label>Display name<input type="text" data-id="${esc(id)}" maxlength="255" data-field="name" value="${esc(o.name||"")}" placeholder="${esc(this._name(id))}"></label>${this._picker(id,"categories")}<label>Snapshot refresh seconds (0 = default)<input type="number" min="0" max="300" data-id="${esc(id)}" data-field="interval" value="${o.interval||0}"></label>${this._picker(id,"zones")}${this._associate(id)}</div><label>Camera link<input readonly value="${esc(this._cameraLink(id))}"></label><label>Test notification recipient<select data-pref="notificationTarget">${this._options([["","Choose a mobile device"],...Object.keys(this._hass?.services?.notify||{}).filter(key=>key.startsWith("mobile_app_")).map(key=>[key,key.slice(11).replaceAll("_"," ")])],this.p.notificationTarget)}</select></label><button data-act="notify-test" data-id="${esc(id)}" ${this._hass?.services?.notify?.[this.p.notificationTarget]?"":"disabled"}>Send test notification</button><span role="status"></span>`:""}</div>`;}).join("")||'<div class="empty">No camera entities discovered.</div>'}${this._groupManager(ids)}`;}
 _applyTheme() {
   const prefs=normalizeTheme(this.p.theme), active=themeTokens(prefs,this._hass);
   const stamp=prefs[active.mode]+":"+active.mode;
   const panel=this.getRootNode?.().host;
   const target=panel?.localName==="semper-sentinel-panel"?panel:this;
   if(this._themeStamp!==stamp || this._themeHost!==target){
     for(const host of new Set([this,target])){
       for(const [name,color] of Object.entries(active.vars))host.style.setProperty(name,color);
       host.style.colorScheme=active.mode;
     }
     this._themeStamp=stamp;
     this._themeHost=target;
   }
   const label=this.shadowRoot.querySelector("[data-active-theme]");
   if(label)label.textContent=active.name+" · "+active.mode;
 }
 _settings() {
   const t=normalizeTheme(this.p.theme);
   const options=Object.entries(THEMES).map(([id,palette])=>[id,palette.name]);
   const select=(key,title,choices)=>`<label>${title} <select data-theme="${key}">${this._options(choices,t[key])}</select></label>`;
   const previews=["light","dark"].map(mode=>{
     const [page,section,card,accent,text,line]=THEMES[t[mode]][mode];
     return `<div class="preview" style="background:${page};color:${text};border-color:${line}"><strong>${mode==="light"?"Light":"Dark"} preview · ${THEMES[t[mode]].name}</strong><div style="background:${section}"><span style="background:${card};color:${accent}">Camera overview</span></div></div>`;
   }).join("");
   return `<h3>Appearance</h3><label class="snapshot-clock">Snapshot time <select data-pref="clock">${this._options([["12","12-hour (AM/PM)"],["24","24-hour"],["off","Hide time"]],this.p.clock||"12")}</select></label><div class="bar">${select("light","Light theme",options)}${select("dark","Dark theme",options)}${select("primary","Primary theme",[["light","Light"],["dark","Dark"]])}${select("control","Appearance control",[["ha","Follow Home Assistant"],["primary","Always use primary theme"]])}</div><p>Active theme: <strong data-active-theme></strong></p><div class="previews">${previews}</div><button data-act="reset-theme">Restore default appearance</button>`;
 }
 _guide(){return `<div class="guide">
 <h3>Pick a viewing mode</h3><ul><li><b>Snapshot</b> refreshes still images at each camera’s interval.</li><li><b>Eco</b> waits at least two minutes between automatic snapshots. Longer intervals still apply.</li><li><b>Paused</b> keeps the last images in memory and stops wall refreshes. You can still open a camera manually.</li><li><b>Focus</b> shows one featured live camera. Swipe its picture left or right or use the arrows. Set Focus rotation to switch automatically.</li><li><b>All live</b> opens live feeds for supported visible cameras.</li></ul>
 <h3>Watch and arrange cameras</h3><ul><li>Tap a tile to start the stream saved in Camera Manager. The last snapshot stays labeled while the stream connects.</li><li>Switch streams for this visit using Viewing stream. Tap the picture or choose Open larger feed to inspect the video in Home Assistant. Close or tap outside to return.</li><li>Choose Arrange cameras, drag the handles, then select Done arranging to lock the order.</li></ul>
 <h3>Organize the wall</h3><ul><li><b>Zones and categories.</b> Check existing names or choose Add new in a camera’s picker, then Apply. Combine the two filters on Overview.</li><li><b>Manage a whole group.</b> Use the link at the top of Camera Manager. Choose a group to see its checked cameras. Edit its name or membership and save. To move cameras, check the members to transfer and choose a destination. Delete group removes the membership from its cameras.</li><li><b>Visibility.</b> Show by default sets the starting choice. Uncheck Phone to hide a camera only on narrow screens. Use the reset button to restore its default across screen sizes.</li><li><b>Bulk changes.</b> Search first to limit Show listed and Hide listed. An empty search includes every camera. Screen overrides take priority.</li><li><b>Favorites.</b> Star a camera and choose Favorites in the Show filter.</li></ul>
 <h3>Sources, links and status</h3><ul><li><b>Overview snapshot source</b> supplies the tile image. Open camera stream sets the initial live feed. Fix a misplaced source only if an entity appears under the wrong camera.</li><li><b>Camera links.</b> Use the link as a mobile notification destination. Choose a recipient and send a test to check access.</li><li><b>Refresh.</b> A camera interval of zero uses the default. The displayed time is the last successful fetch. Choose 12-hour, 24-hour or hidden in Appearance.</li><li><b>Still scene.</b> At least three snapshots over two minutes look alike. A quiet room can stay this way for hours.</li><li><b>Possibly frozen.</b> The scene and the source’s reported modification time both stayed the same. Open the live feed to check. Some cameras omit that time, and small movements may be missed.</li><li><b>CHECK.</b> Read the tile status for an unavailable camera, failed request or overdue snapshot. A successful fetch can still contain an older frame.</li><li><b>Storage.</b> Images stay in memory. Names, zones and categories are shared. Stream and screen choices are saved for the browser and Home Assistant user.</li></ul></div>`;}
 _render(){if(!this.shadowRoot)return;this._suspend();this.tiles.clear();const ids=this._cameras();const count=this._shown().length;this.shadowRoot.innerHTML=`<style>${css}</style><ha-card><div class="header"><img class="logo" src="/semper_sentinel_static/icon.png" alt=""><div class="grow"><h2>${esc(this.cfg.title||"Semper Sentinel")}</h2><small>${count} displayed · ${ids.length-count} hidden or filtered · ${esc(this.screen)}</small></div><small>v${VERSION}</small></div>${this.cfg.hide_tabs?"":`<div class="tabs">${TABS.map(([v,l])=>`<button data-tab="${v}" class="${this.tab===v?"active":""}">${l}</button>`).join("")}</div>`}${this.tab==="manager"?this._manager():this.tab==="settings"?this._settings():this.tab==="guide"?this._guide():this._overview()}${this.catalogError?'<p role="alert">Shared camera settings could not be loaded or saved.</p>':this.storageError?'<p class="note">Browser storage unavailable; settings may not persist.</p>':""}<div class="bottom">Semper Sentinel · Local camera viewing · No recording</div></ha-card>`;const controls=this.shadowRoot.querySelector(".view-controls");if(controls)controls.ontoggle=()=>{this.controlsOpen=controls.open;};this.shadowRoot.querySelectorAll(".tile").forEach(t=>this.tiles.set(t.dataset.id,t));if(this.tab==="manager")this._filterRows();this._applyTheme();this._updateStatus();this._resume();}
 _click(e){if(e.target.hasAttribute?.("data-group-jump")){e.preventDefault();const box=this.shadowRoot.querySelector("#group-manager");box.open=true;const pane=this.closest("main");if(pane)pane.scrollTop+=box.getBoundingClientRect().top-pane.getBoundingClientRect().top;else box.scrollIntoView({block:"nearest"});box.querySelector("summary").focus({preventScroll:true});return;}const b=e.target.closest?.("button");
 if(!b){const tile=e.target.closest?.(".tile");if(tile&&!this.arranging)this._openViewer(tile.dataset.id);return;}const a=b.dataset.act,id=b.dataset.id;if(b.dataset.tab){this._switchTab(b.dataset.tab);return;}if(a==="apply-visibility"){this._applyVisibility();return;}
 if(a==="bulk-help"){const help=this.shadowRoot.querySelector("#bulk-help");help.hidden=!help.hidden;b.setAttribute("aria-expanded",String(!help.hidden));return;}if(a?.startsWith("group-")){this._groupAction(a);return;}if(a==="membership-menu"){
   const menu=b.popoverTargetElement;
   if(menu){const rect=b.getBoundingClientRect(),below=innerHeight-rect.bottom-12;
     menu.style.left=Math.max(8,Math.min(rect.left,innerWidth-248))+"px";
     menu.style.top=below>=180?rect.bottom+4+"px":"auto";
     menu.style.bottom=below>=180?"auto":innerHeight-rect.top+4+"px";
     menu.style.maxHeight=Math.max(100,below>=180?below:rect.top-12)+"px";
   }
   return;
 }if(a==="new-membership"){this._newMembership(b);return;}if(a==="save-membership"){this._saveMembership(b,id);return;}if(a==="notify-test"){this._notifyTest(b,id);return;}if(a==="expand"){if(this.expanded.has(id))this.expanded.delete(id);else this.expanded.add(id);this._render();return;}if(a==="reset-theme"){this._set("theme",{...THEME_DEFAULTS});return;}
 if(a==="inherit"){for(const [profile] of SCREEN_PROFILES)for(const key of [id,...this._sources(id)])delete this.p.profiles[profile][key];this._save();this._render();return;}
 if(a==="arrange"){this._cancelDrag();this.arranging=!this.arranging;this._lastRotation=Date.now();this._render();return;}
 if(a==="open-camera"){if(!this.arranging)this._openViewer(id);}else if(a==="favorite")this._edit(id,"favorite",!this._item(id).favorite);else if(a==="profile-bulk")this._bulkProfile(b.dataset.profile,b.dataset.value);else if(a==="compact")this._set("compact",!this.p.compact);else if(a==="refresh")this._refresh();else if(a==="all"||a==="none"){for(const i of this._cameras().filter(id=>this._matchesCamera(id)))this.p.items[i]={...this._item(i),enabled:a==="all"};this._save();this._render();}else if(a==="close"){this.focusId=null;if(this.p.mode==="focus")this.p.mode="snapshot";this._save();this._render();}else if(a==="prev"||a==="next"){const ids=this._shown();if(ids.length){this.focusId=ids[(ids.indexOf(this.focusId)+(a==="next"?1:ids.length-1))%ids.length];this._lastRotation=Date.now();this._render();}}else if(a==="fullscreen"){const f=this.shadowRoot.querySelector(".focus");if(document.fullscreenElement)document.exitFullscreen?.();else if(f?.requestFullscreen)f.requestFullscreen().catch(()=>this._details());else this._details();}else if(a==="details")this._details();else if(["up","down","earlier","later"].includes(a)){
 const visibleOnly=a==="earlier"||a==="later";
 const ids=visibleOnly?this._shown():this._ordered();
 const step=a==="up"||a==="earlier"?-1:1;
 this._moveCamera(id,ids[ids.indexOf(id)+step],visibleOnly);
 }}

 _change(e){if(e.target.dataset.bulkProfile){this.shadowRoot.querySelector("[data-act=apply-visibility]").disabled=!Array.from(this.shadowRoot.querySelectorAll("[data-bulk-profile]")).some(el=>el.value);return;}const t=e.target,k=t.dataset.pref,id=t.dataset.id,f=t.dataset.field;if(t.hasAttribute?.("data-group-field")||t.hasAttribute?.("data-group-name")){this.groupOpen=true;if(t.hasAttribute("data-group-field")){this.groupField=t.value;this.groupName="";}else this.groupName=t.value;this._render();return;}if(t.dataset.listFilter){this[t.dataset.listFilter]=t.value;this._render();return;}if(t.dataset.parent){this._share(t.dataset.parent,"parent",t.value);return;}if(t.dataset.theme){this._set("theme",normalizeTheme({...normalizeTheme(this.p.theme),[t.dataset.theme]:t.value}));return;}if(t.dataset.profile&&id){this._setProfile(t.dataset.profile,id,t.checked?"show":"hide");return;}if(k){let v=t.value;if(k==="columns")v=clamp(v,0,6,0);if(k==="interval")v=clamp(v,5,300,30);if(k==="rotation")v=clamp(v,0,300,0);if(k==="mode"&&(v==="paused"||v==="snapshot"||v==="eco"||v==="live"))this.focusId=null;this._set(k,v);}else if(id&&f){if(f==="name"||f==="category"||f==="zones"){this._share(id,f,t.value.trim());return;}if(f==="snapshot"){const old=this.cache.get(id);if(old?.url)URL.revokeObjectURL(old.url);this.cache.delete(id);}const v=f==="enabled"?t.checked:f==="interval"?(Number(t.value)===0?0:clamp(t.value,5,300,0)):t.value.trim();this._edit(id,f,v,f!=="name"&&f!=="category");}}
 _cameraLink(id){return "/semper-sentinel?camera="+encodeURIComponent(this._source(id,"live"));}
 async _notifyTest(button,id){
   button.disabled=true;
   const status=button.nextElementSibling;
   try{
     const link=this._cameraLink(id);
     await this._hass.callService("notify",this.p.notificationTarget,{title:"Semper Sentinel",message:"Tap to view "+this._name(id),data:{url:link,clickAction:link}});
     status.textContent="Test notification sent.";
   }catch{status.textContent="Could not send the notification.";}
   button.disabled=false;
 }
 _openViewer(id){
   this.streamDialog?.close();
   const dialog=document.createElement("dialog");
   this.streamDialog=dialog;
   dialog.setAttribute("aria-label",this._name(id)+" camera viewer");
   dialog.style.cssText="box-sizing:border-box;width:min(92vw,800px);max-height:90dvh;overflow:auto;border:1px solid var(--divider-color,#777);border-radius:14px;background:var(--card-background-color,#fff);color:var(--primary-text-color,#222);padding:16px";
   const title=document.createElement("h2");
   title.textContent=this._name(id);
   const label=document.createElement("label");
   label.textContent="Viewing stream ";
   const select=document.createElement("select");
   const sources=this._sources(id);
   for(const source of sources){
     const name=this._hass.states[source]?.attributes?.friendly_name||source;
     select.add(new Option(name,source));
   }
   select.style.maxWidth="100%";
   select.value=this._source(id,"live");
   label.append(select);
   const player=document.createElement("div");
   player.style.cssText="display:grid;width:100%;aspect-ratio:16/9;margin:12px 0;align-content:center";
   const details=document.createElement("button");
   details.textContent="Open larger feed";
   const close=document.createElement("button");
   close.textContent="Close";
   close.autofocus=true;
   const picture=document.createElement("div");
   picture.style.position="relative";
   const enlarge=document.createElement("button");
   enlarge.type="button";
   enlarge.setAttribute("aria-label","Open larger camera feed");
   enlarge.style.cssText="position:absolute;inset:0;width:100%;height:100%;z-index:1;cursor:zoom-in;background:transparent;border:0;padding:0;touch-action:manipulation";
   const preview=document.createElement("div");
   preview.style.cssText="position:absolute;inset:0;pointer-events:none;background:#151515 center/contain no-repeat;display:flex;align-items:flex-end";
   const banner=document.createElement("span");
   banner.style.cssText="background:#161616;color:white;padding:5px 9px";
   preview.append(banner);
   picture.append(player,preview,enlarge);
   const actions=document.createElement("div");
   actions.style.cssText="display:flex;gap:8px;align-items:center;flex-wrap:wrap";
   for(const button of [details,close])button.style.cssText="min-height:44px;padding:8px 14px;margin:0;font:inherit";
   actions.append(details,close);
   dialog.append(title,label,picture,actions);
   // Keep the player under Home Assistant so its context requests reach the app.
   this.after(dialog);
   let generation=0, readiness;
   const clear=()=>{
     clearInterval(readiness);
     generation++;
     player.querySelector("img")?.removeAttribute("src");
     player.replaceChildren();
     if(this.streamDialog===dialog)this.dialogCard=null;
   };
   const play=async()=>{
     clear();
     const current=generation, source=select.value;
     const snapshot=this.cache.get(id)?.url;
     preview.style.display="flex";
     preview.style.backgroundImage=snapshot?'url("'+snapshot+'")':"none";
     banner.textContent=snapshot?"Last snapshot · Connecting to live stream…":"Connecting to live stream…";
     const ready=()=>{if(current===generation){preview.style.display="none";clearInterval(readiness);}};
     const failed=()=>{if(current===generation){preview.style.display="flex";banner.textContent="Stream unavailable · Try another stream";clearInterval(readiness);}};

     let card;
     try{
       const helpers=await window.loadCardHelpers?.();
       if(helpers)card=helpers.createCardElement({type:"picture-entity",entity:source,camera_image:source,camera_view:"live",aspect_ratio:"16:9",show_name:false,show_state:false,tap_action:{action:"none"},hold_action:{action:"none"}});
     }catch{}
     if(!dialog.open||current!==generation)return;
     if(card){
       card.addEventListener("camera-stream-status-changed",event=>{
         const state=event.detail;
         if(state?.disconnected||state?.unavailable)failed();
         else if(state?.type&&state.connecting===false)ready();
       });
       // Older frontend players expose playback through their media element.
       const playing=root=>Array.from(root.querySelectorAll("*")).some(el=>
         (el.localName==="video"&&el.readyState>=2&&!el.paused)||
         (el.localName==="img"&&el.complete&&el.naturalWidth>0&&el.src.includes("/api/camera_proxy_stream/"))||
         (el.shadowRoot&&playing(el.shadowRoot)));
       readiness=setInterval(()=>{if(playing(card))ready();},500);
       card.hass=this._hass;
       this.dialogCard=card;
       player.replaceChildren(card);
       return;
     }
     const url=this._streamUrl(source);
     if(!url){failed();player.textContent="Stream unavailable. Try another stream or select Open larger feed.";return;}
     const image=document.createElement("img");
     image.style.width="100%";
     image.alt=this._name(id);
     image.onload=ready;
     image.onerror=()=>{failed();if(current===generation)player.textContent="Stream unavailable. Try another stream or select Open larger feed.";};
     player.replaceChildren(image);
     image.src=url;
   };
   const onBackdrop=event=>{
     if(event.target!==dialog)return false;
     const rect=dialog.getBoundingClientRect();
     return event.clientX<rect.left||event.clientX>=rect.right||event.clientY<rect.top||event.clientY>=rect.bottom;
   };
   let startedOutside=false;
   dialog.addEventListener("pointerdown",event=>{startedOutside=onBackdrop(event);});
   dialog.addEventListener("click",event=>{
     if(startedOutside&&onBackdrop(event))dialog.close();
     startedOutside=false;
   });
   select.onchange=play;
   close.onclick=()=>dialog.close();
   const openDetails=()=>{
     dialog.close();
     this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:select.value},bubbles:true,composed:true}));
   };
   details.onclick=openDetails;
   enlarge.onclick=openDetails;
   dialog.onclose=()=>{
     clear();dialog.remove();
     if(this.streamDialog===dialog)this.streamDialog=null;
   };
   dialog.showModal();
   play();
 }
 _details(id=this.focusId){if(id)this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._source(id,"live")},bubbles:true,composed:true}));}
 _streamUrl(id){const state=this._hass?.states[id];if(!state)return null;try{const picture=new URL(state.attributes.entity_picture||"/api/camera_proxy/"+encodeURIComponent(id),location.origin);if(picture.origin!==location.origin)return null;const token=picture.searchParams.get("token")||state.attributes.access_token;if(!token)return null;const url=new URL("/api/camera_proxy_stream/"+encodeURIComponent(id),location.origin);url.searchParams.set("token",token);return url.href;}catch(e){return null;}}
 _liveError(host,id,key){host.replaceChildren();const msg=document.createElement("div");msg.className="live-error";msg.textContent="Live stream unavailable. ";const b=document.createElement("button");b.textContent="Open camera";b.addEventListener("click",e=>{e.stopPropagation();this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._source(id,"live")},bubbles:true,composed:true}));});msg.append(b);host.append(msg);this.liveCards.delete(key);this._updateTile(id);}
 async _mountLive(){if(!this._canRun()||!this._hass||this.p.mode==="paused")return;const generation=this.liveGeneration;const jobs=[];if(this.focusId)jobs.push(["focus",this.focusId,this.shadowRoot.querySelector(".viewer")]);if(this.p.mode==="live")for(const [id,t] of this.tiles)if(id!==this.focusId)jobs.push([id,id,t.querySelector(".livehost")]);for(const [key,id,host] of jobs){const live=this._source(id,"live");if(!host||this.liveCards.has(key)||host.dataset.loading||host.dataset.failed)continue;host.dataset.loading="1";const current=()=>this._canRun()&&this.liveGeneration===generation&&host.isConnected;try{let card=null;if(typeof window.loadCardHelpers==="function"){try{const helpers=await window.loadCardHelpers();if(!current())continue;card=helpers.createCardElement({type:"picture-entity",entity:live,camera_image:live,camera_view:"live",show_name:false,show_state:false,aspect_ratio:"16:9",tap_action:{action:"none"},hold_action:{action:"none"}});card.hass=this._hass;}catch(e){card=null;}}if(!current())continue;if(!card){const url=this._streamUrl(live);if(!url)throw Error("Camera stream URL unavailable");card=document.createElement("img");card.alt=this._name(id)+" live stream";card.referrerPolicy="no-referrer";card.addEventListener("error",()=>{if(!current()||this.liveCards.get(key)!==card)return;host.dataset.failed="1";card.removeAttribute("src");this._liveError(host,id,key);},{once:true});card.src=url;}host.replaceChildren(card);this.liveCards.set(key,card);this._updateTile(id);}catch(e){if(current()){host.dataset.failed="1";this._liveError(host,id,key);}}finally{delete host.dataset.loading;}}}

}
if(!customElements.get("semper-sentinel-content"))customElements.define("semper-sentinel-content",SemperSentinel);
class SemperSentinelPanel extends HTMLElement{
 constructor(){super();const root=this.attachShadow({mode:"open"});const style=document.createElement("style");style.textContent=":host{display:flex;flex-direction:column;height:calc(100vh - var(--ss-top,0px));height:calc(100dvh - var(--ss-top,0px));max-height:100%;min-height:0;box-sizing:border-box;overflow:clip;overscroll-behavior:none;background:var(--primary-background-color);color:var(--primary-text-color)}header{flex:none;display:flex;align-items:center;gap:12px;padding:0 16px;height:56px;background:var(--app-header-background-color,var(--card-background-color));color:var(--app-header-text-color,var(--primary-text-color));border-bottom:1px solid var(--divider-color);font-size:20px;font-weight:500}nav{flex:none;display:flex;flex-wrap:wrap;gap:6px;padding:6px 12px;background:var(--card-background-color);border-bottom:1px solid var(--divider-color)}nav button{flex:auto;font:inherit;padding:7px;border:1px solid var(--divider-color);border-radius:9px;color:inherit;background:var(--card-background-color);cursor:pointer}nav button[aria-current=page]{color:var(--primary-color);border-color:currentColor;font-weight:600}main{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:16px}semper-sentinel-content{max-width:1800px;margin:auto}@media(max-width:600px){:host{position:sticky;top:0;padding-top:max(0px,calc(env(safe-area-inset-top,0px) - var(--ss-top,0px)));padding-bottom:env(safe-area-inset-bottom,0px)}main{padding:8px;overscroll-behavior:none}header{padding:0 8px}}";const top=document.createElement("header");this.menu=document.createElement("ha-menu-button");const title=document.createElement("span");title.textContent="Semper Sentinel";top.append(this.menu,title);const main=document.createElement("main");this.content=document.createElement("semper-sentinel-content");this.content.setConfig({title:"Semper Sentinel",settings_id:"default",hide_tabs:true});
 const nav=document.createElement("nav");
 nav.setAttribute("aria-label","Semper Sentinel pages");
 for(const [key,label] of TABS){
   const button=document.createElement("button");
   button.textContent=label;
   if(key==="overview")button.setAttribute("aria-current","page");
   button.addEventListener("click",()=>{
     this.content._switchTab(key);
     nav.querySelector("[aria-current]")?.removeAttribute("aria-current");
     button.setAttribute("aria-current","page");
     main.scrollTop=0;
   });
   nav.append(button);
 }
 main.append(this.content);root.append(style,top,nav,main);}
 connectedCallback(){
   this._routeChanged=()=>this._followLink();
   window.addEventListener("location-changed",this._routeChanged);
   this._followLink();
   this._sizePanel=()=>{
     const inset=Math.max(0,this.getBoundingClientRect().top);
     this.style.setProperty("--ss-top",inset+"px");
   };
   this._sizePanel();
   window.addEventListener("resize",this._sizePanel);
   window.visualViewport?.addEventListener("resize",this._sizePanel);
   this._layoutObserver=new ResizeObserver(this._sizePanel);
   this._layoutObserver.observe(this.parentElement || this);
 }
 disconnectedCallback(){
   window.removeEventListener("location-changed",this._routeChanged);
   window.removeEventListener("resize",this._sizePanel);
   window.visualViewport?.removeEventListener("resize",this._sizePanel);
   this._layoutObserver?.disconnect();
 }
 _followLink(){
   const url=new URL(location.href);
   const camera=url.searchParams.get("camera");
   if(!camera||!this._hass||!this.isConnected)return;
   const id=this.content._cameras().find(key=>this.content._sources(key).includes(camera));
   if(!id)return;
   url.searchParams.delete("camera");
   history.replaceState(history.state,"",url);
   this.content._openViewer(id);
 }
 set route(value){this._followLink();}
 set hass(value){this._hass=value;this.menu.hass=value;this.content.hass=value;this._followLink();}
 set narrow(value){this.menu.narrow=value;}
}
if(!customElements.get("semper-sentinel-panel"))customElements.define("semper-sentinel-panel",SemperSentinelPanel);
})();
