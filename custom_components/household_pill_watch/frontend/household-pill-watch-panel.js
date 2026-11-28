/*! household_pill_watch frontend 0.14.0 */
var it=Object.defineProperty;var nt=Object.getOwnPropertyDescriptor;var f=(a,s,e,t)=>{for(var i=t>1?void 0:t?nt(s,e):s,n=a.length-1,r;n>=0;n--)(r=a[n])&&(i=(t?r(s,e,i):r(i))||i);return t&&i&&it(s,e,i),i};var ee=globalThis,te=ee.ShadowRoot&&(ee.ShadyCSS===void 0||ee.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,de=Symbol(),Ce=new WeakMap,z=class{constructor(s,e,t){if(this._$cssResult$=!0,t!==de)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=e}get styleSheet(){let s=this.o,e=this.t;if(te&&s===void 0){let t=e!==void 0&&e.length===1;t&&(s=Ce.get(e)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),t&&Ce.set(e,s))}return s}toString(){return this.cssText}},Te=a=>new z(typeof a=="string"?a:a+"",void 0,de),le=(a,...s)=>{let e=a.length===1?a[0]:s.reduce((t,i,n)=>t+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+a[n+1],a[0]);return new z(e,a,de)},Ne=(a,s)=>{if(te)a.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of s){let t=document.createElement("style"),i=ee.litNonce;i!==void 0&&t.setAttribute("nonce",i),t.textContent=e.cssText,a.appendChild(t)}},ce=te?a=>a:a=>a instanceof CSSStyleSheet?(s=>{let e="";for(let t of s.cssRules)e+=t.cssText;return Te(e)})(a):a;var{is:at,defineProperty:rt,getOwnPropertyDescriptor:ot,getOwnPropertyNames:dt,getOwnPropertySymbols:lt,getPrototypeOf:ct}=Object,se=globalThis,Re=se.trustedTypes,ht=Re?Re.emptyScript:"",pt=se.reactiveElementPolyfillSupport,j=(a,s)=>a,B={toAttribute(a,s){switch(s){case Boolean:a=a?ht:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,s){let e=a;switch(s){case Boolean:e=a!==null;break;case Number:e=a===null?null:Number(a);break;case Object:case Array:try{e=JSON.parse(a)}catch{e=null}}return e}},ie=(a,s)=>!at(a,s),Me={attribute:!0,type:String,converter:B,reflect:!1,useDefault:!1,hasChanged:ie};Symbol.metadata??=Symbol("metadata"),se.litPropertyMetadata??=new WeakMap;var x=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,e=Me){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(s,e),!e.noAccessor){let t=Symbol(),i=this.getPropertyDescriptor(s,t,e);i!==void 0&&rt(this.prototype,s,i)}}static getPropertyDescriptor(s,e,t){let{get:i,set:n}=ot(this.prototype,s)??{get(){return this[e]},set(r){this[e]=r}};return{get:i,set(r){let d=i?.call(this);n?.call(this,r),this.requestUpdate(s,d,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??Me}static _$Ei(){if(this.hasOwnProperty(j("elementProperties")))return;let s=ct(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(j("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(j("properties"))){let e=this.properties,t=[...dt(e),...lt(e)];for(let i of t)this.createProperty(i,e[i])}let s=this[Symbol.metadata];if(s!==null){let e=litPropertyMetadata.get(s);if(e!==void 0)for(let[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let i=this._$Eu(e,t);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let e=[];if(Array.isArray(s)){let t=new Set(s.flat(1/0).reverse());for(let i of t)e.unshift(ce(i))}else s!==void 0&&e.push(ce(s));return e}static _$Eu(s,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(s.set(t,this[t]),delete this[t]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ne(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,e,t){this._$AK(s,t)}_$ET(s,e){let t=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,t);if(i!==void 0&&t.reflect===!0){let n=(t.converter?.toAttribute!==void 0?t.converter:B).toAttribute(e,t.type);this._$Em=s,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(s,e){let t=this.constructor,i=t._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let n=t.getPropertyOptions(i),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:B;this._$Em=i;let d=r.fromAttribute(e,n.type);this[i]=d??this._$Ej?.get(i)??d,this._$Em=null}}requestUpdate(s,e,t,i=!1,n){if(s!==void 0){let r=this.constructor;if(i===!1&&(n=this[s]),t??=r.getPropertyOptions(s),!((t.hasChanged??ie)(n,e)||t.useDefault&&t.reflect&&n===this._$Ej?.get(s)&&!this.hasAttribute(r._$Eu(s,t))))return;this.C(s,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,e,{useDefault:t,reflect:i,wrapped:n},r){t&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,r??e??this[s]),n!==!0||r!==void 0)||(this._$AL.has(s)||(this.hasUpdated||t||(e=void 0),this._$AL.set(s,e)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[i,n]of t){let{wrapped:r}=n,d=this[i];r!==!0||this._$AL.has(i)||d===void 0||this.C(i,void 0,n,d)}}let s=!1,e=this._$AL;try{s=this.shouldUpdate(e),s?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw s=!1,this._$EM(),t}s&&this._$AE(e)}willUpdate(s){}_$AE(s){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(s){}firstUpdated(s){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[j("elementProperties")]=new Map,x[j("finalized")]=new Map,pt?.({ReactiveElement:x}),(se.reactiveElementVersions??=[]).push("2.1.2");var fe=globalThis,Pe=a=>a,ne=fe.trustedTypes,De=ne?ne.createPolicy("lit-html",{createHTML:a=>a}):void 0,ze="$lit$",S=`lit$${Math.random().toFixed(9).slice(2)}$`,je="?"+S,ut=`<${je}>`,N=document,G=()=>N.createComment(""),I=a=>a===null||typeof a!="object"&&typeof a!="function",ve=Array.isArray,mt=a=>ve(a)||typeof a?.[Symbol.iterator]=="function",he=`[ 	
\f\r]`,H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Fe=/-->/g,Le=/>/g,C=RegExp(`>|${he}(?:([^\\s"'>=/]+)(${he}*=${he}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Oe=/'/g,Ue=/"/g,Be=/^(?:script|style|textarea|title)$/i,be=a=>(s,...e)=>({_$litType$:a,strings:s,values:e}),l=be(1),Rt=be(2),Mt=be(3),R=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),qe=new WeakMap,T=N.createTreeWalker(N,129);function He(a,s){if(!ve(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return De!==void 0?De.createHTML(s):s}var yt=(a,s)=>{let e=a.length-1,t=[],i,n=s===2?"<svg>":s===3?"<math>":"",r=H;for(let d=0;d<e;d++){let o=a[d],h,u,c=-1,m=0;for(;m<o.length&&(r.lastIndex=m,u=r.exec(o),u!==null);)m=r.lastIndex,r===H?u[1]==="!--"?r=Fe:u[1]!==void 0?r=Le:u[2]!==void 0?(Be.test(u[2])&&(i=RegExp("</"+u[2],"g")),r=C):u[3]!==void 0&&(r=C):r===C?u[0]===">"?(r=i??H,c=-1):u[1]===void 0?c=-2:(c=r.lastIndex-u[2].length,h=u[1],r=u[3]===void 0?C:u[3]==='"'?Ue:Oe):r===Ue||r===Oe?r=C:r===Fe||r===Le?r=H:(r=C,i=void 0);let y=r===C&&a[d+1].startsWith("/>")?" ":"";n+=r===H?o+ut:c>=0?(t.push(h),o.slice(0,c)+ze+o.slice(c)+S+y):o+S+(c===-2?d:y)}return[He(a,n+(a[e]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),t]},K=class a{constructor({strings:s,_$litType$:e},t){let i;this.parts=[];let n=0,r=0,d=s.length-1,o=this.parts,[h,u]=yt(s,e);if(this.el=a.createElement(h,t),T.currentNode=this.el.content,e===2||e===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(i=T.nextNode())!==null&&o.length<d;){if(i.nodeType===1){if(i.hasAttributes())for(let c of i.getAttributeNames())if(c.endsWith(ze)){let m=u[r++],y=i.getAttribute(c).split(S),_=/([.?@])?(.*)/.exec(m);o.push({type:1,index:n,name:_[2],strings:y,ctor:_[1]==="."?ue:_[1]==="?"?me:_[1]==="@"?ye:F}),i.removeAttribute(c)}else c.startsWith(S)&&(o.push({type:6,index:n}),i.removeAttribute(c));if(Be.test(i.tagName)){let c=i.textContent.split(S),m=c.length-1;if(m>0){i.textContent=ne?ne.emptyScript:"";for(let y=0;y<m;y++)i.append(c[y],G()),T.nextNode(),o.push({type:2,index:++n});i.append(c[m],G())}}}else if(i.nodeType===8)if(i.data===je)o.push({type:2,index:n});else{let c=-1;for(;(c=i.data.indexOf(S,c+1))!==-1;)o.push({type:7,index:n}),c+=S.length-1}n++}}static createElement(s,e){let t=N.createElement("template");return t.innerHTML=s,t}};function D(a,s,e=a,t){if(s===R)return s;let i=t!==void 0?e._$Co?.[t]:e._$Cl,n=I(s)?void 0:s._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(a),i._$AT(a,e,t)),t!==void 0?(e._$Co??=[])[t]=i:e._$Cl=i),i!==void 0&&(s=D(a,i._$AS(a,s.values),i,t)),s}var pe=class{constructor(s,e){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:e},parts:t}=this._$AD,i=(s?.creationScope??N).importNode(e,!0);T.currentNode=i;let n=T.nextNode(),r=0,d=0,o=t[0];for(;o!==void 0;){if(r===o.index){let h;o.type===2?h=new W(n,n.nextSibling,this,s):o.type===1?h=new o.ctor(n,o.name,o.strings,this,s):o.type===6&&(h=new ge(n,this,s)),this._$AV.push(h),o=t[++d]}r!==o?.index&&(n=T.nextNode(),r++)}return T.currentNode=N,i}p(s){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(s,t,e),e+=t.strings.length-2):t._$AI(s[e])),e++}},W=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,e,t,i){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=s,this._$AB=e,this._$AM=t,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,e=this._$AM;return e!==void 0&&s?.nodeType===11&&(s=e.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,e=this){s=D(this,s,e),I(s)?s===p||s==null||s===""?(this._$AH!==p&&this._$AR(),this._$AH=p):s!==this._$AH&&s!==R&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):mt(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==p&&I(this._$AH)?this._$AA.nextSibling.data=s:this.T(N.createTextNode(s)),this._$AH=s}$(s){let{values:e,_$litType$:t}=s,i=typeof t=="number"?this._$AC(s):(t.el===void 0&&(t.el=K.createElement(He(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===i)this._$AH.p(e);else{let n=new pe(i,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(s){let e=qe.get(s.strings);return e===void 0&&qe.set(s.strings,e=new K(s)),e}k(s){ve(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,i=0;for(let n of s)i===e.length?e.push(t=new a(this.O(G()),this.O(G()),this,this.options)):t=e[i],t._$AI(n),i++;i<e.length&&(this._$AR(t&&t._$AB.nextSibling,i),e.length=i)}_$AR(s=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);s!==this._$AB;){let t=Pe(s).nextSibling;Pe(s).remove(),s=t}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},F=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,e,t,i,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=s,this.name=e,this._$AM=i,this.options=n,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(s,e=this,t,i){let n=this.strings,r=!1;if(n===void 0)s=D(this,s,e,0),r=!I(s)||s!==this._$AH&&s!==R,r&&(this._$AH=s);else{let d=s,o,h;for(s=n[0],o=0;o<n.length-1;o++)h=D(this,d[t+o],e,o),h===R&&(h=this._$AH[o]),r||=!I(h)||h!==this._$AH[o],h===p?s=p:s!==p&&(s+=(h??"")+n[o+1]),this._$AH[o]=h}r&&!i&&this.j(s)}j(s){s===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},ue=class extends F{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===p?void 0:s}},me=class extends F{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==p)}},ye=class extends F{constructor(s,e,t,i,n){super(s,e,t,i,n),this.type=5}_$AI(s,e=this){if((s=D(this,s,e,0)??p)===R)return;let t=this._$AH,i=s===p&&t!==p||s.capture!==t.capture||s.once!==t.once||s.passive!==t.passive,n=s!==p&&(t===p||i);i&&this.element.removeEventListener(this.name,this,t),n&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},ge=class{constructor(s,e,t){this.element=s,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(s){D(this,s)}};var gt=fe.litHtmlPolyfillSupport;gt?.(K,W),(fe.litHtmlVersions??=[]).push("3.3.3");var Ge=(a,s,e)=>{let t=e?.renderBefore??s,i=t._$litPart$;if(i===void 0){let n=e?.renderBefore??null;t._$litPart$=i=new W(s.insertBefore(G(),n),n,void 0,e??{})}return i._$AI(a),i};var _e=globalThis,A=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=Ge(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return R}};A._$litElement$=!0,A.finalized=!0,_e.litElementHydrateSupport?.({LitElement:A});var ft=_e.litElementPolyfillSupport;ft?.({LitElement:A});(_e.litElementVersions??=[]).push("4.2.2");var vt={attribute:!0,type:String,converter:B,reflect:!1,hasChanged:ie},bt=(a=vt,s,e)=>{let{kind:t,metadata:i}=e,n=globalThis.litPropertyMetadata.get(i);if(n===void 0&&globalThis.litPropertyMetadata.set(i,n=new Map),t==="setter"&&((a=Object.create(a)).wrapped=!0),n.set(e.name,a),t==="accessor"){let{name:r}=e;return{set(d){let o=s.get.call(this);s.set.call(this,d),this.requestUpdate(r,o,a,!0,d)},init(d){return d!==void 0&&this.C(r,void 0,a,d),d}}}if(t==="setter"){let{name:r}=e;return function(d){let o=this[r];s.call(this,d),this.requestUpdate(r,o,a,!0,d)}}throw Error("Unsupported decorator location: "+t)};function L(a){return(s,e)=>typeof e=="object"?bt(a,s,e):((t,i,n)=>{let r=i.hasOwnProperty(n);return i.constructor.createProperty(n,t),r?Object.getOwnPropertyDescriptor(i,n):void 0})(a,s,e)}function b(a){return L({...a,state:!0,attribute:!1})}var Ie=["mon","tue","wed","thu","fri","sat","sun"],_t={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function M(a,s){let e=/T(\d{2}):(\d{2})/.exec(a||"");if(!e)return"";let t=Number(e[1]);return s==="24h"?`${e[1]}:${e[2]}`:`${(t+11)%12+1}:${e[2]} ${t<12?"AM":"PM"}`}function re(a,s){let e=a.attributes||{};if(e.paused)return{key:"paused",label:"Paused"};if(a.state==="on")return{key:"given",label:"Given"};if(e.skipped_today)return{key:"skipped",label:"Skipped"};if(e.missed)return{key:"missed",label:"Missed"};let t=e.scheduled_at||e.due_at;return t&&Date.parse(t)<=s?{key:"due",label:"Due now"}:{key:"upcoming",label:"Upcoming"}}function We(a){switch(a.schedule_type){case"interval":return Number(a.interval_days)===1?"Every day":`Every ${a.interval_days} days`;case"cycle":return`${a.cycle_on} days on, ${a.cycle_off} off`;case"monthly":return`Monthly on ${(a.month_days||[]).join(", ")}`;case"prn":return"As needed";case"relative":return`${a.relative_count} a day, ${a.relative_offset_hours} h apart`;default:{let s=a.days&&a.days.length?a.days:Ie;if(s.length===7)return"Every day";let e=new Set(s);return s.length===2&&e.has("sat")&&e.has("sun")?"Weekends":s.length===5&&!e.has("sat")&&!e.has("sun")?"Weekdays":Ie.filter(t=>e.has(t)).map(t=>_t[t]).join(", ")}}}var Ke={weekdays:["days","anchor_date","end_date"],interval:["interval_days","anchor_date","end_date"],cycle:["cycle_on","cycle_off","anchor_date","end_date"],monthly:["month_days","anchor_date","end_date"],relative:["relative_count","relative_offset_hours","days","anchor_date","end_date"],prn:["min_interval_hours","max_per_day"]};function $e(a){return Ke[a||"weekdays"]||Ke.weekdays}function Ve(a){let s=a.schedule_type||"weekdays",e={time:String(a.time||"").slice(0,5),meds:(Array.isArray(a.meds)?a.meds:[a.meds||""]).map(i=>String(i).trim()).filter(Boolean).join(", "),schedule_type:s};for(let i of $e(s)){let n=a[i];n==null||n===""||Array.isArray(n)&&!n.length||(e[i]=i==="month_days"?n.map(r=>Number(r)):n)}a.dose_units!==void 0&&a.dose_units!==null&&a.dose_units!==""&&(e.dose_units=Number(a.dose_units)),a.ask_units!==void 0&&(e.ask_units=!!a.ask_units);let t=ke(a,P(e.meds));return t&&(e.amounts=t),e}function Ye(a){let s={...a};return Array.isArray(s.month_days)&&(s.month_days=s.month_days.map(String)),s.meds=P(String(a.meds||"")),delete s.amounts,Object.assign(s,we(a.amounts)),s}var $="amount__";function we(a){let s={};for(let[e,t]of Object.entries(a||{}))s[$+e]=Number(t);return s}function ke(a,s){let e={},t=!1;for(let i of s){let n=a[$+i];n==null||n===""||(t=!0,Number(n)>0&&(e[i]=Number(n)))}return t?e:void 0}function Je(a,s,e){let t={...a};for(let i of s)(t[$+i]===void 0||t[$+i]===null)&&(t[$+i]=e(i));return t}var xe=(a,s)=>(s||[]).find(e=>e.name.toLowerCase()===a.toLowerCase());function oe(a,s){return!!xe(a,s)}function O(a,s){let e=[],t=new Set;for(let i of P(a))for(let n of xe(i,s)?.meds||[i])t.has(n.toLowerCase())||(t.add(n.toLowerCase()),e.push(n));return e}function Ze(a,s){let e={};for(let[i,n]of Object.entries(a.amounts||{}))e[i.toLowerCase()]=Number(n);let t={};for(let i of P(String(a.meds||""))){let n=xe(i,s);if(!n){e[i.toLowerCase()]!==void 0&&(t[i]=e[i.toLowerCase()]);continue}for(let r of n.meds){let d=Object.entries(n.amounts||{}).find(([h])=>h.toLowerCase()===r.toLowerCase()),o=e[r.toLowerCase()]??(d?Number(d[1]):void 0);o!==void 0&&(t[r]=o)}}return t}function V(a,s,e={}){let t=P(a).some(r=>oe(r,s)),i=r=>Object.entries(e||{}).find(([d])=>d.toLowerCase()===r.toLowerCase())?.[1],n=O(a,s);return!t&&!n.some(r=>i(r)!==void 0&&Number(i(r))!==1)?"":n.map(r=>i(r)!==void 0&&Number(i(r))!==1?`${r} \xD7${i(r)}`:r).join(", ")}var $t=["supply_units","supply_per_dose","supply_threshold","supply_refill_to"];function Qe(a){let s={supply_med:a.supply_med};for(let e of $t)s[e]=Number(a[e]??0);s.supply_unit=String(a.supply_unit||"").trim(),s.supply_refill_add=!!a.supply_refill_add;for(let e of["supply_cost","supply_refills"])a[e]!==void 0&&a[e]!==null&&a[e]!==""&&(s[e]=Number(a[e]));return s}function P(a){return a.split(/\s*(?:,|&|\+|\s\/\s)\s*/).map(s=>s.trim()).filter(Boolean)}function Se(a,s=[]){let e=new Set;for(let t of a||[])for(let i of O(String(t.meds||""),s))e.add(i);return[...e]}function Y(a,s,e=[]){let t=Se(a,e),i=new Set(t),n=e.flatMap(d=>d.meds),r=[...(s||[]).map(d=>String(d.med_name||"").trim()),...n].filter(d=>d&&!i.has(d)&&!oe(d,e));return[...t.map(d=>({name:d,scheduled:!0})),...[...new Set(r)].map(d=>({name:d,scheduled:!1}))]}function Ae(a){return a.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function Xe(a,s){let e={};for(let t of a){let i=re(t,s).key;e[i]=(e[i]||0)+1}return e}var J="household_pill_watch",Ee="/config/integrations/integration/household_pill_watch",et={time:"Time",meds:"Medications",med_name:"Medication name",name:"Group name",schedule_type:"Repeats",days:"Days",interval_days:"Every N days",cycle_on:"Days on",cycle_off:"Days off",month_days:"Days of the month",relative_count:"Doses per day",relative_offset_hours:"Hours between doses",min_interval_hours:"At least this many hours apart (0 = no limit)",max_per_day:"At most this many a day (0 = no limit)",anchor_date:"Start date",end_date:"End date",ask_units:"Ask for the amount each time",supply_med:"Medication",supply_units:"On hand now",supply_per_dose:"Used per dose, when a dose or group doesn't say",supply_threshold:"Warn when at or below",supply_refill_to:"A full supply is",supply_unit:"Counted in (tablets, ml...)",supply_refill_add:"A refill adds a full supply to what is left",supply_cost:"Cost per unit",supply_refills:"Refills left on the prescription",full_name:"Full name",strength:"Strength",brand:"Brand",prescribed_for:"Prescribed for",dosage:"Dosage instructions",prescriber:"Prescribing doctor",as_needed:"Take as needed (no schedule)",as_needed_amount:"How many each time",delivery:"Reminders",critical:"Break through silent mode",watch_device:"Apple Watch (optional)",alert_zones:"Reminder places",travel_miles:'Ask "Are you travelling?" beyond (miles)',nag_interval:"Remind again every (minutes)",nag_minutes:"Mark as missed after (minutes)",caretakers:"Caretakers",travels_with:"Travels with",patient_type:"This is a",notify:"Send reminders to",pause_switches:"Pause switch for each dose",streak:"Streak counter",time_format:"Time format",reset_time:"New day starts at"},wt={name:'Like "Morning pills". A dose uses the group by this name, so it cannot be changed later.',meds:"",ask_units:"For a dose whose amount varies. You enter the amount when you mark it.",as_needed:'No reminders. It gets a "Log a dose" button on Today, for when one is taken.',supply_cost:"0 means don't track cost.",supply_refills:"Counts down by one each refill. 0 means don't track.",critical:"The phone sounds even when muted or on Do Not Disturb.",watch_device:"Only for sending reminders to a watch as well. Leave empty for phone only.",alert_zones:"Leave empty to use Home.",travel_miles:"Further than this from the last reminder place, the reminder asks whether to remind you where you are.",nag_interval:"While a dose is due and unmarked.",nag_minutes:"A dose not marked this long after its time is recorded as Missed, and its reminders stop.",caretakers:"Choose as many as you need.",travels_with:"While Whereabouts is Travelling, doses follow this person's time zone.",patient_type:'Pets say "Given" instead of "Taken" and get a Pet care tab.',notify:"The Home Assistant notify service that receives the reminders, usually the phone's.",pause_switches:"Pauses one dose until you resume it. A paused dose sends no reminders and is not counted missed.",streak:"Counts days in a row with every dose marked.",reset_time:"Doses go back to not marked at this time. Keep it between the last dose of one day and the first of the next."},kt={phone:"Phone",watch:"Watch",both:"Phone and watch"},xt={nag:"Reminder",notice:"Away notice",travel:"Travelling?",missed:"Missed",clear:"Cleared"},Q=a=>a.map(([s,e])=>({value:s,label:e})),tt=Q([["mon","Mon"],["tue","Tue"],["wed","Wed"],["thu","Thu"],["fri","Fri"],["sat","Sat"],["sun","Sun"]]),St=Q([["person","Person"],["dog","Dog"],["cat","Cat"],["bird","Bird"],["rabbit","Rabbit"],["other","Other pet"]]),v=(a,s,e=1)=>({number:{min:a,max:s,step:e,mode:"box"}}),U=a=>JSON.stringify(a??null),Z=a=>[...a].sort((s,e)=>s.localeCompare(e,void 0,{sensitivity:"base"})),g=class extends A{constructor(){super(...arguments);this.narrow=!1;this.patients=null;this.detail=null;this.single=!1;this.tab="today";this.editing=null;this.form={};this.alertsForm={};this.petForm={};this.setupForm={};this.error="";this.loadFailed=!1;this.busy=!1;this.acting="";this.confirming="";this.refillAmount=0;this.tookAnyway=[];this.leaving=null;this._loaded=!1;this._linked=!1;this._formBase="";this.usualAmount=e=>{let t=(this.detail.supplies||[]).find(i=>i.supply_med===e);return t&&Number(t.supply_per_dose)||1};this.cancelEdit=()=>{this.editing=null,this.error="",this.confirming=""}}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this.requestUpdate(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer)}willUpdate(){this.hass&&!this._loaded&&(this._loaded=!0,this.loadPatients())}updated(e){if((e.has("confirming")&&this.confirming||e.has("leaving")&&this.leaving)&&this.shadowRoot?.querySelector("[data-safe]")?.focus(),e.has("editing")&&this.editing){let t=this.shadowRoot?.querySelector(".editor"),i=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;t?.scrollIntoView?.({behavior:i?"auto":"smooth",block:"start"}),t?.querySelector("h3")?.focus({preventScroll:!0})}e.has("tab")&&this.shadowRoot?.querySelector(".tab[aria-selected='true']")?.scrollIntoView?.({block:"nearest",inline:"nearest"})}get isPet(){return(this.detail?.patient_type||"person")!=="person"}word(e=this.detail?.patient_type){return(e||"person")==="person"?"taken":"given"}chipLabel(e,t,i){return e.key==="given"?this.word(i)==="taken"?"Taken":"Given":e.key==="upcoming"&&t?.attributes?.schedule_type==="prn"?"As needed":e.label}ws(e,t={}){return this.hass.callWS({type:`${J}/${e}`,...t})}async loadPatients(){this.loadFailed=!1,this.error="";let e;try{e=await this.ws("patients")}catch(i){this.patients=null,this.loadFailed=!0,this.error=i?.message||"No reply from Home Assistant";return}if(this.single=e.length===1,this.patients=e,this.detail)return;let t=this.single?e[0]:void 0;if(!t&&!this._linked){let i=new URLSearchParams(window.location.search).get("entry");t=e.find(n=>n.entry_id===i)}this._linked=!0,t&&await this.openPatient(t.entry_id)}async openPatient(e){this.editing=null,this.error="",this.confirming="",this.tab="today",this.acting=e;try{await this.reloadDetail(e)}catch(t){let i=(this.patients||[]).find(r=>r.entry_id===e)?.patient||"this entry",n=t?.message||String(t);this.single?(this.loadFailed=!0,this.error=`Couldn't open ${i}: ${n}`):this.error=`Couldn't open ${i}: ${n}. Tap to try again.`}finally{this.acting=""}}async reloadDetail(e=this.detail?.entry_id){this.detail=await this.ws("patient",{entry_id:e}),this.resetForms()}alertsBase(){let e=this.detail,t={...e.settings,nag_minutes:e.reminder?.nag_minutes,nag_interval:e.reminder?.nag_interval};return delete t.caretakers,delete t.travels_with,t}resetForms(){let e=this.detail;this.alertsForm=this.alertsBase(),this.petForm={caretakers:e.settings.caretakers||[],travels_with:e.settings.travels_with||""},this.setupForm={...e.setup||{}}}back(){this.detail=null,this.editing=null,this.error="",this.confirming="",this.loadPatients()}toast(e){this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:e},bubbles:!0,composed:!0}))}async run(e,t){this.busy=!0,this.error="";try{return await e(),t&&this.toast(t),!0}catch(i){return this.error=i?.message||String(i),!1}finally{this.busy=!1}}differs(e,t){return Object.keys(e).some(i=>U(e[i])!==U(t?.[i]))}dirty(){if(!this.detail)return!1;if(this.editing)return U(this.form)!==this._formBase;let e=this.detail;return this.tab==="alerts"?this.differs(this.alertsForm,this.alertsBase()):this.tab==="pet"?U(this.petForm.caretakers||[])!==U(e.settings.caretakers||[])||(this.petForm.travels_with||"")!==(e.settings.travels_with||""):this.tab==="setup"?this.differs(this.setupForm,e.setup):!1}subject(){return this.editing?`this ${this.editing.kind}`:this.tab==="alerts"?"the alert settings":this.tab==="pet"?this.isPet?"pet care":"the caretakers":"setup"}leave(e){if(this.dirty()){this.leaving=e;return}this.editing=null,e()}async saveCurrent(){return this.editing?.kind==="dose"?this.saveDose():this.editing?.kind==="supply"?this.saveSupply():this.editing?.kind==="medication"?this.saveMedication():this.editing?.kind==="group"?this.saveGroup():this.tab==="alerts"?this.saveAlerts():this.tab==="pet"?this.savePetCare():this.saveSetup()}async guardSave(){let e=this.leaving;await this.saveCurrent()&&(this.leaving=null,e?.())}guardDiscard(){let e=this.leaving;this.leaving=null,this.editing=null,this.error="",this.resetForms(),e?.()}showTab(e){e!==this.tab&&this.leave(()=>{this.tab=e,this.error="",this.confirming=""})}st(e){return e?this.hass?.states?.[e]:void 0}asNeeded(e){return(e?.dose_switches||[]).map(t=>this.st(t)).filter(t=>t&&t.attributes.medications!==void 0&&t.attributes.schedule_type==="prn")}todayDoses(e){return(e?.dose_switches||[]).map(t=>this.st(t)).filter(t=>t&&t.attributes.medications!==void 0).filter(t=>t.attributes.scheduled_today&&t.attributes.schedule_type!=="prn").sort((t,i)=>String(t.attributes.scheduled_at||t.attributes.due_at||t.attributes.dose_time).localeCompare(String(i.attributes.scheduled_at||i.attributes.due_at||i.attributes.dose_time)))}async act(e,t,i,n,r={}){this.acting||(this.acting=i,await this.run(()=>this.hass.callService(e,t,{entity_id:i,...r}),n),this.acting="")}async remindHere(){let e="";await this.run(async()=>{e=(await this.ws("place/add",{entry_id:this.detail.entry_id}))?.place?.name||"this spot"},""),e&&this.toast(`Saved "${e}". Reminders now reach you here.`)}open(e,t){this.error="",this.confirming="",this.editing=e,this.form=t,this._formBase=U(t)}ownMeds(e){return(Array.isArray(e.meds)?e.meds:[]).filter(t=>!oe(t,this.detail.groups))}withAmounts(e,t){return Je(e,t,this.usualAmount)}editDose(e){let t=e===null?{time:"08:00",meds:[],schedule_type:"weekdays",days:tt.map(i=>i.value),ask_units:!1}:Ye(this.detail.doses[e]);this.open({kind:"dose",key:e},this.withAmounts(t,this.ownMeds(t)))}editGroup(e){let t=(this.detail.groups||[]).find(n=>n.name===e),i=t?{meds:[...t.meds],...we(t.amounts)}:{name:"",meds:[]};this.open({kind:"group",key:e},this.withAmounts(i,i.meds))}async saveGroup(){let e=this.form.meds||[],t={name:this.editing?.key??String(this.form.name||"").trim(),meds:e,amounts:ke(this.form,e)||{}},i=await this.run(()=>this.ws("group/save",{entry_id:this.detail.entry_id,group:t}),"Group saved");return i&&(this.editing=null,await this.reloadDetail()),i}async deleteGroup(e){await this.run(()=>this.ws("group/remove",{entry_id:this.detail.entry_id,name:e}),`${e} deleted`)&&(this.editing=null,await this.reloadDetail())}async saveDose(){let e={entry_id:this.detail.entry_id,dose:Ve(this.form)};this.editing?.key!==null&&this.editing?.key!==void 0&&(e.index=this.editing.key);let t=await this.run(()=>this.ws("dose/save",e),"Dose saved");return t&&(this.editing=null,await this.reloadDetail()),t}async deleteDose(e){await this.run(()=>this.ws("dose/remove",{entry_id:this.detail.entry_id,index:e}),"Dose deleted")&&(this.editing=null,await this.reloadDetail())}supplyLive(e){return this.st(this.detail.entities?.supplies?.[Ae(e)])}editSupply(e){let t=(this.detail.supplies||[]).find(n=>n.supply_med===e),i=t?this.supplyLive(t.supply_med):void 0;this.open({kind:"supply",key:e},t?{supply_cost:0,supply_refills:0,...t,...i?{supply_units:Number(i.state)}:{}}:{supply_med:"",supply_units:30,supply_per_dose:1,supply_threshold:7,supply_refill_to:30,supply_cost:0,supply_refills:0})}async saveSupply(){let e=Qe(this.form),t=this.detail.entities?.supplies?.[Ae(String(e.supply_med||""))],i=this.st(t),n=await this.run(async()=>{this.editing?.key&&i&&Number(i.state)!==e.supply_units&&await this.hass.callService("number","set_value",{entity_id:t,value:e.supply_units}),await this.ws("supply/save",{entry_id:this.detail.entry_id,supply:e})},"Supply saved");return n&&(this.editing=null,await this.reloadDetail()),n}async deleteSupply(e){await this.run(()=>this.ws("supply/remove",{entry_id:this.detail.entry_id,med:e}),`Stopped tracking ${e}`)&&(this.editing=null,await this.reloadDetail())}asNeededEntry(e){return(this.detail.doses||[]).find(t=>t.schedule_type==="prn"&&String(t.meds||"").trim().toLowerCase()===String(e||"").trim().toLowerCase())}editMedication(e){let t=(this.detail.medications||[]).find(n=>n.med_name===e),i=this.asNeededEntry(e);this.open({kind:"medication",key:e},{...t||{},med_name:e??"",as_needed:!!i,as_needed_amount:Number(Object.values(i?.amounts||{})[0])||this.usualAmount(e||""),min_interval_hours:Number(i?.min_interval_hours)||0,max_per_day:Number(i?.max_per_day)||0})}async saveMedication(){let{as_needed:e,as_needed_amount:t,min_interval_hours:i,max_per_day:n,...r}=this.form,d={...r,med_name:String(this.form.med_name||"").trim(),as_needed:{on:!!e,amount:Number(t)||1,min_interval_hours:Number(i)||0,max_per_day:Number(n)||0}},o=this.editing?.key,h=o&&o!==d.med_name?{rename_from:o}:{},u=await this.run(()=>this.ws("medication/save",{entry_id:this.detail.entry_id,medication:d,...h}),"Medication saved");return u&&(this.editing=null,await this.reloadDetail()),u}async deleteMedication(e,t=!1){await this.run(()=>this.ws("medication/remove",{entry_id:this.detail.entry_id,name:e,keep_details:t}),t?`${e} stopped`:`${e} deleted`)&&(this.editing=null,await this.reloadDetail())}async saveAlerts(){let e=this.alertsForm,t={delivery:e.delivery,critical:!!e.critical,travel_miles:Number(e.travel_miles),alert_zones:e.alert_zones&&e.alert_zones.length?e.alert_zones:["zone.home"]};e.watch_device!==void 0&&(t.watch_device=e.watch_device||null);let i={nag_minutes:Number(e.nag_minutes),nag_interval:Number(e.nag_interval)},n=await this.run(()=>this.ws("alerts/save",{entry_id:this.detail.entry_id,settings:t,reminder:i}),"Alert settings saved");return n&&await this.reloadDetail(),n}async savePetCare(){let e={caretakers:this.petForm.caretakers||[],travels_with:this.petForm.travels_with||null},t=await this.run(()=>this.ws("settings/update",{entry_id:this.detail.entry_id,settings:e}),this.isPet?"Pet care saved":"Caretakers saved");return t&&await this.reloadDetail(),t}async saveSetup(){let e={...this.setupForm,reset_time:String(this.setupForm.reset_time||"00:01").slice(0,5)},t=await this.run(()=>this.ws("setup/save",{entry_id:this.detail.entry_id,setup:e}),"Setup saved");return t&&await this.reloadDetail(),t}render(){if(!this.hass)return p;let e=this.detail&&!this.single;return l`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        ${e?l`<button class="icon" data-action="back" title="All people and pets" aria-label="All people and pets"
              @click=${()=>this.leave(()=>this.back())}>←</button>`:p}
        <h1>${this.detail?this.detail.patient:"Pill Watch"}</h1>
        <span class="spacer"></span>
        ${this.hass.user?.is_admin?l`<a class="link" href=${Ee}>Add a person or pet</a>`:p}
      </div>
      <div class="content">
        ${this.error&&!this.loadFailed&&!this.errorIsInline()?l`<div class="strip danger" role="alert">${this.error}</div>`:p}
        ${this.loadFailed||!this.detail?this.renderOverview():this.renderPatient()}
      </div>
    `}errorIsInline(){return!!this.detail&&(this.editing!==null||this.tab==="alerts"||this.tab==="pet"||this.tab==="setup")}inlineError(){return this.error?l`<div class="error" role="alert">${this.error}</div>`:p}ask(e,t,i,n,r=!1){let d=()=>{this.confirming=""};return l`<div class="confirm" role="group" aria-label=${e}
        @keydown=${o=>{o.key==="Escape"&&d()}}>
      <div>${e}</div>
      <div class="item-actions">
        <button class=${r?"danger":"primary"} data-action="confirm" ?disabled=${this.busy}
          @click=${async()=>{d(),await n()}}>${t}</button>
        <button data-safe data-action="keep" @click=${d}>${i}</button>
      </div>
    </div>`}formFooter(e,t,i){return this.leaving?l`${this.inlineError()}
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
      </div>`}haForm(e,t,i){return l`<ha-form .hass=${this.hass} .data=${t} .schema=${e}
      .computeLabel=${n=>String(n.name).startsWith($)?`${String(n.name).slice($.length)}: how many each time`:et[n.name]||n.name}
      .computeHelper=${n=>wt[n.name]||""}
      @value-changed=${n=>i({...n.detail.value})}></ha-form>`}renderOverview(){if(this.loadFailed)return l`<div class="empty" role="alert">
        <h2>Couldn't load Pill Watch</h2>
        <p>${this.error}</p>
        <button class="primary" data-action="retry" @click=${()=>this.loadPatients()}>Try again</button>
      </div>`;if(this.patients===null||this.single&&!this.detail){let i=this.single?this.patients?.[0]?.patient:"Pill Watch";return l`<div class="empty">Loading ${i}…</div>`}if(!this.patients.length)return l`<div class="empty">
        <h2>No one to manage yet</h2>
        <p>Add a person or pet in <a href=${Ee}>Settings → Devices &amp; services</a>.
          A person you are linked to, or a pet you care for, then shows up here.</p>
      </div>`;let e=Date.now(),t={person:"\u{1F9D1}",dog:"\u{1F415}",cat:"\u{1F408}",bird:"\u{1F426}",rabbit:"\u{1F407}",other:"\u{1F43E}"};return l`<div class="card list">
      ${this.patients.map(i=>{let n=this.todayDoses(i.entities),r=Xe(n,e),d=this.st(i.entities?.alerts)?.state,o=this.st(i.entities?.local_time),h=n.find(m=>re(m,e).key==="upcoming"&&m.attributes.scheduled_at),u=h?M(h.attributes.scheduled_at,h.attributes.time_format):"",c={given:this.word(i.patient_type)};return l`<button class="patient-row" ?disabled=${this.acting===i.entry_id}
            @click=${()=>this.openPatient(i.entry_id)}>
          <span class="avatar" aria-hidden="true">${t[i.patient_type]||t.other}</span>
          <span class="who">
            <span class="name">${i.patient}</span>
            <span class="meta">${i.patient_type==="person"?"Person":i.patient_type}${o?l` · ${o.state}`:p}${u?l` · next ${u}`:p}</span>
          </span>
          <span class="chips">
            ${["missed","due","upcoming","given","skipped"].map(m=>r[m]?l`<span class="chip ${m}">${r[m]} ${c[m]||m}</span>`:p)}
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
    `}renderReminderState(){let e=this.detail.entities||{},t=this.st(e.alerts),i=t?.attributes||{},n=this.detail.patient,r=c=>l`<button data-action="open-alerts" @click=${()=>this.showTab("alerts")}>${c}</button>`,d=this.st(e.local_time),o=this.st(e.time_zone),u=d&&o&&o.state!==this.hass.config?.time_zone?l`<div class="meta clock">${n}'s time: ${M(`T${d.state}`,this.detail.setup?.time_format)}
          (${String(o.state).split("/").pop().replace(/_/g," ")})</div>`:p;if(t?.state==="live"){let c=i.closest_zone||"home",m=i.travelling?`Travelling, ${i.miles_from_last_zone??"?"} mi from ${c}`:i.in_zone?`At ${c}`:`Away from ${c}: reminders start again there`;return l`<div class="state-line" role="status">Reminders are on · ${m}</div>${u}`}return t?.state==="shadow"?l`<div class="strip warn" role="status">
        <div><strong>! Reminders are in test mode.</strong> Pill Watch logs each reminder but sends nothing
          to any phone.</div>${r("Turn reminders on")}</div>${u}`:t?.state==="off"?l`<div class="strip danger" role="alert">
        <div><strong>! Reminders are off.</strong> Nobody is reminded about ${n}'s doses.</div>
        ${r("Turn reminders on")}</div>${u}`:l`<div class="strip warn" role="status">
      <div><strong>! Can't tell if reminders are on.</strong></div>${r("Check alerts")}</div>${u}`}askSkip(e,t,i){let n=this.word(),r=()=>{this.confirming=""},d=this.tookAnyway.filter(u=>t.includes(u)),o=(u,c)=>{this.tookAnyway=c?[...this.tookAnyway,u]:this.tookAnyway.filter(m=>m!==u)},h=async()=>{let u=this.tookAnyway.filter(m=>t.includes(m)),c=t.filter(m=>!u.includes(m));return r(),!u.length||!c.length?u.length?this.act("switch","turn_on",e,`Marked ${n}: ${i}`):this.act(J,"skip_today",e,`Skipped for today: ${i}`):this.act(J,"mark_given",e,`Marked ${n}: ${u.join(", ")}. Skipped: ${c.join(", ")}`,{skipped:c})};return l`<div class="confirm" role="group" aria-label="Skip this dose"
        @keydown=${u=>{u.key==="Escape"&&r()}}>
      <div>Skip this dose today? Tick any you did take.</div>
      <div class="checks">
        ${t.map(u=>l`<label class="check"><input type="checkbox"
          .checked=${d.includes(u)}
          @change=${c=>o(u,c.target.checked)}><span>${u}</span></label>`)}
      </div>
      <div class="item-actions">
        <button class=${d.length?"primary":""} data-action="confirm" ?disabled=${this.busy} @click=${h}>
          ${d.length?d.length===t.length?`Mark all ${n}`:`Mark ${d.length} ${n}, skip the rest`:"Skip the whole dose"}</button>
        <button data-safe data-action="keep" @click=${r}>Keep dose</button>
      </div>
    </div>`}renderDose(e,t){let i=this.detail.entities||{},n=re(e,t),r=e.attributes.schedule_type==="prn",d=e.attributes.scheduled_at||e.attributes.due_at,o=r?"":d?M(d,e.attributes.time_format):e.attributes.dose_time,h=e.attributes.medications,u=o?`${h} (${o})`:h,c=this.word(),m=e.entity_id,y=this.acting===m,_=i.pause_switches?.[m],w=n.key==="due"||n.key==="missed",E=V(String(h||""),this.detail.groups,e.attributes.amounts),k=p,X=Z(O(String(h||""),this.detail.groups)),q=e.attributes.skipped||[];return this.confirming===`skip:${m}`?k=X.length>1?this.askSkip(m,X,u):this.ask("Skip this dose today? No more reminders for it today.","Skip dose","Keep dose",()=>this.act(J,"skip_today",m,`Skipped for today: ${u}`)):n.key==="given"?k=l`<div class="item-actions"><button class="quiet" data-action="undo" ?disabled=${y}
        aria-label="Undo ${c}: ${u}"
        @click=${()=>this.act("switch","turn_off",m,`Marked not ${c}: ${u}`)}>Undo</button></div>`:n.key==="skipped"?k=l`<div class="item-actions"><button class="quiet" data-action="unskip" ?disabled=${y}
        aria-label="Undo skip: ${u}"
        @click=${()=>this.act(J,"unskip_today",m,`Skip undone: ${u}`)}>Undo skip</button></div>`:n.key==="paused"?_&&this.st(_)?.state==="on"&&(k=l`<div class="item-actions"><button data-action="resume" ?disabled=${this.acting===_}
          aria-label="Resume: ${u}"
          @click=${()=>this.act("switch","turn_off",_,`Resumed: ${u}`)}>Resume</button></div>`):k=l`<div class="item-actions">
        <button class=${w?"primary grow":"grow"} data-action="taken" ?disabled=${y}
          aria-label="Mark ${c}: ${u}"
          @click=${()=>this.act("switch","turn_on",m,`Marked ${c}: ${u}`)}>Mark ${c}</button>
        ${r?p:l`<button data-action="skip" ?disabled=${y} aria-label="Skip today: ${u}"
          @click=${()=>{this.tookAnyway=[],this.confirming=`skip:${m}`}}>Skip today</button>`}
      </div>`,l`<div class="item">
      <div class="item-what">
        <span class="time">${o}</span>
        <span class="chip ${n.key}">${this.chipLabel(n,e)}</span>
        <span class="name">${h}${E?l`<span class="meta">${E}</span>`:p}
          ${n.key==="given"&&q.length?l`<span class="meta">Not ${c}: ${Z(q).join(", ")}</span>`:p}</span>
      </div>
      ${k}
    </div>`}renderAsNeeded(){let e=this.detail.entities||{},t=this.asNeeded(e);if(!t.length)return p;let i=this.detail.setup?.time_format||"12h";return l`<div class="card" data-card="as-needed">
      <h3>As needed</h3>
      ${t.map(n=>{let r=n.entity_id,d=String(n.attributes.medications||""),o=e.as_needed?.[r]||{},h=V(d,this.detail.groups,n.attributes.amounts),u=Number(this.st(o.doses_today)?.state)||0,c=M(this.st(o.last_taken)?.state,i),m=O(d,this.detail.groups),y=m.length===1?this.supplyLive(m[0]):void 0,_=y?` ${Number(y.state)} on hand.`:"",w=this.st(o.guard)?.state==="on",E=()=>o.log?this.act("button","press",o.log,`Logged: ${d}`):this.act("switch","turn_on",r,`Logged: ${d}`);return l`<div class="item">
          <div class="item-what">
            <span class="name">${d}${h?l`<span class="meta">${h}</span>`:p}
              <span class="meta">${u?`${u} today${c?` \xB7 last ${c}`:""}`:"None today"}</span></span>
            ${w?l`<span class="chip missed">Limit reached</span>`:p}
          </div>
          ${this.confirming===`log:${r}`?this.ask(`Log a dose of ${d} now?${_}`,"Log dose","Cancel",E):l`<div class="item-actions"><button class="grow" data-action="log" aria-label="Log a dose: ${d}"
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
      </div>
      <div class="card">
        <h3>Recent reminders</h3>
        ${(n.recent||[]).length?(n.recent||[]).map(o=>l`<div class="row">
              <span class="meta">${M(o.time,d)} · ${this.st(o.dose)?.attributes?.medications||o.dose}</span>
              <span class="chip ${o.kind}">${xt[o.kind]||o.kind}${o.in_zone?"":" (away)"}</span></div>`):l`<div class="muted">No reminders yet.</div>`}
      </div>
    `}entitySelect(e,t,i,n={}){let r=d=>n[d]||d.charAt(0).toUpperCase()+d.slice(1);return l`<select aria-label=${i} ?disabled=${this.acting===t} @change=${d=>this.act("select","select_option",t,`${i}: ${r(d.target.value)}`,{option:d.target.value})}>
      ${(e.attributes.options||[]).map(d=>l`<option value=${d} ?selected=${d===e.state}>${r(d)}</option>`)}
    </select>`}doseSchema(){let e={days:{name:"days",selector:{select:{multiple:!0,mode:"list",options:tt}}},interval_days:{name:"interval_days",selector:v(1,365)},cycle_on:{name:"cycle_on",selector:v(1,365)},cycle_off:{name:"cycle_off",selector:v(0,365)},month_days:{name:"month_days",selector:{select:{multiple:!0,mode:"dropdown",options:Array.from({length:31},(t,i)=>String(i+1))}}},relative_count:{name:"relative_count",selector:v(2,12)},relative_offset_hours:{name:"relative_offset_hours",selector:v(.5,24,.5)},min_interval_hours:{name:"min_interval_hours",selector:v(0,48,.5)},max_per_day:{name:"max_per_day",selector:v(0,24)},anchor_date:{name:"anchor_date",selector:{date:{}}},end_date:{name:"end_date",selector:{date:{}}}};return[{name:"time",required:!0,selector:{time:{}}},{name:"meds",required:!0,selector:{select:{multiple:!0,custom_value:!0,mode:"dropdown",options:this.medOptions()}}},...this.ownMeds(this.form).map(t=>({name:$+t,selector:v(.25,99,.25)})),{name:"schedule_type",required:!0,selector:{select:{mode:"dropdown",options:Q([["weekdays","On days of the week"],["interval","Every N days"],["cycle","On/off cycle"],["monthly","Monthly"],["relative","Several a day, timed from the last"],...this.form.schedule_type==="prn"?[["prn","As needed"]]:[]])}}},...$e(this.form.schedule_type).map(t=>e[t]),...this.form.schedule_type==="relative"?[]:[{name:"ask_units",selector:{boolean:{}}}]]}medOptions(){let e=this.detail,t=e.groups||[],i=Z(Y(e.doses,e.medications,t).map(n=>n.name));return t.length?[...[...t].sort((n,r)=>n.name.localeCompare(r.name,void 0,{sensitivity:"base"})).map(n=>({value:n.name,label:`${n.name} (group: ${n.meds.join(", ")})`})),...i.map(n=>({value:n,label:n}))]:i}removal(e,t,i,n,r,d){return this.leaving?p:l`<div class="removal">
      ${this.confirming===e?this.ask(i,n,r,d,!0):l`<button class="danger" data-action="remove" @click=${()=>{this.confirming=e}}>${t}</button>`}
    </div>`}renderSchedule(){let e=this.detail,t=this.editing?.kind==="dose"&&this.editing.key===null,i=()=>this.haForm(this.doseSchema(),this.form,n=>this.form=this.withAmounts(n,this.ownMeds(n)));return l`<div class="card">
      ${(e.doses||[]).length?e.doses.map((n,r)=>({dose:n,i:r})).sort((n,r)=>String(n.dose.time).localeCompare(String(r.dose.time))||String(n.dose.meds).localeCompare(String(r.dose.meds),void 0,{sensitivity:"base"})).map(({dose:n,i:r})=>{if(this.asNeededEntry(n.meds)===n)return p;let d=this.editing?.kind==="dose"&&this.editing.key===r,o=n.schedule_type==="prn"?"":M(`T${n.time}`,e.setup?.time_format),h=V(String(n.meds||""),e.groups,Ze(n,e.groups));return l`<div class="item">
              <div class="item-what">
                <span class="time">${o}</span>
                <span class="name">${n.meds}
                  ${h?l`<span class="meta">${h}</span>`:p}
                  <span class="meta">${We(n)}${n.end_date?` until ${n.end_date}`:""}</span></span>
              </div>
              ${d?p:l`<div class="item-actions"><button data-action="edit"
                    aria-label="Edit: ${n.meds}${o?`, ${o}`:""}"
                    @click=${()=>this.leave(()=>this.editDose(r))}>Edit</button></div>`}
            </div>
            ${d?l`<div class="editor"><h3 tabindex="-1">Edit dose</h3>
                  <div class="meta">Changing the time or the medications starts this dose's history again.</div>
                  ${i()}
                  ${this.formFooter("Save dose",()=>this.saveDose(),this.cancelEdit)}
                  ${this.removal("delete-dose","Delete this dose",`Delete the ${o||"as-needed"} dose (${n.meds})? Its reminders stop.`,"Delete dose","Keep dose",()=>this.deleteDose(r))}
                </div>`:p}`}):l`<div class="muted">No doses yet.</div>`}
      <div class="meta">For something taken only when needed, turn on "Take as needed" on the medication.</div>
      ${t?l`<div class="editor"><h3 tabindex="-1">Add a dose</h3>${i()}
            ${this.formFooter("Save dose",()=>this.saveDose(),this.cancelEdit)}</div>`:l`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${()=>this.leave(()=>this.editDose(null))}>Add a dose</button></div>`}
    </div>`}askRefill(e,t,i){let n=e.supply_med,r=Number(this.refillAmount)||0,d=e.supply_refill_add?t+r:r,o=()=>{this.confirming=""};return l`<div class="confirm" role="group" aria-label="Refill ${n}"
        @keydown=${h=>{h.key==="Escape"&&o()}}>
      <label class="field">How many did you get?
        <input type="number" inputmode="decimal" min="0.25" step="0.25" .value=${String(this.refillAmount)}
          @input=${h=>{this.refillAmount=Number(h.target.value)}}></label>
      <div class="meta">${e.supply_refill_add?"Added to what is left. ":""}The count goes
        from ${t} to ${d}${i}.</div>
      <div class="item-actions">
        <button class="primary" data-action="confirm" ?disabled=${this.busy||r<=0}
          @click=${async()=>{let h=Number(this.refillAmount)||0,u=e.supply_refill_add?t+h:h;o(),!(h<=0)&&await this.run(()=>this.ws("supply/refill",{entry_id:this.detail.entry_id,med:n,amount:h}),`${n} refilled: ${u}${i} on hand`)}}>Refill</button>
        <button data-safe data-action="keep" @click=${o}>Cancel</button>
      </div>
    </div>`}renderSupplies(){let e=this.detail,t=e.entities||{},i=Y(e.doses,e.medications,e.groups).map(c=>c.name),n=new Set(Se(e.doses,e.groups)),r=new Set((e.supplies||[]).map(c=>c.supply_med)),d=Z(i.filter(c=>!r.has(c))),o=this.editing?.kind==="supply"&&!this.editing.key,h=[{name:"supply_med",required:!0,selector:{select:{mode:"dropdown",options:this.editing?.key?[this.editing.key]:d}}},{name:"supply_units",required:!0,selector:v(0,1e4)},{name:"supply_per_dose",required:!0,selector:v(0,99,.25)},{name:"supply_threshold",required:!0,selector:v(0,1e4)},{name:"supply_refill_to",required:!0,selector:v(0,1e4)},{name:"supply_unit",selector:{text:{}}},{name:"supply_refill_add",selector:{boolean:{}}},{name:"supply_cost",selector:v(0,1e5,.01)},{name:"supply_refills",selector:v(0,99)}],u=()=>this.haForm(h,this.form,c=>this.form=c);return l`<div class="card">
      ${(e.supplies||[]).length?[...e.supplies].sort((c,m)=>String(c.supply_med).localeCompare(String(m.supply_med),void 0,{sensitivity:"base"})).map(c=>{let m=c.supply_med,y=this.supplyLive(m),_=Number(y?y.state:c.supply_units),w=_<=Number(c.supply_threshold),E=c.supply_unit?` ${c.supply_unit}`:"",k=this.editing?.kind==="supply"&&this.editing.key===m,X=this.confirming===`refill:${m}`,q=[y?.attributes?.last_refill&&`Refilled ${y.attributes.last_refill}`,y?.attributes?.est_runout_date&&`runs out about ${y.attributes.est_runout_date}`].filter(Boolean).join(" \xB7 ");return l`<div class="item">
              <div class="item-what">
                <span class="name">${m}
                  <span class="meta">${_}${E} on hand · warn at ${c.supply_threshold}</span>
                  ${q?l`<span class="meta">${q}</span>`:p}
                  ${n.has(m)?p:l`<span class="meta">Not on a dose yet, so nothing counts it down.</span>`}</span>
                ${w?l`<span class="chip missed">Low</span>`:p}
              </div>
              ${k?p:X?this.askRefill(c,_,E):l`<div class="item-actions">
                    <button class=${w?"primary grow":"grow"} data-action="refill" aria-label="Refill: ${m}"
                      @click=${()=>{this.refillAmount=Number(c.supply_refill_to)||0,this.confirming=`refill:${m}`}}>Refill</button>
                    <button data-action="edit" aria-label="Edit supply: ${m}"
                      @click=${()=>this.leave(()=>this.editSupply(m))}>Edit</button>
                  </div>`}
            </div>
            ${k?l`<div class="editor"><h3 tabindex="-1">Edit supply</h3>${u()}
                  ${this.formFooter("Save supply",()=>this.saveSupply(),this.cancelEdit)}
                  ${this.removal("remove-supply","Stop tracking this supply",`Stop tracking the supply of ${m}?`,"Stop tracking","Keep",()=>this.deleteSupply(m))}
                </div>`:p}`}):l`<div class="muted">No supplies tracked yet.${i.length?"":" Add a medication first: a supply belongs to a medication."}</div>`}
      ${o?l`<div class="editor"><h3 tabindex="-1">Track a supply</h3>${u()}
            ${this.formFooter("Save supply",()=>this.saveSupply(),this.cancelEdit)}</div>`:d.length?l`<div class="item-actions add"><button class="primary" data-action="add"
              @click=${()=>this.leave(()=>this.editSupply(null))}>Track a supply</button></div>`:p}
    </div>`}renderMedications(){let e=this.detail,t=new Map((e.medications||[]).map(c=>[c.med_name,c])),i=Y(e.doses,e.medications,e.groups).sort((c,m)=>c.name.localeCompare(m.name,void 0,{sensitivity:"base"})),n=["full_name","strength","brand","prescribed_for","dosage"],r=this.editing?.kind==="medication"&&this.editing.key===null,d=[...new Set((e.medications||[]).map(c=>String(c.prescriber||"").trim()).filter(Boolean))],o=[{name:"med_name",required:!0,selector:{text:{}}},...n.map(c=>({name:c,selector:{text:{}}})),{name:"prescriber",selector:d.length?{select:{mode:"dropdown",custom_value:!0,options:d}}:{text:{}}},{name:"as_needed",selector:{boolean:{}}},...this.form.as_needed?[{name:"as_needed_amount",selector:v(.25,99,.25)},{name:"min_interval_hours",selector:v(0,48,.5)},{name:"max_per_day",selector:v(0,24)}]:[]],h=()=>this.haForm(o,this.form,c=>this.form=c),u=this.editing?.kind==="medication"&&this.editing.key!==null&&String(this.form.med_name||"").trim()!==this.editing.key;return l`${this.renderGroups()}<div class="card" data-card="medications">
      <h3>Medications</h3>
      ${i.map(({name:c,scheduled:m})=>{let y=t.get(c)||{},_=[y.full_name,y.strength,y.brand,y.prescribed_for&&`for ${y.prescribed_for}`,y.dosage,y.prescriber&&`prescribed by ${y.prescriber}`].filter(Boolean).join(" \xB7 "),w=this.editing?.kind==="medication"&&this.editing.key===c;return l`<div class="item">
          <div class="item-what">
            <span class="name">${c}<span class="meta">${_||"No details yet"}</span></span>
            ${this.asNeededEntry(c)?l`<span class="chip">As needed</span>`:p}
            ${m?p:l`<span class="chip">${y.stopped?`Stopped ${y.stopped}`:"Not scheduled"}</span>`}
          </div>
          ${w?p:l`<div class="item-actions"><button data-action="edit" aria-label="Edit: ${c}"
            @click=${()=>this.leave(()=>this.editMedication(c))}>Edit</button></div>`}
        </div>
        ${w?l`<div class="editor"><h3 tabindex="-1">Details</h3>${h()}
              ${u?l`<div class="meta">Renaming ${c}. Its supply, groups and doses follow the new
                name.</div>`:p}
              ${this.formFooter("Save medication",()=>this.saveMedication(),this.cancelEdit)}
              ${this.medicationRemoval(c,m)}
            </div>`:p}`})}
      ${i.length?p:l`<div class="muted">No medications yet.</div>`}
      ${r?l`<div class="editor"><h3 tabindex="-1">Add a medication</h3>${h()}
            ${this.formFooter("Save medication",()=>this.saveMedication(),this.cancelEdit)}</div>`:l`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${()=>this.leave(()=>this.editMedication(null))}>Add a medication</button></div>`}
    </div>`}renderGroups(){let e=this.detail,t=e.groups||[],i=this.editing?.kind==="group"&&this.editing.key===null,n=Z(Y(e.doses,e.medications,t).map(o=>o.name)),r=o=>[...o?[{name:"name",required:!0,selector:{text:{}}}]:[],{name:"meds",required:!0,selector:{select:{multiple:!0,custom_value:!0,mode:"dropdown",options:n}}},...(this.form.meds||[]).map(h=>({name:$+h,selector:v(.25,99,.25)}))],d=o=>this.haForm(r(o),this.form,h=>this.form=this.withAmounts(h,h.meds||[]));return l`<div class="card" data-card="groups">
      <h3>Groups</h3>
      ${t.length?p:l`<div class="meta">A group is a named set of medications, like "Morning pills",
        with how many of each. Put the group on a dose and one tap marks them all.</div>`}
      ${[...t].sort((o,h)=>o.name.localeCompare(h.name,void 0,{sensitivity:"base"})).map(o=>{let h=(e.doses||[]).filter(c=>P(String(c.meds||"")).includes(o.name)).length,u=this.editing?.kind==="group"&&this.editing.key===o.name;return l`<div class="item">
          <div class="item-what">
            <span class="name">${o.name}
              <span class="meta">${V(o.name,t,o.amounts)}</span>
              <span class="meta">${h?`Used by ${h} dose${h===1?"":"s"}`:"Not on any dose yet"}</span></span>
          </div>
          ${u?p:l`<div class="item-actions"><button data-action="edit-group"
            aria-label="Edit group: ${o.name}"
            @click=${()=>this.leave(()=>this.editGroup(o.name))}>Edit</button></div>`}
        </div>
        ${u?l`<div class="editor"><h3 tabindex="-1">Edit ${o.name}</h3>${d(!1)}
              ${this.formFooter("Save group",()=>this.saveGroup(),this.cancelEdit)}
              ${h?l`<div class="meta removal">Used by ${h} dose${h===1?"":"s"}. Take it out of
                    ${h===1?"that dose":"those doses"} on Schedule to delete it.</div>`:this.removal("delete-group","Delete this group",`Delete the group ${o.name}? Its medications stay on the list.`,"Delete group","Keep",()=>this.deleteGroup(o.name))}
            </div>`:p}`})}
      ${i?l`<div class="editor"><h3 tabindex="-1">Add a group</h3>${d(!0)}
            ${this.formFooter("Save group",()=>this.saveGroup(),this.cancelEdit)}</div>`:l`<div class="item-actions add"><button data-action="add-group"
            @click=${()=>this.leave(()=>this.editGroup(null))}>Add a group</button></div>`}
    </div>`}medicationRemoval(e,t){if(this.leaving)return p;let i=(this.detail.doses||[]).filter(r=>O(String(r.meds||""),this.detail.groups).includes(e)).length,n=`${i} dose${i===1?"":"s"}`;return this.confirming==="stop-med"?l`<div class="removal">${this.ask(`Stop ${e}? It is taken out of ${n} and its supply is no longer tracked. Its details are kept, marked stopped.`,"Stop taking","Keep",()=>this.deleteMedication(e,!0),!0)}</div>`:this.confirming==="remove-med"?l`<div class="removal">${this.ask(t?`Delete ${e}? It is taken out of ${n}, its supply is no longer tracked and its details are deleted.`:`Delete ${e} and its details?`,"Delete medication","Keep",()=>this.deleteMedication(e),!0)}</div>`:l`<div class="removal item-actions">
      ${t?l`<button data-action="stop"
        @click=${()=>{this.confirming="stop-med"}}>Stop taking</button>`:p}
      <button class="danger" data-action="remove"
        @click=${()=>{this.confirming="remove-med"}}>Delete</button>
    </div>`}section(e,t,i,n,r){return l`<section>
      <h3>${e}</h3>
      ${t?l`<div class="meta">${t}</div>`:p}
      ${this.haForm(i,n,r)}
    </section>`}deliverySchema(){return[{name:"delivery",required:!0,selector:{select:{mode:"list",options:Q([["live","On: send reminders to the phone"],["shadow","Test mode: log reminders, send nothing"],["off","Off: no reminders"]])}}},{name:"critical",selector:{boolean:{}}}]}watchSchema(){return(this.hass.config?.components||[]).includes("wrist_assistant")?[{name:"watch_device",selector:{device:{filter:[{integration:"wrist_assistant",model:"Apple Watch"}]}}}]:[]}watchLabel(){return et.watch_device}renderSendTo(){let e=this.detail,t=e.entities?.alert_to,i=this.st(t),n=i?.attributes?.options||[],r=(e.settings?.caretakers||[]).length,d=this.watchSchema();return l`<section>
      <h3>Send reminders to</h3>
      <div class="row">
        <span>${r?"Phones: each caretaker's (see Pet care)":l`Phone: ${e.setup?.notify||"not set"}`}
          <span class="meta">The phone is not chosen here. ${this.hass.user?.is_admin?'It is "Who to notify" in Setup.':"An administrator sets it."}</span></span>
        ${this.hass.user?.is_admin&&!r?l`<button data-action="open-setup" @click=${()=>this.showTab("setup")}>Change in Setup</button>`:p}
      </div>
      ${d.length?this.haForm(d,this.alertsForm,o=>this.alertsForm=o):p}
      ${n.length>1?l`<div class="row"><span>Use
            <span class="meta">Changes right away. A watch reminder cannot break through silent mode;
              the phone can.</span></span>${this.entitySelect(i,t,"Send reminders to",kt)}</div>`:l`<div class="meta">Phone only.${d.length?" To also use a watch, choose it above and save; Watch, and Phone and watch, then appear here.":" Sending to an Apple Watch needs the Wrist Assistant integration."}</div>`}
    </section>`}renderAlerts(){let e=this.detail.patient,t=h=>this.alertsForm=h,i=this.deliverySchema(),n=[{name:"alert_zones",selector:{entity:{domain:"zone",multiple:!0}}},{name:"travel_miles",required:!0,selector:v(5,2e3,5)}],r=[{name:"nag_interval",required:!0,selector:v(5,120,5)},{name:"nag_minutes",required:!0,selector:v(5,720,5)}],d=this.detail.settings.delivery==="live"&&this.alertsForm.delivery!=="live",o=this.st(this.detail.entities?.alerts)?.attributes?.places||[];return l`<div class="card">
      ${this.section("Delivery","Whether reminders are sent, and how loudly.",i,this.alertsForm,t)}
      ${this.renderSendTo()}
      ${this.section("Where",`Reminders repeat while ${e} is at one of these places. Away from them there is one notice, and reminders start on return.`,n,this.alertsForm,t)}
      ${this.section("Timing","How often Pill Watch reminds, and when it gives up.",r,this.alertsForm,t)}
      ${d?l`<div class="strip warn" role="status"><div><strong>! Saving this stops reminders
            reaching ${e}'s phone.</strong></div></div>`:p}
      ${this.formFooter("Save alerts",()=>this.saveAlerts())}
    </div>
    <div class="card">
      <h3>Trip spots</h3>
      <div class="meta">Places saved with "Remind me here". Reminders reach you there as they do at home.
        They clear on their own a day after you are back at a reminder place.</div>
      ${o.length?o.map((h,u)=>l`<div class="item">
            <div class="item-what"><span class="name">${h.name}
              <span class="meta">saved ${String(h.added||"").slice(0,10)}</span></span></div>
            ${this.confirming===`place:${u}`?this.ask(`Stop reminders at ${h.name}?`,"Stop reminders here","Keep",()=>this.run(()=>this.ws("place/remove",{entry_id:this.detail.entry_id,index:u}),`${h.name} removed`),!0):l`<div class="item-actions"><button data-action="remove-place" ?disabled=${this.busy}
                  aria-label="Remove ${h.name}" @click=${()=>{this.confirming=`place:${u}`}}>Remove</button></div>`}
          </div>`):l`<div class="muted">No trip spots saved.</div>`}
    </div>`}renderPet(){let e=this.detail.entities||{},t=this.st(e.whereabouts),i=[{name:"caretakers",selector:{entity:{domain:"person",multiple:!0}}},{name:"travels_with",selector:{entity:{domain:"person"}}}],n=this.detail.patient,r=this.isPet?{}:{boarded:"Away, cared for elsewhere"};return l`<div class="card">
      <div class="meta">Each caretaker gets ${n}'s reminders on their own phone. Whoever is at a reminder place
        gets the repeating ones; if nobody is, everyone gets one notice and the first one back is reminded.
        Caretakers can also manage ${n} here in Pill Watch.</div>
      ${this.haForm(i,this.petForm,d=>this.petForm=d)}
      ${t?l`<div class="row"><span>Whereabouts
        <span class="meta">Changes right away. ${this.isPet?"Boarded":"Away"} pauses every dose.</span></span>
        ${this.entitySelect(t,e.whereabouts,"Whereabouts",r)}</div>`:p}
      ${this.formFooter(this.isPet?"Save pet care":"Save caretakers",()=>this.savePetCare())}
    </div>`}renderSetup(){let e=this.detail.patient,t=m=>this.setupForm=m,i=this.setupForm,n=[{name:"patient_type",required:!0,selector:{select:{mode:"dropdown",options:St}}}],r=!this.detail.person,d=[{name:"notify",required:!r,selector:{select:{mode:"dropdown",custom_value:!0,options:this.detail.notify_services||[]}}}],o=["pause_switches","streak"].map(m=>({name:m,selector:{boolean:{}}})),h=[{name:"time_format",required:!0,selector:{select:{mode:"dropdown",options:Q([["12h","12-hour"],["24h","24-hour"]])}}},{name:"reset_time",required:!0,selector:{time:{}}}],u=this.detail.setup||{},c=["pause_switches","streak"].filter(m=>u[m]&&!i[m]);return l`<div class="card">
      ${this.section(`About ${e}`,"",n,i,t)}
      ${this.section("Who to notify",r?`${e}'s reminders go to the caretakers (${this.isPet?"Pet care":"Caretakers"} tab). This service is only used when none are chosen, and can be left empty.`:"",d,i,t)}
      ${this.section("Extras","Each one adds controls in Home Assistant. Leave off what you don't use.",o,i,t)}
      ${this.section("Display","",h,i,t)}
      ${c.length?l`<div class="strip warn" role="status"><div><strong>! Saving removes the controls of what you
            turned off.</strong>${c.includes("pause_switches")?" Every paused dose is resumed.":""}</div></div>`:p}
      ${this.formFooter("Save setup",()=>this.saveSetup())}
      <div class="meta removal">To link ${e} to a person and phone, open
        <a href=${Ee}>Configure in Home Assistant</a>.</div>
    </div>`}};g.styles=le`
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
  `,f([L({attribute:!1})],g.prototype,"hass",2),f([L({type:Boolean})],g.prototype,"narrow",2),f([L({attribute:!1})],g.prototype,"panel",2),f([b()],g.prototype,"patients",2),f([b()],g.prototype,"detail",2),f([b()],g.prototype,"single",2),f([b()],g.prototype,"tab",2),f([b()],g.prototype,"editing",2),f([b()],g.prototype,"form",2),f([b()],g.prototype,"alertsForm",2),f([b()],g.prototype,"petForm",2),f([b()],g.prototype,"setupForm",2),f([b()],g.prototype,"error",2),f([b()],g.prototype,"loadFailed",2),f([b()],g.prototype,"busy",2),f([b()],g.prototype,"acting",2),f([b()],g.prototype,"confirming",2),f([b()],g.prototype,"refillAmount",2),f([b()],g.prototype,"tookAnyway",2),f([b()],g.prototype,"leaving",2);var st="household-pill-watch-panel";customElements.get(st)?document.querySelector("home-assistant")?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:"Pill Watch was updated. Refresh this page to use the new version.",duration:0}})):customElements.define(st,g);export{g as HouseholdPillWatchPanel};
