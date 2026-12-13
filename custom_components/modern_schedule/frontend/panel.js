import{a as K}from"./chunk-ZFXLLPVF.js";var L=globalThis,B=L.ShadowRoot&&(L.ShadyCSS===void 0||L.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ht=Symbol(),at=new WeakMap,j=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==ht)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(B&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=at.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&at.set(e,t))}return t}toString(){return this.cssText}},lt=o=>new j(typeof o=="string"?o:o+"",void 0,ht);var ct=(o,t)=>{if(B)o.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let s=document.createElement("style"),i=L.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=e.cssText,o.appendChild(s)}},V=B?o=>o:o=>o instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return lt(e)})(o):o;var{is:kt,defineProperty:Mt,getOwnPropertyDescriptor:Ot,getOwnPropertyNames:Nt,getOwnPropertySymbols:Dt,getPrototypeOf:Ut}=Object,z=globalThis,pt=z.trustedTypes,Rt=pt?pt.emptyScript:"",Tt=z.reactiveElementPolyfillSupport,O=(o,t)=>o,Z={toAttribute(o,t){switch(t){case Boolean:o=o?Rt:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,t){let e=o;switch(t){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch{e=null}}return e}},ut=(o,t)=>!kt(o,t),dt={attribute:!0,type:String,converter:Z,reflect:!1,useDefault:!1,hasChanged:ut};Symbol.metadata??=Symbol("metadata"),z.litPropertyMetadata??=new WeakMap;var v=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=dt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&Mt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:n}=Ot(this.prototype,t)??{get(){return this[e]},set(r){this[e]=r}};return{get:i,set(r){let h=i?.call(this);n?.call(this,r),this.requestUpdate(t,h,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??dt}static _$Ei(){if(this.hasOwnProperty(O("elementProperties")))return;let t=Ut(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(O("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(O("properties"))){let e=this.properties,s=[...Nt(e),...Dt(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(V(i))}else t!==void 0&&e.push(V(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ct(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let n=(s.converter?.toAttribute!==void 0?s.converter:Z).toAttribute(e,s.type);this._$Em=t,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let n=s.getPropertyOptions(i),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:Z;this._$Em=i;let h=r.fromAttribute(e,n.type);this[i]=h??this._$Ej?.get(i)??h,this._$Em=null}}requestUpdate(t,e,s,i=!1,n){if(t!==void 0){let r=this.constructor;if(i===!1&&(n=this[t]),s??=r.getPropertyOptions(t),!((s.hasChanged??ut)(n,e)||s.useDefault&&s.reflect&&n===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:n},r){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),n!==!0||r!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,n]of s){let{wrapped:r}=n,h=this[i];r!==!0||this._$AL.has(i)||h===void 0||this.C(i,void 0,n,h)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};v.elementStyles=[],v.shadowRootOptions={mode:"open"},v[O("elementProperties")]=new Map,v[O("finalized")]=new Map,Tt?.({ReactiveElement:v}),(z.reactiveElementVersions??=[]).push("2.1.2");var tt=globalThis,mt=o=>o,I=tt.trustedTypes,ft=I?I.createPolicy("lit-html",{createHTML:o=>o}):void 0,bt="$lit$",w=`lit$${Math.random().toFixed(9).slice(2)}$`,wt="?"+w,Ht=`<${wt}>`,x=document,D=()=>x.createComment(""),U=o=>o===null||typeof o!="object"&&typeof o!="function",et=Array.isArray,Lt=o=>et(o)||typeof o?.[Symbol.iterator]=="function",F=`[ 	
\f\r]`,N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,gt=/-->/g,$t=/>/g,E=RegExp(`>|${F}(?:([^\\s"'>=/]+)(${F}*=${F}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),yt=/'/g,_t=/"/g,At=/^(?:script|style|textarea|title)$/i,st=o=>(t,...e)=>({_$litType$:o,strings:t,values:e}),d=st(1),Xt=st(2),Jt=st(3),C=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),vt=new WeakMap,S=x.createTreeWalker(x,129);function Et(o,t){if(!et(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return ft!==void 0?ft.createHTML(t):t}var jt=(o,t)=>{let e=o.length-1,s=[],i,n=t===2?"<svg>":t===3?"<math>":"",r=N;for(let h=0;h<e;h++){let a=o[h],c,l,u=-1,g=0;for(;g<a.length&&(r.lastIndex=g,l=r.exec(a),l!==null);)g=r.lastIndex,r===N?l[1]==="!--"?r=gt:l[1]!==void 0?r=$t:l[2]!==void 0?(At.test(l[2])&&(i=RegExp("</"+l[2],"g")),r=E):l[3]!==void 0&&(r=E):r===E?l[0]===">"?(r=i??N,u=-1):l[1]===void 0?u=-2:(u=r.lastIndex-l[2].length,c=l[1],r=l[3]===void 0?E:l[3]==='"'?_t:yt):r===_t||r===yt?r=E:r===gt||r===$t?r=N:(r=E,i=void 0);let f=r===E&&o[h+1].startsWith("/>")?" ":"";n+=r===N?a+Ht:u>=0?(s.push(c),a.slice(0,u)+bt+a.slice(u)+w+f):a+w+(u===-2?h:f)}return[Et(o,n+(o[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},R=class o{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let n=0,r=0,h=t.length-1,a=this.parts,[c,l]=jt(t,e);if(this.el=o.createElement(c,s),S.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(i=S.nextNode())!==null&&a.length<h;){if(i.nodeType===1){if(i.hasAttributes())for(let u of i.getAttributeNames())if(u.endsWith(bt)){let g=l[r++],f=i.getAttribute(u).split(w),y=/([.?@])?(.*)/.exec(g);a.push({type:1,index:n,name:y[2],strings:f,ctor:y[1]==="."?J:y[1]==="?"?G:y[1]==="@"?Y:k}),i.removeAttribute(u)}else u.startsWith(w)&&(a.push({type:6,index:n}),i.removeAttribute(u));if(At.test(i.tagName)){let u=i.textContent.split(w),g=u.length-1;if(g>0){i.textContent=I?I.emptyScript:"";for(let f=0;f<g;f++)i.append(u[f],D()),S.nextNode(),a.push({type:2,index:++n});i.append(u[g],D())}}}else if(i.nodeType===8)if(i.data===wt)a.push({type:2,index:n});else{let u=-1;for(;(u=i.data.indexOf(w,u+1))!==-1;)a.push({type:7,index:n}),u+=w.length-1}n++}}static createElement(t,e){let s=x.createElement("template");return s.innerHTML=t,s}};function P(o,t,e=o,s){if(t===C)return t;let i=s!==void 0?e._$Co?.[s]:e._$Cl,n=U(t)?void 0:t._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(o),i._$AT(o,e,s)),s!==void 0?(e._$Co??=[])[s]=i:e._$Cl=i),i!==void 0&&(t=P(o,i._$AS(o,t.values),i,s)),t}var X=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??x).importNode(e,!0);S.currentNode=i;let n=S.nextNode(),r=0,h=0,a=s[0];for(;a!==void 0;){if(r===a.index){let c;a.type===2?c=new T(n,n.nextSibling,this,t):a.type===1?c=new a.ctor(n,a.name,a.strings,this,t):a.type===6&&(c=new Q(n,this,t)),this._$AV.push(c),a=s[++h]}r!==a?.index&&(n=S.nextNode(),r++)}return S.currentNode=x,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},T=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=P(this,t,e),U(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==C&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Lt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(x.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=R.createElement(Et(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let n=new X(i,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(t){let e=vt.get(t.strings);return e===void 0&&vt.set(t.strings,e=new R(t)),e}k(t){et(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let n of t)i===e.length?e.push(s=new o(this.O(D()),this.O(D()),this,this.options)):s=e[i],s._$AI(n),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=mt(t).nextSibling;mt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},k=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=n,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=p}_$AI(t,e=this,s,i){let n=this.strings,r=!1;if(n===void 0)t=P(this,t,e,0),r=!U(t)||t!==this._$AH&&t!==C,r&&(this._$AH=t);else{let h=t,a,c;for(t=n[0],a=0;a<n.length-1;a++)c=P(this,h[s+a],e,a),c===C&&(c=this._$AH[a]),r||=!U(c)||c!==this._$AH[a],c===p?t=p:t!==p&&(t+=(c??"")+n[a+1]),this._$AH[a]=c}r&&!i&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},J=class extends k{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},G=class extends k{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},Y=class extends k{constructor(t,e,s,i,n){super(t,e,s,i,n),this.type=5}_$AI(t,e=this){if((t=P(this,t,e,0)??p)===C)return;let s=this._$AH,i=t===p&&s!==p||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,n=t!==p&&(s===p||i);i&&this.element.removeEventListener(this.name,this,s),n&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Q=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){P(this,t)}};var Bt=tt.litHtmlPolyfillSupport;Bt?.(R,T),(tt.litHtmlVersions??=[]).push("3.3.3");var St=(o,t,e)=>{let s=e?.renderBefore??t,i=s._$litPart$;if(i===void 0){let n=e?.renderBefore??null;s._$litPart$=i=new T(t.insertBefore(D(),n),n,void 0,e??{})}return i._$AI(o),i};var it=globalThis,A=class extends v{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=St(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return C}};A._$litElement$=!0,A.finalized=!0,it.litElementHydrateSupport?.({LitElement:A});var zt=it.litElementPolyfillSupport;zt?.({LitElement:A});(it.litElementVersions??=[]).push("4.2.2");var _=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"],H=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];function $(o){let[t,e,s=0]=o.split(":").map(Number);return t*60+e+s/60}function M(o){return[Math.floor(o/60),Math.floor(o%60)].map(t=>String(t).padStart(2,"0")).join(":")}function xt(o,t,e){let s=o.filter((i,n)=>n!==t);if(e){let i=$(e.from),n=$(e.to);if(!(i>=0&&n>i&&n<=1440))throw Error("Das Ende muss nach dem Beginn am selben Tag liegen.");if(s.some(r=>$(r.from)<n&&$(r.to)>i))throw Error("Dieser Zeitraum ist bereits belegt.");s.push(e)}return s.sort((i,n)=>$(i.from)-$(n.from))}function rt(o,t,e,s,i){let n=i-s,r=(a,c,l)=>Math.max(c,Math.min(l,a));if(o==="move"){let a=r(t+n,0,1440-(e-t));return[a,a+e-t]}if(o==="start")return[r(t+n,0,e-15),e];if(o==="end")return[t,r(e+n,t+15,1440)];let h=Math.min(s,i,1425);return[h,Math.min(1440,Math.max(s,i,h+15))]}var m=(o,t)=>d`<button type="button" @click=${t}>${o}</button>`,Ct={de:{plan:"Zeitplan",rooms:"R\xE4ume",profiles:"Profile",new:"Neu",copy:"Kopieren",rename:"Umbenennen",remove:"L\xF6schen",save:"Speichern",assign:"Zuordnen",priority:"Priorit\xE4t",week:"Woche",own:"Eigene Temperatur",inherit:"Wie im Raum",vacation:"Urlaub",holiday:"Feiertag",next:"N\xE4chster Wechsel",none:"Keine",missing:"Nicht verf\xFCgbar"},en:{plan:"Schedule",rooms:"Rooms",profiles:"Profiles",new:"New",copy:"Copy",rename:"Rename",remove:"Delete",save:"Save",assign:"Assign",priority:"Priority",week:"Week",own:"Custom temperature",inherit:"Room default",vacation:"Vacation",holiday:"Holiday",next:"Next change",none:"None",missing:"Unavailable"}},It=()=>Object.fromEntries(_.map(o=>[o,[]])),Wt=(o,t)=>JSON.stringify(o)===JSON.stringify(t),W=(o,t,e)=>d`<option value=${o} ?selected=${o===e}>${t}</option>`,q=class extends A{static properties={hass:{attribute:!1},active:{state:!0},mode:{state:!0},error:{state:!0},busy:{state:!0},draft:{state:!0}};plans=[];rooms={};presets={};entities={};categories=[];loaded=!1;unsubscribe;generation=0;timer;constructor(){super(),this.active="",this.mode="dashboard",this.error="",this.busy=!1,this.draft=null}setConfig(t){this.mode=t.mode==="week"?"week":"dashboard",this.active=t.schedule||""}static getStubConfig(){return{type:"custom:modern-schedule",mode:"dashboard"}}getCardSize(){return 10}get t(){return this.hass.language?.startsWith("en")?Ct.en:Ct.de}get unit(){return this.hass.config.unit_system.temperature}get plan(){return this.plans.find(t=>t.id===this.active)}get ids(){return[...new Set([...Object.keys(this.rooms),...Object.keys(this.hass.states).filter(t=>t.startsWith("climate.")&&this.hass.states[t].attributes.supported_features&1&&this.hass.states[t].attributes.hvac_modes?.some(e=>["heat","heat_cool"].includes(e)))])]}name(t){return this.hass.states[t]?.attributes.friendly_name||t}room(t){return this.hass.areas?.[K(this.hass,t)||""]?.name||this.name(t)}ws(t,e={}){return this.hass.callWS({type:t,...e})}connectedCallback(){super.connectedCallback(),this.hass&&this.start()}disconnectedCallback(){super.disconnectedCallback(),this.generation++,this.unsubscribe?.(),clearInterval(this.timer),this.loaded=!1}updated(){this.draft||this.renderRoot.querySelector("dialog")?.close(),this.hass&&!this.loaded&&this.isConnected&&this.start()}start(){if(this.loaded)return;this.loaded=!0;let t=++this.generation;this.refresh().catch(s=>this.fail(s));let e=()=>{!this.busy&&!this.draft&&this.isConnected&&this.refresh().catch(s=>this.fail(s))};this.hass.connection?.subscribeMessage(e,{type:"schedule/subscribe"}).then(s=>{t===this.generation?this.unsubscribe=s:s()}).catch(()=>{t===this.generation&&(this.timer=window.setInterval(e,3e4))})}fail(t){this.error=t?.message||String(t),this.requestUpdate()}async run(t){if(!this.busy){this.busy=!0,this.error="";try{await t(),this.draft=null,await this.refresh()}catch(e){this.fail(e)}finally{this.busy=!1}}}async refresh(){let[t,e,s,i]=await Promise.all([this.ws("schedule/list"),this.ws("modern_schedule/profiles"),this.ws("modern_schedule/settings"),this.ws("config/category_registry/list",{scope:"automation"})]);this.plans=t,this.rooms=e,this.entities=s.entities,this.presets=s.presets,this.categories=i,this.plan||(this.active=t[0]?.id||""),this.requestUpdate()}show(t,e={}){this.error="",this.draft={kind:t,...structuredClone(e)},this.updateComplete.then(()=>{let s=this.renderRoot.querySelector("dialog");s&&!s.open&&s.showModal()})}field(t,e,s="text",i=!0){let n=this.draft;return d`<label
      >${e}<input
        type=${s}
        ?required=${i}
        step="any"
        .value=${String(n[t]??"")}
        @input=${r=>{n[t]=r.target.value}}
    /></label>`}select(t,e,s,i=""){let n=this.draft;return d`<label
      >${e}<select
        .value=${String(n[t]??"")}
        @change=${r=>{n[t]=r.target.value,t==="priority_entity"&&(n.priority="",n.vacation_priority=""),this.requestUpdate()}}
      >
        ${i?W("",i,n[t]):p}${s.map(([r,h])=>W(r,h,String(n[t]??"")))}
      </select></label
    >`}priority(t){return(this.hass.states[t]?.attributes.options||[]).map(e=>[e,e])}status(t){let e=this.rooms[t],s=this.hass.states[this.entities[e?.helper||""]],i=s?.attributes||{};if(!e||!s||!["on","off"].includes(s.state))return this.t.missing;for(let n of["vacation","holiday"])if(this.hass.states[e[n]]?.state==="on")return this.presets[e[n+"_profile"]]?.name||this.t.missing;return s.state==="off"?"Eco":this.presets[i.ms_profile]?.name??(i.ms_temperature!=null?i.ms_temperature+" "+this.unit:"Komfort")}dashboard(){let t=new Map;for(let e of this.ids){let s=K(this.hass,e)||e,i=t.get(s)||[];i.push(e),t.set(s,i)}return d`<div class="rooms">
      ${[...t.values()].map(e=>d`<article>
            <h3>${this.room(e[0])}</h3>
            ${e.map(s=>{let i=this.rooms[s],n=this.hass.states[s],r=this.plans.find(l=>l.id===i?.helper),h=this.hass.states[this.entities[i?.helper||""]]?.attributes.next_event,a=this.priority(i?.priority_entity),c=[s,i?.holiday,i?.vacation,i?.priority_entity].filter(l=>l&&(!this.hass.states[l]||["unknown","unavailable"].includes(this.hass.states[l].state)));return d`<div class="device">
                <button
                  class="summary"
                  @click=${()=>{r?(this.active=r.id,this.mode="week"):this.assign(s)}}
                >
                  <small
                    >${this.name(s)} · ${r?.name||this.t.assign}</small
                  ><strong
                    >${n?.attributes.current_temperature!=null?n.attributes.current_temperature+" "+this.unit:"\u2014"}</strong
                  >
                  ${c.length?d`<small>${this.t.missing} · ${c.join(", ")}</small>`:p}<span
                    >${this.status(s)} ·
                    ${n?.attributes.temperature??"\u2014"} ${this.unit}</span
                  >
                  <small
                    >${this.t.next} ·
                    ${h?new Date(h).toLocaleString(this.hass.language,{weekday:"short",hour:"2-digit",minute:"2-digit",timeZone:this.hass.config.time_zone}):"\u2014"}</small
                  >
                </button>
                ${a.length?d`<label
                        >${this.t.priority}<select
                          @change=${l=>this.run(()=>this.configure(s,{...i,priority:l.target.value}))}
                        >
                          ${a.map(([l])=>W(l,l,i.priority))}
                        </select></label
                      >`:p}
                ${m(this.t.assign,()=>this.assign(s))}
              </div>`})}
          </article>`)}
    </div>`}assign(t){let e=this.rooms[t],s=this.hass.states[t]?.attributes;this.show("assign",{id:t,helper:this.active,comfort:s?.temperature??(this.unit==="\xB0F"?70:21),eco:this.unit==="\xB0F"?64:18,category:"Modern-Schedule",...e})}async configure(t,e){let s=this.rooms[t]||null,{automate:i}=await import("./native-5ZWBCE5X.js");await this.ws("modern_schedule/configure",{climate:t,profile:e,previous:s});try{await i(this.hass,t,e,this.entities[e?.helper||""],this.room(t))}catch(n){throw await this.ws("modern_schedule/configure",{climate:t,profile:s,previous:e}),n}e?this.rooms[t]=e:delete this.rooms[t]}async fresh(t){let e=(await this.ws("schedule/list")).find(s=>s.id===t.id);if(!e||!Wt(e,t))throw Error("Zeitplan wurde ge\xE4ndert. Bitte neu laden.");return e}async updatePlan(t,e){let{id:s,...i}=await this.fresh(t);await this.ws("schedule/update",{...i,...e,schedule_id:s})}async save(){let t=this.draft,e=t.plan;if(["new","copy","rename"].includes(t.kind)){let s=t.name.trim();if(!s)throw Error("Name fehlt");if(t.kind==="rename")return this.updatePlan(e,{name:s});let{id:i,...n}=t.kind==="copy"?await this.fresh(e):It();this.active=(await this.ws("schedule/create",{...n,name:s})).id,this.mode="week";return}if(t.kind==="remove"){if(await this.fresh(e),Object.values(await this.ws("modern_schedule/profiles")).some(s=>s.helper===e.id))throw Error("Zuerst die Ger\xE4tezuordnungen l\xF6sen.");await this.ws("schedule/delete",{schedule_id:e.id});return}if(t.kind==="days"){if(!t.targets.length)throw Error("Zieltage ausw\xE4hlen");return this.updatePlan(e,Object.fromEntries(t.targets.map(s=>[s,e[t.source]||[]])))}if(t.kind==="preset"){let s={...this.presets};if(t.remove){if((await this.ws("schedule/list")).some(i=>_.some(n=>i[n]?.some(r=>r.data?.ms_profile===t.key))))throw Error("Profil noch in Verwendung");delete s[t.key]}else s[t.key||crypto.randomUUID()]={name:t.name.trim(),temperature:+t.temperature};await this.ws("modern_schedule/settings",{presets:s,previous:this.presets}),this.mode="profiles";return}if(t.kind==="priority"){let s=t.value.trim();if(!s)throw Error("Option fehlt");if(!t.eid){await this.ws("input_select/create",{name:t.name.trim(),options:[s]});return}let i=await this.ws("config/entity_registry/get",{entity_id:t.eid}),n=(await this.ws("input_select/list")).find(a=>a.id===i.unique_id);if(!n)throw Error("Dieser Helfer wird in YAML verwaltet.");let{id:r,...h}=n;await this.ws("input_select/update",{...h,input_select_id:r,options:[...new Set([...n.options,s])]});return}if(t.kind==="assign"){if(t.unlink)return this.configure(t.id,null);if(!t.helper){let i="Modern-Schedule "+t.id;t.helper=((await this.ws("schedule/list")).find(n=>n.name===i)||await this.ws("schedule/create",{name:i})).id,await this.refresh()}let s={helper:t.helper,comfort:+t.comfort,eco:+t.eco,category:t.category.trim()||"Modern-Schedule"};this.priority(t.priority_entity).length&&(s.priority_entity=t.priority_entity,s.priority=t.priority||this.priority(t.priority_entity)[0][0]);for(let i of["holiday","vacation"])if(t[i]&&this.hass.states[t[i]]){if(!this.presets[t[i+"_profile"]])throw Error("Temperaturprofil ausw\xE4hlen");s[i]=t[i],s[i+"_profile"]=t[i+"_profile"]}s.vacation&&s.priority_entity&&t.vacation_priority&&(s.vacation_priority=t.vacation_priority),await this.configure(t.id,s),this.active=s.helper;return}if(t.kind==="block"){let s=e[t.day]||[],i={...s[t.index]?.data};if(delete i.ms_temperature,delete i.ms_profile,t.profile==="own"){let r=Number(t.temperature);for(let h of this.ids.filter(a=>this.rooms[a]?.helper===e.id)){let a=this.hass.states[h]?.attributes;if(a&&(r<a.min_temp||r>a.max_temp))throw Error("Temperatur au\xDFerhalb der Ger\xE4tegrenzen: "+h)}i.ms_temperature=r}else t.profile&&(i.ms_profile=t.profile);this.sharedPriorities().length&&(t.priority?i.ms_priority=t.priority:delete i.ms_priority);let n={from:t.from,to:t.to,data:i};await this.updatePlan(e,{[t.day]:xt(s,t.index,t.remove?null:n)})}}sharedPriorities(){let t=Object.values(this.rooms).filter(e=>e.helper===this.active).map(e=>this.priority(e.priority_entity)).filter(e=>e.length);return t[0]?.filter(([e])=>t.every(s=>s.some(([i])=>i===e)))||[]}edit(t,e,s){let i=this.plan,n=i[t]?.[e],r=n?.data||{};this.show("block",{plan:i,day:t,index:e,from:s?M(s[0])+":00":n?.from||"08:00:00",to:s?M(s[1])+":00":n?.to||"09:00:00",profile:r.ms_profile||(r.ms_temperature!=null?"own":""),temperature:r.ms_temperature??(this.unit==="\xB0F"?70:21),priority:r.ms_priority||""})}dialogBody(t){let e=this.t,s=Object.entries(this.presets).map(([r,h])=>[r,h.name+" \xB7 "+h.temperature+" "+this.unit]),i=r=>Object.keys(this.hass.states).filter(h=>r.test(h)).map(h=>[h,this.name(h)+" \xB7 "+h]),n=_.map((r,h)=>[r,H[h]]);switch(t.kind){case"assign":return d` ${this.select("helper",e.plan,this.plans.map(r=>[r.id,r.name]),"Neuen Helfer erstellen")}
          <div class="pair">
            ${this.field("comfort","Komfort \xB7 "+this.unit,"number")}${this.field("eco","Eco \xB7 "+this.unit,"number")}
          </div>
          ${i(/^input_select\./).length?this.select("priority_entity","Input Select",i(/^input_select\./),e.none):p}
          ${this.priority(t.priority_entity).length?this.select("priority",e.priority,this.priority(t.priority_entity),"Erste Option"):p}
          ${["holiday","vacation"].map(r=>{let h=i(r==="holiday"?/^binary_sensor\./:/^(input_boolean|binary_sensor)\./);return h.length?d`${this.select(r,r==="holiday"?e.holiday:e.vacation,h,e.none)}
                ${t[r]?this.select(r+"_profile","Profil",s,"Profil ausw\xE4hlen"):p}`:p})}
          ${t.vacation&&this.priority(t.priority_entity).length?this.select("vacation_priority",e.vacation+" \xB7 "+e.priority,this.priority(t.priority_entity),e.inherit):p}
          <label
            >Kategorie der Automation<input
              list="categories"
              .value=${t.category}
              @input=${r=>t.category=r.target.value}
          /></label>
          <datalist id="categories">
            ${this.categories.map(r=>d`<option value=${r.name}></option>`)}
          </datalist>
          <p>Speichern aktiviert den Plan für ${t.id}.</p>
          ${this.rooms[t.id]?m("Zuordnung l\xF6sen",()=>{t.unlink=!0,this.run(()=>this.save())}):p}`;case"block":{let r=a=>{let c=Array.from({length:97},(l,u)=>M(u*15)+":00");return c.includes(t[a])||c.push(t[a]),c.sort().filter(l=>a==="from"?l!=="24:00:00":l!=="00:00:00").map(l=>[l,l.slice(0,5)])},h=this.sharedPriorities();return d`<div class="pair">
            ${this.select("from","Von",r("from"))}${this.select("to","Bis",r("to"))}
          </div>
          ${this.select("profile","Temperaturprofil",[["own",e.own],...s],"Komfort \xB7 Raum")}
          ${t.profile==="own"?this.field("temperature",e.own+" \xB7 "+this.unit,"number"):p}
          ${h.length?this.select("priority",e.priority,h,e.inherit):p}
          ${t.index>=0?m(e.remove,()=>{t.remove=!0,this.run(()=>this.save())}):p}`}case"days":return d`${this.select("source","Kopieren von",n)}
          <div class="actions">
            ${m("Alle",()=>{t.targets=_.filter(r=>r!==t.source),this.requestUpdate()})}${m("Wochenende",()=>{t.targets=_.slice(5),this.requestUpdate()})}
          </div>
          ${_.map((r,h)=>d`<label class="check"><input type="checkbox" .checked=${t.targets.includes(r)} @change=${a=>t.targets=a.target.checked?[...t.targets,r]:t.targets.filter(c=>c!==r)} />${H[h]}</label>`)}
          <p>Die gewählten Tage werden ersetzt.</p>`;case"priority":return d`${this.select("eid","Input Select",i(/^input_select\./),"Neuen Helfer erstellen")}${t.eid?p:this.field("name","Name")}${this.field("value","Neue Option")}`;case"preset":return d`${this.field("name","Name")}${this.field("temperature","Temperatur \xB7 "+this.unit,"number")}${t.key?m(e.remove,()=>{t.remove=!0,this.run(()=>this.save())}):p}`;case"remove":return d`<p>
          „${t.plan.name}“ aus Home Assistant löschen? Dies entfernt alle
          Zeitblöcke.
        </p>`;default:return this.field("name","Name")}}drag(t,e){if(t.button!==0)return;let s=t.currentTarget,i=t.target.closest(".block"),n=i?Number(i.dataset.index):-1,r=this.plan?.[e]?.[n],h=s.getBoundingClientRect(),a=b=>Math.max(0,Math.min(1440,Math.round((b-h.left)/h.width*96)*15)),c=a(t.clientX),l=r?$(r.from):c,u=r?$(r.to):c,g="new",f;if(i){let b=i.getBoundingClientRect(),ot=Math.min(10,b.width/4);g=t.clientX-b.left<ot?"start":b.right-t.clientX<ot?"end":"move"}let y=document.createElement("span");y.className="ghost",s.setPointerCapture(t.pointerId),s.onpointermove=b=>{!f&&Math.abs(b.clientX-t.clientX)<4||(f=rt(g,l,u,c,a(b.clientX)),s.append(y),y.style.left=f[0]/14.4+"%",y.style.width=(f[1]-f[0])/14.4+"%")};let nt=()=>{y.remove(),s.onpointermove=s.onpointerup=s.onpointercancel=null};s.onpointercancel=nt,s.onpointerup=()=>{nt(),this.edit(e,n,f||(r?void 0:rt("new",0,0,c,c)))}}week(){let t=this.plan;return t?d`<section class="week">
      <div class="title">
        <h2>${this.t.week} · ${t.name}</h2>
        ${m("Tage kopieren",()=>this.show("days",{source:_[0],targets:[],plan:t}))}
      </div>
      <div class="axis">
        ${[0,3,6,9,12,15,18,21,24].map(e=>d`<span>${e}</span>`)}
      </div>
      ${_.map((e,s)=>d`<div class="row">
            <span>${H[s].slice(0,2)}</span>
            <div
              class="track"
              @pointerdown=${i=>this.drag(i,e)}
            >
              ${(t[e]||[]).map((i,n)=>{let r=$(i.from),h=$(i.to),a=i.data||{},c=(this.presets[a.ms_profile]?.name??(a.ms_temperature!=null?a.ms_temperature+" "+this.unit:"Komfort"))+(a.ms_priority&&this.sharedPriorities().length?" \xB7 "+a.ms_priority:"");return d`<button
                  class="block"
                  data-index=${n}
                  style=${"left:"+r/14.4+"%;width:"+(h-r)/14.4+"%"}
                  title=${M(r)+"\u2013"+M(h)+" \xB7 "+c}
                  @click=${l=>{l.detail||this.edit(e,n)}}
                >
                  ${c}
                </button>`})}
            </div>
            ${m("+",()=>this.edit(e,-1))}
          </div>`)}
      <p class="legend">Ohne Block gilt die Eco-Temperatur des Raums.</p>
    </section>`:d`<p>Bitte einen Zeitplan anlegen.</p>`}render(){if(!this.hass)return p;let t=this.t,e=this.plan,s=this.draft,i=this.ids.filter(r=>e&&this.rooms[r]?.helper===e.id),n=s?{assign:this.room(s.id||""),block:H[_.indexOf(s.day)],days:"Tage kopieren",preset:"Temperaturprofil",priority:"Option anlegen",new:t.new,copy:t.copy,rename:t.rename,remove:t.remove}[s.kind]:"";return d`<link
        rel="stylesheet"
        href=${new URL("./style.css?v=1.1.0",import.meta.url).href}
      />
      <ha-card
        ><main>
          <header>
            <span>Modern-Schedule</span
            >${this.localName==="modern-schedule-panel"?m("\u2630",()=>this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}))):p}
          </header>
          <fieldset class="shell" ?disabled=${this.busy}>
            <label
              >${t.plan}<select
                class="plans"
                @change=${r=>{this.active=r.target.value,this.mode="week"}}
              >
                ${this.plans.map(r=>W(r.id,r.name,this.active))}
              </select></label
            >
            <div class="actions">
              ${m(t.new,()=>this.show("new",{name:""}))}${e?d`${m(t.copy,()=>this.show("copy",{plan:e,name:e.name+" \xB7 Kopie"}))}${m(t.rename,()=>this.show("rename",{plan:e,name:e.name}))}${m(t.remove,()=>this.show("remove",{plan:e}))}`:p}${m("\u21BB",()=>this.run(async()=>{}))}
            </div>
            <p class="assigned">
              ${i.map(r=>this.room(r)+" \xB7 "+r).join("  /  ")||"Keine Zuordnung"}
            </p>
            <nav>
              ${[["dashboard",t.rooms],["week",t.week],["profiles",t.profiles]].map(([r,h])=>d`<button
                    ?aria-pressed=${this.mode===r}
                    class=${this.mode===r?"primary":""}
                    @click=${()=>this.mode=r}
                  >
                    ${h}
                  </button>`)}
            </nav>
            ${this.mode==="dashboard"?this.dashboard():this.mode==="week"?this.week():d`<div class="actions">
                        ${m("Profil anlegen",()=>this.show("preset",{name:"",temperature:21}))}${m("Input Select +",()=>this.show("priority",{name:"Heizpriorit\xE4t",eid:"",value:""}))}
                      </div>
                      <div class="rooms">
                        ${Object.entries(this.presets).map(([r,h])=>d`<button @click=${()=>this.show("preset",{key:r,...h})}>${h.name} · ${h.temperature} ${this.unit}</button>`)}
                      </div>`}
            ${!s&&this.error?d`<p role="alert">${this.error}</p>`:p}
          </fieldset>
          <dialog
            @cancel=${()=>this.draft=null}
            @close=${()=>this.draft=null}
          >
            ${s?d`<form
                    @submit=${r=>{r.preventDefault(),this.run(()=>this.save())}}
                  >
                    <div class="title">
                      <h2>${n}</h2>
                      ${m("\xD7",()=>this.draft=null)}
                    </div>
                    ${this.dialogBody(s)}
                    <p role="alert">${this.error}</p>
                    <footer>
                      <button class="primary" ?disabled=${this.busy}>
                        ${s.kind==="remove"?t.remove:t.save}
                      </button>
                    </footer>
                  </form>`:p}
          </dialog>
        </main></ha-card
      >`}};customElements.get("modern-schedule")||customElements.define("modern-schedule",q);customElements.get("modern-schedule-panel")||customElements.define("modern-schedule-panel",class extends q{});var Pt=window.customCards??=[];Pt.some(o=>o.type==="modern-schedule")||Pt.push({type:"modern-schedule",name:"Modern-Schedule",description:"Heizung \xB7 Wochenpl\xE4ne und Raumprofile",preview:!0});
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
