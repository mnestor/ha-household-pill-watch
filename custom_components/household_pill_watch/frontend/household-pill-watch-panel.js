/*! household_pill_watch frontend 0.18.0 */
var ht=Object.defineProperty;var ut=Object.getOwnPropertyDescriptor;var b=(a,s,e,t)=>{for(var i=t>1?void 0:t?ut(s,e):s,n=a.length-1,r;n>=0;n--)(r=a[n])&&(i=(t?r(s,e,i):r(i))||i);return t&&i&&ht(s,e,i),i};var se=globalThis,ie=se.ShadowRoot&&(se.ShadyCSS===void 0||se.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ce=Symbol(),Re=new WeakMap,j=class{constructor(s,e,t){if(this._$cssResult$=!0,t!==ce)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=e}get styleSheet(){let s=this.o,e=this.t;if(ie&&s===void 0){let t=e!==void 0&&e.length===1;t&&(s=Re.get(e)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),t&&Re.set(e,s))}return s}toString(){return this.cssText}},Pe=a=>new j(typeof a=="string"?a:a+"",void 0,ce),pe=(a,...s)=>{let e=a.length===1?a[0]:s.reduce((t,i,n)=>t+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+a[n+1],a[0]);return new j(e,a,ce)},De=(a,s)=>{if(ie)a.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of s){let t=document.createElement("style"),i=se.litNonce;i!==void 0&&t.setAttribute("nonce",i),t.textContent=e.cssText,a.appendChild(t)}},he=ie?a=>a:a=>a instanceof CSSStyleSheet?(s=>{let e="";for(let t of s.cssRules)e+=t.cssText;return Pe(e)})(a):a;var{is:mt,defineProperty:gt,getOwnPropertyDescriptor:yt,getOwnPropertyNames:ft,getOwnPropertySymbols:vt,getPrototypeOf:bt}=Object,ne=globalThis,Le=ne.trustedTypes,_t=Le?Le.emptyScript:"",$t=ne.reactiveElementPolyfillSupport,H=(a,s)=>a,G={toAttribute(a,s){switch(s){case Boolean:a=a?_t:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,s){let e=a;switch(s){case Boolean:e=a!==null;break;case Number:e=a===null?null:Number(a);break;case Object:case Array:try{e=JSON.parse(a)}catch{e=null}}return e}},ae=(a,s)=>!mt(a,s),Fe={attribute:!0,type:String,converter:G,reflect:!1,useDefault:!1,hasChanged:ae};Symbol.metadata??=Symbol("metadata"),ne.litPropertyMetadata??=new WeakMap;var x=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,e=Fe){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(s,e),!e.noAccessor){let t=Symbol(),i=this.getPropertyDescriptor(s,t,e);i!==void 0&&gt(this.prototype,s,i)}}static getPropertyDescriptor(s,e,t){let{get:i,set:n}=yt(this.prototype,s)??{get(){return this[e]},set(r){this[e]=r}};return{get:i,set(r){let d=i?.call(this);n?.call(this,r),this.requestUpdate(s,d,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??Fe}static _$Ei(){if(this.hasOwnProperty(H("elementProperties")))return;let s=bt(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(H("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(H("properties"))){let e=this.properties,t=[...ft(e),...vt(e)];for(let i of t)this.createProperty(i,e[i])}let s=this[Symbol.metadata];if(s!==null){let e=litPropertyMetadata.get(s);if(e!==void 0)for(let[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let i=this._$Eu(e,t);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let e=[];if(Array.isArray(s)){let t=new Set(s.flat(1/0).reverse());for(let i of t)e.unshift(he(i))}else s!==void 0&&e.push(he(s));return e}static _$Eu(s,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(s.set(t,this[t]),delete this[t]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return De(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,e,t){this._$AK(s,t)}_$ET(s,e){let t=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,t);if(i!==void 0&&t.reflect===!0){let n=(t.converter?.toAttribute!==void 0?t.converter:G).toAttribute(e,t.type);this._$Em=s,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(s,e){let t=this.constructor,i=t._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let n=t.getPropertyOptions(i),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:G;this._$Em=i;let d=r.fromAttribute(e,n.type);this[i]=d??this._$Ej?.get(i)??d,this._$Em=null}}requestUpdate(s,e,t,i=!1,n){if(s!==void 0){let r=this.constructor;if(i===!1&&(n=this[s]),t??=r.getPropertyOptions(s),!((t.hasChanged??ae)(n,e)||t.useDefault&&t.reflect&&n===this._$Ej?.get(s)&&!this.hasAttribute(r._$Eu(s,t))))return;this.C(s,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,e,{useDefault:t,reflect:i,wrapped:n},r){t&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,r??e??this[s]),n!==!0||r!==void 0)||(this._$AL.has(s)||(this.hasUpdated||t||(e=void 0),this._$AL.set(s,e)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[i,n]of t){let{wrapped:r}=n,d=this[i];r!==!0||this._$AL.has(i)||d===void 0||this.C(i,void 0,n,d)}}let s=!1,e=this._$AL;try{s=this.shouldUpdate(e),s?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw s=!1,this._$EM(),t}s&&this._$AE(e)}willUpdate(s){}_$AE(s){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(s){}firstUpdated(s){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[H("elementProperties")]=new Map,x[H("finalized")]=new Map,$t?.({ReactiveElement:x}),(ne.reactiveElementVersions??=[]).push("2.1.2");var be=globalThis,Oe=a=>a,re=be.trustedTypes,Ue=re?re.createPolicy("lit-html",{createHTML:a=>a}):void 0,Ge="$lit$",S=`lit$${Math.random().toFixed(9).slice(2)}$`,Ie="?"+S,wt=`<${Ie}>`,N=document,K=()=>N.createComment(""),W=a=>a===null||typeof a!="object"&&typeof a!="function",_e=Array.isArray,kt=a=>_e(a)||typeof a?.[Symbol.iterator]=="function",ue=`[ 	
\f\r]`,I=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Be=/-->/g,qe=/>/g,T=RegExp(`>|${ue}(?:([^\\s"'>=/]+)(${ue}*=${ue}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ze=/'/g,je=/"/g,Ke=/^(?:script|style|textarea|title)$/i,$e=a=>(s,...e)=>({_$litType$:a,strings:s,values:e}),l=$e(1),Ot=$e(2),Ut=$e(3),M=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),He=new WeakMap,C=N.createTreeWalker(N,129);function We(a,s){if(!_e(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ue!==void 0?Ue.createHTML(s):s}var xt=(a,s)=>{let e=a.length-1,t=[],i,n=s===2?"<svg>":s===3?"<math>":"",r=I;for(let d=0;d<e;d++){let o=a[d],h,u,c=-1,m=0;for(;m<o.length&&(r.lastIndex=m,u=r.exec(o),u!==null);)m=r.lastIndex,r===I?u[1]==="!--"?r=Be:u[1]!==void 0?r=qe:u[2]!==void 0?(Ke.test(u[2])&&(i=RegExp("</"+u[2],"g")),r=T):u[3]!==void 0&&(r=T):r===T?u[0]===">"?(r=i??I,c=-1):u[1]===void 0?c=-2:(c=r.lastIndex-u[2].length,h=u[1],r=u[3]===void 0?T:u[3]==='"'?je:ze):r===je||r===ze?r=T:r===Be||r===qe?r=I:(r=T,i=void 0);let g=r===T&&a[d+1].startsWith("/>")?" ":"";n+=r===I?o+wt:c>=0?(t.push(h),o.slice(0,c)+Ge+o.slice(c)+S+g):o+S+(c===-2?d:g)}return[We(a,n+(a[e]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),t]},V=class a{constructor({strings:s,_$litType$:e},t){let i;this.parts=[];let n=0,r=0,d=s.length-1,o=this.parts,[h,u]=xt(s,e);if(this.el=a.createElement(h,t),C.currentNode=this.el.content,e===2||e===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(i=C.nextNode())!==null&&o.length<d;){if(i.nodeType===1){if(i.hasAttributes())for(let c of i.getAttributeNames())if(c.endsWith(Ge)){let m=u[r++],g=i.getAttribute(c).split(S),v=/([.?@])?(.*)/.exec(m);o.push({type:1,index:n,name:v[2],strings:g,ctor:v[1]==="."?ge:v[1]==="?"?ye:v[1]==="@"?fe:U}),i.removeAttribute(c)}else c.startsWith(S)&&(o.push({type:6,index:n}),i.removeAttribute(c));if(Ke.test(i.tagName)){let c=i.textContent.split(S),m=c.length-1;if(m>0){i.textContent=re?re.emptyScript:"";for(let g=0;g<m;g++)i.append(c[g],K()),C.nextNode(),o.push({type:2,index:++n});i.append(c[m],K())}}}else if(i.nodeType===8)if(i.data===Ie)o.push({type:2,index:n});else{let c=-1;for(;(c=i.data.indexOf(S,c+1))!==-1;)o.push({type:7,index:n}),c+=S.length-1}n++}}static createElement(s,e){let t=N.createElement("template");return t.innerHTML=s,t}};function O(a,s,e=a,t){if(s===M)return s;let i=t!==void 0?e._$Co?.[t]:e._$Cl,n=W(s)?void 0:s._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(a),i._$AT(a,e,t)),t!==void 0?(e._$Co??=[])[t]=i:e._$Cl=i),i!==void 0&&(s=O(a,i._$AS(a,s.values),i,t)),s}var me=class{constructor(s,e){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:e},parts:t}=this._$AD,i=(s?.creationScope??N).importNode(e,!0);C.currentNode=i;let n=C.nextNode(),r=0,d=0,o=t[0];for(;o!==void 0;){if(r===o.index){let h;o.type===2?h=new Y(n,n.nextSibling,this,s):o.type===1?h=new o.ctor(n,o.name,o.strings,this,s):o.type===6&&(h=new ve(n,this,s)),this._$AV.push(h),o=t[++d]}r!==o?.index&&(n=C.nextNode(),r++)}return C.currentNode=N,i}p(s){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(s,t,e),e+=t.strings.length-2):t._$AI(s[e])),e++}},Y=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,e,t,i){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=s,this._$AB=e,this._$AM=t,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,e=this._$AM;return e!==void 0&&s?.nodeType===11&&(s=e.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,e=this){s=O(this,s,e),W(s)?s===p||s==null||s===""?(this._$AH!==p&&this._$AR(),this._$AH=p):s!==this._$AH&&s!==M&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):kt(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==p&&W(this._$AH)?this._$AA.nextSibling.data=s:this.T(N.createTextNode(s)),this._$AH=s}$(s){let{values:e,_$litType$:t}=s,i=typeof t=="number"?this._$AC(s):(t.el===void 0&&(t.el=V.createElement(We(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===i)this._$AH.p(e);else{let n=new me(i,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(s){let e=He.get(s.strings);return e===void 0&&He.set(s.strings,e=new V(s)),e}k(s){_e(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,i=0;for(let n of s)i===e.length?e.push(t=new a(this.O(K()),this.O(K()),this,this.options)):t=e[i],t._$AI(n),i++;i<e.length&&(this._$AR(t&&t._$AB.nextSibling,i),e.length=i)}_$AR(s=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);s!==this._$AB;){let t=Oe(s).nextSibling;Oe(s).remove(),s=t}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},U=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,e,t,i,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=s,this.name=e,this._$AM=i,this.options=n,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(s,e=this,t,i){let n=this.strings,r=!1;if(n===void 0)s=O(this,s,e,0),r=!W(s)||s!==this._$AH&&s!==M,r&&(this._$AH=s);else{let d=s,o,h;for(s=n[0],o=0;o<n.length-1;o++)h=O(this,d[t+o],e,o),h===M&&(h=this._$AH[o]),r||=!W(h)||h!==this._$AH[o],h===p?s=p:s!==p&&(s+=(h??"")+n[o+1]),this._$AH[o]=h}r&&!i&&this.j(s)}j(s){s===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},ge=class extends U{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===p?void 0:s}},ye=class extends U{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==p)}},fe=class extends U{constructor(s,e,t,i,n){super(s,e,t,i,n),this.type=5}_$AI(s,e=this){if((s=O(this,s,e,0)??p)===M)return;let t=this._$AH,i=s===p&&t!==p||s.capture!==t.capture||s.once!==t.once||s.passive!==t.passive,n=s!==p&&(t===p||i);i&&this.element.removeEventListener(this.name,this,t),n&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},ve=class{constructor(s,e,t){this.element=s,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(s){O(this,s)}};var St=be.litHtmlPolyfillSupport;St?.(V,Y),(be.litHtmlVersions??=[]).push("3.3.3");var Ve=(a,s,e)=>{let t=e?.renderBefore??s,i=t._$litPart$;if(i===void 0){let n=e?.renderBefore??null;t._$litPart$=i=new Y(s.insertBefore(K(),n),n,void 0,e??{})}return i._$AI(a),i};var we=globalThis,A=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=Ve(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return M}};A._$litElement$=!0,A.finalized=!0,we.litElementHydrateSupport?.({LitElement:A});var At=we.litElementPolyfillSupport;At?.({LitElement:A});(we.litElementVersions??=[]).push("4.2.2");var Et={attribute:!0,type:String,converter:G,reflect:!1,hasChanged:ae},Tt=(a=Et,s,e)=>{let{kind:t,metadata:i}=e,n=globalThis.litPropertyMetadata.get(i);if(n===void 0&&globalThis.litPropertyMetadata.set(i,n=new Map),t==="setter"&&((a=Object.create(a)).wrapped=!0),n.set(e.name,a),t==="accessor"){let{name:r}=e;return{set(d){let o=s.get.call(this);s.set.call(this,d),this.requestUpdate(r,o,a,!0,d)},init(d){return d!==void 0&&this.C(r,void 0,a,d),d}}}if(t==="setter"){let{name:r}=e;return function(d){let o=this[r];s.call(this,d),this.requestUpdate(r,o,a,!0,d)}}throw Error("Unsupported decorator location: "+t)};function B(a){return(s,e)=>typeof e=="object"?Tt(a,s,e):((t,i,n)=>{let r=i.hasOwnProperty(n);return i.constructor.createProperty(n,t),r?Object.getOwnPropertyDescriptor(i,n):void 0})(a,s,e)}function _(a){return B({...a,state:!0,attribute:!1})}var Ye=["mon","tue","wed","thu","fri","sat","sun"],Ct={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function R(a,s){let e=/T(\d{2}):(\d{2})/.exec(a||"");if(!e)return"";let t=Number(e[1]);return s==="24h"?`${e[1]}:${e[2]}`:`${(t+11)%12+1}:${e[2]} ${t<12?"AM":"PM"}`}function Q(a,s){let e=a.attributes||{};if(e.paused)return{key:"paused",label:"Paused"};if(a.state==="on")return{key:"given",label:"Given"};if(e.skipped_today)return{key:"skipped",label:"Skipped"};if(e.missed)return{key:"missed",label:"Missed"};let t=e.scheduled_at||e.due_at;return t&&Date.parse(t)<=s?{key:"due",label:"Due now"}:{key:"upcoming",label:"Upcoming"}}function Je(a){switch(a.schedule_type){case"interval":return Number(a.interval_days)===1?"Every day":`Every ${a.interval_days} days`;case"cycle":return`${a.cycle_on} days on, ${a.cycle_off} off`;case"monthly":return`Monthly on ${(a.month_days||[]).join(", ")}`;case"prn":return"As needed";case"relative":return`${a.relative_count} a day, ${a.relative_offset_hours} h apart`;default:{let s=a.days&&a.days.length?a.days:Ye;if(s.length===7)return"Every day";let e=new Set(s);return s.length===2&&e.has("sat")&&e.has("sun")?"Weekends":s.length===5&&!e.has("sat")&&!e.has("sun")?"Weekdays":Ye.filter(t=>e.has(t)).map(t=>Ct[t]).join(", ")}}}var Qe={weekdays:["days","anchor_date","end_date"],interval:["interval_days","anchor_date","end_date"],cycle:["cycle_on","cycle_off","anchor_date","end_date"],monthly:["month_days","anchor_date","end_date"],relative:["relative_count","relative_offset_hours","days","anchor_date","end_date"],prn:["min_interval_hours","max_per_day"]};function ke(a){return Qe[a||"weekdays"]||Qe.weekdays}function de(a){return a!=="prn"&&a!=="relative"}function Ze(a){let s=a.schedule_type||"weekdays",e={time:String(a.time||"").slice(0,5),meds:(Array.isArray(a.meds)?a.meds:[a.meds||""]).map(i=>String(i).trim()).filter(Boolean).join(", "),schedule_type:s};for(let i of ke(s)){let n=a[i];n==null||n===""||Array.isArray(n)&&!n.length||(e[i]=i==="month_days"?n.map(r=>Number(r)):n)}a.dose_units!==void 0&&a.dose_units!==null&&a.dose_units!==""&&(e.dose_units=Number(a.dose_units)),a.ask_units!==void 0&&(e.ask_units=!!a.ask_units),de(s)&&a.auto_mark!==void 0&&(e.auto_mark=!!a.auto_mark,e.auto_mark&&(e.ask_units=!1));let t=Se(a,P(e.meds));return t&&(e.amounts=t),e}function Xe(a){let s={...a};return Array.isArray(s.month_days)&&(s.month_days=s.month_days.map(String)),s.meds=P(String(a.meds||"")),delete s.amounts,Object.assign(s,xe(a.amounts)),s}var w="amount__";function xe(a){let s={};for(let[e,t]of Object.entries(a||{}))s[w+e]=Number(t);return s}function Se(a,s){let e={},t=!1;for(let i of s){let n=a[w+i];n==null||n===""||(t=!0,Number(n)>0&&(e[i]=Number(n)))}return t?e:void 0}function et(a,s,e){let t={...a};for(let i of s)(t[w+i]===void 0||t[w+i]===null)&&(t[w+i]=e(i));return t}var Ae=(a,s)=>(s||[]).find(e=>e.name.toLowerCase()===a.toLowerCase());function le(a,s){return!!Ae(a,s)}function q(a,s){let e=[],t=new Set;for(let i of P(a))for(let n of Ae(i,s)?.meds||[i])t.has(n.toLowerCase())||(t.add(n.toLowerCase()),e.push(n));return e}function tt(a,s){let e={};for(let[i,n]of Object.entries(a.amounts||{}))e[i.toLowerCase()]=Number(n);let t={};for(let i of P(String(a.meds||""))){let n=Ae(i,s);if(!n){e[i.toLowerCase()]!==void 0&&(t[i]=e[i.toLowerCase()]);continue}for(let r of n.meds){let d=Object.entries(n.amounts||{}).find(([h])=>h.toLowerCase()===r.toLowerCase()),o=e[r.toLowerCase()]??(d?Number(d[1]):void 0);o!==void 0&&(t[r]=o)}}return t}function J(a,s,e={}){let t=P(a).some(r=>le(r,s)),i=r=>Object.entries(e||{}).find(([d])=>d.toLowerCase()===r.toLowerCase())?.[1],n=q(a,s);return!t&&!n.some(r=>i(r)!==void 0&&Number(i(r))!==1)?"":n.map(r=>i(r)!==void 0&&Number(i(r))!==1?`${r} \xD7${i(r)}`:r).join(", ")}var Nt=["supply_units","supply_per_dose","supply_threshold","supply_refill_to"];function st(a){let s={supply_med:a.supply_med};for(let e of Nt)s[e]=Number(a[e]??0);s.supply_unit=String(a.supply_unit||"").trim(),s.supply_refill_add=!!a.supply_refill_add;for(let e of["supply_cost","supply_refills"])a[e]!==void 0&&a[e]!==null&&a[e]!==""&&(s[e]=Number(a[e]));return s}function P(a){return a.split(/\s*(?:,|&|\+|\s\/\s)\s*/).map(s=>s.trim()).filter(Boolean)}function Ee(a,s=[]){let e=new Set;for(let t of a||[])for(let i of q(String(t.meds||""),s))e.add(i);return[...e]}function Z(a,s,e=[]){let t=Ee(a,e),i=new Set(t),n=e.flatMap(d=>d.meds),r=[...(s||[]).map(d=>String(d.med_name||"").trim()),...n].filter(d=>d&&!i.has(d)&&!le(d,e));return[...t.map(d=>({name:d,scheduled:!0})),...[...new Set(r)].map(d=>({name:d,scheduled:!1}))]}function Te(a){return a.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function it(a,s){let e={};for(let t of a){let i=Q(t,s).key;e[i]=(e[i]||0)+1}return e}function Ce(a,s,e="en"){if(!a||s===null||s===void 0)return"";if(s===0)return"today";if(s===1)return"tomorrow";let t=new Date(`${a}T12:00:00`);return s<7?t.toLocaleDateString(e,{weekday:"long"}):t.toLocaleDateString(e,{weekday:"short",month:"short",day:"numeric"})}function nt(a,s,e="en"){let t=null;for(let i of a){let n=i?.attributes||{},r=n.next_due_in_days;if(r==null||n.schedule_type==="prn"||n.paused||n.relative&&Number(n.chain_position)>0||r===0&&Q(i,s).key!=="upcoming")continue;let d=r===0&&/T(\d{2}:\d{2})/.exec(n.scheduled_at||"")?.[1]||String(n.dose_time||"").slice(0,5);d&&(!t||r<t.days||r===t.days&&d<t.clock)&&(t={days:r,clock:d,label:`${Ce(n.next_due_date,r,e)}, ${R(`T${d}`,n.time_format)}`})}return t?t.label:""}var at=pe`
  :host {
    display: block;
    min-height: 100dvh;
    background: var(--primary-background-color);
    color: var(--primary-text-color);
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, sans-serif));
    font-size: 16px;
    line-height: 1.4;
    padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  }
  .toolbar { display: flex; align-items: center; gap: 8px; padding: 4px 16px 4px 4px; min-height: 56px;
    background: var(--app-header-background-color, var(--primary-color));
    color: var(--app-header-text-color, var(--text-primary-color, #fff)); }
  .toolbar h1 { margin: 0 0 0 8px; font-size: 20px; font-weight: 400; }
  .toolbar .link { color: inherit; font-size: 14px; }
  .spacer { flex: 1; }
  .content { padding: 16px; max-width: 760px; margin: 0 auto; }
  .card { background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px);
    box-shadow: var(--ha-card-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.2)); padding: 16px; margin-bottom: 16px;
    border: var(--ha-card-border-width, 0) solid var(--divider-color); }
  h2 { font-size: 20px; font-weight: 400; }
  h3 { margin: 0 0 4px; font-size: 16px; font-weight: 500; }
  section { margin-bottom: 24px; }
  .muted, .meta { color: var(--secondary-text-color); }
  .meta { font-size: 14px; }
  .name .meta { display: block; }

  /* Rows: what it is, then what you can do. Stacked on a phone. */
  .item { display: flex; flex-direction: column; gap: 12px; padding: 12px 0;
    border-top: 1px solid var(--divider-color); }
  .card > .item:first-child { border-top: 0; padding-top: 0; }
  .item-what { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 8px; align-items: start; }
  .item-what .time { font-weight: 500; grid-column: 1; grid-row: 1; }
  .item-what .chip { grid-column: 2; grid-row: 1; justify-self: end; }
  .item-what .name { grid-column: 1 / -1; overflow-wrap: anywhere; }
  .item-what .time:empty { display: none; }
  .item-what .time:empty ~ .name, .item-what .name:first-child { grid-column: 1; grid-row: 1; }
  .item-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .item-actions .grow { flex: 1; }
  .item-actions.add, .form-actions { margin-top: 16px; }
  .confirm { display: flex; flex-direction: column; gap: 12px; }
  .confirm.guard { margin-top: 16px; }
  .removal { margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--divider-color); }
  .editor { padding: 12px 0 16px; scroll-margin-top: 16px; }
  .editor h3:focus { outline: none; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0;
    flex-wrap: wrap; }
  .row .meta { display: block; }
  @media (min-width: 600px) {
    .item { flex-direction: row; align-items: center; }
    .item-what { flex: 1; grid-template-columns: 84px minmax(0, 1fr) auto; align-items: center; }
    .item-what .name { grid-column: 2; grid-row: 1; }
    .item-what .chip { grid-column: 3; }
    .item-what .time:empty ~ .name, .item-what .name:first-child { grid-column: 1 / span 2; }
    .item-actions .grow { flex: none; }
    .item > .confirm { flex: 1; }
  }

  /* Status chips: the label carries the meaning, the tint supports it. */
  .chips { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .chip { font-size: 14px; padding: 2px 12px; border-radius: 999px; white-space: nowrap;
    background: var(--secondary-background-color); }
  .chip.given { background: color-mix(in srgb, var(--success-color, #43a047) 25%, transparent); }
  .chip.due, .chip.nag { background: color-mix(in srgb, var(--warning-color, #ffa600) 30%, transparent); }
  .chip.missed { background: color-mix(in srgb, var(--error-color, #db4437) 25%, transparent); }
  .chip.upcoming, .chip.notice, .chip.travel { background: color-mix(in srgb, var(--info-color, #039be5) 20%, transparent); }

  /* Reminder state and errors. */
  .state-line { margin-bottom: 12px; font-size: 14px; color: var(--secondary-text-color); }
  .clock { margin: -4px 0 12px; }
  .strip { display: flex; flex-direction: column; gap: 12px; align-items: flex-start; padding: 12px 16px;
    margin-bottom: 16px; border-radius: 8px; }
  .strip.warn { border: 1px solid var(--warning-color, #ffa600);
    background: color-mix(in srgb, var(--warning-color, #ffa600) 30%, transparent); }
  .strip.danger { border: 1px solid var(--error-color, #db4437);
    background: color-mix(in srgb, var(--error-color, #db4437) 25%, transparent); }
  .error { margin-top: 12px; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--error-color, #db4437);
    background: color-mix(in srgb, var(--error-color, #db4437) 25%, transparent); }
  .empty { text-align: center; padding: 48px 16px; color: var(--secondary-text-color); }

  /* People and pets. */
  .list { padding: 0; overflow: hidden; }
  .patient-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; width: 100%; min-height: 64px;
    padding: 12px 16px; border: 0; border-radius: 0; border-top: 1px solid var(--divider-color);
    text-align: left; }
  .patient-row:first-child { border-top: 0; }
  .patient-row .avatar { font-size: 24px; width: 32px; text-align: center; }
  .patient-row .who { display: flex; flex-direction: column; flex: 1; min-width: 140px; }
  .patient-row .chevron { color: var(--secondary-text-color); font-size: 24px; }
  @media (max-width: 599px) {
    .patient-row .chips { order: 3; flex-basis: 100%; padding-left: 44px; }
  }

  /* Tabs scroll sideways; the fade says there are more. */
  .tabs { display: flex; gap: 4px; overflow-x: auto; margin-bottom: 16px; padding-right: 24px;
    border-bottom: 1px solid var(--divider-color); scrollbar-width: none;
    mask-image: linear-gradient(to right, #000 calc(100% - 24px), transparent); }
  .tab { flex: none; border: 0; border-bottom: 2px solid transparent; border-radius: 0; padding: 0 12px; }
  .tab[aria-selected="true"] { border-bottom-color: var(--primary-color); font-weight: 500; }

  /* Buttons: labels always in the text colour, so any theme stays readable. */
  button { font: inherit; font-size: 16px; min-height: 44px; padding: 0 16px; border-radius: 8px; cursor: pointer;
    color: var(--primary-text-color); background-color: transparent;
    border: 1px solid color-mix(in srgb, var(--primary-text-color) 50%, transparent); }
  button.primary { font-weight: 600; border: 2px solid var(--primary-color);
    background-color: color-mix(in srgb, var(--primary-color) 22%, transparent); }
  button.danger { border-color: var(--error-color, #db4437); }
  button.quiet { border-color: transparent; text-decoration: underline; padding: 0 8px; }
  button.icon { border: 0; color: inherit; font-size: 20px; min-width: 44px; padding: 0; }
  button:hover:not(:disabled) { background-image: linear-gradient(
    color-mix(in srgb, var(--primary-text-color) 6%, transparent),
    color-mix(in srgb, var(--primary-text-color) 6%, transparent)); }
  button:disabled { opacity: 0.5; cursor: default; }
  button:focus-visible, select:focus-visible, a:focus-visible { outline: 2px solid var(--primary-color);
    outline-offset: 2px; }
  a { color: inherit; }
  .checks { display: flex; flex-direction: column; }
  .check { display: flex; align-items: center; gap: 12px; min-height: 44px; cursor: pointer; }
  .check input { width: 24px; height: 24px; margin: 0; accent-color: var(--primary-color); }
  .field { display: flex; flex-direction: column; gap: 4px; }
  .field input { min-height: 44px; padding: 0 12px; border-radius: 8px; font: inherit; font-size: 16px;
    max-width: 160px; border: 1px solid color-mix(in srgb, var(--primary-text-color) 50%, transparent);
    background: var(--card-background-color); color: var(--primary-text-color); }
  .field input:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  select { min-height: 44px; padding: 0 8px; border-radius: 8px; font: inherit; font-size: 16px;
    border: 1px solid color-mix(in srgb, var(--primary-text-color) 50%, transparent);
    background: var(--card-background-color); color: var(--primary-text-color); }
`;var rt={time:"Time",meds:"Medications",med_name:"Medication name",name:"Group name",schedule_type:"Repeats",days:"Days",interval_days:"Every N days",cycle_on:"Days on",cycle_off:"Days off",month_days:"Days of the month",relative_count:"Doses per day",relative_offset_hours:"Hours between doses",min_interval_hours:"At least this many hours apart (0 = no limit)",max_per_day:"At most this many a day (0 = no limit)",anchor_date:"Start date",end_date:"End date",ask_units:"Ask for the amount each time",auto_mark:"Mark it by itself at its time, with no reminder",supply_med:"Medication",supply_units:"On hand now",supply_per_dose:"Used per dose, when a dose or group doesn't say",supply_threshold:"Warn when at or below",supply_refill_to:"A full supply is",supply_unit:"Counted in (tablets, ml...)",supply_refill_add:"A refill adds a full supply to what is left",supply_cost:"Cost per unit",supply_refills:"Refills left on the prescription",full_name:"Full name",strength:"Strength",brand:"Brand",prescribed_for:"Prescribed for",dosage:"Dosage instructions",prescriber:"Prescribing doctor",as_needed:"Take as needed (no schedule)",as_needed_amount:"How many each time",delivery:"Reminders",critical:"Break through silent mode",hide_names:"Hide medication names in reminders",watch_device:"Apple Watch (optional)",alert_zones:"Reminder places",travel_miles:'Ask "Are you travelling?" beyond (miles)',nag_interval:"Remind again every (minutes)",nag_minutes:"Mark as missed after (minutes)",caretakers:"Caretakers",travels_with:"Travels with",patient_type:"This is a",notify:"Send reminders to",pause_switches:"Pause switch for each dose",streak:"Streak counter",voice_assistants:"Voice assistants can mark",voice_as_needed:"Also let them log as-needed medications",time_format:"Time format",reset_time:"New day starts at"},ot={name:'Like "Morning pills". A dose uses the group by this name, so it cannot be changed later.',ask_units:"For a dose whose amount varies. You enter the amount when you mark it.",auto_mark:"For a dose that is never missed, to keep its count. At its time it is marked and taken off the supply. Nothing is sent, so nobody is told if it was not taken.",as_needed:'No reminders. It gets a "Log a dose" button on Today, for when one is taken.',supply_cost:"0 means don't track cost.",supply_refills:"Counts down by one each refill. 0 means don't track.",critical:"The phone sounds even when muted or on Do Not Disturb.",hide_names:'For a lock screen others can read. A reminder says "Time for your 8:00 AM dose", not what is in it.',watch_device:"Only for sending reminders to a watch as well. Leave empty for phone only.",alert_zones:"Leave empty to use Home.",travel_miles:"Further than this from the last reminder place, the reminder asks whether to remind you where you are.",nag_interval:"While a dose is due and unmarked.",nag_minutes:"A dose not marked this long after its time is recorded as Missed, and its reminders stop.",caretakers:"Choose as many as you need.",travels_with:"While Whereabouts is Travelling, doses follow this person's time zone.",patient_type:'Pets say "Given" instead of "Taken" and get a Pet care tab.',notify:"The Home Assistant notify service that receives the reminders, usually the phone's.",pause_switches:"Pauses one dose until you resume it. A paused dose sends no reminders and is not counted missed.",streak:"Counts days in a row with every dose marked.",voice_assistants:`With only groups, the assistant hears "Evening pills", never a medication's name.`,voice_as_needed:"Each one is known to the assistant by the medication's name.",reset_time:"Doses go back to not marked at this time. Keep it between the last dose of one day and the first of the next."},dt={phone:"Phone",watch:"Watch",both:"Phone and watch"},lt={nag:"Reminder",notice:"Away notice",travel:"Travelling?",missed:"Missed",clear:"Cleared"},D=a=>a.map(([s,e])=>({value:s,label:e})),Ne=D([["mon","Mon"],["tue","Tue"],["wed","Wed"],["thu","Thu"],["fri","Fri"],["sat","Sat"],["sun","Sun"]]),ct=D([["person","Person"],["dog","Dog"],["cat","Cat"],["bird","Bird"],["rabbit","Rabbit"],["other","Other pet"]]),f=(a,s,e=1)=>({number:{min:a,max:s,step:e,mode:"box"}}),X=a=>JSON.stringify(a??null),L=a=>(s,e)=>String(a(s)).localeCompare(String(a(e)),void 0,{sensitivity:"base"}),F=a=>[...a].sort(L(s=>s));var ee="household_pill_watch",Mt=[{name:"delivery",required:!0,selector:{select:{mode:"list",options:D([["live","On: send reminders to the phone"],["shadow","Test mode: log reminders, send nothing"],["off","Off: no reminders"]])}}},{name:"critical",selector:{boolean:{}}},{name:"hide_names",selector:{boolean:{}}}],Me="/config/integrations/integration/household_pill_watch",y=class extends A{constructor(){super(...arguments);this.narrow=!1;this.patients=null;this.detail=null;this.tab="today";this.editing=null;this.form={};this.alertsForm={};this.petForm={};this.setupForm={};this.error="";this.loadFailed=!1;this.busy=!1;this.acting="";this.confirming="";this.refillAmount=0;this.tookAnyway=[];this.leaving=null;this._loaded=!1;this._linked=!1;this._formBase="";this.usualAmount=e=>{let t=(this.detail.supplies||[]).find(i=>i.supply_med===e);return t&&Number(t.supply_per_dose)||1};this.closeQuestion=()=>{this.confirming=""};this.cancelEdit=()=>{this.editing=null,this.error="",this.confirming=""};this.fieldLabel=e=>String(e.name).startsWith(w)?`${String(e.name).slice(w.length)}: how many each time`:rt[e.name]||e.name;this.fieldHelper=e=>ot[e.name]||"";this._schemas=new Map}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this.requestUpdate(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer)}willUpdate(){this.hass&&!this._loaded&&(this._loaded=!0,this.loadPatients())}shouldUpdate(e){let t=e.get("hass");if(e.size!==1||!t||this.formOnScreen())return!0;let i=this.hass;return t.user!==i.user||t.config!==i.config||t.language!==i.language?!0:this.shownEntities().some(n=>t.states?.[n]!==i.states?.[n])}shownEntities(){let e=[],t=i=>{typeof i=="string"?e.push(i):i&&typeof i=="object"&&Object.values(i).forEach(t)};return t(this.detail?this.detail.entities:(this.patients||[]).map(i=>i.entities)),e}updated(e){if((e.has("confirming")&&this.confirming||e.has("leaving")&&this.leaving)&&this.shadowRoot?.querySelector("[data-safe]")?.focus(),e.has("editing")&&this.editing){let t=this.shadowRoot?.querySelector(".editor"),i=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;t?.scrollIntoView?.({behavior:i?"auto":"smooth",block:"start"}),t?.querySelector("h3")?.focus({preventScroll:!0})}e.has("tab")&&this.shadowRoot?.querySelector(".tab[aria-selected='true']")?.scrollIntoView?.({block:"nearest",inline:"nearest"})}get single(){return this.patients?.length===1}get isPet(){return(this.detail?.patient_type||"person")!=="person"}get choosesCaretakers(){return!!this.hass.user?.is_admin}word(e=this.detail?.patient_type){return(e||"person")==="person"?"taken":"given"}chipLabel(e,t){return e.key==="given"?this.word()==="taken"?"Taken":"Given":e.key==="upcoming"&&t?.attributes?.schedule_type==="prn"?"As needed":e.label}ws(e,t={}){return this.hass.callWS({type:`${ee}/${e}`,...t})}async loadPatients(){this.loadFailed=!1,this.error="";let e;try{e=await this.ws("patients")}catch(i){this.patients=null,this.loadFailed=!0,this.error=i?.message||"No reply from Home Assistant";return}if(this.patients=e,this.detail)return;let t=this.single?e[0]:void 0;if(!t&&!this._linked){let i=new URLSearchParams(window.location.search).get("entry");t=e.find(n=>n.entry_id===i)}this._linked=!0,t&&await this.openPatient(t.entry_id)}async openPatient(e){this.cancelEdit(),this.tab="today",this.acting=e;try{await this.reloadDetail(e)}catch(t){let i=(this.patients||[]).find(r=>r.entry_id===e)?.patient||"this entry",n=t?.message||String(t);this.single?(this.loadFailed=!0,this.error=`Couldn't open ${i}: ${n}`):this.error=`Couldn't open ${i}: ${n}. Tap to try again.`}finally{this.acting=""}}async reloadDetail(e=this.detail?.entry_id){this.detail=await this.ws("patient",{entry_id:e}),this.resetForms()}alertsBase(){let e=this.detail,t={...e.settings,nag_minutes:e.reminder?.nag_minutes,nag_interval:e.reminder?.nag_interval};return delete t.caretakers,delete t.travels_with,t}petBase(){let e=this.detail.settings;return{caretakers:e.caretakers||[],travels_with:e.travels_with||""}}resetForms(){let e=this.detail;this.alertsForm=this.alertsBase(),this.petForm=this.petBase(),this.setupForm={...e.setup||{}}}back(){this.detail=null,this.cancelEdit(),this.loadPatients()}toast(e){this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}async run(e,t){this.busy=!0,this.error="";try{return await e(),t&&this.toast(t),!0}catch(i){return this.error=i?.message||String(i),!1}finally{this.busy=!1}}differs(e,t){let i=n=>n==null||n===""||Array.isArray(n)&&!n.length?null:n;return Object.keys(e).some(n=>X(i(e[n]))!==X(i(t?.[n])))}dirty(){return this.detail?this.editing?X(this.form)!==this._formBase:this.tab==="alerts"?this.differs(this.alertsForm,this.alertsBase()):this.tab==="pet"?this.choosesCaretakers&&this.differs(this.petForm,this.petBase()):this.tab==="setup"?this.differs(this.setupForm,this.detail.setup):!1:!1}subject(){return this.editing?`this ${this.editing.kind}`:this.tab==="alerts"?"the alert settings":this.tab==="pet"?this.isPet?"pet care":"the caretakers":"setup"}leave(e){if(this.dirty()){this.leaving=e;return}this.editing=null,e()}async saveCurrent(){let e={dose:this.saveDose,supply:this.saveSupply,medication:this.saveMedication,group:this.saveGroup};return this.editing?e[this.editing.kind].call(this):this.tab==="alerts"?this.saveAlerts():this.tab==="pet"?this.savePetCare():this.saveSetup()}async guardSave(){let e=this.leaving;await this.saveCurrent()&&(this.leaving=null,e?.())}guardDiscard(){let e=this.leaving;this.leaving=null,this.editing=null,this.error="",this.resetForms(),e?.()}showTab(e){e!==this.tab&&this.leave(()=>{this.tab=e,this.error="",this.confirming=""})}st(e){return e?this.hass?.states?.[e]:void 0}asNeeded(e){return(e?.dose_switches||[]).map(t=>this.st(t)).filter(t=>t&&t.attributes.medications!==void 0&&t.attributes.schedule_type==="prn")}todayDoses(e){return(e?.dose_switches||[]).map(t=>this.st(t)).filter(t=>t&&t.attributes.medications!==void 0).filter(t=>t.attributes.scheduled_today&&t.attributes.schedule_type!=="prn").sort((t,i)=>String(t.attributes.scheduled_at||t.attributes.due_at||t.attributes.dose_time).localeCompare(String(i.attributes.scheduled_at||i.attributes.due_at||i.attributes.dose_time)))}async act(e,t,i,n,r={}){this.acting||(this.acting=i,await this.run(()=>this.hass.callService(e,t,{entity_id:i,...r}),n),this.acting="")}async remindHere(){let e="";await this.run(async()=>{e=(await this.call("place/add"))?.place?.name||"this spot"},""),e&&this.toast(`Saved "${e}". Reminders now reach you here.`)}open(e,t){this.error="",this.confirming="",this.editing=e,this.form=t,this._formBase=X(t)}ownMeds(e){return(Array.isArray(e.meds)?e.meds:[]).filter(t=>!le(t,this.detail.groups))}withAmounts(e,t){return et(e,t,this.usualAmount)}editDose(e){let t=e===null?{time:"08:00",meds:[],schedule_type:"weekdays",days:Ne.map(i=>i.value),ask_units:!1}:Xe(this.detail.doses[e]);this.open({kind:"dose",key:e},this.withAmounts(t,this.ownMeds(t)))}editGroup(e){let t=(this.detail.groups||[]).find(n=>n.name===e),i=t?{meds:[...t.meds],...xe(t.amounts)}:{name:"",meds:[]};this.open({kind:"group",key:e},this.withAmounts(i,i.meds))}call(e,t={}){return this.ws(e,{entry_id:this.detail.entry_id,...t})}async commit(e,t,i,n){let r=await this.run(async()=>{await n?.(),await this.call(e,t)},i);return r&&(this.editing=null,await this.reloadDetail()),r}saveGroup(){let e=this.form.meds||[],t={name:this.editing?.key??String(this.form.name||"").trim(),meds:e,amounts:Se(this.form,e)||{}};return this.commit("group/save",{group:t},"Group saved")}deleteGroup(e){return this.commit("group/remove",{name:e},`${e} deleted`)}saveDose(){let e=this.editing?.key,t={dose:Ze(this.form)};return e!=null&&(t.index=e),this.commit("dose/save",t,"Dose saved")}deleteDose(e){return this.commit("dose/remove",{index:e},"Dose deleted")}supplyLive(e){return this.st(this.detail.entities?.supplies?.[Te(e)])}editSupply(e){let t=(this.detail.supplies||[]).find(n=>n.supply_med===e),i=t?this.supplyLive(t.supply_med):void 0;this.open({kind:"supply",key:e},t?{supply_cost:0,supply_refills:0,...t,...i?{supply_units:Number(i.state)}:{}}:{supply_med:"",supply_units:30,supply_per_dose:1,supply_threshold:7,supply_refill_to:30,supply_cost:0,supply_refills:0})}saveSupply(){let e=st(this.form),t=this.detail.entities?.supplies?.[Te(String(e.supply_med||""))],i=this.st(t),n=this.editing?.key&&i&&Number(i.state)!==e.supply_units;return this.commit("supply/save",{supply:e},"Supply saved",n?()=>this.hass.callService("number","set_value",{entity_id:t,value:e.supply_units}):void 0)}deleteSupply(e){return this.commit("supply/remove",{med:e},`Stopped tracking ${e}`)}asNeededEntry(e){return(this.detail.doses||[]).find(t=>t.schedule_type==="prn"&&String(t.meds||"").trim().toLowerCase()===String(e||"").trim().toLowerCase())}editMedication(e){let t=(this.detail.medications||[]).find(n=>n.med_name===e),i=this.asNeededEntry(e);this.open({kind:"medication",key:e},{...t||{},med_name:e??"",as_needed:!!i,as_needed_amount:Number(Object.values(i?.amounts||{})[0])||this.usualAmount(e||""),min_interval_hours:Number(i?.min_interval_hours)||0,max_per_day:Number(i?.max_per_day)||0})}saveMedication(){let{as_needed:e,as_needed_amount:t,min_interval_hours:i,max_per_day:n,...r}=this.form,d={...r,med_name:String(this.form.med_name||"").trim(),as_needed:{on:!!e,amount:Number(t)||1,min_interval_hours:Number(i)||0,max_per_day:Number(n)||0}},o=this.editing?.key,h=o&&o!==d.med_name?{rename_from:o}:{};return this.commit("medication/save",{medication:d,...h},"Medication saved")}deleteMedication(e,t=!1){return this.commit("medication/remove",{name:e,keep_details:t},t?`${e} stopped`:`${e} deleted`)}saveAlerts(){let e=this.alertsForm,t={delivery:e.delivery,critical:!!e.critical,hide_names:!!e.hide_names,travel_miles:Number(e.travel_miles),alert_zones:e.alert_zones&&e.alert_zones.length?e.alert_zones:["zone.home"]};e.watch_device!==void 0&&(t.watch_device=e.watch_device||null);let i={nag_minutes:Number(e.nag_minutes),nag_interval:Number(e.nag_interval)};return this.commit("alerts/save",{settings:t,reminder:i},"Alert settings saved")}savePetCare(){let e={caretakers:this.petForm.caretakers||[],travels_with:this.petForm.travels_with||null};return this.commit("settings/update",{settings:e},this.isPet?"Pet care saved":"Caretakers saved")}saveSetup(){let e=this.setupForm,t={...e,notify:String(e.notify||"").trim(),reset_time:String(e.reset_time||"00:01").slice(0,5)};return this.commit("setup/save",{setup:t},"Setup saved")}render(){if(!this.hass)return p;let e=this.detail&&!this.single;return l`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        ${e?l`<button class="icon" data-action="back" title="All people and pets" aria-label="All people and pets"
              @click=${()=>this.leave(()=>this.back())}>←</button>`:p}
        <h1>${this.detail?this.detail.patient:"Pill Watch"}</h1>
        <span class="spacer"></span>
        ${this.hass.user?.is_admin?l`<a class="link" href=${Me}>Add a person or pet</a>`:p}
      </div>
      <div class="content">
        ${this.error&&!this.loadFailed&&!this.formOnScreen()?l`<div class="strip danger" role="alert">${this.error}</div>`:p}
        ${this.loadFailed||!this.detail?this.renderOverview():this.renderPatient()}
      </div>
    `}formOnScreen(){return!!this.detail&&(this.editing!==null||this.tab==="alerts"||this.tab==="setup"||this.tab==="pet"&&this.choosesCaretakers)}inlineError(){return this.error?l`<div class="error" role="alert">${this.error}</div>`:p}ask(e,t,i,n,r=!1){return this.question(e,l`<div>${e}</div>
      <div class="item-actions">
        <button class=${r?"danger":"primary"} data-action="confirm" ?disabled=${this.busy}
          @click=${async()=>{this.closeQuestion(),await n()}}>${t}</button>
        <button data-safe data-action="keep" @click=${this.closeQuestion}>${i}</button>
      </div>`)}question(e,t){return l`<div class="confirm" role="group" aria-label=${e}
      @keydown=${i=>{i.key==="Escape"&&this.closeQuestion()}}>${t}</div>`}formFooter(e,t,i){return this.leaving?l`${this.inlineError()}
        <div class="confirm guard" role="group" aria-label="Unsaved changes"
            @keydown=${n=>{n.key==="Escape"&&(this.leaving=null)}}>
          <div>You changed ${this.subject()} and haven't saved it.</div>
          <div class="item-actions">
            <button class="primary" data-action="guard-save" ?disabled=${this.busy}
              @click=${()=>this.guardSave()}>Save changes</button>
            <button data-action="guard-discard" @click=${()=>this.guardDiscard()}>Discard changes</button>
            <button class="quiet" data-safe data-action="guard-keep"
              @click=${()=>{this.leaving=null}}>Keep editing</button>
          </div>
        </div>`:l`${this.inlineError()}
      <div class="item-actions form-actions">
        <button class="primary" data-action="save" ?disabled=${this.busy} @click=${t}>${e}</button>
        ${i?l`<button class="quiet" data-action="cancel" @click=${i}>Cancel</button>`:p}
      </div>`}isEditing(e,t){return this.editing?.kind===e&&(t===void 0||this.editing.key===t)}keep(e){let t=JSON.stringify(e),i=this._schemas.get(t);return i||(this._schemas.size>60&&this._schemas.clear(),this._schemas.set(t,i=e)),i}haForm(e,t,i){return l`<ha-form .hass=${this.hass} .data=${t} .schema=${this.keep(e)}
      .computeLabel=${this.fieldLabel} .computeHelper=${this.fieldHelper}
      @value-changed=${n=>i({...n.detail.value})}></ha-form>`}renderOverview(){if(this.loadFailed)return l`<div class="empty" role="alert">
        <h2>Couldn't load Pill Watch</h2>
        <p>${this.error}</p>
        <button class="primary" data-action="retry" @click=${()=>this.loadPatients()}>Try again</button>
      </div>`;if(this.patients===null||this.single&&!this.detail){let i=this.single?this.patients?.[0]?.patient:"Pill Watch";return l`<div class="empty">Loading ${i}…</div>`}if(!this.patients.length)return l`<div class="empty">
        <h2>No one to manage yet</h2>
        <p>Add a person or pet in <a href=${Me}>Settings → Devices &amp; services</a>.
          A person you are linked to, or a pet you care for, then shows up here.</p>
      </div>`;let e=Date.now(),t={person:"\u{1F9D1}",dog:"\u{1F415}",cat:"\u{1F408}",bird:"\u{1F426}",rabbit:"\u{1F407}",other:"\u{1F43E}"};return l`<div class="card list">
      ${this.patients.map(i=>{let n=this.todayDoses(i.entities),r=it(n,e),d=this.st(i.entities?.alerts)?.state,o=this.st(i.entities?.local_time),h=nt((i.entities?.dose_switches||[]).map(c=>this.st(c)),e,this.hass.language),u={given:this.word(i.patient_type)};return l`<button class="patient-row" ?disabled=${this.acting===i.entry_id}
            @click=${()=>this.openPatient(i.entry_id)}>
          <span class="avatar" aria-hidden="true">${t[i.patient_type]||t.other}</span>
          <span class="who">
            <span class="name">${i.patient}</span>
            <span class="meta">${i.patient_type==="person"?"Person":i.patient_type}${o?l` · ${o.state}`:p}${h?l` · next: ${h}`:p}</span>
          </span>
          <span class="chips">
            ${["missed","due","upcoming","given","skipped"].map(c=>r[c]?l`<span class="chip ${c}">${r[c]} ${u[c]||c}</span>`:p)}
            ${n.length?p:l`<span class="meta">No doses today</span>`}
            ${d==="off"?l`<span class="chip missed">Reminders off</span>`:p}
            ${d==="shadow"?l`<span class="chip due">Test mode</span>`:p}
          </span>
          <span class="chevron" aria-hidden="true">›</span>
        </button>`})}
    </div>`}tabs(){let e=[["today","Today"],["schedule","Schedule"],["supplies","Supplies"],["medications","Medications"],["alerts","Alerts"]];return this.detail.person||e.push(["pet",this.isPet?"Pet care":"Caretakers"]),this.hass.user?.is_admin&&e.push(["setup","Setup"]),e}tabKey(e){let t=this.tabs().map(([n])=>n),i=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;i&&(e.preventDefault(),this.showTab(t[(t.indexOf(this.tab)+i+t.length)%t.length]),this.updateComplete.then(()=>this.shadowRoot?.querySelector(".tab[aria-selected='true']")?.focus()))}renderPatient(){return l`
      <div class="tabs" role="tablist" aria-label="Sections" @keydown=${e=>this.tabKey(e)}>
        ${this.tabs().map(([e,t])=>l`<button class="tab" role="tab" id="tab-${e}"
          aria-selected=${this.tab===e?"true":"false"} aria-controls="tabpanel"
          tabindex=${this.tab===e?0:-1} data-tab=${e}
          @click=${()=>this.showTab(e)}>${t}</button>`)}
      </div>
      <div id="tabpanel" role="tabpanel" aria-labelledby="tab-${this.tab}">
        ${this.tab==="today"?this.renderToday():p}
        ${this.tab==="schedule"?this.renderSchedule():p}
        ${this.tab==="supplies"?this.renderSupplies():p}
        ${this.tab==="medications"?this.renderMedications():p}
        ${this.tab==="alerts"?this.renderAlerts():p}
        ${this.tab==="pet"?this.renderPet():p}
        ${this.tab==="setup"?this.renderSetup():p}
      </div>
    `}renderReminderState(){let e=this.detail.entities||{},t=this.st(e.alerts),i=t?.attributes||{},n=this.detail.patient,r=c=>l`<button data-action="open-alerts" @click=${()=>this.showTab("alerts")}>${c}</button>`,d=this.st(e.local_time),o=this.st(e.time_zone),u=d&&o&&o.state!==this.hass.config?.time_zone?l`<div class="meta clock">${n}'s time: ${R(`T${d.state}`,this.detail.setup?.time_format)}
          (${String(o.state).split("/").pop().replace(/_/g," ")})</div>`:p;if(t?.state==="live"){let c=i.closest_zone||"home",m=i.travelling?`Travelling, ${i.miles_from_last_zone??"?"} mi from ${c}`:i.in_zone?`At ${c}`:`Away from ${c}: reminders start again there`;return l`<div class="state-line" role="status">Reminders are on · ${m}</div>${u}`}return t?.state==="shadow"?l`<div class="strip warn" role="status">
        <div><strong>! Reminders are in test mode.</strong> Pill Watch logs each reminder but sends nothing
          to any phone.</div>${r("Turn reminders on")}</div>${u}`:t?.state==="off"?l`<div class="strip danger" role="alert">
        <div><strong>! Reminders are off.</strong> Nobody is reminded about ${n}'s doses.</div>
        ${r("Turn reminders on")}</div>${u}`:l`<div class="strip warn" role="status">
      <div><strong>! Can't tell if reminders are on.</strong></div>${r("Check alerts")}</div>${u}`}askSkip(e,t,i){let n=this.word(),r=this.closeQuestion,d=this.tookAnyway.filter(u=>t.includes(u)),o=(u,c)=>{this.tookAnyway=c?[...this.tookAnyway,u]:this.tookAnyway.filter(m=>m!==u)},h=async()=>{let u=this.tookAnyway.filter(m=>t.includes(m)),c=t.filter(m=>!u.includes(m));return r(),!u.length||!c.length?u.length?this.act("switch","turn_on",e,`Marked ${n}: ${i}`):this.act(ee,"skip_today",e,`Skipped for today: ${i}`):this.act(ee,"mark_given",e,`Marked ${n}: ${u.join(", ")}. Skipped: ${c.join(", ")}`,{skipped:c})};return this.question("Skip this dose",l`<div>Skip this dose today? Tick any you did take.</div>
      <div class="checks">
        ${t.map(u=>l`<label class="check"><input type="checkbox"
          .checked=${d.includes(u)}
          @change=${c=>o(u,c.target.checked)}><span>${u}</span></label>`)}
      </div>
      <div class="item-actions">
        <button class=${d.length?"primary":""} data-action="confirm" ?disabled=${this.busy} @click=${h}>
          ${d.length?d.length===t.length?`Mark all ${n}`:`Mark ${d.length} ${n}, skip the rest`:"Skip the whole dose"}</button>
        <button data-safe data-action="keep" @click=${r}>Keep dose</button>
      </div>`)}renderDose(e,t){let i=this.detail.entities||{},n=Q(e,t),r=e.attributes.schedule_type==="prn",d=e.attributes.scheduled_at||e.attributes.due_at,o=r?"":d?R(d,e.attributes.time_format):e.attributes.dose_time,h=e.attributes.medications,u=o?`${h} (${o})`:h,c=this.word(),m=e.entity_id,g=this.acting===m,v=i.pause_switches?.[m],$=n.key==="due"||n.key==="missed",E=J(String(h||""),this.detail.groups,e.attributes.amounts),k=p,te=F(q(String(h||""),this.detail.groups)),z=e.attributes.skipped||[];return this.confirming===`skip:${m}`?k=te.length>1?this.askSkip(m,te,u):this.ask("Skip this dose today? No more reminders for it today.","Skip dose","Keep dose",()=>this.act(ee,"skip_today",m,`Skipped for today: ${u}`)):n.key==="given"?k=l`<div class="item-actions"><button class="quiet" data-action="undo" ?disabled=${g}
        aria-label="Undo ${c}: ${u}"
        @click=${()=>this.act("switch","turn_off",m,`Marked not ${c}: ${u}`)}>Undo</button></div>`:n.key==="skipped"?k=l`<div class="item-actions"><button class="quiet" data-action="unskip" ?disabled=${g}
        aria-label="Undo skip: ${u}"
        @click=${()=>this.act(ee,"unskip_today",m,`Skip undone: ${u}`)}>Undo skip</button></div>`:n.key==="paused"?v&&this.st(v)?.state==="on"&&(k=l`<div class="item-actions"><button data-action="resume" ?disabled=${this.acting===v}
          aria-label="Resume: ${u}"
          @click=${()=>this.act("switch","turn_off",v,`Resumed: ${u}`)}>Resume</button></div>`):k=l`<div class="item-actions">
        <button class=${$?"primary grow":"grow"} data-action="taken" ?disabled=${g}
          aria-label="Mark ${c}: ${u}"
          @click=${()=>this.act("switch","turn_on",m,`Marked ${c}: ${u}`)}>Mark ${c}</button>
        ${r?p:l`<button data-action="skip" ?disabled=${g} aria-label="Skip today: ${u}"
          @click=${()=>{this.tookAnyway=[],this.confirming=`skip:${m}`}}>Skip today</button>`}
      </div>`,l`<div class="item">
      <div class="item-what">
        <span class="time">${o}</span>
        <span class="chip ${n.key}">${this.chipLabel(n,e)}</span>
        <span class="name">${h}${E?l`<span class="meta">${E}</span>`:p}
          ${n.key==="given"&&z.length?l`<span class="meta">Not ${c}: ${F(z).join(", ")}</span>`:p}
          ${e.attributes.auto_mark&&n.key==="upcoming"?l`<span class="meta" data-auto>Marks itself at ${o}, no reminder</span>`:p}</span>
      </div>
      ${k}
    </div>`}renderAsNeeded(){let e=this.detail.entities||{},t=this.asNeeded(e);if(!t.length)return p;let i=this.detail.setup?.time_format||"12h";return l`<div class="card" data-card="as-needed">
      <h3>As needed</h3>
      ${t.map(n=>{let r=n.entity_id,d=String(n.attributes.medications||""),o=e.as_needed?.[r]||{},h=J(d,this.detail.groups,n.attributes.amounts),u=Number(this.st(o.doses_today)?.state)||0,c=R(this.st(o.last_taken)?.state,i),m=q(d,this.detail.groups),g=m.length===1?this.supplyLive(m[0]):void 0,v=g?` ${Number(g.state)} on hand.`:"",$=this.st(o.guard)?.state==="on",E=()=>o.log?this.act("button","press",o.log,`Logged: ${d}`):this.act("switch","turn_on",r,`Logged: ${d}`);return l`<div class="item">
          <div class="item-what">
            <span class="name">${d}${h?l`<span class="meta">${h}</span>`:p}
              <span class="meta">${u?`${u} today${c?` \xB7 last ${c}`:""}`:"None today"}</span></span>
            ${$?l`<span class="chip missed">Limit reached</span>`:p}
          </div>
          ${this.confirming===`log:${r}`?this.ask(`Log a dose of ${d} now?${v}`,"Log dose","Cancel",E):l`<div class="item-actions"><button class="grow" data-action="log" aria-label="Log a dose: ${d}"
                ?disabled=${this.acting===(o.log||r)}
                @click=${()=>{this.confirming=`log:${r}`}}>Log a dose</button></div>`}
        </div>`})}
    </div>`}renderToday(){let e=this.detail.entities||{},t=Date.now(),i=this.todayDoses(e),n=this.st(e.alerts)?.attributes||{},r=this.st(e.skip_next),d=this.detail.setup?.time_format||"12h";return l`
      ${this.renderReminderState()}
      <div class="card">
        ${i.length?i.map(o=>this.renderDose(o,t)):(this.detail.doses||[]).length?l`<div class="muted">No doses today.</div>`:l`<div class="muted">No doses set up yet.</div>
                <div class="item-actions add"><button class="primary" data-action="first-dose"
                  @click=${()=>this.leave(()=>{this.tab="schedule",this.editDose(null)})}>Set up a dose</button></div>`}
      </div>
      ${this.renderAsNeeded()}
      <div class="card">
        <h3>Controls</h3>
        ${r?l`<div class="row"><span>Skip the next dose${r.attributes.target_dose_time?` (${r.attributes.target_dose_time})`:""}</span>
              <button data-action="skip-next" ?disabled=${this.acting===e.skip_next}
                @click=${()=>this.act("switch","toggle",e.skip_next,r.state==="on"?"The next dose is back on":"The next dose will be skipped")}>
                ${r.state==="on"?"Don't skip it":"Skip next"}</button></div>`:p}
        ${e.remind_me_here?l`<div class="row"><span>Away from home? Get reminders at this spot.</span>
              <button data-action="remind-here" ?disabled=${this.busy}
                @click=${()=>this.remindHere()}>Remind me here</button></div>`:p}
        ${(n.places||[]).length?l`<div class="meta" style="margin-top: 8px">
          Reminding at ${n.places.map(o=>o.name).join(", ")}.
          <a href="#" @click=${o=>{o.preventDefault(),this.leave(()=>{this.tab="alerts"})}}>Manage</a></div>`:p}
      </div>
      <div class="card">
        <h3>Recent reminders</h3>
        ${(n.recent||[]).length?(n.recent||[]).map(o=>l`<div class="row">
              <span class="meta">${R(o.time,d)} · ${this.st(o.dose)?.attributes?.medications||o.dose}</span>
              <span class="chip ${o.kind}">${lt[o.kind]||o.kind}${o.in_zone?"":" (away)"}</span></div>`):l`<div class="muted">No reminders yet.</div>`}
      </div>
    `}entitySelect(e,t,i,n={}){let r=d=>n[d]||d.charAt(0).toUpperCase()+d.slice(1);return l`<select aria-label=${i} ?disabled=${this.acting===t} @change=${d=>this.act("select","select_option",t,`${i}: ${r(d.target.value)}`,{option:d.target.value})}>
      ${(e.attributes.options||[]).map(d=>l`<option value=${d} ?selected=${d===e.state}>${r(d)}</option>`)}
    </select>`}doseSchema(){let e={days:{name:"days",selector:{select:{multiple:!0,mode:"list",options:Ne}}},interval_days:{name:"interval_days",selector:f(1,365)},cycle_on:{name:"cycle_on",selector:f(1,365)},cycle_off:{name:"cycle_off",selector:f(0,365)},month_days:{name:"month_days",selector:{select:{multiple:!0,mode:"dropdown",options:Array.from({length:31},(t,i)=>String(i+1))}}},relative_count:{name:"relative_count",selector:f(2,12)},relative_offset_hours:{name:"relative_offset_hours",selector:f(.5,24,.5)},min_interval_hours:{name:"min_interval_hours",selector:f(0,48,.5)},max_per_day:{name:"max_per_day",selector:f(0,24)},anchor_date:{name:"anchor_date",selector:{date:{}}},end_date:{name:"end_date",selector:{date:{}}}};return[{name:"time",required:!0,selector:{time:{}}},{name:"meds",required:!0,selector:{select:{multiple:!0,custom_value:!0,mode:"dropdown",options:this.medOptions()}}},...this.ownMeds(this.form).map(t=>({name:w+t,selector:f(.25,99,.25)})),{name:"schedule_type",required:!0,selector:{select:{mode:"dropdown",options:D([["weekdays","On days of the week"],["interval","Every N days"],["cycle","On/off cycle"],["monthly","Monthly"],["relative","Several a day, timed from the last"],...this.form.schedule_type==="prn"?[["prn","As needed"]]:[]])}}},...ke(this.form.schedule_type).map(t=>e[t]),...this.form.schedule_type==="relative"||this.form.auto_mark?[]:[{name:"ask_units",selector:{boolean:{}}}],...de(this.form.schedule_type)?[{name:"auto_mark",selector:{boolean:{}}}]:[]]}medOptions(){let e=this.detail,t=e.groups||[],i=F(Z(e.doses,e.medications,t).map(n=>n.name));return t.length?[...[...t].sort(L(n=>n.name)).map(n=>({value:n.name,label:`${n.name} (group: ${n.meds.join(", ")})`})),...i.map(n=>({value:n,label:n}))]:i}editor(e,t,i,n,r=p,d=p){return l`<div class="editor"><h3 tabindex="-1">${e}</h3>${t}${d}
      ${this.formFooter(i,n,this.cancelEdit)}${r}</div>`}addButton(e,t,i="add",n=!0){return l`<div class="item-actions add"><button class=${n?"primary":""} data-action=${i}
      @click=${()=>this.leave(t)}>${e}</button></div>`}editButton(e,t,i="edit"){return l`<div class="item-actions"><button data-action=${i} aria-label=${e}
      @click=${()=>this.leave(t)}>Edit</button></div>`}removal(e,t,i,n,r,d){return this.leaving?p:l`<div class="removal">
      ${this.confirming===e?this.ask(i,n,r,d,!0):l`<button class="danger" data-action="remove" @click=${()=>{this.confirming=e}}>${t}</button>`}
    </div>`}nextDue(e,t){let i=this.detail.entities?.by_dose||{},n=this.st(i[e.id]??i[`${e.id}_r0`]);if(!n)return p;let r=n.attributes,d=Ce(r.next_due_date,r.next_due_in_days,this.hass.language),o=Q(n,Date.now()).key,h=r.paused?"Paused":d?r.next_due_in_days>0||o==="upcoming"?`Next: ${d}, ${t}`:o==="missed"?"Missed today":"Due now":"Not due again";return l`<span class="meta" data-next>${h}</span>`}renderSchedule(){let e=this.detail,t=this.isEditing("dose",null),i=()=>this.haForm(this.doseSchema(),this.form,n=>this.form=this.withAmounts(n,this.ownMeds(n)));return l`<div class="card">
      ${(e.doses||[]).length?e.doses.map((n,r)=>({dose:n,i:r})).sort((n,r)=>String(n.dose.time).localeCompare(String(r.dose.time))||L(d=>d.dose.meds)(n,r)).map(({dose:n,i:r})=>{if(this.asNeededEntry(n.meds)===n)return p;let d=this.isEditing("dose",r),o=n.schedule_type==="prn"?"":R(`T${n.time}`,e.setup?.time_format),h=J(String(n.meds||""),e.groups,tt(n,e.groups));return l`<div class="item">
              <div class="item-what">
                <span class="time">${o}</span>
                <span class="name">${n.meds}
                  ${h?l`<span class="meta">${h}</span>`:p}
                  <span class="meta">${Je(n)}${n.end_date?` until ${n.end_date}`:""}</span>
                  ${n.auto_mark&&de(n.schedule_type)?l`<span class="meta" data-auto>Marks itself, no reminder</span>`:p}
                  ${this.nextDue(n,o)}</span>
              </div>
              ${d?p:this.editButton(`Edit: ${n.meds}${o?`, ${o}`:""}`,()=>this.editDose(r))}
            </div>
            ${d?this.editor("Edit dose",i(),"Save dose",()=>this.saveDose(),this.removal("delete-dose","Delete this dose",`Delete the ${o||"as-needed"} dose (${n.meds})? Its reminders stop.`,"Delete dose","Keep dose",()=>this.deleteDose(r))):p}`}):l`<div class="muted">No doses yet.</div>`}
      <div class="meta">For something taken only when needed, turn on "Take as needed" on the medication.</div>
      ${t?this.editor("Add a dose",i(),"Save dose",()=>this.saveDose()):this.addButton("Add a dose",()=>this.editDose(null))}
    </div>`}askRefill(e,t,i){let n=e.supply_med,r=Number(this.refillAmount)||0,d=e.supply_refill_add?t+r:r,o=this.closeQuestion;return this.question(`Refill ${n}`,l`<label class="field">How many did you get?
        <input type="number" inputmode="decimal" min="0.25" step="0.25" .value=${String(this.refillAmount)}
          @input=${h=>{this.refillAmount=Number(h.target.value)}}></label>
      <div class="meta">${e.supply_refill_add?"Added to what is left. ":""}The count goes
        from ${t} to ${d}${i}.</div>
      <div class="item-actions">
        <button class="primary" data-action="confirm" ?disabled=${this.busy||r<=0}
          @click=${async()=>{let h=Number(this.refillAmount)||0,u=e.supply_refill_add?t+h:h;o(),!(h<=0)&&await this.run(()=>this.call("supply/refill",{med:n,amount:h}),`${n} refilled: ${u}${i} on hand`)}}>Refill</button>
        <button data-safe data-action="keep" @click=${o}>Cancel</button>
      </div>`)}renderSupplies(){let e=this.detail,t=e.entities||{},i=Z(e.doses,e.medications,e.groups).map(c=>c.name),n=new Set(Ee(e.doses,e.groups)),r=new Set((e.supplies||[]).map(c=>c.supply_med)),d=F(i.filter(c=>!r.has(c))),o=this.isEditing("supply",null),h=[{name:"supply_med",required:!0,selector:{select:{mode:"dropdown",options:this.editing?.key?[this.editing.key]:d}}},{name:"supply_units",required:!0,selector:f(0,1e4)},{name:"supply_per_dose",required:!0,selector:f(0,99,.25)},{name:"supply_threshold",required:!0,selector:f(0,1e4)},{name:"supply_refill_to",required:!0,selector:f(0,1e4)},{name:"supply_unit",selector:{text:{}}},{name:"supply_refill_add",selector:{boolean:{}}},{name:"supply_cost",selector:f(0,1e5,.01)},{name:"supply_refills",selector:f(0,99)}],u=()=>this.haForm(h,this.form,c=>this.form=c);return l`<div class="card">
      ${(e.supplies||[]).length?[...e.supplies].sort(L(c=>c.supply_med)).map(c=>{let m=c.supply_med,g=this.supplyLive(m),v=Number(g?g.state:c.supply_units),$=v<=Number(c.supply_threshold),E=c.supply_unit?` ${c.supply_unit}`:"",k=this.isEditing("supply",m),te=this.confirming===`refill:${m}`,z=[g?.attributes?.last_refill&&`Refilled ${g.attributes.last_refill}`,g?.attributes?.est_runout_date&&`runs out about ${g.attributes.est_runout_date}`].filter(Boolean).join(" \xB7 ");return l`<div class="item">
              <div class="item-what">
                <span class="name">${m}
                  <span class="meta">${v}${E} on hand · warn at ${c.supply_threshold}</span>
                  ${z?l`<span class="meta">${z}</span>`:p}
                  ${n.has(m)?p:l`<span class="meta">Not on a dose yet, so nothing counts it down.</span>`}</span>
                ${$?l`<span class="chip missed">Low</span>`:p}
              </div>
              ${k?p:te?this.askRefill(c,v,E):l`<div class="item-actions">
                    <button class=${$?"primary grow":"grow"} data-action="refill" aria-label="Refill: ${m}"
                      @click=${()=>{this.refillAmount=Number(c.supply_refill_to)||0,this.confirming=`refill:${m}`}}>Refill</button>
                    <button data-action="edit" aria-label="Edit supply: ${m}"
                      @click=${()=>this.leave(()=>this.editSupply(m))}>Edit</button>
                  </div>`}
            </div>
            ${k?this.editor("Edit supply",u(),"Save supply",()=>this.saveSupply(),this.removal("remove-supply","Stop tracking this supply",`Stop tracking the supply of ${m}?`,"Stop tracking","Keep",()=>this.deleteSupply(m))):p}`}):l`<div class="muted">No supplies tracked yet.${i.length?"":" Add a medication first: a supply belongs to a medication."}</div>`}
      ${o?this.editor("Track a supply",u(),"Save supply",()=>this.saveSupply()):d.length?this.addButton("Track a supply",()=>this.editSupply(null)):p}
    </div>`}renderMedications(){let e=this.detail,t=new Map((e.medications||[]).map(c=>[c.med_name,c])),i=Z(e.doses,e.medications,e.groups).sort(L(c=>c.name)),n=["full_name","strength","brand","prescribed_for","dosage"],r=this.isEditing("medication",null),d=[...new Set((e.medications||[]).map(c=>String(c.prescriber||"").trim()).filter(Boolean))],o=[{name:"med_name",required:!0,selector:{text:{}}},...n.map(c=>({name:c,selector:{text:{}}})),{name:"prescriber",selector:d.length?{select:{mode:"dropdown",custom_value:!0,options:d}}:{text:{}}},{name:"as_needed",selector:{boolean:{}}},...this.form.as_needed?[{name:"as_needed_amount",selector:f(.25,99,.25)},{name:"min_interval_hours",selector:f(0,48,.5)},{name:"max_per_day",selector:f(0,24)}]:[]],h=()=>this.haForm(o,this.form,c=>this.form=c),u=this.editing?.kind==="medication"&&this.editing.key!==null&&String(this.form.med_name||"").trim()!==this.editing.key;return l`${this.renderGroups()}<div class="card" data-card="medications">
      <h3>Medications</h3>
      ${i.map(({name:c,scheduled:m})=>{let g=t.get(c)||{},v=[g.full_name,g.strength,g.brand,g.prescribed_for&&`for ${g.prescribed_for}`,g.dosage,g.prescriber&&`prescribed by ${g.prescriber}`].filter(Boolean).join(" \xB7 "),$=this.isEditing("medication",c);return l`<div class="item">
          <div class="item-what">
            <span class="name">${c}<span class="meta">${v||"No details yet"}</span></span>
            ${this.asNeededEntry(c)?l`<span class="chip">As needed</span>`:p}
            ${m?p:l`<span class="chip">${g.stopped?`Stopped ${g.stopped}`:"Not scheduled"}</span>`}
          </div>
          ${$?p:this.editButton(`Edit: ${c}`,()=>this.editMedication(c))}
        </div>
        ${$?this.editor("Details",h(),"Save medication",()=>this.saveMedication(),this.medicationRemoval(c,m),u?l`<div class="meta">Renaming ${c}. Its supply, groups and doses follow the new
                name.</div>`:p):p}`})}
      ${i.length?p:l`<div class="muted">No medications yet.</div>`}
      ${r?this.editor("Add a medication",h(),"Save medication",()=>this.saveMedication()):this.addButton("Add a medication",()=>this.editMedication(null))}
    </div>`}renderGroups(){let e=this.detail,t=e.groups||[],i=this.isEditing("group",null),n=F(Z(e.doses,e.medications,t).map(o=>o.name)),r=o=>[...o?[{name:"name",required:!0,selector:{text:{}}}]:[],{name:"meds",required:!0,selector:{select:{multiple:!0,custom_value:!0,mode:"dropdown",options:n}}},...(this.form.meds||[]).map(h=>({name:w+h,selector:f(.25,99,.25)}))],d=o=>this.haForm(r(o),this.form,h=>this.form=this.withAmounts(h,h.meds||[]));return l`<div class="card" data-card="groups">
      <h3>Groups</h3>
      ${t.length?p:l`<div class="meta">A group is a named set of medications, like "Morning pills",
        with how many of each. Put the group on a dose and one tap marks them all.</div>`}
      ${[...t].sort(L(o=>o.name)).map(o=>{let h=(e.doses||[]).filter(c=>P(String(c.meds||"")).includes(o.name)).length,u=this.isEditing("group",o.name);return l`<div class="item">
          <div class="item-what">
            <span class="name">${o.name}
              <span class="meta">${J(o.name,t,o.amounts)}</span>
              <span class="meta">${h?`Used by ${h} dose${h===1?"":"s"}`:"Not on any dose yet"}</span></span>
          </div>
          ${u?p:this.editButton(`Edit group: ${o.name}`,()=>this.editGroup(o.name),"edit-group")}
        </div>
        ${u?this.editor(`Edit ${o.name}`,d(!1),"Save group",()=>this.saveGroup(),h?l`<div class="meta removal">Used by ${h} dose${h===1?"":"s"}. Take it out of
                  ${h===1?"that dose":"those doses"} on Schedule to delete it.</div>`:this.removal("delete-group","Delete this group",`Delete the group ${o.name}? Its medications stay on the list.`,"Delete group","Keep",()=>this.deleteGroup(o.name))):p}`})}
      ${i?this.editor("Add a group",d(!0),"Save group",()=>this.saveGroup()):this.addButton("Add a group",()=>this.editGroup(null),"add-group",!1)}
    </div>`}medicationRemoval(e,t){if(this.leaving)return p;let i=(this.detail.doses||[]).filter(r=>q(String(r.meds||""),this.detail.groups).includes(e)).length,n=`${i} dose${i===1?"":"s"}`;return this.confirming==="stop-med"?l`<div class="removal">${this.ask(`Stop ${e}? It is taken out of ${n} and its supply is no longer tracked. Its details are kept, marked stopped.`,"Stop taking","Keep",()=>this.deleteMedication(e,!0),!0)}</div>`:this.confirming==="remove-med"?l`<div class="removal">${this.ask(t?`Delete ${e}? It is taken out of ${n}, its supply is no longer tracked and its details are deleted.`:`Delete ${e} and its details?`,"Delete medication","Keep",()=>this.deleteMedication(e),!0)}</div>`:l`<div class="removal item-actions">
      ${t?l`<button data-action="stop"
        @click=${()=>{this.confirming="stop-med"}}>Stop taking</button>`:p}
      <button class="danger" data-action="remove"
        @click=${()=>{this.confirming="remove-med"}}>Delete</button>
    </div>`}section(e,t,i,n,r){return l`<section>
      <h3>${e}</h3>
      ${t?l`<div class="meta">${t}</div>`:p}
      ${this.haForm(i,n,r)}
    </section>`}watchSchema(){return(this.hass.config?.components||[]).includes("wrist_assistant")?[{name:"watch_device",selector:{device:{filter:[{integration:"wrist_assistant",model:"Apple Watch"}]}}}]:[]}renderSendTo(){let e=this.detail,t=e.entities?.alert_to,i=this.st(t),n=i?.attributes?.options||[],r=(e.settings?.caretakers||[]).length,d=this.watchSchema();return l`<section>
      <h3>Send reminders to</h3>
      <div class="row">
        <span>${r?"Phones: each caretaker's (see Pet care)":l`Phone: ${e.setup?.notify||"not set"}`}
          <span class="meta">The phone is not chosen here. ${this.hass.user?.is_admin?'It is "Who to notify" in Setup.':"An administrator sets it."}</span></span>
        ${this.hass.user?.is_admin&&!r?l`<button data-action="open-setup" @click=${()=>this.showTab("setup")}>Change in Setup</button>`:p}
      </div>
      ${d.length?this.haForm(d,this.alertsForm,o=>this.alertsForm=o):p}
      ${n.length>1?l`<div class="row"><span>Use
            <span class="meta">Changes right away. A watch reminder cannot break through silent mode;
              the phone can.</span></span>${this.entitySelect(i,t,"Send reminders to",dt)}</div>`:l`<div class="meta">Phone only.${d.length?" To also use a watch, choose it above and save; Watch, and Phone and watch, then appear here.":" Sending to an Apple Watch needs the Wrist Assistant integration."}</div>`}
    </section>`}renderAlerts(){let e=this.detail.patient,t=o=>this.alertsForm=o,i=[{name:"alert_zones",selector:{entity:{domain:"zone",multiple:!0}}},{name:"travel_miles",required:!0,selector:f(5,2e3,5)}],n=[{name:"nag_interval",required:!0,selector:f(5,120,5)},{name:"nag_minutes",required:!0,selector:f(5,720,5)}],r=this.detail.settings.delivery==="live"&&this.alertsForm.delivery!=="live",d=this.st(this.detail.entities?.alerts)?.attributes?.places||[];return l`<div class="card">
      ${this.section("Delivery","Whether reminders are sent, and how loudly.",Mt,this.alertsForm,t)}
      ${this.renderSendTo()}
      ${this.section("Where",`Reminders repeat while ${e} is at one of these places. Away from them there is one notice, and reminders start on return.`,i,this.alertsForm,t)}
      ${this.section("Timing","How often Pill Watch reminds, and when it gives up.",n,this.alertsForm,t)}
      ${r?l`<div class="strip warn" role="status"><div><strong>! Saving this stops reminders
            reaching ${e}'s phone.</strong></div></div>`:p}
      ${this.formFooter("Save alerts",()=>this.saveAlerts())}
    </div>
    <div class="card">
      <h3>Trip spots</h3>
      <div class="meta">Places saved with "Remind me here". Reminders reach you there as they do at home.
        They clear on their own a day after you are back at a reminder place.</div>
      ${d.length?d.map((o,h)=>l`<div class="item">
            <div class="item-what"><span class="name">${o.name}
              <span class="meta">saved ${String(o.added||"").slice(0,10)}</span></span></div>
            ${this.confirming===`place:${h}`?this.ask(`Stop reminders at ${o.name}?`,"Stop reminders here","Keep",()=>this.run(()=>this.call("place/remove",{index:h}),`${o.name} removed`),!0):l`<div class="item-actions"><button data-action="remove-place" ?disabled=${this.busy}
                  aria-label="Remove ${o.name}" @click=${()=>{this.confirming=`place:${h}`}}>Remove</button></div>`}
          </div>`):l`<div class="muted">No trip spots saved.</div>`}
    </div>`}renderPet(){let e=this.detail.entities||{},t=this.st(e.whereabouts),i=[{name:"caretakers",selector:{entity:{domain:"person",multiple:!0}}},{name:"travels_with",selector:{entity:{domain:"person"}}}],n=this.detail.patient,r=this.isPet?{}:{boarded:"Away, cared for elsewhere"},d=this.choosesCaretakers,o=c=>this.st(c)?.attributes?.friendly_name||c,h=this.detail.settings||{},u=F((h.caretakers||[]).map(o)).join(", ");return l`<div class="card">
      <div class="meta">Each caretaker gets ${n}'s reminders on their own phone. Whoever is at a reminder place
        gets the repeating ones; if nobody is, everyone gets one notice and the first one back is reminded.
        Caretakers can also manage ${n} here in Pill Watch.</div>
      ${d?this.haForm(i,this.petForm,c=>this.petForm=c):l`<div class="row"><span>Caretakers
            <span class="meta">An administrator chooses the caretakers.</span></span>
            <span>${u||"Nobody yet"}</span></div>
          ${h.travels_with?l`<div class="row"><span>Travels with</span><span>${o(h.travels_with)}</span></div>`:p}`}
      ${t?l`<div class="row"><span>Whereabouts
        <span class="meta">Changes right away. ${this.isPet?"Boarded":"Away"} pauses every dose.</span></span>
        ${this.entitySelect(t,e.whereabouts,"Whereabouts",r)}</div>`:p}
      ${d?this.formFooter(this.isPet?"Save pet care":"Save caretakers",()=>this.savePetCare()):p}
    </div>`}renderSetup(){let e=this.detail.patient,t=$=>this.setupForm=$,i=this.setupForm,n=[{name:"patient_type",required:!0,selector:{select:{mode:"dropdown",options:ct}}}],r=!this.detail.person,d=r&&(this.detail.settings?.caretakers||[]).length>0,o=this.isPet?"Pet care":"Caretakers",h=[{name:"notify",required:!d,selector:{select:{mode:"dropdown",custom_value:!0,options:this.detail.notify_services||[]}}}],u=["pause_switches","streak"].map($=>({name:$,selector:{boolean:{}}})),c=[{name:"voice_assistants",required:!0,selector:{select:{mode:"list",options:D([["off","Nothing"],["groups","Only doses that use a group"],["all","All scheduled doses"]])}}},{name:"voice_as_needed",selector:{boolean:{}}}],m=[{name:"time_format",required:!0,selector:{select:{mode:"dropdown",options:D([["12h","12-hour"],["24h","24-hour"]])}}},{name:"reset_time",required:!0,selector:{time:{}}}],g=this.detail.setup||{},v=["pause_switches","streak"].filter($=>g[$]&&!i[$]);return l`<div class="card">
      ${this.section(`About ${e}`,"",n,i,t)}
      ${this.section("Who to notify",r?d?`${e}'s reminders go to the caretakers (${o} tab). This service is only used when none are chosen, and can be left empty.`:`No caretakers are chosen (${o} tab), so ${e}'s reminders go to this service.`:"",h,i,t)}
      ${d&&i.notify?l`<div class="row"><button class="quiet" data-action="clear-notify"
            @click=${()=>t({...i,notify:""})}>Send only to the caretakers</button></div>`:p}
      ${this.section("Extras","Each one adds controls in Home Assistant. Leave off what you don't use.",u,i,t)}
      ${this.section("Voice assistants",`Assist, Alexa and Google see nothing of ${e}'s unless you choose it here. What you choose, they can mark ${this.word()}; they are told its name and whether it is marked, not what is in it. HomeKit is separate: what it shares is chosen in the HomeKit Bridge.`,c,i,t)}
      ${this.section("Display","",m,i,t)}
      ${v.length?l`<div class="strip warn" role="status"><div><strong>! Saving removes the controls of what you
            turned off.</strong>${v.includes("pause_switches")?" Every paused dose is resumed.":""}</div></div>`:p}
      ${this.formFooter("Save setup",()=>this.saveSetup())}
      <div class="meta removal">To link ${e} to a person and phone, open
        <a href=${Me}>Configure in Home Assistant</a>.</div>
    </div>`}};y.styles=at,b([B({attribute:!1})],y.prototype,"hass",2),b([B({type:Boolean})],y.prototype,"narrow",2),b([B({attribute:!1})],y.prototype,"panel",2),b([_()],y.prototype,"patients",2),b([_()],y.prototype,"detail",2),b([_()],y.prototype,"tab",2),b([_()],y.prototype,"editing",2),b([_()],y.prototype,"form",2),b([_()],y.prototype,"alertsForm",2),b([_()],y.prototype,"petForm",2),b([_()],y.prototype,"setupForm",2),b([_()],y.prototype,"error",2),b([_()],y.prototype,"loadFailed",2),b([_()],y.prototype,"busy",2),b([_()],y.prototype,"acting",2),b([_()],y.prototype,"confirming",2),b([_()],y.prototype,"refillAmount",2),b([_()],y.prototype,"tookAnyway",2),b([_()],y.prototype,"leaving",2);var pt="household-pill-watch-panel";customElements.get(pt)?document.querySelector("home-assistant")?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:"Pill Watch was updated. Refresh this page to use the new version.",duration:0}})):customElements.define(pt,y);export{y as HouseholdPillWatchPanel};
