import {days,names,minutes,clock,changeDay,dragRange} from "./week.js?v=1.0.0";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const option=(v,text,selected)=>`<option value="${esc(v)}" ${String(v)===String(selected)?"selected":""}>${esc(text)}</option>`;
const priorities=/^input_select\./;
const helperName=id=>"Modern-Schedule "+id;
const unit=h=>h.config.unit_system.temperature;
class ModernSchedule extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this.rooms={};this.helpers=[];}
  connectedCallback(){this.init();}
  set hass(v){
    this.h=v;this.init();
    // Refresh when a relevant entity appears, disappears or changes its capabilities.
    const signature=JSON.stringify(Object.values(v.states).filter(e=>e.entity_id.startsWith("climate.")||priorities.test(e.entity_id)).map(e=>[e.entity_id,e.attributes.options,e.attributes.supported_features,e.attributes.friendly_name]));
    if(this.ready && this.signature!==signature && !this.dialog?.open && !this.drag)this.draw();
    this.signature=signature;
  }
  init(){if(this.h && this.isConnected && !this.started){this.started=true;this.refresh();}}
  ws(type,params={}){return this.h.callWS({type,...params});}
  async refresh(){try{
    [this.rooms,this.helpers]=await Promise.all([this.ws("modern_schedule/profiles"),this.ws("schedule/list")]);
    this.ready=true;this.draw();
  }catch(e){this.shell();this.message(e);}}
  shell(){
    if(this.shadowRoot.querySelector("main"))return;
    this.shadowRoot.innerHTML='<link rel="stylesheet" href="'+new URL("./style.css?v=1.0.0",import.meta.url)+'"><main><header><span>Modern-Schedule</span><button id="menu" aria-label="Seitenleiste">☰</button></header><p role="alert" id="notice"></p><section id="view"></section></main><dialog><form></form></dialog>';
    this.$("#menu").onclick=()=>this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:true,composed:true}));
    this.dialog=this.$("dialog");
    this.shadowRoot.addEventListener("click",e=>this.click(e));
    this.shadowRoot.addEventListener("pointerdown",e=>this.down(e));
  }
  $(sel){return this.shadowRoot.querySelector(sel);}
  message(e){const target=this.dialog?.open?this.$("dialog .error"):this.$("#notice");if(target)target.textContent=e.message||String(e);}
  name(id){return this.h.states[id]?.attributes.friendly_name||id;}
  get profile(){return this.rooms[this.room];}
  get helper(){return this.helpers.find(s=>s.id===this.profile?.helper);}
  available(){return Object.values(this.h.states).filter(s=>s.entity_id.startsWith("climate.")&&(s.attributes.supported_features&1)&&s.attributes.hvac_modes?.some(m=>["heat","heat_cool"].includes(m))).map(s=>s.entity_id);}
  priorityInput(eid,value,id,inherit=false){
    const state=this.h.states[eid];if(!state||!priorities.test(eid))return "";
    const a=state.attributes,opts=a.options;
    if(Array.isArray(opts))return `<select id="${id}">${inherit?option("","Wie im Raum",value):""}${opts.map(v=>option(v,v,value)).join("")}</select>`;
    return "";
  }
  draw(){
    this.shell();
    const ids=[...new Set([...Object.keys(this.rooms),...this.available()])].sort((a,b)=>this.name(a).localeCompare(this.name(b),"de"));
    let html='<div class="title"><h1>Heizungsplanung</h1><button data-act="refresh">Aktualisieren</button></div><h2>Raumübersicht</h2><div class="rooms">';
    for(const id of ids){
      const p=this.rooms[id], priority=p&&this.priorityInput(p.priority_entity,p.priority,"priority");
      html+=`<article data-room="${esc(id)}"><h3>${esc(this.name(id))}</h3>${p?`<p>Komfort <b>${esc(p.comfort)} ${esc(unit(this.h))}</b> · Eco <b>${esc(p.eco)} ${esc(unit(this.h))}</b></p>${priority?`<label>Raumpriorität ${priority.replace('id="priority"','data-room-priority')}</label>`:""}<div class="actions"><button data-act="week">Wochenplan</button><button data-act="setup">Einstellungen</button></div>`:'<button data-act="setup">Raum einrichten</button>'}</article>`;
    }
    html+='</div>';
    if(!ids.length)html+='<p>Keine Heizthermostate mit einstellbarem Sollwert gefunden.</p>';
    if(this.profile && this.helper)html+=this.week();
    else if(this.profile) html+='<p>Der zugeordnete Zeitplan fehlt. Bitte in den Raumeinstellungen einen Helfer auswählen.</p>';
    this.$("#view").innerHTML=html;
    for(const field of this.shadowRoot.querySelectorAll("[data-room-priority]"))field.onchange=async()=>{
      if(!field.reportValidity())return;
      const id=field.closest("article").dataset.room,p=this.rooms[id];field.disabled=true;
      try{await this.saveRoom(id,{...p,priority:field.value},p);}catch(e){this.message(e);await this.refresh();}
    };
  }
  week(){
    const p=this.profile, h=this.helper;
    const axis=[0,3,6,9,12,15,18,21,24].map(t=>`<span>${t}</span>`).join("");
    const rows=days.map((day,i)=>{
      const blocks=(h[day]||[]).map((b,j)=>{
        const start=minutes(b.from),end=minutes(b.to),d=b.data||{};
        const mode=d.ms_temperature!=null?d.ms_temperature+" "+unit(this.h):"Komfort";
        const pr=this.h.states[p.priority_entity] && d.ms_priority!=null?" · "+d.ms_priority:"";
        return `<button class="block" data-index="${j}" aria-label="${esc(names[i]+" "+b.from+"–"+b.to+" "+mode+pr)}" style="left:${start/14.4}%;width:${(end-start)/14.4}%">${esc(mode+pr)}</button>`;
      }).join("");
      return `<div class="row"><span>${names[i].slice(0,2)}</span><div class="track" data-day="${i}">${blocks}</div><button data-add="${i}" aria-label="${names[i]}: Zeitblock hinzufügen">+</button></div>`;
    }).join("");
    return `<section class="week"><h2>${esc(this.name(this.room))} · Woche</h2><p>Auf freier Fläche ziehen, um einen Block anzulegen. Block ziehen zum Verschieben, Rand ziehen zum Verlängern. Zum Bearbeiten anklicken.</p><div class="axis">${axis}</div>${rows}<p class="legend">Komfort ${esc(p.comfort)} ${esc(unit(this.h))}　·　Ohne Block: Eco ${esc(p.eco)} ${esc(unit(this.h))}</p></section>`;
  }
  async saveRoom(id,profile,previous){
    await this.ws("modern_schedule/configure",{climate:id,profile,previous:previous??null});
    await this.refresh();
  }
  async click(e){
    const b=e.target.closest("button");if(!b)return;
    const id=b.closest("article")?.dataset.room;
    try{
      if(b.dataset.act==="refresh")await this.refresh();
      if(b.dataset.act==="setup")this.setup(id);
      if(b.dataset.act==="week"){this.room=id;await this.refresh();this.$(".week")?.scrollIntoView({block:"nearest"});}
      if(b.dataset.add!==undefined)this.edit(+b.dataset.add,-1);
      if(b.classList.contains("block")&&!this.skipClick)this.edit(+b.parentNode.dataset.day,+b.dataset.index);
    }catch(error){this.message(error);}
  }
  form(title,body,save,extras=""){
    const f=this.$("form");
    f.innerHTML=`<div class="title"><h2>${esc(title)}</h2><button type="button" class="close" aria-label="Schließen">×</button></div>${body}<p class="error" role="alert"></p><footer>${extras}<button class="primary" type="submit">Speichern</button></footer>`;
    f.querySelector(".close").onclick=()=>this.dialog.close();
    f.onsubmit=async e=>{e.preventDefault();if(f.inert)return;f.inert=true;try{await save();this.dialog.close();}catch(err){this.message(err);}finally{f.inert=false;}};
    this.dialog.showModal();
  }
  setup(id){
    const p=this.rooms[id],s=this.h.states[id],a=s?.attributes||{},u=unit(this.h);
    const temp=(name,v)=>`<input type="number" required id="${name}" step="any" min="${esc(a.min_temp)}" max="${esc(a.max_temp)}" value="${esc(v)}">`;
    const targets=Object.keys(this.h.states).filter(k=>priorities.test(k));
    const selected=p?.helper||this.helpers.find(h=>h.name===helperName(id))?.id||"";
    this.form(this.name(id),`<label>Zeitplanhelfer<select id="helper">${option("","Neuen Zeitplanhelfer anlegen",selected)}${this.helpers.map(h=>option(h.id,h.name,selected)).join("")}</select></label><div class="pair"><label>Komfort (${esc(u)})${temp("comfort",p?.comfort??a.temperature??(u==="°F"?70:21))}</label><label>Eco (${esc(u)})${temp("eco",p?.eco??(u==="°F"?64:18))}</label></div>${targets.length?`<label>Prioritätsentität (optional)<select id="target">${option("","Keine",p?.priority_entity||"")}${targets.map(k=>option(k,this.name(k)+" · "+k,p?.priority_entity)).join("")}</select></label><div id="defaultPriority"></div>`:""}<p>Speichern aktiviert den Plan. Außerhalb eines Blocks gilt Eco.</p>`,async()=>{
      let helper=this.$("#helper").value;
      if(!helper){
        const list=await this.ws("schedule/list"),name=helperName(id);
        helper=(list.find(h=>h.name===name)||await this.ws("schedule/create",{name})).id;
      }
      const profile={helper,comfort:Number(this.$("#comfort").value),eco:Number(this.$("#eco").value)};
      const target=this.$("#target")?.value;
      if(target){profile.priority_entity=target;profile.priority=this.$("#defaultValue").value;}
      this.room=id;await this.saveRoom(id,profile,p);
    },p?'<button type="button" id="unlink">Plan deaktivieren</button>':"");
    const field=this.$("#target");
    if(field){field.onchange=()=>{const eid=field.value;this.$("#defaultPriority").innerHTML=eid?`<label>Raumpriorität ${this.priorityInput(eid,eid===p?.priority_entity?p.priority:this.h.states[eid].state,"defaultValue")}</label>`:"";};field.onchange();}
    if(p)this.$("#unlink").onclick=async()=>{try{await this.saveRoom(id,null,p);this.dialog.close();}catch(e){this.message(e);}};
  }
  edit(day,index,range){
    const key=days[day],helper=this.helper,baseline=structuredClone(helper[key]||[]),old=baseline[index];
    const d=old?.data||{},p=this.profile,a=this.h.states[this.room]?.attributes||{};
    const [start,end]=range||[old?minutes(old.from):480,old?minutes(old.to):540];
    const priority=this.priorityInput(p.priority_entity,d.ms_priority??"","blockPriority",true);
    const own=d.ms_temperature!=null;
    const persist=async block=>{
      const next=changeDay(baseline,index,block);
      const current=(await this.ws("schedule/list")).find(h=>h.id===helper.id);
      if(!current||JSON.stringify(current[key]||[])!==JSON.stringify(baseline))throw Error("Zeitplan wurde geändert. Bitte neu öffnen.");
      const {id,...schedule}=current;
      await this.ws("schedule/update",{...schedule,schedule_id:id,[key]:next});
      await this.refresh();
    };
    this.form(names[day],`<div class="pair"><label>Von<input type="time" required id="from" value="${clock(start)}"></label><label>Bis<input required id="to" pattern="([01][0-9]|2[0-3]):[0-5][0-9]|24:00" value="${clock(end)}"></label></div><fieldset><legend>Temperatur</legend><label><input type="radio" name="mode" value="comfort" ${own?"":"checked"}> Komfort · ${esc(p.comfort)} ${esc(unit(this.h))}</label><label><input type="radio" name="mode" value="own" ${own?"checked":""}> Eigene Temperatur</label><input type="number" aria-label="Eigene Temperatur" id="custom" step="any" min="${esc(a.min_temp)}" max="${esc(a.max_temp)}" value="${esc(d.ms_temperature??p.comfort)}"></fieldset>${priority?`<label>Priorität ${priority}</label>`:""}`,async()=>{
      const data={...d};
      if(this.$("[value=own]").checked)data.ms_temperature=Number(this.$("#custom").value);else delete data.ms_temperature;
      if(priority){const v=this.$("#blockPriority").value;if(v==="")delete data.ms_priority;else data.ms_priority=v;}
      const from=this.$("#from").value,to=this.$("#to").value;
      await persist({from:old && from===clock(minutes(old.from))?old.from:from+":00",to:old && to===clock(minutes(old.to))?old.to:to+":00",data});
    },old?'<button type="button" id="delete">Löschen</button>':"");
    const toggle=()=>{const custom=this.$("#custom");custom.hidden=custom.disabled=!this.$("[value=own]").checked;custom.required=!custom.disabled;};
    this.$("fieldset").onchange=toggle;toggle();
    if(old)this.$("#delete").onclick=async()=>{try{await persist(null);this.dialog.close();}catch(e){this.message(e);}};
  }
  down(e){
    const track=e.target.closest(".track");if(!track||e.button!==0)return;
    const rect=track.getBoundingClientRect(),at=x=>Math.max(0,Math.min(1440,Math.round((x-rect.left)/rect.width*96)*15));
    const day=+track.dataset.day,block=e.target.closest(".block"),index=block?+block.dataset.index:-1;
    const old=this.helper[days[day]]?.[index],origin=at(e.clientX);
    let mode="new",range,ghost;
    if(old){const r=block.getBoundingClientRect(),edge=Math.min(9,r.width/4);mode=e.clientX-r.left<edge?"start":r.right-e.clientX<edge?"end":"move";}
    const start=old?minutes(old.from):origin,end=old?minutes(old.to):origin;
    this.drag=true;const source=block||track;source.setPointerCapture(e.pointerId);
    source.onpointermove=event=>{
      if(!ghost && Math.abs(event.clientX-e.clientX)<4)return;
      if(!ghost){ghost=document.createElement("span");ghost.className="ghost";track.append(ghost);}
      range=dragRange(mode,start,end,origin,at(event.clientX));
      ghost.style.left=range[0]/14.4+"%";ghost.style.width=(range[1]-range[0])/14.4+"%";
    };
    const cleanup=()=>{this.drag=false;ghost?.remove();source.onpointermove=source.onpointerup=source.onpointercancel=null;};
    source.onpointercancel=cleanup;
    source.onpointerup=()=>{cleanup();if(range||!old){this.skipClick=true;setTimeout(()=>this.skipClick=false,0);this.edit(day,index,range||dragRange("new",0,0,origin,origin));}};
  }
}
customElements.define("modern-schedule-panel",ModernSchedule);
