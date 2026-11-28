/*! household_pill_watch frontend 0.12.0 */
var ne=Object.defineProperty;var ae=Object.getOwnPropertyDescriptor;var v=(a,s,t,e)=>{for(var i=e>1?void 0:e?ae(s,t):s,n=a.length-1,r;n>=0;n--)(r=a[n])&&(i=(e?r(s,t,i):r(i))||i);return e&&i&&ne(s,t,i),i};var Y=globalThis,J=Y.ShadowRoot&&(Y.ShadyCSS===void 0||Y.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,rt=Symbol(),Ct=new WeakMap,O=class{constructor(s,t,e){if(this._$cssResult$=!0,e!==rt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=t}get styleSheet(){let s=this.o,t=this.t;if(J&&s===void 0){let e=t!==void 0&&t.length===1;e&&(s=Ct.get(t)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),e&&Ct.set(t,s))}return s}toString(){return this.cssText}},Tt=a=>new O(typeof a=="string"?a:a+"",void 0,rt),ot=(a,...s)=>{let t=a.length===1?a[0]:s.reduce((e,i,n)=>e+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+a[n+1],a[0]);return new O(t,a,rt)},Nt=(a,s)=>{if(J)a.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of s){let e=document.createElement("style"),i=Y.litNonce;i!==void 0&&e.setAttribute("nonce",i),e.textContent=t.cssText,a.appendChild(e)}},dt=J?a=>a:a=>a instanceof CSSStyleSheet?(s=>{let t="";for(let e of s.cssRules)t+=e.cssText;return Tt(t)})(a):a;var{is:re,defineProperty:oe,getOwnPropertyDescriptor:de,getOwnPropertyNames:le,getOwnPropertySymbols:ce,getPrototypeOf:he}=Object,Z=globalThis,Rt=Z.trustedTypes,pe=Rt?Rt.emptyScript:"",ue=Z.reactiveElementPolyfillSupport,U=(a,s)=>a,q={toAttribute(a,s){switch(s){case Boolean:a=a?pe:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,s){let t=a;switch(s){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},Q=(a,s)=>!re(a,s),Mt={attribute:!0,type:String,converter:q,reflect:!1,useDefault:!1,hasChanged:Q};Symbol.metadata??=Symbol("metadata"),Z.litPropertyMetadata??=new WeakMap;var x=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,t=Mt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(s,t),!t.noAccessor){let e=Symbol(),i=this.getPropertyDescriptor(s,e,t);i!==void 0&&oe(this.prototype,s,i)}}static getPropertyDescriptor(s,t,e){let{get:i,set:n}=de(this.prototype,s)??{get(){return this[t]},set(r){this[t]=r}};return{get:i,set(r){let l=i?.call(this);n?.call(this,r),this.requestUpdate(s,l,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??Mt}static _$Ei(){if(this.hasOwnProperty(U("elementProperties")))return;let s=he(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(U("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(U("properties"))){let t=this.properties,e=[...le(t),...ce(t)];for(let i of e)this.createProperty(i,t[i])}let s=this[Symbol.metadata];if(s!==null){let t=litPropertyMetadata.get(s);if(t!==void 0)for(let[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let i=this._$Eu(t,e);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let t=[];if(Array.isArray(s)){let e=new Set(s.flat(1/0).reverse());for(let i of e)t.unshift(dt(i))}else s!==void 0&&t.push(dt(s));return t}static _$Eu(s,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(s.set(e,this[e]),delete this[e]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Nt(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,t,e){this._$AK(s,e)}_$ET(s,t){let e=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,e);if(i!==void 0&&e.reflect===!0){let n=(e.converter?.toAttribute!==void 0?e.converter:q).toAttribute(t,e.type);this._$Em=s,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(s,t){let e=this.constructor,i=e._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let n=e.getPropertyOptions(i),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:q;this._$Em=i;let l=r.fromAttribute(t,n.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(s,t,e,i=!1,n){if(s!==void 0){let r=this.constructor;if(i===!1&&(n=this[s]),e??=r.getPropertyOptions(s),!((e.hasChanged??Q)(n,t)||e.useDefault&&e.reflect&&n===this._$Ej?.get(s)&&!this.hasAttribute(r._$Eu(s,e))))return;this.C(s,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,t,{useDefault:e,reflect:i,wrapped:n},r){e&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,r??t??this[s]),n!==!0||r!==void 0)||(this._$AL.has(s)||(this.hasUpdated||e||(t=void 0),this._$AL.set(s,t)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[i,n]of e){let{wrapped:r}=n,l=this[i];r!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,n,l)}}let s=!1,t=this._$AL;try{s=this.shouldUpdate(t),s?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw s=!1,this._$EM(),e}s&&this._$AE(t)}willUpdate(s){}_$AE(s){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(s){}firstUpdated(s){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[U("elementProperties")]=new Map,x[U("finalized")]=new Map,ue?.({ReactiveElement:x}),(Z.reactiveElementVersions??=[]).push("2.1.2");var yt=globalThis,Pt=a=>a,X=yt.trustedTypes,Dt=X?X.createPolicy("lit-html",{createHTML:a=>a}):void 0,zt="$lit$",S=`lit$${Math.random().toFixed(9).slice(2)}$`,jt="?"+S,me=`<${jt}>`,T=document,j=()=>T.createComment(""),B=a=>a===null||typeof a!="object"&&typeof a!="function",gt=Array.isArray,ye=a=>gt(a)||typeof a?.[Symbol.iterator]=="function",lt=`[ 	
\f\r]`,z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ft=/-->/g,Lt=/>/g,E=RegExp(`>|${lt}(?:([^\\s"'>=/]+)(${lt}*=${lt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ot=/'/g,Ut=/"/g,Bt=/^(?:script|style|textarea|title)$/i,ft=a=>(s,...t)=>({_$litType$:a,strings:s,values:t}),o=ft(1),Me=ft(2),Pe=ft(3),N=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),qt=new WeakMap,C=T.createTreeWalker(T,129);function Ht(a,s){if(!gt(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return Dt!==void 0?Dt.createHTML(s):s}var ge=(a,s)=>{let t=a.length-1,e=[],i,n=s===2?"<svg>":s===3?"<math>":"",r=z;for(let l=0;l<t;l++){let d=a[l],p,u,h=-1,m=0;for(;m<d.length&&(r.lastIndex=m,u=r.exec(d),u!==null);)m=r.lastIndex,r===z?u[1]==="!--"?r=Ft:u[1]!==void 0?r=Lt:u[2]!==void 0?(Bt.test(u[2])&&(i=RegExp("</"+u[2],"g")),r=E):u[3]!==void 0&&(r=E):r===E?u[0]===">"?(r=i??z,h=-1):u[1]===void 0?h=-2:(h=r.lastIndex-u[2].length,p=u[1],r=u[3]===void 0?E:u[3]==='"'?Ut:Ot):r===Ut||r===Ot?r=E:r===Ft||r===Lt?r=z:(r=E,i=void 0);let y=r===E&&a[l+1].startsWith("/>")?" ":"";n+=r===z?d+me:h>=0?(e.push(p),d.slice(0,h)+zt+d.slice(h)+S+y):d+S+(h===-2?l:y)}return[Ht(a,n+(a[t]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),e]},H=class a{constructor({strings:s,_$litType$:t},e){let i;this.parts=[];let n=0,r=0,l=s.length-1,d=this.parts,[p,u]=ge(s,t);if(this.el=a.createElement(p,e),C.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=C.nextNode())!==null&&d.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(zt)){let m=u[r++],y=i.getAttribute(h).split(S),b=/([.?@])?(.*)/.exec(m);d.push({type:1,index:n,name:b[2],strings:y,ctor:b[1]==="."?ht:b[1]==="?"?pt:b[1]==="@"?ut:D}),i.removeAttribute(h)}else h.startsWith(S)&&(d.push({type:6,index:n}),i.removeAttribute(h));if(Bt.test(i.tagName)){let h=i.textContent.split(S),m=h.length-1;if(m>0){i.textContent=X?X.emptyScript:"";for(let y=0;y<m;y++)i.append(h[y],j()),C.nextNode(),d.push({type:2,index:++n});i.append(h[m],j())}}}else if(i.nodeType===8)if(i.data===jt)d.push({type:2,index:n});else{let h=-1;for(;(h=i.data.indexOf(S,h+1))!==-1;)d.push({type:7,index:n}),h+=S.length-1}n++}}static createElement(s,t){let e=T.createElement("template");return e.innerHTML=s,e}};function P(a,s,t=a,e){if(s===N)return s;let i=e!==void 0?t._$Co?.[e]:t._$Cl,n=B(s)?void 0:s._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(a),i._$AT(a,t,e)),e!==void 0?(t._$Co??=[])[e]=i:t._$Cl=i),i!==void 0&&(s=P(a,i._$AS(a,s.values),i,e)),s}var ct=class{constructor(s,t){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:t},parts:e}=this._$AD,i=(s?.creationScope??T).importNode(t,!0);C.currentNode=i;let n=C.nextNode(),r=0,l=0,d=e[0];for(;d!==void 0;){if(r===d.index){let p;d.type===2?p=new G(n,n.nextSibling,this,s):d.type===1?p=new d.ctor(n,d.name,d.strings,this,s):d.type===6&&(p=new mt(n,this,s)),this._$AV.push(p),d=e[++l]}r!==d?.index&&(n=C.nextNode(),r++)}return C.currentNode=T,i}p(s){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(s,e,t),t+=e.strings.length-2):e._$AI(s[t])),t++}},G=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,t,e,i){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=s,this._$AB=t,this._$AM=e,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,t=this._$AM;return t!==void 0&&s?.nodeType===11&&(s=t.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,t=this){s=P(this,s,t),B(s)?s===c||s==null||s===""?(this._$AH!==c&&this._$AR(),this._$AH=c):s!==this._$AH&&s!==N&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):ye(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==c&&B(this._$AH)?this._$AA.nextSibling.data=s:this.T(T.createTextNode(s)),this._$AH=s}$(s){let{values:t,_$litType$:e}=s,i=typeof e=="number"?this._$AC(s):(e.el===void 0&&(e.el=H.createElement(Ht(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===i)this._$AH.p(t);else{let n=new ct(i,this),r=n.u(this.options);n.p(t),this.T(r),this._$AH=n}}_$AC(s){let t=qt.get(s.strings);return t===void 0&&qt.set(s.strings,t=new H(s)),t}k(s){gt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,i=0;for(let n of s)i===t.length?t.push(e=new a(this.O(j()),this.O(j()),this,this.options)):e=t[i],e._$AI(n),i++;i<t.length&&(this._$AR(e&&e._$AB.nextSibling,i),t.length=i)}_$AR(s=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);s!==this._$AB;){let e=Pt(s).nextSibling;Pt(s).remove(),s=e}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},D=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,t,e,i,n){this.type=1,this._$AH=c,this._$AN=void 0,this.element=s,this.name=t,this._$AM=i,this.options=n,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=c}_$AI(s,t=this,e,i){let n=this.strings,r=!1;if(n===void 0)s=P(this,s,t,0),r=!B(s)||s!==this._$AH&&s!==N,r&&(this._$AH=s);else{let l=s,d,p;for(s=n[0],d=0;d<n.length-1;d++)p=P(this,l[e+d],t,d),p===N&&(p=this._$AH[d]),r||=!B(p)||p!==this._$AH[d],p===c?s=c:s!==c&&(s+=(p??"")+n[d+1]),this._$AH[d]=p}r&&!i&&this.j(s)}j(s){s===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},ht=class extends D{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===c?void 0:s}},pt=class extends D{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==c)}},ut=class extends D{constructor(s,t,e,i,n){super(s,t,e,i,n),this.type=5}_$AI(s,t=this){if((s=P(this,s,t,0)??c)===N)return;let e=this._$AH,i=s===c&&e!==c||s.capture!==e.capture||s.once!==e.once||s.passive!==e.passive,n=s!==c&&(e===c||i);i&&this.element.removeEventListener(this.name,this,e),n&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},mt=class{constructor(s,t,e){this.element=s,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(s){P(this,s)}};var fe=yt.litHtmlPolyfillSupport;fe?.(H,G),(yt.litHtmlVersions??=[]).push("3.3.3");var Gt=(a,s,t)=>{let e=t?.renderBefore??s,i=e._$litPart$;if(i===void 0){let n=t?.renderBefore??null;e._$litPart$=i=new G(s.insertBefore(j(),n),n,void 0,t??{})}return i._$AI(a),i};var vt=globalThis,A=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=Gt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return N}};A._$litElement$=!0,A.finalized=!0,vt.litElementHydrateSupport?.({LitElement:A});var ve=vt.litElementPolyfillSupport;ve?.({LitElement:A});(vt.litElementVersions??=[]).push("4.2.2");var _e={attribute:!0,type:String,converter:q,reflect:!1,hasChanged:Q},be=(a=_e,s,t)=>{let{kind:e,metadata:i}=t,n=globalThis.litPropertyMetadata.get(i);if(n===void 0&&globalThis.litPropertyMetadata.set(i,n=new Map),e==="setter"&&((a=Object.create(a)).wrapped=!0),n.set(t.name,a),e==="accessor"){let{name:r}=t;return{set(l){let d=s.get.call(this);s.set.call(this,l),this.requestUpdate(r,d,a,!0,l)},init(l){return l!==void 0&&this.C(r,void 0,a,l),l}}}if(e==="setter"){let{name:r}=t;return function(l){let d=this[r];s.call(this,l),this.requestUpdate(r,d,a,!0,l)}}throw Error("Unsupported decorator location: "+e)};function F(a){return(s,t)=>typeof t=="object"?be(a,s,t):((e,i,n)=>{let r=i.hasOwnProperty(n);return i.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(i,n):void 0})(a,s,t)}function _(a){return F({...a,state:!0,attribute:!1})}var It=["mon","tue","wed","thu","fri","sat","sun"],$e={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function R(a,s){let t=/T(\d{2}):(\d{2})/.exec(a||"");if(!t)return"";let e=Number(t[1]);return s==="24h"?`${t[1]}:${t[2]}`:`${(e+11)%12+1}:${t[2]} ${e<12?"AM":"PM"}`}function et(a,s){let t=a.attributes||{};return t.paused?{key:"paused",label:"Paused"}:a.state==="on"?{key:"given",label:"Given"}:t.skipped_today?{key:"skipped",label:"Skipped"}:t.missed?{key:"missed",label:"Missed"}:t.scheduled_at&&Date.parse(t.scheduled_at)<=s?{key:"due",label:"Due now"}:{key:"upcoming",label:"Upcoming"}}function Wt(a){switch(a.schedule_type){case"interval":return Number(a.interval_days)===1?"Every day":`Every ${a.interval_days} days`;case"cycle":return`${a.cycle_on} days on, ${a.cycle_off} off`;case"monthly":return`Monthly on ${(a.month_days||[]).join(", ")}`;case"prn":return"As needed";case"relative":return`${a.relative_count} a day, ${a.relative_offset_hours} h apart`;default:{let s=a.days&&a.days.length?a.days:It;if(s.length===7)return"Every day";let t=new Set(s);return s.length===2&&t.has("sat")&&t.has("sun")?"Weekends":s.length===5&&!t.has("sat")&&!t.has("sun")?"Weekdays":It.filter(e=>t.has(e)).map(e=>$e[e]).join(", ")}}}var Kt={weekdays:["days","anchor_date","end_date"],interval:["interval_days","anchor_date","end_date"],cycle:["cycle_on","cycle_off","anchor_date","end_date"],monthly:["month_days","anchor_date","end_date"],relative:["relative_count","relative_offset_hours","days","anchor_date","end_date"],prn:["min_interval_hours","max_per_day"]};function _t(a){return Kt[a||"weekdays"]||Kt.weekdays}function Vt(a){let s=a.schedule_type||"weekdays",t={time:String(a.time||"").slice(0,5),meds:(Array.isArray(a.meds)?a.meds:[a.meds||""]).map(i=>String(i).trim()).filter(Boolean).join(", "),schedule_type:s};for(let i of _t(s)){let n=a[i];n==null||n===""||Array.isArray(n)&&!n.length||(t[i]=i==="month_days"?n.map(r=>Number(r)):n)}a.dose_units!==void 0&&a.dose_units!==null&&a.dose_units!==""&&(t.dose_units=Number(a.dose_units)),a.ask_units!==void 0&&(t.ask_units=!!a.ask_units);let e=$t(a,M(t.meds));return e&&(t.amounts=e),t}function Yt(a){let s={...a};return Array.isArray(s.month_days)&&(s.month_days=s.month_days.map(String)),s.meds=M(String(a.meds||"")),delete s.amounts,Object.assign(s,bt(a.amounts)),s}var w="amount__";function bt(a){let s={};for(let[t,e]of Object.entries(a||{}))s[w+t]=Number(e);return s}function $t(a,s){let t={},e=!1;for(let i of s){let n=a[w+i];n==null||n===""||(e=!0,Number(n)>0&&(t[i]=Number(n)))}return e?t:void 0}function Jt(a,s,t){let e={...a};for(let i of s)(e[w+i]===void 0||e[w+i]===null)&&(e[w+i]=t(i));return e}var wt=(a,s)=>(s||[]).find(t=>t.name.toLowerCase()===a.toLowerCase());function st(a,s){return!!wt(a,s)}function I(a,s){let t=[],e=new Set;for(let i of M(a))for(let n of wt(i,s)?.meds||[i])e.has(n.toLowerCase())||(e.add(n.toLowerCase()),t.push(n));return t}function Zt(a,s){let t={};for(let[i,n]of Object.entries(a.amounts||{}))t[i.toLowerCase()]=Number(n);let e={};for(let i of M(String(a.meds||""))){let n=wt(i,s);if(!n){t[i.toLowerCase()]!==void 0&&(e[i]=t[i.toLowerCase()]);continue}for(let r of n.meds){let l=Object.entries(n.amounts||{}).find(([p])=>p.toLowerCase()===r.toLowerCase()),d=t[r.toLowerCase()]??(l?Number(l[1]):void 0);d!==void 0&&(e[r]=d)}}return e}function K(a,s,t={}){let e=M(a).some(r=>st(r,s)),i=r=>Object.entries(t||{}).find(([l])=>l.toLowerCase()===r.toLowerCase())?.[1],n=I(a,s);return!e&&!n.some(r=>i(r)!==void 0&&Number(i(r))!==1)?"":n.map(r=>i(r)!==void 0&&Number(i(r))!==1?`${r} \xD7${i(r)}`:r).join(", ")}var we=["supply_units","supply_per_dose","supply_threshold","supply_refill_to"];function Qt(a){let s={supply_med:a.supply_med};for(let t of we)s[t]=Number(a[t]??0);s.supply_unit=String(a.supply_unit||"").trim(),s.supply_refill_add=!!a.supply_refill_add;for(let t of["supply_cost","supply_refills"])a[t]!==void 0&&a[t]!==null&&a[t]!==""&&(s[t]=Number(a[t]));return s}function M(a){return a.split(/\s*(?:,|&|\+|\s\/\s)\s*/).map(s=>s.trim()).filter(Boolean)}function kt(a,s=[]){let t=new Set;for(let e of a||[])for(let i of I(String(e.meds||""),s))t.add(i);return[...t]}function W(a,s,t=[]){let e=kt(a,t),i=new Set(e),n=t.flatMap(l=>l.meds),r=[...(s||[]).map(l=>String(l.med_name||"").trim()),...n].filter(l=>l&&!i.has(l)&&!st(l,t));return[...e.map(l=>({name:l,scheduled:!0})),...[...new Set(r)].map(l=>({name:l,scheduled:!1}))]}function it(a){return a.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function Xt(a,s){let t={};for(let e of a){let i=et(e,s).key;t[i]=(t[i]||0)+1}return t}var xt="household_pill_watch",St="/config/integrations/integration/household_pill_watch",te={time:"Time",meds:"Medications",med_name:"Medication name",name:"Group name",schedule_type:"Repeats",days:"Days",interval_days:"Every N days",cycle_on:"Days on",cycle_off:"Days off",month_days:"Days of the month",relative_count:"Doses per day",relative_offset_hours:"Hours between doses",min_interval_hours:"At least this many hours apart (0 = no limit)",max_per_day:"At most this many a day (0 = no limit)",anchor_date:"Start date",end_date:"End date",ask_units:"Ask for the amount each time",supply_med:"Medication",supply_units:"On hand now",supply_per_dose:"Used per dose, when a dose or group doesn't say",supply_threshold:"Warn when at or below",supply_refill_to:"A full supply is",supply_unit:"Counted in (tablets, ml...)",supply_refill_add:"A refill adds a full supply to what is left",supply_cost:"Cost per unit",supply_refills:"Refills left on the prescription",full_name:"Full name",strength:"Strength",brand:"Brand",prescribed_for:"Prescribed for",dosage:"Dosage instructions",prescriber:"Prescribing doctor",as_needed:"Take as needed (no schedule)",as_needed_amount:"How many each time",delivery:"Reminders",critical:"Break through silent mode",watch_device:"Apple Watch (optional)",alert_zones:"Reminder places",travel_miles:'Ask "Are you travelling?" beyond (miles)',nag_interval:"Remind again every (minutes)",nag_minutes:"Mark as missed after (minutes)",caretakers:"Caretakers",travels_with:"Travels with",patient_type:"This is a",notify:"Send reminders to",skip_buttons:"Skip button for each medication",plan_view:"Pill-box plan",pause_switches:"Pause switch for each dose",streak:"Streak counter",time_format:"Time format",reset_time:"New day starts at"},ke={name:'Like "Morning pills". A dose uses the group by this name, so it cannot be changed later.',meds:"",ask_units:"For a dose whose amount varies. You enter the amount when you mark it.",as_needed:'No reminders. It gets a "Log a dose" button on Today, for when one is taken.',supply_cost:"0 means don't track cost.",supply_refills:"Counts down by one each refill. 0 means don't track.",critical:"The phone sounds even when muted or on Do Not Disturb.",watch_device:"Only for sending reminders to a watch as well. Leave empty for phone only.",alert_zones:"Leave empty to use Home.",travel_miles:"Further than this from the last reminder place, the reminder asks whether to remind you where you are.",nag_interval:"While a dose is due and unmarked.",nag_minutes:"A dose not marked this long after its time is recorded as Missed, and its reminders stop.",caretakers:"They get this pet's reminders: whoever is at a reminder place is reminded.",travels_with:"While its Whereabouts is Travelling, the pet follows this person's time zone.",patient_type:'Pets say "Given" instead of "Taken" and get a Pet care tab.',notify:"The Home Assistant notify service that receives the reminders, usually the phone's.",skip_buttons:"When a dose has several medications, adds a button to mark it while leaving one out.",plan_view:"Adds a day-by-day view for filling a pill organiser.",pause_switches:"Pauses one dose until you resume it. A paused dose sends no reminders and is not counted missed.",streak:"Counts days in a row with every dose marked.",reset_time:"Doses go back to not marked at this time. Keep it between the last dose of one day and the first of the next."},xe={phone:"Phone",watch:"Watch",both:"Phone and watch"},Se={nag:"Reminder",notice:"Away notice",travel:"Travelling?",missed:"Missed",clear:"Cleared"},V=a=>a.map(([s,t])=>({value:s,label:t})),ee=V([["mon","Mon"],["tue","Tue"],["wed","Wed"],["thu","Thu"],["fri","Fri"],["sat","Sat"],["sun","Sun"]]),Ae=V([["person","Person"],["dog","Dog"],["cat","Cat"],["bird","Bird"],["rabbit","Rabbit"],["other","Other pet"]]),f=(a,s,t=1)=>({number:{min:a,max:s,step:t,mode:"box"}}),L=a=>JSON.stringify(a??null),g=class extends A{constructor(){super(...arguments);this.narrow=!1;this.patients=null;this.detail=null;this.single=!1;this.tab="today";this.editing=null;this.form={};this.alertsForm={};this.petForm={};this.setupForm={};this.error="";this.loadFailed=!1;this.busy=!1;this.acting="";this.confirming="";this.leaving=null;this._loaded=!1;this._linked=!1;this._formBase="";this.usualAmount=t=>{let e=(this.detail.supplies||[]).find(i=>i.supply_med===t);return e&&Number(e.supply_per_dose)||1};this.cancelEdit=()=>{this.editing=null,this.error="",this.confirming=""}}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this.requestUpdate(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer)}willUpdate(){this.hass&&!this._loaded&&(this._loaded=!0,this.loadPatients())}updated(t){if((t.has("confirming")&&this.confirming||t.has("leaving")&&this.leaving)&&this.shadowRoot?.querySelector("[data-safe]")?.focus(),t.has("editing")&&this.editing){let e=this.shadowRoot?.querySelector(".editor"),i=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;e?.scrollIntoView?.({behavior:i?"auto":"smooth",block:"start"}),e?.querySelector("h3")?.focus({preventScroll:!0})}t.has("tab")&&this.shadowRoot?.querySelector(".tab[aria-selected='true']")?.scrollIntoView?.({block:"nearest",inline:"nearest"})}get isPet(){return(this.detail?.patient_type||"person")!=="person"}word(t=this.detail?.patient_type){return(t||"person")==="person"?"taken":"given"}chipLabel(t,e,i){return t.key==="given"?this.word(i)==="taken"?"Taken":"Given":t.key==="upcoming"&&e?.attributes?.schedule_type==="prn"?"As needed":t.label}ws(t,e={}){return this.hass.callWS({type:`${xt}/${t}`,...e})}async loadPatients(){this.loadFailed=!1,this.error="";let t;try{t=await this.ws("patients")}catch(i){this.patients=null,this.loadFailed=!0,this.error=i?.message||"No reply from Home Assistant";return}if(this.single=t.length===1,this.patients=t,this.detail)return;let e=this.single?t[0]:void 0;if(!e&&!this._linked){let i=new URLSearchParams(window.location.search).get("entry");e=t.find(n=>n.entry_id===i)}this._linked=!0,e&&await this.openPatient(e.entry_id)}async openPatient(t){this.editing=null,this.error="",this.confirming="",this.tab="today",this.acting=t;try{await this.reloadDetail(t)}catch(e){let i=(this.patients||[]).find(r=>r.entry_id===t)?.patient||"this entry",n=e?.message||String(e);this.single?(this.loadFailed=!0,this.error=`Couldn't open ${i}: ${n}`):this.error=`Couldn't open ${i}: ${n}. Tap to try again.`}finally{this.acting=""}}async reloadDetail(t=this.detail?.entry_id){this.detail=await this.ws("patient",{entry_id:t}),this.resetForms()}alertsBase(){let t=this.detail,e={...t.settings,nag_minutes:t.reminder?.nag_minutes,nag_interval:t.reminder?.nag_interval};return delete e.caretakers,delete e.travels_with,e}resetForms(){let t=this.detail;this.alertsForm=this.alertsBase(),this.petForm={caretakers:t.settings.caretakers||[],travels_with:t.settings.travels_with||""},this.setupForm={...t.setup||{}}}back(){this.detail=null,this.editing=null,this.error="",this.confirming="",this.loadPatients()}toast(t){this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:t},bubbles:!0,composed:!0}))}async run(t,e){this.busy=!0,this.error="";try{return await t(),e&&this.toast(e),!0}catch(i){return this.error=i?.message||String(i),!1}finally{this.busy=!1}}differs(t,e){return Object.keys(t).some(i=>L(t[i])!==L(e?.[i]))}dirty(){if(!this.detail)return!1;if(this.editing)return L(this.form)!==this._formBase;let t=this.detail;return this.tab==="alerts"?this.differs(this.alertsForm,this.alertsBase()):this.tab==="pet"?L(this.petForm.caretakers||[])!==L(t.settings.caretakers||[])||(this.petForm.travels_with||"")!==(t.settings.travels_with||""):this.tab==="setup"?this.differs(this.setupForm,t.setup):!1}subject(){return this.editing?`this ${this.editing.kind}`:this.tab==="alerts"?"the alert settings":this.tab==="pet"?"pet care":"setup"}leave(t){if(this.dirty()){this.leaving=t;return}this.editing=null,t()}async saveCurrent(){return this.editing?.kind==="dose"?this.saveDose():this.editing?.kind==="supply"?this.saveSupply():this.editing?.kind==="medication"?this.saveMedication():this.editing?.kind==="group"?this.saveGroup():this.tab==="alerts"?this.saveAlerts():this.tab==="pet"?this.savePetCare():this.saveSetup()}async guardSave(){let t=this.leaving;await this.saveCurrent()&&(this.leaving=null,t?.())}guardDiscard(){let t=this.leaving;this.leaving=null,this.editing=null,this.error="",this.resetForms(),t?.()}showTab(t){t!==this.tab&&this.leave(()=>{this.tab=t,this.error="",this.confirming=""})}st(t){return t?this.hass?.states?.[t]:void 0}asNeeded(t){return(t?.dose_switches||[]).map(e=>this.st(e)).filter(e=>e&&e.attributes.medications!==void 0&&e.attributes.schedule_type==="prn")}todayDoses(t){return(t?.dose_switches||[]).map(e=>this.st(e)).filter(e=>e&&e.attributes.medications!==void 0).filter(e=>e.attributes.scheduled_today&&e.attributes.schedule_type!=="prn").sort((e,i)=>String(e.attributes.scheduled_at||e.attributes.dose_time).localeCompare(String(i.attributes.scheduled_at||i.attributes.dose_time)))}async act(t,e,i,n,r={}){this.acting||(this.acting=i,await this.run(()=>this.hass.callService(t,e,{entity_id:i,...r}),n),this.acting="")}async remindHere(){let t="";await this.run(async()=>{t=(await this.ws("place/add",{entry_id:this.detail.entry_id}))?.place?.name||"this spot"},""),t&&this.toast(`Saved "${t}". Reminders now reach you here.`)}open(t,e){this.error="",this.confirming="",this.editing=t,this.form=e,this._formBase=L(e)}ownMeds(t){return(Array.isArray(t.meds)?t.meds:[]).filter(e=>!st(e,this.detail.groups))}withAmounts(t,e){return Jt(t,e,this.usualAmount)}editDose(t){let e=t===null?{time:"08:00",meds:[],schedule_type:"weekdays",days:ee.map(i=>i.value),ask_units:!1}:Yt(this.detail.doses[t]);this.open({kind:"dose",key:t},this.withAmounts(e,this.ownMeds(e)))}editGroup(t){let e=(this.detail.groups||[]).find(n=>n.name===t),i=e?{meds:[...e.meds],...bt(e.amounts)}:{name:"",meds:[]};this.open({kind:"group",key:t},this.withAmounts(i,i.meds))}async saveGroup(){let t=this.form.meds||[],e={name:this.editing?.key??String(this.form.name||"").trim(),meds:t,amounts:$t(this.form,t)||{}},i=await this.run(()=>this.ws("group/save",{entry_id:this.detail.entry_id,group:e}),"Group saved");return i&&(this.editing=null,await this.reloadDetail()),i}async deleteGroup(t){await this.run(()=>this.ws("group/remove",{entry_id:this.detail.entry_id,name:t}),`${t} deleted`)&&(this.editing=null,await this.reloadDetail())}async saveDose(){let t={entry_id:this.detail.entry_id,dose:Vt(this.form)};this.editing?.key!==null&&this.editing?.key!==void 0&&(t.index=this.editing.key);let e=await this.run(()=>this.ws("dose/save",t),"Dose saved");return e&&(this.editing=null,await this.reloadDetail()),e}async deleteDose(t){await this.run(()=>this.ws("dose/remove",{entry_id:this.detail.entry_id,index:t}),"Dose deleted")&&(this.editing=null,await this.reloadDetail())}supplyLive(t){return this.st(this.detail.entities?.supplies?.[it(t)])}editSupply(t){let e=(this.detail.supplies||[]).find(n=>n.supply_med===t),i=e?this.supplyLive(e.supply_med):void 0;this.open({kind:"supply",key:t},e?{supply_cost:0,supply_refills:0,...e,...i?{supply_units:Number(i.state)}:{}}:{supply_med:"",supply_units:30,supply_per_dose:1,supply_threshold:7,supply_refill_to:30,supply_cost:0,supply_refills:0})}async saveSupply(){let t=Qt(this.form),e=this.detail.entities?.supplies?.[it(String(t.supply_med||""))],i=this.st(e),n=await this.run(async()=>{this.editing?.key&&i&&Number(i.state)!==t.supply_units&&await this.hass.callService("number","set_value",{entity_id:e,value:t.supply_units}),await this.ws("supply/save",{entry_id:this.detail.entry_id,supply:t})},"Supply saved");return n&&(this.editing=null,await this.reloadDetail()),n}async deleteSupply(t){await this.run(()=>this.ws("supply/remove",{entry_id:this.detail.entry_id,med:t}),`Stopped tracking ${t}`)&&(this.editing=null,await this.reloadDetail())}asNeededEntry(t){return(this.detail.doses||[]).find(e=>e.schedule_type==="prn"&&String(e.meds||"").trim().toLowerCase()===String(t||"").trim().toLowerCase())}editMedication(t){let e=(this.detail.medications||[]).find(n=>n.med_name===t),i=this.asNeededEntry(t);this.open({kind:"medication",key:t},{...e||{},med_name:t??"",as_needed:!!i,as_needed_amount:Number(Object.values(i?.amounts||{})[0])||this.usualAmount(t||""),min_interval_hours:Number(i?.min_interval_hours)||0,max_per_day:Number(i?.max_per_day)||0})}async saveMedication(){let{as_needed:t,as_needed_amount:e,min_interval_hours:i,max_per_day:n,...r}=this.form,l={...r,med_name:String(this.form.med_name||"").trim(),as_needed:{on:!!t,amount:Number(e)||1,min_interval_hours:Number(i)||0,max_per_day:Number(n)||0}},d=await this.run(()=>this.ws("medication/save",{entry_id:this.detail.entry_id,medication:l}),"Medication saved");return d&&(this.editing=null,await this.reloadDetail()),d}async deleteMedication(t,e=!1){await this.run(()=>this.ws("medication/remove",{entry_id:this.detail.entry_id,name:t,keep_details:e}),e?`${t} stopped`:`${t} deleted`)&&(this.editing=null,await this.reloadDetail())}async saveAlerts(){let t=this.alertsForm,e={delivery:t.delivery,critical:!!t.critical,travel_miles:Number(t.travel_miles),alert_zones:t.alert_zones&&t.alert_zones.length?t.alert_zones:["zone.home"]};t.watch_device!==void 0&&(e.watch_device=t.watch_device||null);let i={nag_minutes:Number(t.nag_minutes),nag_interval:Number(t.nag_interval)},n=await this.run(()=>this.ws("alerts/save",{entry_id:this.detail.entry_id,settings:e,reminder:i}),"Alert settings saved");return n&&await this.reloadDetail(),n}async savePetCare(){let t={caretakers:this.petForm.caretakers||[],travels_with:this.petForm.travels_with||null},e=await this.run(()=>this.ws("settings/update",{entry_id:this.detail.entry_id,settings:t}),"Pet care saved");return e&&await this.reloadDetail(),e}async saveSetup(){let t={...this.setupForm,reset_time:String(this.setupForm.reset_time||"00:01").slice(0,5)},e=await this.run(()=>this.ws("setup/save",{entry_id:this.detail.entry_id,setup:t}),"Setup saved");return e&&await this.reloadDetail(),e}render(){if(!this.hass)return c;let t=this.detail&&!this.single;return o`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        ${t?o`<button class="icon" data-action="back" title="All people and pets" aria-label="All people and pets"
              @click=${()=>this.leave(()=>this.back())}>←</button>`:c}
        <h1>${this.detail?this.detail.patient:"Pill Watch"}</h1>
        <span class="spacer"></span>
        ${this.hass.user?.is_admin?o`<a class="link" href=${St}>Add a person or pet</a>`:c}
      </div>
      <div class="content">
        ${this.error&&!this.loadFailed&&!this.errorIsInline()?o`<div class="strip danger" role="alert">${this.error}</div>`:c}
        ${this.loadFailed||!this.detail?this.renderOverview():this.renderPatient()}
      </div>
    `}errorIsInline(){return!!this.detail&&(this.editing!==null||this.tab==="alerts"||this.tab==="pet"||this.tab==="setup")}inlineError(){return this.error?o`<div class="error" role="alert">${this.error}</div>`:c}ask(t,e,i,n,r=!1){let l=()=>{this.confirming=""};return o`<div class="confirm" role="group" aria-label=${t}
        @keydown=${d=>{d.key==="Escape"&&l()}}>
      <div>${t}</div>
      <div class="item-actions">
        <button class=${r?"danger":"primary"} data-action="confirm" ?disabled=${this.busy}
          @click=${async()=>{l(),await n()}}>${e}</button>
        <button data-safe data-action="keep" @click=${l}>${i}</button>
      </div>
    </div>`}formFooter(t,e,i){return this.leaving?o`${this.inlineError()}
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
        </div>`:o`${this.inlineError()}
      <div class="item-actions form-actions">
        <button class="primary" data-action="save" ?disabled=${this.busy} @click=${e}>${t}</button>
        ${i?o`<button class="quiet" data-action="cancel" @click=${i}>Cancel</button>`:c}
      </div>`}haForm(t,e,i){return o`<ha-form .hass=${this.hass} .data=${e} .schema=${t}
      .computeLabel=${n=>String(n.name).startsWith(w)?`${String(n.name).slice(w.length)}: how many each time`:te[n.name]||n.name}
      .computeHelper=${n=>ke[n.name]||""}
      @value-changed=${n=>i({...n.detail.value})}></ha-form>`}renderOverview(){if(this.loadFailed)return o`<div class="empty" role="alert">
        <h2>Couldn't load Pill Watch</h2>
        <p>${this.error}</p>
        <button class="primary" data-action="retry" @click=${()=>this.loadPatients()}>Try again</button>
      </div>`;if(this.patients===null||this.single&&!this.detail){let i=this.single?this.patients?.[0]?.patient:"Pill Watch";return o`<div class="empty">Loading ${i}…</div>`}if(!this.patients.length)return o`<div class="empty">
        <h2>No one to manage yet</h2>
        <p>Add a person or pet in <a href=${St}>Settings → Devices &amp; services</a>.
          A person you are linked to, or a pet you care for, then shows up here.</p>
      </div>`;let t=Date.now(),e={person:"\u{1F9D1}",dog:"\u{1F415}",cat:"\u{1F408}",bird:"\u{1F426}",rabbit:"\u{1F407}",other:"\u{1F43E}"};return o`<div class="card list">
      ${this.patients.map(i=>{let n=this.todayDoses(i.entities),r=Xt(n,t),l=this.st(i.entities?.alerts)?.state,d=this.st(i.entities?.local_time),p=n.find(m=>et(m,t).key==="upcoming"&&m.attributes.scheduled_at),u=p?R(p.attributes.scheduled_at,p.attributes.time_format):"",h={given:this.word(i.patient_type)};return o`<button class="patient-row" ?disabled=${this.acting===i.entry_id}
            @click=${()=>this.openPatient(i.entry_id)}>
          <span class="avatar" aria-hidden="true">${e[i.patient_type]||e.other}</span>
          <span class="who">
            <span class="name">${i.patient}</span>
            <span class="meta">${i.patient_type==="person"?"Person":i.patient_type}${d?o` · ${d.state}`:c}${u?o` · next ${u}`:c}</span>
          </span>
          <span class="chips">
            ${["missed","due","upcoming","given","skipped"].map(m=>r[m]?o`<span class="chip ${m}">${r[m]} ${h[m]||m}</span>`:c)}
            ${n.length?c:o`<span class="meta">No doses today</span>`}
            ${l==="off"?o`<span class="chip missed">Reminders off</span>`:c}
            ${l==="shadow"?o`<span class="chip due">Test mode</span>`:c}
          </span>
          <span class="chevron" aria-hidden="true">›</span>
        </button>`})}
    </div>`}tabs(){let t=[["today","Today"],["schedule","Schedule"],["supplies","Supplies"],["medications","Medications"],["alerts","Alerts"]];return this.isPet&&t.push(["pet","Pet care"]),this.hass.user?.is_admin&&t.push(["setup","Setup"]),t}tabKey(t){let e=this.tabs().map(([n])=>n),i=t.key==="ArrowRight"?1:t.key==="ArrowLeft"?-1:0;i&&(t.preventDefault(),this.showTab(e[(e.indexOf(this.tab)+i+e.length)%e.length]),this.updateComplete.then(()=>this.shadowRoot?.querySelector(".tab[aria-selected='true']")?.focus()))}renderPatient(){return o`
      <div class="tabs" role="tablist" aria-label="Sections" @keydown=${t=>this.tabKey(t)}>
        ${this.tabs().map(([t,e])=>o`<button class="tab" role="tab" id="tab-${t}"
          aria-selected=${this.tab===t?"true":"false"} aria-controls="tabpanel"
          tabindex=${this.tab===t?0:-1} data-tab=${t}
          @click=${()=>this.showTab(t)}>${e}</button>`)}
      </div>
      <div id="tabpanel" role="tabpanel" aria-labelledby="tab-${this.tab}">
        ${this.tab==="today"?this.renderToday():c}
        ${this.tab==="schedule"?this.renderSchedule():c}
        ${this.tab==="supplies"?this.renderSupplies():c}
        ${this.tab==="medications"?this.renderMedications():c}
        ${this.tab==="alerts"?this.renderAlerts():c}
        ${this.tab==="pet"?this.renderPet():c}
        ${this.tab==="setup"?this.renderSetup():c}
      </div>
    `}renderReminderState(){let t=this.detail.entities||{},e=this.st(t.alerts),i=e?.attributes||{},n=this.detail.patient,r=h=>o`<button data-action="open-alerts" @click=${()=>this.showTab("alerts")}>${h}</button>`,l=this.st(t.local_time),d=this.st(t.time_zone),u=l&&d&&d.state!==this.hass.config?.time_zone?o`<div class="meta clock">${n}'s time: ${R(`T${l.state}`,this.detail.setup?.time_format)}
          (${String(d.state).split("/").pop().replace(/_/g," ")})</div>`:c;if(e?.state==="live"){let h=i.closest_zone||"home",m=i.travelling?`Travelling, ${i.miles_from_last_zone??"?"} mi from ${h}`:i.in_zone?`At ${h}`:`Away from ${h}: reminders start again there`;return o`<div class="state-line" role="status">Reminders are on · ${m}</div>${u}`}return e?.state==="shadow"?o`<div class="strip warn" role="status">
        <div><strong>! Reminders are in test mode.</strong> Pill Watch logs each reminder but sends nothing
          to any phone.</div>${r("Turn reminders on")}</div>${u}`:e?.state==="off"?o`<div class="strip danger" role="alert">
        <div><strong>! Reminders are off.</strong> Nobody is reminded about ${n}'s doses.</div>
        ${r("Turn reminders on")}</div>${u}`:o`<div class="strip warn" role="status">
      <div><strong>! Can't tell if reminders are on.</strong></div>${r("Check alerts")}</div>${u}`}renderDose(t,e){let i=this.detail.entities||{},n=et(t,e),r=t.attributes.schedule_type==="prn",l=r?"":t.attributes.scheduled_at?R(t.attributes.scheduled_at,t.attributes.time_format):t.attributes.dose_time,d=t.attributes.medications,p=l?`${d} (${l})`:d,u=this.word(),h=t.entity_id,m=this.acting===h,y=i.pause_switches?.[h],b=n.key==="due"||n.key==="missed",k=K(String(d||""),this.detail.groups,t.attributes.amounts),$=c;return this.confirming===`skip:${h}`?$=this.ask("Skip this dose today? No more reminders for it today.","Skip dose","Keep dose",()=>this.act(xt,"skip_today",h,`Skipped for today: ${p}`)):n.key==="given"?$=o`<div class="item-actions"><button class="quiet" data-action="undo" ?disabled=${m}
        aria-label="Undo ${u}: ${p}"
        @click=${()=>this.act("switch","turn_off",h,`Marked not ${u}: ${p}`)}>Undo</button></div>`:n.key==="skipped"?$=o`<div class="item-actions"><button class="quiet" data-action="unskip" ?disabled=${m}
        aria-label="Undo skip: ${p}"
        @click=${()=>this.act(xt,"unskip_today",h,`Skip undone: ${p}`)}>Undo skip</button></div>`:n.key==="paused"?y&&this.st(y)?.state==="on"&&($=o`<div class="item-actions"><button data-action="resume" ?disabled=${this.acting===y}
          aria-label="Resume: ${p}"
          @click=${()=>this.act("switch","turn_off",y,`Resumed: ${p}`)}>Resume</button></div>`):$=o`<div class="item-actions">
        <button class=${b?"primary grow":"grow"} data-action="taken" ?disabled=${m}
          aria-label="Mark ${u}: ${p}"
          @click=${()=>this.act("switch","turn_on",h,`Marked ${u}: ${p}`)}>Mark ${u}</button>
        ${r?c:o`<button data-action="skip" ?disabled=${m} aria-label="Skip today: ${p}"
          @click=${()=>{this.confirming=`skip:${h}`}}>Skip today</button>`}
      </div>`,o`<div class="item">
      <div class="item-what">
        <span class="time">${l}</span>
        <span class="chip ${n.key}">${this.chipLabel(n,t)}</span>
        <span class="name">${d}${k?o`<span class="meta">${k}</span>`:c}</span>
      </div>
      ${$}
    </div>`}renderAsNeeded(){let t=this.detail.entities||{},e=this.asNeeded(t);if(!e.length)return c;let i=this.detail.setup?.time_format||"12h";return o`<div class="card" data-card="as-needed">
      <h3>As needed</h3>
      ${e.map(n=>{let r=n.entity_id,l=String(n.attributes.medications||""),d=t.as_needed?.[r]||{},p=K(l,this.detail.groups,n.attributes.amounts),u=Number(this.st(d.doses_today)?.state)||0,h=R(this.st(d.last_taken)?.state,i),m=I(l,this.detail.groups),y=m.length===1?this.supplyLive(m[0]):void 0,b=y?` ${Number(y.state)} on hand.`:"",k=this.st(d.guard)?.state==="on",$=()=>d.log?this.act("button","press",d.log,`Logged: ${l}`):this.act("switch","turn_on",r,`Logged: ${l}`);return o`<div class="item">
          <div class="item-what">
            <span class="name">${l}${p?o`<span class="meta">${p}</span>`:c}
              <span class="meta">${u?`${u} today${h?` \xB7 last ${h}`:""}`:"None today"}</span></span>
            ${k?o`<span class="chip missed">Limit reached</span>`:c}
          </div>
          ${this.confirming===`log:${r}`?this.ask(`Log a dose of ${l} now?${b}`,"Log dose","Cancel",$):o`<div class="item-actions"><button class="grow" data-action="log" aria-label="Log a dose: ${l}"
                ?disabled=${this.acting===(d.log||r)}
                @click=${()=>{this.confirming=`log:${r}`}}>Log a dose</button></div>`}
        </div>`})}
    </div>`}renderToday(){let t=this.detail.entities||{},e=Date.now(),i=this.todayDoses(t),n=this.st(t.alerts)?.attributes||{},r=this.st(t.skip_next),l=this.detail.setup?.time_format||"12h";return o`
      ${this.renderReminderState()}
      <div class="card">
        ${i.length?i.map(d=>this.renderDose(d,e)):(this.detail.doses||[]).length?o`<div class="muted">No doses today.</div>`:o`<div class="muted">No doses set up yet.</div>
                <div class="item-actions add"><button class="primary" data-action="first-dose"
                  @click=${()=>this.leave(()=>{this.tab="schedule",this.editDose(null)})}>Set up a dose</button></div>`}
      </div>
      ${this.renderAsNeeded()}
      <div class="card">
        <h3>Controls</h3>
        ${r?o`<div class="row"><span>Skip the next dose${r.attributes.target_dose_time?` (${r.attributes.target_dose_time})`:""}</span>
              <button data-action="skip-next" ?disabled=${this.acting===t.skip_next}
                @click=${()=>this.act("switch","toggle",t.skip_next,r.state==="on"?"The next dose is back on":"The next dose will be skipped")}>
                ${r.state==="on"?"Don't skip it":"Skip next"}</button></div>`:c}
        ${t.remind_me_here?o`<div class="row"><span>Away from home? Get reminders at this spot.</span>
              <button data-action="remind-here" ?disabled=${this.busy}
                @click=${()=>this.remindHere()}>Remind me here</button></div>`:c}
      </div>
      <div class="card">
        <h3>Recent reminders</h3>
        ${(n.recent||[]).length?(n.recent||[]).map(d=>o`<div class="row">
              <span class="meta">${R(d.time,l)} · ${this.st(d.dose)?.attributes?.medications||d.dose}</span>
              <span class="chip ${d.kind}">${Se[d.kind]||d.kind}${d.in_zone?"":" (away)"}</span></div>`):o`<div class="muted">No reminders yet.</div>`}
      </div>
    `}entitySelect(t,e,i,n={}){let r=l=>n[l]||l.charAt(0).toUpperCase()+l.slice(1);return o`<select aria-label=${i} ?disabled=${this.acting===e} @change=${l=>this.act("select","select_option",e,`${i}: ${r(l.target.value)}`,{option:l.target.value})}>
      ${(t.attributes.options||[]).map(l=>o`<option value=${l} ?selected=${l===t.state}>${r(l)}</option>`)}
    </select>`}doseSchema(){let t={days:{name:"days",selector:{select:{multiple:!0,mode:"list",options:ee}}},interval_days:{name:"interval_days",selector:f(1,365)},cycle_on:{name:"cycle_on",selector:f(1,365)},cycle_off:{name:"cycle_off",selector:f(0,365)},month_days:{name:"month_days",selector:{select:{multiple:!0,mode:"dropdown",options:Array.from({length:31},(e,i)=>String(i+1))}}},relative_count:{name:"relative_count",selector:f(2,12)},relative_offset_hours:{name:"relative_offset_hours",selector:f(.5,24,.5)},min_interval_hours:{name:"min_interval_hours",selector:f(0,48,.5)},max_per_day:{name:"max_per_day",selector:f(0,24)},anchor_date:{name:"anchor_date",selector:{date:{}}},end_date:{name:"end_date",selector:{date:{}}}};return[{name:"time",required:!0,selector:{time:{}}},{name:"meds",required:!0,selector:{select:{multiple:!0,custom_value:!0,mode:"dropdown",options:this.medOptions()}}},...this.ownMeds(this.form).map(e=>({name:w+e,selector:f(.25,99,.25)})),{name:"schedule_type",required:!0,selector:{select:{mode:"dropdown",options:V([["weekdays","On days of the week"],["interval","Every N days"],["cycle","On/off cycle"],["monthly","Monthly"],["relative","Several a day, timed from the last"],...this.form.schedule_type==="prn"?[["prn","As needed"]]:[]])}}},..._t(this.form.schedule_type).map(e=>t[e]),...this.form.schedule_type==="relative"?[]:[{name:"ask_units",selector:{boolean:{}}}]]}medOptions(){let t=this.detail,e=t.groups||[],i=W(t.doses,t.medications,e).map(n=>n.name);return e.length?[...e.map(n=>({value:n.name,label:`${n.name} (group: ${n.meds.join(", ")})`})),...i.map(n=>({value:n,label:n}))]:i}removal(t,e,i,n,r,l){return this.leaving?c:o`<div class="removal">
      ${this.confirming===t?this.ask(i,n,r,l,!0):o`<button class="danger" data-action="remove" @click=${()=>{this.confirming=t}}>${e}</button>`}
    </div>`}renderSchedule(){let t=this.detail,e=this.editing?.kind==="dose"&&this.editing.key===null,i=()=>this.haForm(this.doseSchema(),this.form,n=>this.form=this.withAmounts(n,this.ownMeds(n)));return o`<div class="card">
      ${(t.doses||[]).length?t.doses.map((n,r)=>{if(this.asNeededEntry(n.meds)===n)return c;let l=this.editing?.kind==="dose"&&this.editing.key===r,d=n.schedule_type==="prn"?"":R(`T${n.time}`,t.setup?.time_format),p=K(String(n.meds||""),t.groups,Zt(n,t.groups));return o`<div class="item">
              <div class="item-what">
                <span class="time">${d}</span>
                <span class="name">${n.meds}
                  ${p?o`<span class="meta">${p}</span>`:c}
                  <span class="meta">${Wt(n)}${n.end_date?` until ${n.end_date}`:""}</span></span>
              </div>
              ${l?c:o`<div class="item-actions"><button data-action="edit"
                    aria-label="Edit: ${n.meds}${d?`, ${d}`:""}"
                    @click=${()=>this.leave(()=>this.editDose(r))}>Edit</button></div>`}
            </div>
            ${l?o`<div class="editor"><h3 tabindex="-1">Edit dose</h3>
                  <div class="meta">Changing the time or the medications starts this dose's history again.</div>
                  ${i()}
                  ${this.formFooter("Save dose",()=>this.saveDose(),this.cancelEdit)}
                  ${this.removal("delete-dose","Delete this dose",`Delete the ${d||"as-needed"} dose (${n.meds})? Its reminders stop.`,"Delete dose","Keep dose",()=>this.deleteDose(r))}
                </div>`:c}`}):o`<div class="muted">No doses yet.</div>`}
      <div class="meta">For something taken only when needed, turn on "Take as needed" on the medication.</div>
      ${e?o`<div class="editor"><h3 tabindex="-1">Add a dose</h3>${i()}
            ${this.formFooter("Save dose",()=>this.saveDose(),this.cancelEdit)}</div>`:o`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${()=>this.leave(()=>this.editDose(null))}>Add a dose</button></div>`}
    </div>`}renderSupplies(){let t=this.detail,e=t.entities||{},i=W(t.doses,t.medications,t.groups).map(h=>h.name),n=new Set(kt(t.doses,t.groups)),r=new Set((t.supplies||[]).map(h=>h.supply_med)),l=i.filter(h=>!r.has(h)),d=this.editing?.kind==="supply"&&!this.editing.key,p=[{name:"supply_med",required:!0,selector:{select:{mode:"dropdown",options:this.editing?.key?[this.editing.key]:l}}},{name:"supply_units",required:!0,selector:f(0,1e4)},{name:"supply_per_dose",required:!0,selector:f(0,99,.25)},{name:"supply_threshold",required:!0,selector:f(0,1e4)},{name:"supply_refill_to",required:!0,selector:f(0,1e4)},{name:"supply_unit",selector:{text:{}}},{name:"supply_refill_add",selector:{boolean:{}}},{name:"supply_cost",selector:f(0,1e5,.01)},{name:"supply_refills",selector:f(0,99)}],u=()=>this.haForm(p,this.form,h=>this.form=h);return o`<div class="card">
      ${(t.supplies||[]).length?t.supplies.map(h=>{let m=h.supply_med,y=this.supplyLive(m),b=e.refill_buttons?.[it(m)],k=Number(y?y.state:h.supply_units),$=k<=Number(h.supply_threshold),nt=h.supply_unit?` ${h.supply_unit}`:"",at=h.supply_refill_add?k+Number(h.supply_refill_to):Number(h.supply_refill_to),At=this.editing?.kind==="supply"&&this.editing.key===m,ie=this.confirming===`refill:${m}`,Et=[y?.attributes?.last_refill&&`Refilled ${y.attributes.last_refill}`,y?.attributes?.est_runout_date&&`runs out about ${y.attributes.est_runout_date}`].filter(Boolean).join(" \xB7 ");return o`<div class="item">
              <div class="item-what">
                <span class="name">${m}
                  <span class="meta">${k}${nt} on hand · warn at ${h.supply_threshold}</span>
                  ${Et?o`<span class="meta">${Et}</span>`:c}
                  ${n.has(m)?c:o`<span class="meta">Not on a dose yet, so nothing counts it down.</span>`}</span>
                ${$?o`<span class="chip missed">Low</span>`:c}
              </div>
              ${At?c:ie?this.ask(`Refill ${m}? The count goes from ${k} to ${at}${nt}.`,`Refill to ${at}`,"Cancel",()=>this.act("button","press",b,`${m} refilled to ${at}${nt}`)):o`<div class="item-actions">
                    ${b?o`<button class=${$?"primary grow":"grow"} data-action="refill"
                      ?disabled=${this.acting===b} aria-label="Refill: ${m}"
                      @click=${()=>{this.confirming=`refill:${m}`}}>Refill</button>`:c}
                    <button data-action="edit" aria-label="Edit supply: ${m}"
                      @click=${()=>this.leave(()=>this.editSupply(m))}>Edit</button>
                  </div>`}
            </div>
            ${At?o`<div class="editor"><h3 tabindex="-1">Edit supply</h3>${u()}
                  ${this.formFooter("Save supply",()=>this.saveSupply(),this.cancelEdit)}
                  ${this.removal("remove-supply","Stop tracking this supply",`Stop tracking the supply of ${m}?`,"Stop tracking","Keep",()=>this.deleteSupply(m))}
                </div>`:c}`}):o`<div class="muted">No supplies tracked yet.${i.length?"":" Add a medication first: a supply belongs to a medication."}</div>`}
      ${d?o`<div class="editor"><h3 tabindex="-1">Track a supply</h3>${u()}
            ${this.formFooter("Save supply",()=>this.saveSupply(),this.cancelEdit)}</div>`:l.length?o`<div class="item-actions add"><button class="primary" data-action="add"
              @click=${()=>this.leave(()=>this.editSupply(null))}>Track a supply</button></div>`:c}
    </div>`}renderMedications(){let t=this.detail,e=new Map((t.medications||[]).map(u=>[u.med_name,u])),i=W(t.doses,t.medications,t.groups),n=["full_name","strength","brand","prescribed_for","dosage"],r=this.editing?.kind==="medication"&&this.editing.key===null,l=[...new Set((t.medications||[]).map(u=>String(u.prescriber||"").trim()).filter(Boolean))],d=[...r?[{name:"med_name",required:!0,selector:{text:{}}}]:[],...n.map(u=>({name:u,selector:{text:{}}})),{name:"prescriber",selector:l.length?{select:{mode:"dropdown",custom_value:!0,options:l}}:{text:{}}},{name:"as_needed",selector:{boolean:{}}},...this.form.as_needed?[{name:"as_needed_amount",selector:f(.25,99,.25)},{name:"min_interval_hours",selector:f(0,48,.5)},{name:"max_per_day",selector:f(0,24)}]:[]],p=()=>this.haForm(d,this.form,u=>this.form=r?u:{...u,med_name:this.editing?.key});return o`${this.renderGroups()}<div class="card" data-card="medications">
      <h3>Medications</h3>
      ${i.map(({name:u,scheduled:h})=>{let m=e.get(u)||{},y=[m.full_name,m.strength,m.brand,m.prescribed_for&&`for ${m.prescribed_for}`,m.dosage,m.prescriber&&`prescribed by ${m.prescriber}`].filter(Boolean).join(" \xB7 "),b=this.editing?.kind==="medication"&&this.editing.key===u;return o`<div class="item">
          <div class="item-what">
            <span class="name">${u}<span class="meta">${y||"No details yet"}</span></span>
            ${this.asNeededEntry(u)?o`<span class="chip">As needed</span>`:c}
            ${h?c:o`<span class="chip">${m.stopped?`Stopped ${m.stopped}`:"Not scheduled"}</span>`}
          </div>
          ${b?c:o`<div class="item-actions"><button data-action="edit" aria-label="Edit: ${u}"
            @click=${()=>this.leave(()=>this.editMedication(u))}>Edit</button></div>`}
        </div>
        ${b?o`<div class="editor"><h3 tabindex="-1">Details</h3>${p()}
              ${this.formFooter("Save medication",()=>this.saveMedication(),this.cancelEdit)}
              ${this.medicationRemoval(u,h)}
            </div>`:c}`})}
      ${i.length?c:o`<div class="muted">No medications yet.</div>`}
      ${r?o`<div class="editor"><h3 tabindex="-1">Add a medication</h3>${p()}
            ${this.formFooter("Save medication",()=>this.saveMedication(),this.cancelEdit)}</div>`:o`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${()=>this.leave(()=>this.editMedication(null))}>Add a medication</button></div>`}
    </div>`}renderGroups(){let t=this.detail,e=t.groups||[],i=this.editing?.kind==="group"&&this.editing.key===null,n=W(t.doses,t.medications,e).map(d=>d.name),r=d=>[...d?[{name:"name",required:!0,selector:{text:{}}}]:[],{name:"meds",required:!0,selector:{select:{multiple:!0,custom_value:!0,mode:"dropdown",options:n}}},...(this.form.meds||[]).map(p=>({name:w+p,selector:f(.25,99,.25)}))],l=d=>this.haForm(r(d),this.form,p=>this.form=this.withAmounts(p,p.meds||[]));return o`<div class="card" data-card="groups">
      <h3>Groups</h3>
      ${e.length?c:o`<div class="meta">A group is a named set of medications, like "Morning pills",
        with how many of each. Put the group on a dose and one tap marks them all.</div>`}
      ${e.map(d=>{let p=(t.doses||[]).filter(h=>M(String(h.meds||"")).includes(d.name)).length,u=this.editing?.kind==="group"&&this.editing.key===d.name;return o`<div class="item">
          <div class="item-what">
            <span class="name">${d.name}
              <span class="meta">${K(d.name,e,d.amounts)}</span>
              <span class="meta">${p?`Used by ${p} dose${p===1?"":"s"}`:"Not on any dose yet"}</span></span>
          </div>
          ${u?c:o`<div class="item-actions"><button data-action="edit-group"
            aria-label="Edit group: ${d.name}"
            @click=${()=>this.leave(()=>this.editGroup(d.name))}>Edit</button></div>`}
        </div>
        ${u?o`<div class="editor"><h3 tabindex="-1">Edit ${d.name}</h3>${l(!1)}
              ${this.formFooter("Save group",()=>this.saveGroup(),this.cancelEdit)}
              ${p?o`<div class="meta removal">Used by ${p} dose${p===1?"":"s"}. Take it out of
                    ${p===1?"that dose":"those doses"} on Schedule to delete it.</div>`:this.removal("delete-group","Delete this group",`Delete the group ${d.name}? Its medications stay on the list.`,"Delete group","Keep",()=>this.deleteGroup(d.name))}
            </div>`:c}`})}
      ${i?o`<div class="editor"><h3 tabindex="-1">Add a group</h3>${l(!0)}
            ${this.formFooter("Save group",()=>this.saveGroup(),this.cancelEdit)}</div>`:o`<div class="item-actions add"><button data-action="add-group"
            @click=${()=>this.leave(()=>this.editGroup(null))}>Add a group</button></div>`}
    </div>`}medicationRemoval(t,e){if(this.leaving)return c;let i=(this.detail.doses||[]).filter(r=>I(String(r.meds||""),this.detail.groups).includes(t)).length,n=`${i} dose${i===1?"":"s"}`;return this.confirming==="stop-med"?o`<div class="removal">${this.ask(`Stop ${t}? It is taken out of ${n} and its supply is no longer tracked. Its details are kept, marked stopped.`,"Stop taking","Keep",()=>this.deleteMedication(t,!0),!0)}</div>`:this.confirming==="remove-med"?o`<div class="removal">${this.ask(e?`Delete ${t}? It is taken out of ${n}, its supply is no longer tracked and its details are deleted.`:`Delete ${t} and its details?`,"Delete medication","Keep",()=>this.deleteMedication(t),!0)}</div>`:o`<div class="removal item-actions">
      ${e?o`<button data-action="stop"
        @click=${()=>{this.confirming="stop-med"}}>Stop taking</button>`:c}
      <button class="danger" data-action="remove"
        @click=${()=>{this.confirming="remove-med"}}>Delete</button>
    </div>`}section(t,e,i,n,r){return o`<section>
      <h3>${t}</h3>
      ${e?o`<div class="meta">${e}</div>`:c}
      ${this.haForm(i,n,r)}
    </section>`}deliverySchema(){return[{name:"delivery",required:!0,selector:{select:{mode:"list",options:V([["live","On: send reminders to the phone"],["shadow","Test mode: log reminders, send nothing"],["off","Off: no reminders"]])}}},{name:"critical",selector:{boolean:{}}}]}watchSchema(){return(this.hass.config?.components||[]).includes("wrist_assistant")?[{name:"watch_device",selector:{device:{filter:[{integration:"wrist_assistant",model:"Apple Watch"}]}}}]:[]}watchLabel(){return te.watch_device}renderSendTo(){let t=this.detail,e=t.entities?.alert_to,i=this.st(e),n=i?.attributes?.options||[],r=(t.settings?.caretakers||[]).length,l=this.watchSchema();return o`<section>
      <h3>Send reminders to</h3>
      <div class="row">
        <span>${r?"Phones: each caretaker's (see Pet care)":o`Phone: ${t.setup?.notify||"not set"}`}
          <span class="meta">The phone is not chosen here. ${this.hass.user?.is_admin?'It is "Who to notify" in Setup.':"An administrator sets it."}</span></span>
        ${this.hass.user?.is_admin&&!r?o`<button data-action="open-setup" @click=${()=>this.showTab("setup")}>Change in Setup</button>`:c}
      </div>
      ${l.length?this.haForm(l,this.alertsForm,d=>this.alertsForm=d):c}
      ${n.length>1?o`<div class="row"><span>Use
            <span class="meta">Changes right away. A watch reminder cannot break through silent mode;
              the phone can.</span></span>${this.entitySelect(i,e,"Send reminders to",xe)}</div>`:o`<div class="meta">Phone only.${l.length?" To also use a watch, choose it above and save; Watch, and Phone and watch, then appear here.":" Sending to an Apple Watch needs the Wrist Assistant integration."}</div>`}
    </section>`}renderAlerts(){let t=this.detail.patient,e=p=>this.alertsForm=p,i=this.deliverySchema(),n=[{name:"alert_zones",selector:{entity:{domain:"zone",multiple:!0}}},{name:"travel_miles",required:!0,selector:f(5,2e3,5)}],r=[{name:"nag_interval",required:!0,selector:f(5,120,5)},{name:"nag_minutes",required:!0,selector:f(5,720,5)}],l=this.detail.settings.delivery==="live"&&this.alertsForm.delivery!=="live",d=this.st(this.detail.entities?.alerts)?.attributes?.places||[];return o`<div class="card">
      ${this.section("Delivery","Whether reminders are sent, and how loudly.",i,this.alertsForm,e)}
      ${this.renderSendTo()}
      ${this.section("Where",`Reminders repeat while ${t} is at one of these places. Away from them there is one notice, and reminders start on return.`,n,this.alertsForm,e)}
      ${this.section("Timing","How often Pill Watch reminds, and when it gives up.",r,this.alertsForm,e)}
      ${l?o`<div class="strip warn" role="status"><div><strong>! Saving this stops reminders
            reaching ${t}'s phone.</strong></div></div>`:c}
      ${this.formFooter("Save alerts",()=>this.saveAlerts())}
    </div>
    <div class="card">
      <h3>Trip spots</h3>
      <div class="meta">Places saved with "Remind me here". Reminders reach you there as they do at home.
        They clear on their own a day after you are back at a reminder place.</div>
      ${d.length?d.map((p,u)=>o`<div class="item">
            <div class="item-what"><span class="name">${p.name}
              <span class="meta">saved ${String(p.added||"").slice(0,10)}</span></span></div>
            ${this.confirming===`place:${u}`?this.ask(`Stop reminders at ${p.name}?`,"Stop reminders here","Keep",()=>this.run(()=>this.ws("place/remove",{entry_id:this.detail.entry_id,index:u}),`${p.name} removed`),!0):o`<div class="item-actions"><button data-action="remove-place" ?disabled=${this.busy}
                  aria-label="Remove ${p.name}" @click=${()=>{this.confirming=`place:${u}`}}>Remove</button></div>`}
          </div>`):o`<div class="muted">No trip spots saved.</div>`}
    </div>`}renderPet(){let t=this.detail.entities||{},e=this.st(t.whereabouts),i=[{name:"caretakers",selector:{entity:{domain:"person",multiple:!0}}},{name:"travels_with",selector:{entity:{domain:"person"}}}];return o`<div class="card">
      ${e?o`<div class="row"><span>Whereabouts</span>${this.entitySelect(e,t.whereabouts,"Whereabouts")}</div>`:c}
      ${this.haForm(i,this.petForm,n=>this.petForm=n)}
      ${this.formFooter("Save pet care",()=>this.savePetCare())}
    </div>`}renderSetup(){let t=this.detail.patient,e=h=>this.setupForm=h,i=this.setupForm,n=[{name:"patient_type",required:!0,selector:{select:{mode:"dropdown",options:Ae}}}],r=[{name:"notify",required:!0,selector:{select:{mode:"dropdown",custom_value:!0,options:this.detail.notify_services||[]}}}],l=["skip_buttons","plan_view","pause_switches","streak"].map(h=>({name:h,selector:{boolean:{}}})),d=[{name:"time_format",required:!0,selector:{select:{mode:"dropdown",options:V([["12h","12-hour"],["24h","24-hour"]])}}},{name:"reset_time",required:!0,selector:{time:{}}}],p=this.detail.setup||{},u=["plan_view","pause_switches","streak"].filter(h=>p[h]&&!i[h]);return o`<div class="card">
      ${this.section(`About ${t}`,"",n,i,e)}
      ${this.section("Who to notify","",r,i,e)}
      ${this.section("Extras","Each one adds controls in Home Assistant. Leave off what you don't use.",l,i,e)}
      ${this.section("Display","",d,i,e)}
      ${u.length?o`<div class="strip warn" role="status"><div><strong>! Saving removes the controls of what you
            turned off.</strong>${u.includes("pause_switches")?" Every paused dose is resumed.":""}</div></div>`:c}
      ${this.formFooter("Save setup",()=>this.saveSetup())}
      <div class="meta removal">To link ${t} to a person and phone, open
        <a href=${St}>Configure in Home Assistant</a>.</div>
    </div>`}};g.styles=ot`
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
    select { min-height: 44px; padding: 0 8px; border-radius: 8px; font: inherit; font-size: 16px;
      border: 1px solid color-mix(in srgb, var(--primary-text-color) 50%, transparent);
      background: var(--card-background-color); color: var(--primary-text-color); }
  `,v([F({attribute:!1})],g.prototype,"hass",2),v([F({type:Boolean})],g.prototype,"narrow",2),v([F({attribute:!1})],g.prototype,"panel",2),v([_()],g.prototype,"patients",2),v([_()],g.prototype,"detail",2),v([_()],g.prototype,"single",2),v([_()],g.prototype,"tab",2),v([_()],g.prototype,"editing",2),v([_()],g.prototype,"form",2),v([_()],g.prototype,"alertsForm",2),v([_()],g.prototype,"petForm",2),v([_()],g.prototype,"setupForm",2),v([_()],g.prototype,"error",2),v([_()],g.prototype,"loadFailed",2),v([_()],g.prototype,"busy",2),v([_()],g.prototype,"acting",2),v([_()],g.prototype,"confirming",2),v([_()],g.prototype,"leaving",2);var se="household-pill-watch-panel";customElements.get(se)?document.querySelector("home-assistant")?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:"Pill Watch was updated. Refresh this page to use the new version.",duration:0}})):customElements.define(se,g);export{g as HouseholdPillWatchPanel};
