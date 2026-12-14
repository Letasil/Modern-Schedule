import{a as T}from"./chunk-ZFXLLPVF.js";var I=globalThis,K=I.ShadowRoot&&(I.ShadyCSS===void 0||I.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ce=Symbol(),de=new WeakMap,B=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==ce)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(K&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=de.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&de.set(t,e))}return e}toString(){return this.cssText}},pe=a=>new B(typeof a=="string"?a:a+"",void 0,ce);var ue=(a,e)=>{if(K)a.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=I.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,a.appendChild(i)}},q=K?a=>a:a=>a instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return pe(t)})(a):a;var{is:Re,defineProperty:Le,getOwnPropertyDescriptor:ze,getOwnPropertyNames:De,getOwnPropertySymbols:Ne,getPrototypeOf:Ue}=Object,j=globalThis,me=j.trustedTypes,Ze=me?me.emptyScript:"",We=j.reactiveElementPolyfillSupport,z=(a,e)=>a,G={toAttribute(a,e){switch(e){case Boolean:a=a?Ze:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,e){let t=a;switch(e){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},fe=(a,e)=>!Re(a,e),ge={attribute:!0,type:String,converter:G,reflect:!1,useDefault:!1,hasChanged:fe};Symbol.metadata??=Symbol("metadata"),j.litPropertyMetadata??=new WeakMap;var b=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ge){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&Le(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){let{get:s,set:r}=ze(this.prototype,e)??{get(){return this[t]},set(n){this[t]=n}};return{get:s,set(n){let o=s?.call(this);r?.call(this,n),this.requestUpdate(e,o,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ge}static _$Ei(){if(this.hasOwnProperty(z("elementProperties")))return;let e=Ue(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(z("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(z("properties"))){let t=this.properties,i=[...De(t),...Ne(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(q(s))}else e!==void 0&&t.push(q(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ue(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let r=(i.converter?.toAttribute!==void 0?i.converter:G).toAttribute(t,i.type);this._$Em=e,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(e,t){let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let r=i.getPropertyOptions(s),n=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:G;this._$Em=s;let o=n.fromAttribute(t,r.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(e,t,i,s=!1,r){if(e!==void 0){let n=this.constructor;if(s===!1&&(r=this[e]),i??=n.getPropertyOptions(e),!((i.hasChanged??fe)(r,t)||i.useDefault&&i.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:r},n){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),r!==!0||n!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,r]of i){let{wrapped:n}=r,o=this[s];n!==!0||this._$AL.has(s)||o===void 0||this.C(s,void 0,r,o)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};b.elementStyles=[],b.shadowRootOptions={mode:"open"},b[z("elementProperties")]=new Map,b[z("finalized")]=new Map,We?.({ReactiveElement:b}),(j.reactiveElementVersions??=[]).push("2.1.2");var ie=globalThis,ye=a=>a,F=ie.trustedTypes,$e=F?F.createPolicy("lit-html",{createHTML:a=>a}):void 0,Ee="$lit$",_=`lit$${Math.random().toFixed(9).slice(2)}$`,Se="?"+_,Ie=`<${Se}>`,A=document,N=()=>A.createComment(""),U=a=>a===null||typeof a!="object"&&typeof a!="function",se=Array.isArray,Be=a=>se(a)||typeof a?.[Symbol.iterator]=="function",X=`[ 	
\f\r]`,D=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ve=/-->/g,be=/>/g,E=RegExp(`>|${X}(?:([^\\s"'>=/]+)(${X}*=${X}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),we=/'/g,_e=/"/g,Ae=/^(?:script|style|textarea|title)$/i,ne=a=>(e,...t)=>({_$litType$:a,strings:e,values:t}),c=ne(1),it=ne(2),st=ne(3),H=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),ke=new WeakMap,S=A.createTreeWalker(A,129);function He(a,e){if(!se(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return $e!==void 0?$e.createHTML(e):e}var Ke=(a,e)=>{let t=a.length-1,i=[],s,r=e===2?"<svg>":e===3?"<math>":"",n=D;for(let o=0;o<t;o++){let l=a[o],h,d,u=-1,m=0;for(;m<l.length&&(n.lastIndex=m,d=n.exec(l),d!==null);)m=n.lastIndex,n===D?d[1]==="!--"?n=ve:d[1]!==void 0?n=be:d[2]!==void 0?(Ae.test(d[2])&&(s=RegExp("</"+d[2],"g")),n=E):d[3]!==void 0&&(n=E):n===E?d[0]===">"?(n=s??D,u=-1):d[1]===void 0?u=-2:(u=n.lastIndex-d[2].length,h=d[1],n=d[3]===void 0?E:d[3]==='"'?_e:we):n===_e||n===we?n=E:n===ve||n===be?n=D:(n=E,s=void 0);let g=n===E&&a[o+1].startsWith("/>")?" ":"";r+=n===D?l+Ie:u>=0?(i.push(h),l.slice(0,u)+Ee+l.slice(u)+_+g):l+_+(u===-2?o:g)}return[He(a,r+(a[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},Z=class a{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let r=0,n=0,o=e.length-1,l=this.parts,[h,d]=Ke(e,t);if(this.el=a.createElement(h,i),S.currentNode=this.el.content,t===2||t===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=S.nextNode())!==null&&l.length<o;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(Ee)){let m=d[n++],g=s.getAttribute(u).split(_),v=/([.?@])?(.*)/.exec(m);l.push({type:1,index:r,name:v[2],strings:g,ctor:v[1]==="."?J:v[1]==="?"?Q:v[1]==="@"?ee:C}),s.removeAttribute(u)}else u.startsWith(_)&&(l.push({type:6,index:r}),s.removeAttribute(u));if(Ae.test(s.tagName)){let u=s.textContent.split(_),m=u.length-1;if(m>0){s.textContent=F?F.emptyScript:"";for(let g=0;g<m;g++)s.append(u[g],N()),S.nextNode(),l.push({type:2,index:++r});s.append(u[m],N())}}}else if(s.nodeType===8)if(s.data===Se)l.push({type:2,index:r});else{let u=-1;for(;(u=s.data.indexOf(_,u+1))!==-1;)l.push({type:7,index:r}),u+=_.length-1}r++}}static createElement(e,t){let i=A.createElement("template");return i.innerHTML=e,i}};function P(a,e,t=a,i){if(e===H)return e;let s=i!==void 0?t._$Co?.[i]:t._$Cl,r=U(e)?void 0:e._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(a),s._$AT(a,t,i)),i!==void 0?(t._$Co??=[])[i]=s:t._$Cl=s),s!==void 0&&(e=P(a,s._$AS(a,e.values),s,i)),e}var Y=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??A).importNode(t,!0);S.currentNode=s;let r=S.nextNode(),n=0,o=0,l=i[0];for(;l!==void 0;){if(n===l.index){let h;l.type===2?h=new W(r,r.nextSibling,this,e):l.type===1?h=new l.ctor(r,l.name,l.strings,this,e):l.type===6&&(h=new te(r,this,e)),this._$AV.push(h),l=i[++o]}n!==l?.index&&(r=S.nextNode(),n++)}return S.currentNode=A,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},W=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=P(this,e,t),U(e)?e===p||e==null||e===""?(this._$AH!==p&&this._$AR(),this._$AH=p):e!==this._$AH&&e!==H&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Be(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==p&&U(this._$AH)?this._$AA.nextSibling.data=e:this.T(A.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=Z.createElement(He(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{let r=new Y(s,this),n=r.u(this.options);r.p(t),this.T(n),this._$AH=r}}_$AC(e){let t=ke.get(e.strings);return t===void 0&&ke.set(e.strings,t=new Z(e)),t}k(e){se(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let r of e)s===t.length?t.push(i=new a(this.O(N()),this.O(N()),this,this.options)):i=t[s],i._$AI(r),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=ye(e).nextSibling;ye(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},C=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=r,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(e,t=this,i,s){let r=this.strings,n=!1;if(r===void 0)e=P(this,e,t,0),n=!U(e)||e!==this._$AH&&e!==H,n&&(this._$AH=e);else{let o=e,l,h;for(e=r[0],l=0;l<r.length-1;l++)h=P(this,o[i+l],t,l),h===H&&(h=this._$AH[l]),n||=!U(h)||h!==this._$AH[l],h===p?e=p:e!==p&&(e+=(h??"")+r[l+1]),this._$AH[l]=h}n&&!s&&this.j(e)}j(e){e===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},J=class extends C{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===p?void 0:e}},Q=class extends C{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==p)}},ee=class extends C{constructor(e,t,i,s,r){super(e,t,i,s,r),this.type=5}_$AI(e,t=this){if((e=P(this,e,t,0)??p)===H)return;let i=this._$AH,s=e===p&&i!==p||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,r=e!==p&&(i===p||s);s&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},te=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){P(this,e)}};var je=ie.litHtmlPolyfillSupport;je?.(Z,W),(ie.litHtmlVersions??=[]).push("3.3.3");var Te=(a,e,t)=>{let i=t?.renderBefore??e,s=i._$litPart$;if(s===void 0){let r=t?.renderBefore??null;i._$litPart$=s=new W(e.insertBefore(N(),r),r,void 0,t??{})}return s._$AI(a),s};var re=globalThis,y=class extends b{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Te(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return H}};y._$litElement$=!0,y.finalized=!0,re.litElementHydrateSupport?.({LitElement:y});var Fe=re.litElementPolyfillSupport;Fe?.({LitElement:y});(re.litElementVersions??=[]).push("4.2.2");var Ve={target:"W\xE4hlt das steuernde Ger\xE4t im Raum.",id:"W\xE4hlt einen Thermostat oder eine Heizgruppe.",key:"W\xE4hlt den Bereich in Home Assistant.",area:"Ordnet die Entit\xE4t einem Bereich in Home Assistant zu.",more:"Richtet ein weiteres Ger\xE4t ein und beh\xE4lt die bisherige Zuordnung.",selector:"W\xE4hlt den Helfer, dessen Optionen mit Profilnamen verglichen werden.",link:"Markiere passende Profile und speichere anschlie\xDFend die Zuordnung.",guide:"\xD6ffnet die Anleitung mit YAML-Beispiel und Regeln f\xFCr Profilnamen.",clearLinks:"Entfernt die H\xE4kchen. Die \xC4nderung gilt nach dem Speichern.",saveLinks:"Speichert die Profilzuordnung in Home Assistant.",back:"Schlie\xDFt die Anleitung und erh\xE4lt deine Eingaben.",help:"Tippe bei eingeschalteter Hilfe auf ein Bedienelement, um seine Erkl\xE4rung zu lesen.",plan:"W\xE4hle einen Zeitplan, um seine Zeitbl\xF6cke zu sehen und zu bearbeiten.",new:"Erstellt einen leeren Zeitplanhelfer f\xFCr einen neuen Wochenablauf.",copy:"Erstellt einen eigenen Helfer mit allen Zeitbl\xF6cken des gew\xE4hlten Plans.",rename:"\xC4ndert den Namen des Plans. Zeitbl\xF6cke und Zuordnungen bleiben erhalten.",removePlan:"L\xF6scht den Zeitplan und seine Zeitbl\xF6cke nach Best\xE4tigung. L\xF6se zuerst seine Zuordnungen.",refresh:"L\xE4dt Zeitpl\xE4ne, Zuordnungen und Profile neu, etwa nach \xC4nderungen in Home Assistant.",rooms:"Zeigt die steuerbaren Thermostate und Heizgruppen nach Raum und \xF6ffnet ihre Zuordnung.",week:"\xD6ffnet die Wochen\xFCbersicht, um Zeitbl\xF6cke hinzuzuf\xFCgen oder zu \xE4ndern.",profiles:"\xD6ffnet die Temperaturprofile und die Verwaltung der Priorit\xE4tsoptionen.",menu:"\xD6ffnet die Home-Assistant-Seitenleiste, um zu anderen Ansichten zu wechseln.",summary:"\xD6ffnet den zugeordneten Zeitplan. Bei einem Ger\xE4t ohne Plan \xF6ffnet sich die Zuordnung.",assign:"W\xE4hlt einen Zeitplan und die Standardtemperaturen f\xFCr das Thermostat.",group:"W\xE4hlt einen Zeitplan und die Standardtemperaturen f\xFCr die gesamte Heizgruppe.",priority:"W\xE4hlt die Priorit\xE4tsoption, die Home Assistant f\xFCr diesen Raum oder Zeitblock verwenden soll.",helper:"Verkn\xFCpft das Heizger\xE4t mit einem vorhandenen Zeitplan oder erstellt einen neuen Helfer.",comfort:"Legt den Standard-Sollwert w\xE4hrend aktiver Komfort-Zeitbl\xF6cke fest.",eco:"Legt den Standard-Sollwert au\xDFerhalb der Zeitbl\xF6cke fest.",temperature:"Legt den Sollwert fest. Eine Nachkommastelle ist m\xF6glich.",minus:"Senkt den Sollwert um 0,5 Grad, bis die Untergrenze erreicht ist.",plus:"Erh\xF6ht den Sollwert um 0,5 Grad, bis die Obergrenze erreicht ist.",slider:"Verschiebe den Regler, um einen Sollwert in halben Grad zu w\xE4hlen.",priority_entity:"W\xE4hlt den Input-Select-Helfer, dessen Option als Heizpriorit\xE4t verwendet wird.",holiday:"W\xE4hlt den Sensor, der bei aktivem Feiertag das Wochenprogramm \xFCbersteuert.",holiday_inverted:"Verwendet Aus als Feiertagssignal. W\xE4hle dies, wenn dein Sensor an Arbeitstagen Ein meldet.",vacation:"W\xE4hlt den Sensor, der bei aktivem Urlaub Vorrang vor Feiertag und Wochenplan hat.",holiday_profile:"W\xE4hlt das Temperaturprofil, das an einem aktiven Feiertag verwendet wird.",vacation_profile:"W\xE4hlt das Temperaturprofil, das bei aktivem Urlaub verwendet wird.",vacation_priority:"W\xE4hlt die Priorit\xE4tsoption f\xFCr aktiven Urlaub. Ohne eigene Auswahl gilt die Raumpriorit\xE4t.",category:"Ordnet die erzeugte Automation einer Kategorie in Home Assistant zu.",unlink:"L\xF6st die Zuordnung. Der Zeitplan bleibt erhalten und ist erneut zuweisbar.",unlinkLegacy:"L\xF6st die einzelnen alten Zuordnungen dieser Gruppe. Die Zeitpl\xE4ne bleiben erhalten.",savedTargets:"\xD6ffnet bereits gespeicherte Zuordnungen zu ausgeblendeten Entit\xE4ten, damit du sie bearbeiten oder l\xF6sen kannst.",from:"W\xE4hlt die Startzeit dieses Zeitblocks am angezeigten Wochentag.",to:"W\xE4hlt die Endzeit. F\xFCr einen Block bis Mitternacht verwende 24:00.",profile:"W\xE4hlt ein Temperaturprofil oder einen eigenen Sollwert f\xFCr den Zeitblock.",block:"\xD6ffnet den Zeitblock zum Bearbeiten. Ziehen verschiebt den Block oder passt seinen Rand an.",addBlock:"F\xFCgt an diesem Wochentag einen Zeitblock mit Start, Ende und Temperatur hinzu.",removeBlock:"Entfernt diesen Zeitblock aus dem Plan. Danach gilt in diesem Zeitraum die Eco-Regel.",days:"\xDCbertr\xE4gt die Zeitbl\xF6cke eines Tages auf ausgew\xE4hlte Tage und ersetzt deren Inhalt.",source:"W\xE4hlt den Wochentag, dessen Zeitbl\xF6cke kopiert werden.",day:"Markiert diesen Wochentag als Kopierziel. Seine bisherigen Zeitbl\xF6cke werden ersetzt.",all:"Markiert alle Tage au\xDFer dem Quelltag als Kopierziele.",weekend:"Markiert Samstag und Sonntag als Kopierziele.",addPreset:"Erstellt ein wiederverwendbares Temperaturprofil f\xFCr Zeitbl\xF6cke, Feiertag oder Urlaub.",editPreset:"Bearbeitet den Namen und Sollwert dieses Profils. \xC4nderungen gelten \xFCberall, wo es verwendet wird.",removePreset:"Entfernt dieses Profil, wenn es in keinem Plan und keiner Ausnahme verwendet wird.",addPriority:"\xD6ffnet die Verwaltung des Input Select, um einen Helfer oder eine Option hinzuzuf\xFCgen.",eid:"W\xE4hlt den Helfer, dem die Option hinzugef\xFCgt wird. Ohne Auswahl wird ein neuer erstellt.",name:"Legt den Namen fest, unter dem der Plan, das Profil oder der Helfer angezeigt wird.",value:"Legt den Text der neuen Priorit\xE4tsoption fest.",save:"\xDCbernimmt die Eingaben und speichert sie in Home Assistant.",cancel:"Schlie\xDFt den Dialog und verwirft ungespeicherte Eingaben.",mode:"W\xE4hlt, ob die Karte mit der Raum\xFCbersicht oder dem Wochenplan \xF6ffnet.",openingPlan:"W\xE4hlt den Zeitplan, der beim \xD6ffnen der Karte vorausgew\xE4hlt wird."},qe={target:"Choose the room thermostat.",id:"Select a thermostat or heating group.",key:"Choose a Home Assistant area.",area:"Assign this entity to an area.",more:"Add another device without replacing the current one.",selector:"Choose an Input Select to compare its options with profile names.",link:"Check matching profiles and save the assignment.",guide:"Open the YAML example and naming rules.",clearLinks:"Clear the selection. Save to apply.",saveLinks:"Save profile assignments in Home Assistant.",back:"Close instructions and keep your input.",help:"With help enabled, tap a control to read its explanation.",plan:"Choose a schedule to view or edit its time blocks.",new:"Creates an empty schedule helper for a new weekly routine.",copy:"Creates a separate helper with all time blocks copied from this schedule.",rename:"Changes the schedule name while keeping time blocks and assignments.",removePlan:"Deletes the schedule and its time blocks after confirmation. Unlink its assignments first.",refresh:"Reloads schedules, assignments, and profiles after changes in Home Assistant.",rooms:"Shows thermostats and heating groups by room and lets you open their assignments.",week:"Opens the weekly view, where you can add or edit time blocks.",profiles:"Opens temperature profiles and heating priority options.",menu:"Opens the Home Assistant sidebar to switch views.",summary:"Opens the assigned schedule, or opens assignment if this target has no schedule.",assign:"Chooses a schedule and default temperatures for this thermostat.",group:"Chooses a schedule and default temperatures for the whole heating group.",priority:"Chooses which heating priority option Home Assistant applies to this room or time block.",helper:"Assigns an existing schedule or creates a new helper.",comfort:"Sets the default setpoint during active comfort blocks.",eco:"Sets the default setpoint outside scheduled blocks.",temperature:"Sets the target temperature. You can enter one decimal place.",minus:"Lowers the setpoint by 0.5 degrees down to the lower limit.",plus:"Raises the setpoint by 0.5 degrees up to the upper limit.",slider:"Move the slider to set a temperature in half-degree steps.",priority_entity:"Chooses which Input Select helper supplies the heating priority options.",holiday:"Chooses the sensor that overrides the weekly schedule on a holiday.",holiday_inverted:"Treats Off as a holiday. Enable this if your workday sensor reports On for workdays.",vacation:"Chooses the sensor that overrides holidays and the weekly schedule during vacation.",holiday_profile:"Chooses the temperature profile used on an active holiday.",vacation_profile:"Chooses the temperature profile used during an active vacation.",vacation_priority:"Chooses a priority for an active vacation. Leave it empty to use the room default.",category:"Groups the generated automation into a category in Home Assistant.",unlink:"Removes the assignment and keeps its schedule available for reuse.",unlinkLegacy:"Removes this group's previous individual assignments and keeps their schedules.",savedTargets:"Opens saved assignments for hidden entities so you can edit or unlink them.",from:"Chooses when this time block begins on the displayed day.",to:"Chooses when the time block ends. Use 24:00 for midnight.",profile:"Chooses a temperature profile or a custom setpoint for this time block.",block:"Opens this time block to edit it. Drag the block or its edges to change the time.",addBlock:"Adds a time block with a start, an end, and a temperature on this day.",removeBlock:"Removes this time block. The Eco rule then applies during this period.",days:"Copies one day's time blocks to selected days, replacing their current blocks.",source:"Chooses which day to copy time blocks from.",day:"Marks this day as a destination. Its previous time blocks will be replaced.",all:"Selects all days except the source day as copy destinations.",weekend:"Selects Saturday and Sunday as copy destinations.",addPreset:"Creates a reusable temperature profile for time blocks, holidays, or vacation.",editPreset:"Changes the profile name and setpoint wherever the profile is used.",removePreset:"Removes this profile when it is unused by plans or exceptions.",addPriority:"Opens Input Select setup to add a helper or a new option.",eid:"Chooses the helper to update. Leave it empty to create a new helper.",name:"Sets the name shown for this schedule, profile, or helper.",value:"Sets the text for the new priority option.",save:"Applies the current changes and saves them in Home Assistant.",cancel:"Closes the dialog and discards unsaved changes.",mode:"Chooses whether the card opens to the room overview or the weekly schedule.",openingPlan:"Chooses the schedule selected when the card opens."},M=(a,e)=>(a.startsWith("en")?qe:Ve)[e],x=class{enabled=!1;active;constructor(e){let t=r=>r.target instanceof Element?r.target.closest("[data-help]"):null,i=r=>{let n=t(r);n&&this.show(e,n)};e.addEventListener("pointerover",r=>{r.pointerType==="mouse"&&i(r)}),e.addEventListener("focusin",r=>{t(r)?.matches(":focus-visible")&&i(r)});for(let r of["focusout","pointerout"])e.addEventListener(r,n=>{if(this.enabled||t(n)==null)return;let o=n.relatedTarget;(!(o instanceof Node)||!t(n)?.contains(o))&&this.hide()});let s=r=>{!this.enabled||t(r)?.matches("[data-help-toggle]")||!t(r)||(r.preventDefault(),r.stopImmediatePropagation(),i(r))};e.addEventListener("pointerdown",s,!0),e.addEventListener("click",s,!0),e.addEventListener("keydown",r=>{r.key==="Escape"&&this.active&&(this.hide(),r.preventDefault(),r.stopPropagation())})}show(e,t){let i=e.querySelector("dialog[open] > form .tooltip")??e.querySelector(".tooltip");if(!i)return;this.active!==i&&this.hide(),this.active=i,i.textContent=t.dataset.help||"",i.hidden=!1,i.showPopover&&!i.matches(":popover-open")&&i.showPopover();let s=t.getBoundingClientRect(),r=Math.max(8,Math.min(s.left,innerWidth-i.offsetWidth-8)),n=s.bottom+i.offsetHeight+12>innerHeight?Math.max(8,s.top-i.offsetHeight-6):s.bottom+6;Object.assign(i.style,{left:r+"px",top:n+"px"})}toggle(e,t){this.enabled=!this.enabled,this.hide(),this.enabled&&this.show(e,t)}hide(){this.active&&(this.active.hidePopover&&this.active.matches(":popover-open")&&this.active.hidePopover(),this.active.hidden=!0,this.active=void 0)}};var ae=class extends y{static properties={hass:{attribute:!1},config:{state:!0},plans:{state:!0}};help;constructor(){super(),this.config={},this.plans=[]}connectedCallback(){super.connectedCallback(),this.help??=new x(this.renderRoot),this.hass&&this.load(this.hass)}updated(e){e.has("hass")&&!e.get("hass")&&this.hass&&this.load(this.hass)}async load(e){try{this.plans=await e.callWS({type:"schedule/list"})}catch{this.plans=[]}}setConfig(e){this.config={...e}}updateConfig(e,t){let i={...this.config,[e]:t};e==="schedule"&&!t&&delete i.schedule,this.config=i,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:i},bubbles:!0,composed:!0}))}render(){if(!this.hass)return p;let e=this.hass.language||"de",t=e.startsWith("en"),i=this.config.mode==="week"?"week":"dashboard",s=this.config.schedule??"",r=M(e,"mode"),n=M(e,"openingPlan"),o=M(e,"help"),l=t?"Opening view":"Startansicht",h=t?"Opening schedule":"Vorausgew\xE4hlter Zeitplan";return c`
      <link rel="stylesheet" href=${new URL("./style.css?v=1.3.0",import.meta.url).href} />
      <div class="visual-editor">
        <button type="button" data-help-toggle data-help=${o} aria-description=${o}
          aria-pressed=${!!this.help?.enabled}
          @click=${d=>{this.help?.toggle(this.renderRoot,d.currentTarget),this.requestUpdate()}}>${t?"Help":"Hilfe"}</button>
        <label>${l}
          <select .value=${i} aria-label=${l} data-help=${r} aria-description=${r}
            @change=${d=>this.updateConfig("mode",d.target.value)}>
            <option value="dashboard">${t?"Rooms":"R\xE4ume"}</option>
            <option value="week">${t?"Week":"Woche"}</option>
          </select>
        </label>
        <label>${h}
          <select aria-label=${h} data-help=${n} aria-description=${n}
            @change=${d=>this.updateConfig("schedule",d.target.value)}>
            <option value="" ?selected=${s===""}>${t?"First available schedule":"Erster verf\xFCgbarer Zeitplan"}</option>
            ${s&&!this.plans.some(d=>d.id===s)?c`<option value=${s} selected>${s}</option>`:p}
            ${this.plans.map(d=>c`<option value=${d.id} ?selected=${d.id===s}>${d.name}</option>`)}
          </select>
        </label>
      </div>
      <div class="tooltip" popover="manual" role="tooltip" hidden></div>`}};customElements.get("modern-schedule-editor")||customElements.define("modern-schedule-editor",ae);function Pe(a,e){return new Intl.NumberFormat(e,{minimumFractionDigits:1,maximumFractionDigits:20,useGrouping:!1}).format(a)}function O(a){let e=typeof a=="number"?a:typeof a=="string"&&/^-?\d+(?:[,.]\d)?$/.test(a.trim())?Number(a.replace(",",".")):NaN;if(!Number.isFinite(e))throw Error("Ung\xFCltige Temperatur / Invalid temperature");return e}function oe(a,e,t,i){let s=Math.round(a*10)+e*.5*10;return Math.min(Math.floor(i*10),Math.max(Math.ceil(t*10),s))/10}var $=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"],R=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];function f(a){let[e,t,i=0]=a.split(":").map(Number);return e*60+t+i/60}function k(a){return[Math.floor(a/60),Math.floor(a%60)].map(e=>String(e).padStart(2,"0")).join(":")}function Ce(a,e,t){let i=a.filter((s,r)=>r!==e);if(t){let s=f(t.from),r=f(t.to);if(!(s>=0&&r>s&&r<=1440))throw Error("Das Ende muss nach dem Beginn am selben Tag liegen.");if(i.some(n=>f(n.from)<r&&f(n.to)>s))throw Error("Dieser Zeitraum ist bereits belegt.");i.push(t)}return i.sort((s,r)=>f(s.from)-f(r.from))}function he(a,e,t,i,s){let r=s-i,n=(l,h,d)=>Math.max(h,Math.min(d,l));if(a==="move"){let l=n(e+r,0,1440-(t-e));return[l,l+t-e]}if(a==="start")return[n(e+r,0,t-15),t];if(a==="end")return[e,n(t+r,e+15,1440)];let o=Math.min(i,s,1425);return[o,Math.min(1440,Math.max(i,s,o+15))]}var xe={de:{plan:"Zeitplan",rooms:"R\xE4ume",profiles:"Profile",new:"Neu",copy:"Kopieren",rename:"Umbenennen",remove:"L\xF6schen",save:"Speichern",assign:"Zuordnen",priority:"Priorit\xE4t",week:"Woche",own:"Eigene Temperatur",inherit:"Wie im Raum",vacation:"Urlaub",holiday:"Feiertag",holidayInverted:"Feiertagssignal umkehren",next:"N\xE4chster Wechsel",none:"Keine",missing:"Nicht verf\xFCgbar",unassigned:"Kein Zeitplan zugeordnet",ecoLegend:"Ohne Block gilt die zugeordnete Eco-Temperatur.",help:"Hilfe",group:"Heizgruppe",wholeGroup:"Der Zeitplan gilt f\xFCr die gesamte Heizgruppe.",legacy:"Bestehende Zuordnungen",unlinkLegacy:"Fr\xFChere Einzelzuordnungen l\xF6sen",savedTargets:"Ausgeblendete Zuordnungen",savedTargetsInfo:"Diese bestehenden Zuordnungen geh\xF6ren zum gew\xE4hlten Zeitplan.",noHeatingTargets:"Keine Heizgruppen oder physikalischen Thermostate verf\xFCgbar."},en:{plan:"Schedule",rooms:"Rooms",profiles:"Profiles",new:"New",copy:"Copy",rename:"Rename",remove:"Delete",save:"Save",assign:"Assign",priority:"Priority",week:"Week",own:"Custom temperature",inherit:"Room default",vacation:"Vacation",holiday:"Holiday",holidayInverted:"Invert holiday signal",next:"Next change",none:"None",missing:"Unavailable",unassigned:"No assigned schedule",ecoLegend:"Outside time blocks, the assigned Eco setpoint applies.",help:"Help",group:"Heating group",wholeGroup:"The schedule applies to the whole heating group.",legacy:"Existing assignments",unlinkLegacy:"Unlink previous individual assignments",savedTargets:"Hidden assignments",savedTargetsInfo:"These existing assignments belong to the selected schedule.",noHeatingTargets:"No heating groups or physical thermostats are available."}},Xe=()=>Object.fromEntries($.map(a=>[a,[]])),Me=(a,e)=>JSON.stringify(a)===JSON.stringify(e),L=(a,e,t)=>c`<option value=${a} ?selected=${a===t}>${e}</option>`,V=class extends y{static properties={hass:{attribute:!1},active:{state:!0},mode:{state:!0},error:{state:!0},busy:{state:!0},selector:{state:!0},pending:{state:!0},draft:{state:!0}};plans=[];rooms={};presets={};entities={};categories=[];targets;loaded=!1;unsubscribe;unsubscribeTargets;help;generation=0;timer;finishDrag;dragTimer;constructor(){super(),this.active="",this.mode="dashboard",this.selector="",this.pending=[],this.error="",this.busy=!1,this.draft=null}setConfig(e){this.mode=e.mode==="week"?"week":"dashboard",this.active=e.schedule||""}static getStubConfig(){return{type:"custom:modern-schedule",mode:"dashboard"}}static getConfigElement(){return document.createElement("modern-schedule-editor")}getCardSize(){return 10}get t(){return this.hass.language?.startsWith("en")?xe.en:xe.de}get unit(){return this.hass.config.unit_system.temperature}get plan(){return this.plans.find(e=>e.id===this.active)}get ids(){return Object.keys(this.targets??{})}name(e){return this.hass.states[e]?.attributes.friendly_name||e}room(e){return this.hass.areas?.[T(this.hass,e)||""]?.name||this.name(e)}tip(e){return M(this.hass.language||"de",e)}button(e,t,i,s=t){return c`<button type="button" data-help=${this.tip(e)} aria-description=${this.tip(e)}
      aria-label=${s} @click=${i}>${t}</button>`}helpButton(){return c`<button type="button" data-help-toggle data-help=${this.tip("help")}
      aria-description=${this.tip("help")} aria-pressed=${!!this.help?.enabled}
      @click=${e=>{this.help?.toggle(this.renderRoot,e.currentTarget),this.requestUpdate()}}>${this.t.help}</button>`}tooltip(){return c`<div class="tooltip" popover="manual" role="tooltip" hidden></div>`}controls(e){return this.targets?.[e]?.controls??[e]}legacy(e){return(this.targets?.[e]?.members??[]).filter(t=>this.rooms[t])}savedTargets(){if(!this.plan)return[];let e=new Set(this.ids.flatMap(t=>[t,...this.legacy(t)]));return Object.keys(this.rooms).filter(t=>!e.has(t)&&this.rooms[t].helper===this.active)}effectiveProfiles(){let e=new Set(this.ids.flatMap(t=>this.rooms[t]?this.legacy(t):[]));return Object.entries(this.rooms).filter(([t])=>!e.has(t))}format(e){return Pe(e,this.hass.language||"de")}reading(e,t){let i=this.controls(e).map(n=>this.hass.states[n]?.attributes[t]).filter(n=>typeof n=="number"&&Number.isFinite(n));if(!i.length)return"\u2014";let s=Math.min(...i),r=Math.max(...i);return this.format(s)+(s===r?"":"\u2013"+this.format(r))+" "+this.unit}ws(e,t={}){return this.hass.callWS({type:e,...t})}connectedCallback(){super.connectedCallback(),this.help??=new x(this.renderRoot),this.hass&&this.start()}disconnectedCallback(){super.disconnectedCallback(),this.generation++,this.unsubscribe?.(),this.unsubscribeTargets?.(),this.help?.hide(),clearInterval(this.timer),clearTimeout(this.dragTimer),this.finishDrag=void 0,this.loaded=!1}updated(){this.draft||this.renderRoot.querySelector("dialog")?.close(),this.hass&&!this.loaded&&this.isConnected&&this.start()}start(){if(this.loaded)return;this.loaded=!0;let e=++this.generation;this.refresh().catch(i=>this.fail(i));let t=()=>{!this.busy&&!this.draft&&this.isConnected&&this.refresh().catch(i=>this.fail(i))};this.hass.connection?.subscribeMessage(t,{type:"schedule/subscribe"}).then(i=>{e===this.generation?this.unsubscribe=i:i()}).catch(()=>{e===this.generation&&(this.timer=window.setInterval(t,3e4))}),this.hass.connection?.subscribeMessage(i=>{e===this.generation&&(this.targets=i,this.requestUpdate())},{type:"modern_schedule/subscribe_targets"}).then(i=>{e===this.generation?this.unsubscribeTargets=i:i()}).catch(()=>{})}fail(e){this.error=e?.message||String(e),this.requestUpdate()}async run(e){if(!this.busy){this.busy=!0,this.error="";try{await e(),this.draft=null,await this.refresh()}catch(t){this.fail(t)}finally{this.busy=!1}}}async refresh(){let[e,t,i,s]=await Promise.all([this.ws("schedule/list"),this.ws("modern_schedule/profiles"),this.ws("modern_schedule/settings"),this.ws("config/category_registry/list",{scope:"automation"})]);this.plans=e,this.rooms=t,this.entities=i.entities,this.targets=i.targets,this.presets=i.presets,this.pick(this.selector),this.categories=s,this.plan||(this.active=e[0]?.id||""),this.requestUpdate()}show(e,t={}){this.help?.hide(),this.error="",this.draft={kind:e,...structuredClone(t)},this.updateComplete.then(()=>{let i=this.renderRoot.querySelector("dialog");i&&!i.open&&i.showModal()})}field(e,t,i="text",s=!0){let r=this.draft;if(i==="number")return this.temperatureField(e,t);let n=this.tip(e==="value"?"value":"name");return c`<label
      >${t}<input
        type=${i}
        ?required=${s}
        data-help=${n}
        aria-description=${n}
        .value=${String(r[e]??"")}
        @input=${o=>{r[e]=o.target.value}}
    /></label>`}limits(e){let i=[...new Set(e.flatMap(n=>this.controls(n)))].map(n=>this.hass.states[n]?.attributes).filter(Boolean),s=i.map(n=>n.min_temp).filter(Number.isFinite),r=i.map(n=>n.max_temp).filter(Number.isFinite);return[s.length?Math.max(...s):-1/0,r.length?Math.min(...r):1/0]}temperatureField(e,t){let i=this.draft,s=i.kind==="assign"?[i.id]:i.kind==="block"?this.effectiveProfiles().filter(([,g])=>g.helper===i.plan.id).map(([g])=>g):[],[r,n]=this.limits(s),o;try{o=O(i[e])}catch{o=this.unit==="\xB0F"?70:21}let l=Number.isFinite(r)?r:Math.min(o,this.unit==="\xB0F"?40:5),h=Number.isFinite(n)?n:Math.max(o,this.unit==="\xB0F"?100:35),d=this.tip(e==="eco"||e==="comfort"?e:"temperature"),u=g=>{i[e]=g,this.requestUpdate()},m=t+" \xB7 "+(this.hass.language?.startsWith("en")?"Slider":"Regler");return c`<div class="temperature">
      <label>${t}
        <input type="text" inputmode="decimal" required data-help=${d} aria-description=${d}
          .value=${typeof i[e]=="number"?this.format(i[e]):String(i[e]??"")}
          @input=${g=>u(g.target.value)} />
      </label>
      <div class="temperature-controls">
        ${this.button("minus","\u2212",()=>u(oe(o,-1,l,h)),this.tip("minus"))}
        <input type="range" min=${l} max=${h} step=${.5} .value=${String(o)}
          aria-label=${m} aria-valuetext=${this.format(o)+" "+this.unit}
          data-help=${this.tip("slider")} aria-description=${this.tip("slider")}
          @input=${g=>u(g.target.valueAsNumber)} />
        ${this.button("plus","+",()=>u(oe(o,1,l,h)),this.tip("plus"))}
      </div>
    </div>`}select(e,t,i,s=""){let r=this.draft;return c`<label
      >${t}<select
        aria-label=${t}
        data-help=${this.tip(e)} aria-description=${this.tip(e)}
        .value=${String(r[e]??"")}
        @change=${n=>{r[e]=n.target.value,e==="priority_entity"&&(r.priority="",r.vacation_priority=""),this.requestUpdate()}}
      >
        ${s?L("",s,r[e]):p}${i.map(([n,o])=>L(n,o,String(r[e]??"")))}
      </select></label
    >`}pick(e){this.selector=e,this.pending=Object.keys(this.presets).filter(t=>e&&this.presets[t].selector===e)}get selects(){return Object.keys(this.hass.states).filter(e=>e.startsWith("input_select.")).sort()}options(e){let t=this.hass.states[e],i=t?.attributes.options;return t&&!["unknown","unavailable"].includes(t.state)&&Array.isArray(i)?i.filter(s=>typeof s=="string"):[]}async link(){let e=structuredClone(this.presets);for(let[t,i]of Object.entries(e))if(this.pending.includes(t)){if(!this.options(this.selector).includes(i.name)&&i.selector!==this.selector)throw Error("Option fehlt: "+i.name);i.selector=this.selector}else i.selector===this.selector&&delete i.selector;await this.ws("modern_schedule/settings",{presets:e,previous:this.presets})}profileView(){let e=this.selector,t=this.options(e),i=Object.entries(this.presets),s=[...new Set([...this.selects,...i.map(([,h])=>h.selector).filter(Boolean)])],r=i.filter(([,h])=>!t.includes(h.name)).map(([,h])=>h.name),n=t.filter(h=>!i.some(([,d])=>d.name===h)),o=Object.values(this.rooms).some(h=>h.priority_entity===e),l=i.filter(([,h])=>h.selector&&!this.options(h.selector).includes(h.name));return c`<div class="actions">
        ${this.button("addPreset","Profil anlegen",()=>this.show("preset",{name:"",temperature:this.unit==="\xB0F"?70:21}))}
        ${this.button("addPriority","Input Select +",()=>this.show("priority",{name:"Heizprofil",eid:this.hass.states[e]?e:"",value:""}))}
      </div>
      <section class="week links">
        <div class="title">
          <h2>Profile verknüpfen</h2>
          ${this.button("guide","Anleitung",()=>this.show("help"))}
        </div>
        <label
          >Input Select<select
            class="selector" data-help=${this.tip("selector")} aria-description=${this.tip("selector")}
            @change=${h=>this.pick(h.target.value)}
          >
            ${L("","Helfer ausw\xE4hlen",e)}${s.map(h=>L(h,(this.hass.states[h]?this.name(h):"Nicht verf\xFCgbar")+" \xB7 "+h,e))}
          </select></label
        >
        ${s.length?p:c`<p>Keine Input-Select-Helfer gefunden.</p>`}
        ${l.map(([,h])=>c`<p role="alert">Zuordnung prüfen · ${h.name} fehlt in ${h.selector} oder der Helfer ist nicht verfügbar.</p>`)}
        ${e?c`
                ${o?c`<p role="alert">Dieser Helfer steuert bereits eine Raumpriorität. Wähle einen anderen Helfer.</p>`:p}
                ${t.length?p:c`<p role="alert">Keine verfügbaren Optionen. Prüfe den Helfer in Home Assistant.</p>`}
                ${new Set(t).size!==t.length?c`<p role="alert">Doppelte Optionen im Helfer.</p>`:p}
                <div class="choices">
                  ${i.map(([h,d])=>{let u=t.includes(d.name),m=this.pending.includes(h);return c`<label class="check"
                      ><input
                        type="checkbox"
                        value=${h}
                        data-help=${this.tip("link")} aria-description=${this.tip("link")} .checked=${m}
                        ?disabled=${!m&&(o||!u)}
                        @change=${g=>this.pending=g.target.checked?[...this.pending,h]:this.pending.filter(v=>v!==h)}
                      />
                      <span
                        >${d.name}<small
                          >${u?d.selector&&d.selector!==e?"Wechsel von "+d.selector:this.format(d.temperature)+" "+this.unit:"Option fehlt"}</small
                        ></span
                      ></label
                    >`})}
                </div>
                <div role="status">
                  ${r.length?c`<p>Fehlende Optionen · ${r.join(", ")}. Groß- und Kleinschreibung beachten.</p>`:c`<p>Alle Profilnamen stimmen überein.</p>`}
                  ${n.length?c`<p>Optionen ohne Profil · ${n.join(", ")}</p>`:p}
                </div>
                <div class="actions">
                  ${this.button("clearLinks","Auswahl aufheben",()=>this.pending=[])}
                  <button
                    class="primary"
                    data-help=${this.tip("saveLinks")} aria-description=${this.tip("saveLinks")} @click=${()=>this.run(()=>this.link())}
                  >
                    Zuordnung speichern
                  </button>
                </div>
              `:c`<p>
                Wähle einen vorhandenen Helfer und markiere die passenden
                Profile.
              </p>`}
      </section>
      <h2>Temperaturprofile</h2>
      <div class="rooms">
        ${i.map(([h,d])=>c`<button data-help=${this.tip("editPreset")} aria-description=${this.tip("editPreset")} @click=${()=>this.show("preset",{key:h,...d})}>${d.name} · ${this.format(d.temperature)} ${this.unit}${d.selector?c`<small class="device-id">${d.selector}</small>`:p}</button>`)}
      </div>`}priority(e){return this.options(e).map(t=>[t,t])}status(e){let t=this.rooms[e],i=this.hass.states[this.entities[t?.helper||""]],s=i?.attributes||{};if(!t)return this.legacy(e).length?this.t.legacy:this.t.unassigned;if(!i||!["on","off"].includes(i.state))return this.t.missing;for(let r of["vacation","holiday"])if(this.hass.states[t[r]]?.state===(r==="holiday"&&t.holiday_inverted?"off":"on"))return this.presets[t[r+"_profile"]]?.name||this.t.missing;return i.state==="off"?"Eco":this.presets[s.ms_profile]?.name??(s.ms_temperature!=null?this.format(s.ms_temperature)+" "+this.unit:"Komfort")}dashboard(){let e=new Map;for(let t of this.ids){let i=T(this.hass,t)||"",s=e.get(i)||[];s.push(t),e.set(i,s)}return!e.size&&this.targets?c`<p>${this.t.noHeatingTargets}</p>`:c`<div class="rooms">
      ${[...e.entries()].filter(([t])=>t).map(([,t])=>t).map(t=>c`<article>
            <h3>${this.room(t[0])}</h3>
            ${this.button("target","\u2699",()=>this.assign(t.find(i=>this.rooms[i])||t[0]),"Einstellungen \xB7 "+this.room(t[0]))}
            ${(t.some(i=>this.rooms[i]||this.legacy(i).length)?t.filter(i=>this.rooms[i]||this.legacy(i).length):t.slice(0,1)).map(i=>{let s=this.rooms[i],r=this.targets?.[i]?.group,n=s?[]:this.legacy(i),o=[...new Set(n.map(m=>this.rooms[m].helper))],l=this.plans.find(m=>m.id===(s?.helper||(o.length===1?o[0]:void 0))),h=this.hass.states[this.entities[l?.id||""]]?.attributes.next_event,d=this.priority(s?.priority_entity),u=[...this.controls(i),s?.holiday,s?.vacation,s?.priority_entity].filter(m=>m&&(!this.hass.states[m]||["unknown","unavailable"].includes(this.hass.states[m].state)));return c`<div class="device">
                <button
                  class="summary"
                  type="button"
                  data-help=${this.tip("summary")} aria-description=${this.tip("summary")}
                  @click=${()=>{l?(this.active=l.id,this.mode="week"):this.assign(i)}}
                >
                  <small
                    >${r?this.t.group+" \xB7 ":""}${this.name(i)} · ${l?.name||this.t.assign}</small
                  ><strong
                    >${this.reading(i,"current_temperature")}</strong
                  >
                  ${u.length?c`<small>${this.t.missing} · ${u.join(", ")}</small>`:p}<span
                    >${this.status(i)}${n.length?" \xB7 "+n.length:""} ·
                    ${this.reading(i,"temperature")}</span
                  >
                  <small
                    >${this.t.next} ·
                    ${h?new Date(h).toLocaleString(this.hass.language,{weekday:"short",hour:"2-digit",minute:"2-digit",timeZone:this.hass.config.time_zone}):"\u2014"}</small
                  >
                </button>
                ${d.length?c`<label
                        >${this.t.priority}<select
                          data-help=${this.tip("priority")} aria-description=${this.tip("priority")}
                          @change=${m=>this.run(()=>this.configure(i,{...s,priority:m.target.value}))}
                        >
                          ${d.map(([m])=>L(m,m,s.priority))}
                        </select></label
                      >`:p}
                ${this.button(r?"group":"assign",this.t.assign,()=>this.assign(i))}
              </div>`})}
          </article>`)}
    </div>
    ${e.has("")?c`<details><summary>Geräte ohne Raum (${e.get("").length})</summary>
      ${e.get("").map(t=>c`<p>${this.name(t)} · ${t} ${this.button("assign",this.t.assign,()=>this.assign(t))}
      ${this.button("area","Raum w\xE4hlen",()=>this.show("area",{id:t,key:"",device:this.hass.entities?.[t]?.device_id}))}</p>`)}</details>`:p}`}choices(e){let t=T(this.hass,e);return t&&this.ids.includes(e)?this.ids.filter(i=>T(this.hass,i)===t&&(i===e||!this.rooms[i])):[e]}assign(e){let t=this.legacy(e).map(h=>this.rooms[h]),i=t.length&&t.every(h=>Me(h,t[0]))?t[0]:{},s=this.rooms[e]??i,[r,n]=this.limits([e]),o=h=>Math.min(n,Math.max(r,h)),l=this.hass.states[this.controls(e)[0]]?.attributes.temperature;this.show("assign",{id:e,oldId:e,helper:this.active,comfort:o(l??(this.unit==="\xB0F"?70:21)),eco:o(this.unit==="\xB0F"?64:18),category:"Modern-Schedule",...s})}async replaceThermostat(e,t){if(e.oldId===e.id||!e.oldId)return this.configure(e.id,t);let i=this.rooms[e.oldId];if(!i&&!this.rooms[e.id])return this.configure(e.id,t);if(!i||this.rooms[e.id])throw Error("Zuordnung ge\xE4ndert. Bitte neu laden.");await this.configure(e.oldId,null);try{await this.configure(e.id,t)}catch(s){throw await this.configure(e.oldId,i),s}}async configure(e,t){let i=this.rooms[e]||null,{automate:s}=await import("./native-TOYSXCS6.js");await this.ws("modern_schedule/configure",{climate:e,profile:t,previous:i});try{await s(this.hass,e,t,this.entities[t?.helper||""],this.room(e))}catch(r){throw await this.ws("modern_schedule/configure",{climate:e,profile:i,previous:t}),r}t?this.rooms[e]=t:delete this.rooms[e]}async fresh(e){let t=(await this.ws("schedule/list")).find(i=>i.id===e.id);if(!t||!Me(t,e))throw Error("Zeitplan wurde ge\xE4ndert. Bitte neu laden.");return t}async updatePlan(e,t){let{id:i,...s}=await this.fresh(e);await this.ws("schedule/update",{...s,...t,schedule_id:i})}async save(){let e=this.draft,t=e.plan;if(["new","copy","rename"].includes(e.kind)){let i=e.name.trim();if(!i)throw Error("Name fehlt");if(e.kind==="rename")return this.updatePlan(t,{name:i});let{id:s,...r}=e.kind==="copy"?await this.fresh(t):Xe();this.active=(await this.ws("schedule/create",{...r,name:i})).id,this.mode="week";return}if(e.kind==="remove"){if(await this.fresh(t),Object.values(await this.ws("modern_schedule/profiles")).some(i=>i.helper===t.id))throw Error("Zuerst die Ger\xE4tezuordnungen l\xF6sen.");await this.ws("schedule/delete",{schedule_id:t.id});return}if(e.kind==="days"){if(!e.targets.length)throw Error("Zieltage ausw\xE4hlen");return this.updatePlan(t,Object.fromEntries(e.targets.map(i=>[i,t[e.source]||[]])))}if(e.kind==="preset"){let i={...this.presets};if(e.remove){if((await this.ws("schedule/list")).some(s=>$.some(r=>s[r]?.some(n=>n.data?.ms_profile===e.key))))throw Error("Profil noch in Verwendung");delete i[e.key]}else{let s=e.name.trim();if(!s||Object.entries(i).some(([r,n])=>r!==e.key&&n.name===s))throw Error("Profilname fehlt oder ist bereits vorhanden.");if(e.selector&&s!==i[e.key].name&&!this.options(e.selector).includes(s))throw Error("Neue Option fehlt. Erg\xE4nze sie zuerst oder l\xF6se die Zuordnung.");i[e.key||crypto.randomUUID()]={...i[e.key],name:e.name.trim(),temperature:O(e.temperature)}}await this.ws("modern_schedule/settings",{presets:i,previous:this.presets}),this.mode="profiles";return}if(e.kind==="priority"){let i=e.value.trim();if(!i)throw Error("Option fehlt");if(this.options(e.eid).includes(i))throw Error("Diese Option ist bereits vorhanden.");if(!e.eid){await this.ws("input_select/create",{name:e.name.trim(),options:[i]});return}let s=await this.ws("config/entity_registry/get",{entity_id:e.eid}).catch(()=>null);if(!s)throw Error("Option in Home Assistant erg\xE4nzen. YAML-Helfer werden in YAML bearbeitet.");let r=(await this.ws("input_select/list")).find(l=>l.id===s.unique_id);if(!r)throw Error("Dieser Helfer wird in YAML verwaltet.");let{id:n,...o}=r;await this.ws("input_select/update",{...o,input_select_id:n,options:[...new Set([...r.options,i])]});return}if(e.kind==="area"){if(!e.key||!this.hass.areas[e.key])throw Error("Bitte einen Raum w\xE4hlen.");if(T(this.hass,e.id))throw Error("Das Ger\xE4t hat bereits einen Bereich.");let i=this.hass.entities?.[e.id]?.device_id;if(i!==e.device)throw Error("Ger\xE4t ge\xE4ndert. Bitte neu \xF6ffnen.");i?await this.ws("config/device_registry/update",{device_id:i,area_id:e.key}):await this.ws("config/entity_registry/update",{entity_id:e.id,area_id:e.key});return}if(e.kind==="assign"){if(e.id!==e.oldId&&!this.choices(e.oldId).includes(e.id))throw Error("Ger\xE4tezuordnung ge\xE4ndert. Bitte neu laden.");if(e.unlink)return this.configure(e.id,null);if(!e.helper){let s="Modern-Schedule "+e.id;e.helper=((await this.ws("schedule/list")).find(r=>r.name===s)||await this.ws("schedule/create",{name:s})).id,await this.refresh()}let i={helper:e.helper,comfort:O(e.comfort),eco:O(e.eco),category:e.category.trim()||"Modern-Schedule"};if(this.priority(e.priority_entity).length){if(Object.values(this.presets).some(s=>s.selector===e.priority_entity))throw Error("Dieser Helfer ist bereits mit Temperaturprofilen verkn\xFCpft.");i.priority_entity=e.priority_entity,i.priority=e.priority||this.priority(e.priority_entity)[0][0]}for(let s of["holiday","vacation"])if(e[s]&&this.hass.states[e[s]]){if(!this.presets[e[s+"_profile"]])throw Error("Temperaturprofil ausw\xE4hlen");i[s]=e[s],i[s+"_profile"]=e[s+"_profile"]}i.vacation&&i.priority_entity&&e.vacation_priority&&(i.vacation_priority=e.vacation_priority),i.holiday&&e.holiday_inverted&&(i.holiday_inverted=!0),await this.replaceThermostat(e,i),this.active=i.helper;return}if(e.kind==="legacy"){for(let i of this.legacy(e.id))await this.configure(i,null);return}if(e.kind==="block"){let i=t[e.day]||[],s={...i[e.index]?.data};if(delete s.ms_temperature,delete s.ms_profile,e.profile==="own"){let n=O(e.temperature),o=this.effectiveProfiles().filter(([,d])=>d.helper===t.id).map(([d])=>d),[l,h]=this.limits(o);if(n<l||n>h)throw Error("Temperatur au\xDFerhalb der Ger\xE4tegrenzen / Temperature outside target limits");s.ms_temperature=n}else e.profile&&(s.ms_profile=e.profile);this.sharedPriorities().length&&(e.priority?s.ms_priority=e.priority:delete s.ms_priority);let r={from:e.from,to:e.to,data:s};await this.updatePlan(t,{[e.day]:Ce(i,e.index,e.remove?null:r)})}}sharedPriorities(){let e=this.effectiveProfiles().filter(([,t])=>t.helper===this.active).map(([,t])=>this.priority(t.priority_entity)).filter(t=>t.length);return e[0]?.filter(([t])=>e.every(i=>i.some(([s])=>s===t)))||[]}edit(e,t,i){let s=this.plan,r=s[e]?.[t],n=r?.data||{};this.show("block",{plan:s,day:e,index:t,from:i?k(i[0])+":00":r?.from||"08:00:00",to:i?k(i[1])+":00":r?.to||"09:00:00",profile:n.ms_profile||(n.ms_temperature!=null?"own":""),temperature:n.ms_temperature??(this.unit==="\xB0F"?70:21),priority:n.ms_priority||""})}dialogBody(e){let t=this.t,i=Object.entries(this.presets).map(([n,o])=>[n,o.name+" \xB7 "+this.format(o.temperature)+" "+this.unit]),s=n=>Object.keys(this.hass.states).filter(o=>n.test(o)).map(o=>[o,this.name(o)+" \xB7 "+o]),r=$.map((n,o)=>[n,R[o]]);switch(e.kind){case"area":return c`<p>${this.name(e.id)}</p>
          ${this.select("key","Home-Assistant-Bereich",Object.entries(this.hass.areas||{}).map(([n,o])=>[n,o.name]),"Raum w\xE4hlen")}
          <p>
            ${e.device?"\xC4ndert den Bereich f\xFCr das Ger\xE4t und alle Entit\xE4ten ohne eigenen Bereich in Home Assistant.":"\xC4ndert die Bereichszuordnung dieser Entit\xE4t in Home Assistant."}
          </p>`;case"assign":return c`${this.select("id","Steuernder Thermostat",this.choices(e.oldId).map(n=>[n,this.name(n)+" \xB7 "+n]))}
        ${e.oldId!==e.id&&this.rooms[e.oldId]?c`<p>Speichern überträgt den Plan von ${this.name(e.oldId)} auf ${this.name(e.id)}.</p>`:p}
        ${this.rooms[e.id]&&this.choices(e.id).length>1?this.button("more","Weiteren Thermostat einrichten",()=>this.assign(this.choices(e.id).find(n=>n!==e.id))):p}
         ${this.select("helper",t.plan,this.plans.map(n=>[n.id,n.name]),"Neuen Helfer erstellen")}
          <div class="pair">
            ${this.field("comfort","Komfort \xB7 "+this.unit,"number")}${this.field("eco","Eco \xB7 "+this.unit,"number")}
          </div>
          ${s(/^input_select\./).length?this.select("priority_entity","Input Select",s(/^input_select\./),t.none):p}
          ${this.priority(e.priority_entity).length?this.select("priority",t.priority,this.priority(e.priority_entity),"Erste Option"):p}
          ${["holiday","vacation"].map(n=>{let o=s(n==="holiday"?/^binary_sensor\./:/^(input_boolean|binary_sensor)\./);return o.length?c`${this.select(n,n==="holiday"?t.holiday:t.vacation,o,t.none)}
                ${n==="holiday"&&e.holiday?c`<label class="check">
                  <input type="checkbox" .checked=${e.holiday_inverted===!0}
                    data-help=${this.tip("holiday_inverted")} aria-description=${this.tip("holiday_inverted")}
                    @change=${l=>e.holiday_inverted=l.target.checked} />
                  ${t.holidayInverted}</label>`:p}
                ${e[n]?this.select(n+"_profile","Profil",i,"Profil ausw\xE4hlen"):p}`:p})}
          ${e.vacation&&this.priority(e.priority_entity).length?this.select("vacation_priority",t.vacation+" \xB7 "+t.priority,this.priority(e.priority_entity),t.inherit):p}
          <label
            >Kategorie der Automation<input
              list="categories"
              data-help=${this.tip("category")} aria-description=${this.tip("category")}
              .value=${e.category}
              @input=${n=>e.category=n.target.value}
          /></label>
          <datalist id="categories">
            ${this.categories.map(n=>c`<option value=${n.name}></option>`)}
          </datalist>
          <p>${this.targets?.[e.id]?.group?t.wholeGroup:c`Speichern aktiviert den Plan für ${this.name(e.id)}.`}</p>
          ${this.rooms[e.id]?this.button("unlink","Zuordnung l\xF6sen",()=>{e.unlink=!0,this.run(()=>this.save())}):p}
          ${this.legacy(e.id).length?this.button("unlinkLegacy",t.unlinkLegacy,()=>this.show("legacy",{id:e.id})):p}`;case"block":{let n=l=>{let h=Array.from({length:97},(d,u)=>k(u*15)+":00");return h.includes(e[l])||h.push(e[l]),h.sort().filter(d=>l==="from"?d!=="24:00:00":d!=="00:00:00").map(d=>[d,d.slice(0,5)])},o=this.sharedPriorities();return c`<div class="pair">
            ${this.select("from","Von",n("from"))}${this.select("to","Bis",n("to"))}
          </div>
          ${this.select("profile","Temperaturprofil",[["own",t.own],...i],"Komfort \xB7 Raum")}
          ${e.profile==="own"?this.field("temperature",t.own+" \xB7 "+this.unit,"number"):p}
          ${o.length?this.select("priority",t.priority,o,t.inherit):p}
          ${e.index>=0?this.button("removeBlock",t.remove,()=>{e.remove=!0,this.run(()=>this.save())}):p}`}case"days":return c`${this.select("source","Kopieren von",r)}
          <div class="actions">
            ${this.button("all","Alle",()=>{e.targets=$.filter(n=>n!==e.source),this.requestUpdate()})}${this.button("weekend","Wochenende",()=>{e.targets=$.slice(5),this.requestUpdate()})}
          </div>
          ${$.map((n,o)=>c`<label class="check"><input type="checkbox" data-help=${this.tip("day")} aria-description=${this.tip("day")} .checked=${e.targets.includes(n)} @change=${l=>e.targets=l.target.checked?[...e.targets,n]:e.targets.filter(h=>h!==n)} />${R[o]}</label>`)}
          <p>Die gewählten Tage werden ersetzt.</p>`;case"help":return c`<p>
            Wähle unter Profile einen vorhandenen Helfer. Markiere ein oder
            mehrere Profile und speichere die Zuordnung. Entferne Häkchen und
            speichere erneut, um sie zu lösen.
          </p>
          <p>
            Bei einem ausdrücklich gewählten Zeit-, Feiertags- oder
            Urlaubsprofil setzt Modern-Schedule die gleichnamige Option.
            Raumwerte ändern den Helfer nicht. Die Raumpriorität braucht einen
            eigenen Helfer.
          </p>
          <pre>
input_select:
  heizprofil:
    name: Heizprofil
    options:
      - Komfort
      - Eco
      - Nacht
      - Urlaub</pre>
          <p>
            Jede Option muss exakt dem Profilnamen entsprechen. Groß- und
            Kleinschreibung beachten. Keine doppelten Einträge verwenden.
            Sonderzeichen vermeiden. Leerzeichen sind zulässig.
          </p>
          <p>
            Fehlt etwa „Urlaub“, lege das Profil an. Änderungen an YAML werden
            nach dem Neuladen von Home Assistant übernommen.
          </p>
          ${this.button("back",e.back?"Zur\xFCck zur Option":"Schlie\xDFen",()=>{this.draft=e.back||null})}`;case"priority":return c`${this.button("guide","Wie muss mein Input_Select aussehen?",()=>this.show("help",{back:e}))}${this.select("eid","Input Select",s(/^input_select\./),"Neuen Helfer erstellen")}${e.eid?p:this.field("name","Name")}${this.field("value","Neue Option")}`;case"preset":return c`${this.field("name","Name")}${this.field("temperature","Temperatur \xB7 "+this.unit,"number")}${e.key?this.button("removePreset",t.remove,()=>{e.remove=!0,this.run(()=>this.save())}):p}`;case"remove":return c`<p>
          „${e.plan.name}“ aus Home Assistant löschen? Dies entfernt alle
          Zeitblöcke.
        </p>`;case"legacy":return c`<p>${this.tip("unlinkLegacy")}</p>`;case"savedTargets":return c`<p>${t.savedTargetsInfo}</p><div class="actions">
          ${this.savedTargets().map(n=>this.button("assign",this.name(n)+" \xB7 "+n,()=>this.assign(n)))}
        </div>`;default:return this.field("name","Name")}}trackMinute(e,t){let i=e.getBoundingClientRect();return Math.max(0,Math.min(1440,Math.round((t-i.left)/i.width*96)*15))}trackClick(e,t){if(this.finishDrag){this.finishDrag();return}let i=e.currentTarget,s=e.target.closest(".block"),r=this.trackMinute(i,e.clientX);this.edit(t,s?Number(s.dataset.index):-1,s?void 0:he("new",0,0,r,r))}drag(e,t){if(e.button!==0)return;let i=e.currentTarget,s=e.target.closest(".block"),r=s?Number(s.dataset.index):-1,n=this.plan?.[t]?.[r],o=w=>this.trackMinute(i,w),l=o(e.clientX),h=n?f(n.from):l,d=n?f(n.to):l,u="new",m;if(s){let w=s.getBoundingClientRect(),le=Math.min(10,w.width/4);u=e.clientX-w.left<le?"start":w.right-e.clientX<le?"end":"move"}let g=document.createElement("span");g.className="ghost",i.onpointermove=w=>{!m&&Math.abs(w.clientX-e.clientX)<4||(m||i.setPointerCapture(e.pointerId),m=he(u,h,d,l,o(w.clientX)),i.append(g),g.style.left=m[0]/14.4+"%",g.style.width=(m[1]-m[0])/14.4+"%")};let v=()=>{g.remove(),i.onpointermove=i.onpointerup=i.onpointercancel=null};i.onpointercancel=v,i.onpointerup=()=>{v(),m&&(this.finishDrag=()=>{clearTimeout(this.dragTimer),this.finishDrag=void 0,this.edit(t,r,m)},this.dragTimer=window.setTimeout(this.finishDrag,350))}}week(){let e=this.plan;return e?c`<section class="week">
      <div class="title">
        <h2>${this.t.week} · ${e.name}</h2>
        ${this.button("days","Tage kopieren",()=>this.show("days",{source:$[0],targets:[],plan:e}))}
      </div>
      <div class="axis">
        ${[0,3,6,9,12,15,18,21,24].map(t=>c`<span>${t}</span>`)}
      </div>
      ${$.map((t,i)=>c`<div class="row">
            <span>${R[i].slice(0,2)}</span>
            <div
              class="track"
              @pointerdown=${s=>this.drag(s,t)}
              @click=${s=>this.trackClick(s,t)}
            >
              ${(e[t]||[]).map((s,r)=>{let n=f(s.from),o=f(s.to),l=s.data||{},h=(this.presets[l.ms_profile]?.name??(l.ms_temperature!=null?this.format(l.ms_temperature)+" "+this.unit:"Komfort"))+(l.ms_priority&&this.sharedPriorities().length?" \xB7 "+l.ms_priority:"");return c`<button
                  class="block"
                  type="button"
                  data-index=${r}
                  style=${"left:"+n/14.4+"%;width:"+(o-n)/14.4+"%"}
                  aria-label=${k(n)+"\u2013"+k(o)+" \xB7 "+h}
                  data-help=${k(n)+"\u2013"+k(o)+" \xB7 "+h+". "+this.tip("block")}
                  aria-description=${this.tip("block")}
                >
                  ${h}
                </button>`})}
            </div>
            ${this.button("addBlock","+",()=>this.edit(t,-1),R[i]+" \xB7 "+this.tip("addBlock"))}
          </div>`)}
      <p class="legend">${this.t.ecoLegend}</p>
    </section>`:c`<p>Bitte einen Zeitplan anlegen.</p>`}render(){if(!this.hass)return p;let e=this.t,t=this.plan,i=this.draft,s=this.ids.filter(n=>t&&(this.rooms[n]?.helper===t.id||!this.rooms[n]&&this.legacy(n).some(o=>this.rooms[o].helper===t.id))),r=i?{area:"Raum w\xE4hlen",assign:this.room(i.id||""),block:R[$.indexOf(i.day)],days:"Tage kopieren",preset:"Temperaturprofil",priority:"Option anlegen",help:"Wie muss mein Input_Select aussehen?",new:e.new,copy:e.copy,rename:e.rename,remove:e.remove,legacy:e.unlinkLegacy,savedTargets:e.savedTargets}[i.kind]:"";return c`<link
        rel="stylesheet"
        href=${new URL("./style.css?v=1.3.0",import.meta.url).href}
      />
      <ha-card
        ><main>
          <header>
            <span>Modern-Schedule</span
            ><div class="header-actions">${this.helpButton()}
              ${this.localName==="modern-schedule-panel"?this.button("menu","\u2630",()=>this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0})),this.tip("menu")):p}</div>
          </header>
          <fieldset class="shell" ?disabled=${this.busy}>
            <label
              >${e.plan}<select
                class="plans"
                data-help=${this.tip("plan")} aria-description=${this.tip("plan")}
                @change=${n=>{this.active=n.target.value,this.mode="week"}}
              >
                ${this.plans.map(n=>L(n.id,n.name,this.active))}
              </select></label
            >
            <div class="actions">
              ${this.button("new",e.new,()=>this.show("new",{name:""}))}${t?c`${this.button("copy",e.copy,()=>this.show("copy",{plan:t,name:t.name+" \xB7 Kopie"}))}${this.button("rename",e.rename,()=>this.show("rename",{plan:t,name:t.name}))}${this.button("removePlan",e.remove,()=>this.show("remove",{plan:t}))}`:p}${this.button("refresh","\u21BB",()=>this.run(async()=>{}),this.tip("refresh"))}
            </div>
            <p class="assigned">
              ${s.map(n=>(this.targets?.[n]?.group?e.group+" \xB7 ":"")+this.room(n)+" \xB7 "+n).join("  /  ")||"Keine Zuordnung"}
            </p>
            ${this.savedTargets().length?this.button("savedTargets",e.savedTargets,()=>this.show("savedTargets")):p}
            <nav>
              ${[["dashboard",e.rooms,"rooms"],["week",e.week,"week"],["profiles",e.profiles,"profiles"]].map(([n,o,l])=>c`<button
                    type="button"
                    aria-pressed=${this.mode===n}
                    data-help=${this.tip(l)} aria-description=${this.tip(l)}
                    class=${this.mode===n?"primary":""}
                    @click=${()=>this.mode=n}
                  >
                    ${o}
                  </button>`)}
            </nav>
            ${this.mode==="dashboard"?this.dashboard():this.mode==="week"?this.week():this.profileView()}
            ${!i&&this.error?c`<p role="alert">${this.error}</p>`:p}
          </fieldset>
          ${this.tooltip()}
          <dialog
            @cancel=${()=>this.draft=null}
            @close=${()=>{this.help?.hide(),this.draft=null}}
          >
            ${i?c`<form
                    @submit=${n=>{n.preventDefault(),this.run(()=>this.save())}}
                  >
                    <div class="title">
                      <h2>${r}</h2>
                      <div class="header-actions">${this.helpButton()}${this.button("cancel","\xD7",()=>this.draft=null,this.tip("cancel"))}</div>
                    </div>
                    ${this.dialogBody(i)}
                    <p role="alert">${this.error}</p>
                    ${["help","savedTargets"].includes(i.kind)?p:c`<footer>
                      <button class="primary" ?disabled=${this.busy}
                        data-help=${this.tip(i.kind==="remove"?"removePlan":i.kind==="legacy"?"unlinkLegacy":"save")}
                        aria-description=${this.tip(i.kind==="remove"?"removePlan":i.kind==="legacy"?"unlinkLegacy":"save")}>
                        ${i.kind==="remove"?e.remove:e.save}
                      </button>
                    </footer>`}
                    ${this.tooltip()}
                  </form>`:p}
          </dialog>
        </main></ha-card
      >`}};customElements.get("modern-schedule")||customElements.define("modern-schedule",V);customElements.get("modern-schedule-panel")||customElements.define("modern-schedule-panel",class extends V{});var Oe=window.customCards??=[];Oe.some(a=>a.type==="modern-schedule")||Oe.push({type:"modern-schedule",name:"Modern-Schedule",description:"Heizung \xB7 Wochenpl\xE4ne und Raumprofile",preview:!0});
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
