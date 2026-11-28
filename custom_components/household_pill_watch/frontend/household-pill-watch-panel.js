/*! household_pill_watch frontend 0.10.1 */
var Vt=Object.defineProperty;var Yt=Object.getOwnPropertyDescriptor;var g=(n,e,t,s)=>{for(var i=s>1?void 0:s?Yt(e,t):e,r=n.length-1,a;r>=0;r--)(a=n[r])&&(i=(s?a(e,t,i):a(i))||i);return s&&i&&Vt(e,t,i),i};var H=globalThis,I=H.ShadowRoot&&(H.ShadyCSS===void 0||H.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,tt=Symbol(),_t=new WeakMap,N=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==tt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(I&&e===void 0){let s=t!==void 0&&t.length===1;s&&(e=_t.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&_t.set(t,e))}return e}toString(){return this.cssText}},bt=n=>new N(typeof n=="string"?n:n+"",void 0,tt),et=(n,...e)=>{let t=n.length===1?n[0]:e.reduce((s,i,r)=>s+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+n[r+1],n[0]);return new N(t,n,tt)},$t=(n,e)=>{if(I)n.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let s=document.createElement("style"),i=H.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=t.cssText,n.appendChild(s)}},st=I?n=>n:n=>n instanceof CSSStyleSheet?(e=>{let t="";for(let s of e.cssRules)t+=s.cssText;return bt(t)})(n):n;var{is:Gt,defineProperty:Jt,getOwnPropertyDescriptor:Zt,getOwnPropertyNames:Qt,getOwnPropertySymbols:Xt,getPrototypeOf:te}=Object,K=globalThis,wt=K.trustedTypes,ee=wt?wt.emptyScript:"",se=K.reactiveElementPolyfillSupport,F=(n,e)=>n,U={toAttribute(n,e){switch(e){case Boolean:n=n?ee:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,e){let t=n;switch(e){case Boolean:t=n!==null;break;case Number:t=n===null?null:Number(n);break;case Object:case Array:try{t=JSON.parse(n)}catch{t=null}}return t}},W=(n,e)=>!Gt(n,e),xt={attribute:!0,type:String,converter:U,reflect:!1,useDefault:!1,hasChanged:W};Symbol.metadata??=Symbol("metadata"),K.litPropertyMetadata??=new WeakMap;var w=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=xt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(e,s,t);i!==void 0&&Jt(this.prototype,e,i)}}static getPropertyDescriptor(e,t,s){let{get:i,set:r}=Zt(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:i,set(a){let l=i?.call(this);r?.call(this,a),this.requestUpdate(e,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??xt}static _$Ei(){if(this.hasOwnProperty(F("elementProperties")))return;let e=te(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(F("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(F("properties"))){let t=this.properties,s=[...Qt(t),...Xt(t)];for(let i of s)this.createProperty(i,t[i])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[s,i]of t)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[t,s]of this.elementProperties){let i=this._$Eu(t,s);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let i of s)t.unshift(st(i))}else e!==void 0&&t.push(st(e));return t}static _$Eu(e,t){let s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return $t(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){let s=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,s);if(i!==void 0&&s.reflect===!0){let r=(s.converter?.toAttribute!==void 0?s.converter:U).toAttribute(t,s.type);this._$Em=e,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(e,t){let s=this.constructor,i=s._$Eh.get(e);if(i!==void 0&&this._$Em!==i){let r=s.getPropertyOptions(i),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:U;this._$Em=i;let l=a.fromAttribute(t,r.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(e,t,s,i=!1,r){if(e!==void 0){let a=this.constructor;if(i===!1&&(r=this[e]),s??=a.getPropertyOptions(e),!((s.hasChanged??W)(r,t)||s.useDefault&&s.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:i,wrapped:r},a){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),r!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),i===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,r]of s){let{wrapped:a}=r,l=this[i];a!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,r,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[F("elementProperties")]=new Map,w[F("finalized")]=new Map,se?.({ReactiveElement:w}),(K.reactiveElementVersions??=[]).push("2.1.2");var lt=globalThis,kt=n=>n,V=lt.trustedTypes,St=V?V.createPolicy("lit-html",{createHTML:n=>n}):void 0,Pt="$lit$",x=`lit$${Math.random().toFixed(9).slice(2)}$`,Mt="?"+x,ie=`<${Mt}>`,E=document,L=()=>E.createComment(""),q=n=>n===null||typeof n!="object"&&typeof n!="function",ct=Array.isArray,re=n=>ct(n)||typeof n?.[Symbol.iterator]=="function",it=`[ 	
\f\r]`,O=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,At=/-->/g,Et=/>/g,S=RegExp(`>|${it}(?:([^\\s"'>=/]+)(${it}*=${it}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Tt=/'/g,Ct=/"/g,Dt=/^(?:script|style|textarea|title)$/i,ht=n=>(e,...t)=>({_$litType$:n,strings:e,values:t}),o=ht(1),$e=ht(2),we=ht(3),T=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),Rt=new WeakMap,A=E.createTreeWalker(E,129);function Nt(n,e){if(!ct(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return St!==void 0?St.createHTML(e):e}var ne=(n,e)=>{let t=n.length-1,s=[],i,r=e===2?"<svg>":e===3?"<math>":"",a=O;for(let l=0;l<t;l++){let d=n[l],p,u,c=-1,m=0;for(;m<d.length&&(a.lastIndex=m,u=a.exec(d),u!==null);)m=a.lastIndex,a===O?u[1]==="!--"?a=At:u[1]!==void 0?a=Et:u[2]!==void 0?(Dt.test(u[2])&&(i=RegExp("</"+u[2],"g")),a=S):u[3]!==void 0&&(a=S):a===S?u[0]===">"?(a=i??O,c=-1):u[1]===void 0?c=-2:(c=a.lastIndex-u[2].length,p=u[1],a=u[3]===void 0?S:u[3]==='"'?Ct:Tt):a===Ct||a===Tt?a=S:a===At||a===Et?a=O:(a=S,i=void 0);let v=a===S&&n[l+1].startsWith("/>")?" ":"";r+=a===O?d+ie:c>=0?(s.push(p),d.slice(0,c)+Pt+d.slice(c)+x+v):d+x+(c===-2?l:v)}return[Nt(n,r+(n[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},z=class n{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let r=0,a=0,l=e.length-1,d=this.parts,[p,u]=ne(e,t);if(this.el=n.createElement(p,s),A.currentNode=this.el.content,t===2||t===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(i=A.nextNode())!==null&&d.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let c of i.getAttributeNames())if(c.endsWith(Pt)){let m=u[a++],v=i.getAttribute(c).split(x),b=/([.?@])?(.*)/.exec(m);d.push({type:1,index:r,name:b[2],strings:v,ctor:b[1]==="."?nt:b[1]==="?"?at:b[1]==="@"?ot:R}),i.removeAttribute(c)}else c.startsWith(x)&&(d.push({type:6,index:r}),i.removeAttribute(c));if(Dt.test(i.tagName)){let c=i.textContent.split(x),m=c.length-1;if(m>0){i.textContent=V?V.emptyScript:"";for(let v=0;v<m;v++)i.append(c[v],L()),A.nextNode(),d.push({type:2,index:++r});i.append(c[m],L())}}}else if(i.nodeType===8)if(i.data===Mt)d.push({type:2,index:r});else{let c=-1;for(;(c=i.data.indexOf(x,c+1))!==-1;)d.push({type:7,index:r}),c+=x.length-1}r++}}static createElement(e,t){let s=E.createElement("template");return s.innerHTML=e,s}};function C(n,e,t=n,s){if(e===T)return e;let i=s!==void 0?t._$Co?.[s]:t._$Cl,r=q(e)?void 0:e._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(n),i._$AT(n,t,s)),s!==void 0?(t._$Co??=[])[s]=i:t._$Cl=i),i!==void 0&&(e=C(n,i._$AS(n,e.values),i,s)),e}var rt=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??E).importNode(t,!0);A.currentNode=i;let r=A.nextNode(),a=0,l=0,d=s[0];for(;d!==void 0;){if(a===d.index){let p;d.type===2?p=new B(r,r.nextSibling,this,e):d.type===1?p=new d.ctor(r,d.name,d.strings,this,e):d.type===6&&(p=new dt(r,this,e)),this._$AV.push(p),d=s[++l]}a!==d?.index&&(r=A.nextNode(),a++)}return A.currentNode=E,i}p(e){let t=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},B=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=C(this,e,t),q(e)?e===h||e==null||e===""?(this._$AH!==h&&this._$AR(),this._$AH=h):e!==this._$AH&&e!==T&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):re(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==h&&q(this._$AH)?this._$AA.nextSibling.data=e:this.T(E.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:s}=e,i=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=z.createElement(Nt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{let r=new rt(i,this),a=r.u(this.options);r.p(t),this.T(a),this._$AH=r}}_$AC(e){let t=Rt.get(e.strings);return t===void 0&&Rt.set(e.strings,t=new z(e)),t}k(e){ct(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,s,i=0;for(let r of e)i===t.length?t.push(s=new n(this.O(L()),this.O(L()),this,this.options)):s=t[i],s._$AI(r),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let s=kt(e).nextSibling;kt(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},R=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,r){this.type=1,this._$AH=h,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=h}_$AI(e,t=this,s,i){let r=this.strings,a=!1;if(r===void 0)e=C(this,e,t,0),a=!q(e)||e!==this._$AH&&e!==T,a&&(this._$AH=e);else{let l=e,d,p;for(e=r[0],d=0;d<r.length-1;d++)p=C(this,l[s+d],t,d),p===T&&(p=this._$AH[d]),a||=!q(p)||p!==this._$AH[d],p===h?e=h:e!==h&&(e+=(p??"")+r[d+1]),this._$AH[d]=p}a&&!i&&this.j(e)}j(e){e===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},nt=class extends R{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===h?void 0:e}},at=class extends R{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==h)}},ot=class extends R{constructor(e,t,s,i,r){super(e,t,s,i,r),this.type=5}_$AI(e,t=this){if((e=C(this,e,t,0)??h)===T)return;let s=this._$AH,i=e===h&&s!==h||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,r=e!==h&&(s===h||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},dt=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){C(this,e)}};var ae=lt.litHtmlPolyfillSupport;ae?.(z,B),(lt.litHtmlVersions??=[]).push("3.3.3");var Ft=(n,e,t)=>{let s=t?.renderBefore??e,i=s._$litPart$;if(i===void 0){let r=t?.renderBefore??null;s._$litPart$=i=new B(e.insertBefore(L(),r),r,void 0,t??{})}return i._$AI(n),i};var pt=globalThis,k=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ft(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return T}};k._$litElement$=!0,k.finalized=!0,pt.litElementHydrateSupport?.({LitElement:k});var oe=pt.litElementPolyfillSupport;oe?.({LitElement:k});(pt.litElementVersions??=[]).push("4.2.2");var Ut=n=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(n,e)}):customElements.define(n,e)};var de={attribute:!0,type:String,converter:U,reflect:!1,hasChanged:W},le=(n=de,e,t)=>{let{kind:s,metadata:i}=t,r=globalThis.litPropertyMetadata.get(i);if(r===void 0&&globalThis.litPropertyMetadata.set(i,r=new Map),s==="setter"&&((n=Object.create(n)).wrapped=!0),r.set(t.name,n),s==="accessor"){let{name:a}=t;return{set(l){let d=e.get.call(this);e.set.call(this,l),this.requestUpdate(a,d,n,!0,l)},init(l){return l!==void 0&&this.C(a,void 0,n,l),l}}}if(s==="setter"){let{name:a}=t;return function(l){let d=this[a];e.call(this,l),this.requestUpdate(a,d,n,!0,l)}}throw Error("Unsupported decorator location: "+s)};function P(n){return(e,t)=>typeof t=="object"?le(n,e,t):((s,i,r)=>{let a=i.hasOwnProperty(r);return i.constructor.createProperty(r,s),a?Object.getOwnPropertyDescriptor(i,r):void 0})(n,e,t)}function _(n){return P({...n,state:!0,attribute:!1})}var Ot=["mon","tue","wed","thu","fri","sat","sun"],ce={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function M(n,e){let t=/T(\d{2}):(\d{2})/.exec(n||"");if(!t)return"";let s=Number(t[1]);return e==="24h"?`${t[1]}:${t[2]}`:`${(s+11)%12+1}:${t[2]} ${s<12?"AM":"PM"}`}function G(n,e){let t=n.attributes||{};return t.paused?{key:"paused",label:"Paused"}:n.state==="on"?{key:"given",label:"Given"}:t.skipped_today?{key:"skipped",label:"Skipped"}:t.missed?{key:"missed",label:"Missed"}:t.scheduled_at&&Date.parse(t.scheduled_at)<=e?{key:"due",label:"Due now"}:{key:"upcoming",label:"Upcoming"}}function qt(n){switch(n.schedule_type){case"interval":return Number(n.interval_days)===1?"Every day":`Every ${n.interval_days} days`;case"cycle":return`${n.cycle_on} days on, ${n.cycle_off} off`;case"monthly":return`Monthly on ${(n.month_days||[]).join(", ")}`;case"prn":return"As needed";case"relative":return`${n.relative_count} a day, ${n.relative_offset_hours} h apart`;default:{let e=n.days&&n.days.length?n.days:Ot;if(e.length===7)return"Every day";let t=new Set(e);return e.length===2&&t.has("sat")&&t.has("sun")?"Weekends":e.length===5&&!t.has("sat")&&!t.has("sun")?"Weekdays":Ot.filter(s=>t.has(s)).map(s=>ce[s]).join(", ")}}}var Lt={weekdays:["days","anchor_date","end_date"],interval:["interval_days","anchor_date","end_date"],cycle:["cycle_on","cycle_off","anchor_date","end_date"],monthly:["month_days","anchor_date","end_date"],relative:["relative_count","relative_offset_hours","days","anchor_date","end_date"],prn:["min_interval_hours","max_per_day"]};function ut(n){return Lt[n||"weekdays"]||Lt.weekdays}function zt(n){let e=n.schedule_type||"weekdays",t={time:String(n.time||"").slice(0,5),meds:(Array.isArray(n.meds)?n.meds:[n.meds||""]).map(s=>String(s).trim()).filter(Boolean).join(", "),schedule_type:e};for(let s of ut(e)){let i=n[s];i==null||i===""||Array.isArray(i)&&!i.length||(t[s]=s==="month_days"?i.map(r=>Number(r)):i)}return n.dose_units!==void 0&&n.dose_units!==null&&n.dose_units!==""&&(t.dose_units=Number(n.dose_units)),n.ask_units!==void 0&&(t.ask_units=!!n.ask_units),t}function Bt(n){let e={...n};return Array.isArray(e.month_days)&&(e.month_days=e.month_days.map(String)),e.meds=J(String(n.meds||"")),e}var he=["supply_units","supply_per_dose","supply_threshold","supply_refill_to"];function jt(n){let e={supply_med:n.supply_med};for(let t of he)e[t]=Number(n[t]??0);e.supply_unit=String(n.supply_unit||"").trim(),e.supply_refill_add=!!n.supply_refill_add;for(let t of["supply_cost","supply_refills"])n[t]!==void 0&&n[t]!==null&&n[t]!==""&&(e[t]=Number(n[t]));return e}function J(n){return n.split(/\s*(?:,|&|\+|\s\/\s)\s*/).map(e=>e.trim()).filter(Boolean)}function mt(n){let e=new Set;for(let t of n||[])for(let s of J(String(t.meds||"")))e.add(s);return[...e]}function yt(n,e){let t=mt(n),s=new Set(t),i=(e||[]).map(r=>String(r.med_name||"").trim()).filter(r=>r&&!s.has(r));return[...t.map(r=>({name:r,scheduled:!0})),...[...new Set(i)].map(r=>({name:r,scheduled:!1}))]}function Z(n){return n.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function Ht(n,e){let t={};for(let s of n){let i=G(s,e).key;t[i]=(t[i]||0)+1}return t}var vt="household_pill_watch",gt="/config/integrations/integration/household_pill_watch",It={time:"Time",meds:"Medications",med_name:"Medication name",schedule_type:"Repeats",days:"Days",interval_days:"Every N days",cycle_on:"Days on",cycle_off:"Days off",month_days:"Days of the month",relative_count:"Doses per day",relative_offset_hours:"Hours between doses",min_interval_hours:"At least this many hours apart",max_per_day:"At most this many a day",anchor_date:"Start date",end_date:"End date",dose_units:"Units used by this dose",ask_units:"Ask for the amount each time",supply_med:"Medication",supply_units:"On hand now",supply_per_dose:"Used per dose",supply_threshold:"Warn when at or below",supply_refill_to:"A full supply is",supply_unit:"Counted in (tablets, ml...)",supply_refill_add:"A refill adds a full supply to what is left",supply_cost:"Cost per unit",supply_refills:"Refills left on the prescription",full_name:"Full name",strength:"Strength",brand:"Brand",prescribed_for:"Prescribed for",dosage:"Dosage instructions",prescriber:"Prescribing doctor",delivery:"Reminders",critical:"Break through silent mode",watch_device:"Apple Watch (optional)",alert_zones:"Reminder places",travel_miles:'Ask "Are you travelling?" beyond (miles)',nag_interval:"Remind again every (minutes)",nag_minutes:"Mark as missed after (minutes)",caretakers:"Caretakers",travels_with:"Travels with",patient_type:"This is a",notify:"Send reminders to",skip_buttons:"Skip button for each medication",plan_view:"Pill-box plan",pause_switches:"Pause switch for each dose",streak:"Streak counter",time_format:"Time format",reset_time:"New day starts at"},pe={dose_units:"0 uses the medication's usual amount. Use decimals like 0.5 for half a pill.",ask_units:"For a dose whose amount varies. You enter the amount when you mark it.",supply_cost:"0 means don't track cost.",supply_refills:"Counts down by one each refill. 0 means don't track.",critical:"The phone sounds even when muted or on Do Not Disturb.",watch_device:"Only for sending reminders to a watch as well. Leave empty for phone only.",alert_zones:"Leave empty to use Home.",travel_miles:"Further than this from the last reminder place, the reminder asks whether to remind you where you are.",nag_interval:"While a dose is due and unmarked.",nag_minutes:"A dose not marked this long after its time is recorded as Missed, and its reminders stop.",caretakers:"They get this pet's reminders: whoever is at a reminder place is reminded.",travels_with:"While its Whereabouts is Travelling, the pet follows this person's time zone.",patient_type:'Pets say "Given" instead of "Taken" and get a Pet care tab.',notify:"The Home Assistant notify service that receives the reminders, usually the phone's.",skip_buttons:"When a dose has several medications, adds a button to mark it while leaving one out.",plan_view:"Adds a day-by-day view for filling a pill organiser.",pause_switches:"Pauses one dose until you resume it. A paused dose sends no reminders and is not counted missed.",streak:"Counts days in a row with every dose marked.",reset_time:"Doses go back to not marked at this time. Keep it between the last dose of one day and the first of the next."},ue={phone:"Phone",watch:"Watch",both:"Phone and watch"},me={nag:"Reminder",notice:"Away notice",travel:"Travelling?",missed:"Missed",clear:"Cleared"},j=n=>n.map(([e,t])=>({value:e,label:t})),Kt=j([["mon","Mon"],["tue","Tue"],["wed","Wed"],["thu","Thu"],["fri","Fri"],["sat","Sat"],["sun","Sun"]]),ye=j([["person","Person"],["dog","Dog"],["cat","Cat"],["bird","Bird"],["rabbit","Rabbit"],["other","Other pet"]]),f=(n,e,t=1)=>({number:{min:n,max:e,step:t,mode:"box"}}),D=n=>JSON.stringify(n??null),y=class extends k{constructor(){super(...arguments);this.narrow=!1;this.patients=null;this.detail=null;this.single=!1;this.tab="today";this.editing=null;this.form={};this.alertsForm={};this.petForm={};this.setupForm={};this.error="";this.loadFailed=!1;this.busy=!1;this.acting="";this.confirming="";this.leaving=null;this._loaded=!1;this._linked=!1;this._formBase="";this.cancelEdit=()=>{this.editing=null,this.error="",this.confirming=""}}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this.requestUpdate(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer)}willUpdate(){this.hass&&!this._loaded&&(this._loaded=!0,this.loadPatients())}updated(t){if((t.has("confirming")&&this.confirming||t.has("leaving")&&this.leaving)&&this.shadowRoot?.querySelector("[data-safe]")?.focus(),t.has("editing")&&this.editing){let s=this.shadowRoot?.querySelector(".editor"),i=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;s?.scrollIntoView?.({behavior:i?"auto":"smooth",block:"start"}),s?.querySelector("h3")?.focus({preventScroll:!0})}t.has("tab")&&this.shadowRoot?.querySelector(".tab[aria-selected='true']")?.scrollIntoView?.({block:"nearest",inline:"nearest"})}get isPet(){return(this.detail?.patient_type||"person")!=="person"}word(t=this.detail?.patient_type){return(t||"person")==="person"?"taken":"given"}chipLabel(t,s,i){return t.key==="given"?this.word(i)==="taken"?"Taken":"Given":t.key==="upcoming"&&s?.attributes?.schedule_type==="prn"?"As needed":t.label}ws(t,s={}){return this.hass.callWS({type:`${vt}/${t}`,...s})}async loadPatients(){this.loadFailed=!1,this.error="";let t;try{t=await this.ws("patients")}catch(i){this.patients=null,this.loadFailed=!0,this.error=i?.message||"No reply from Home Assistant";return}if(this.single=t.length===1,this.patients=t,this.detail)return;let s=this.single?t[0]:void 0;if(!s&&!this._linked){let i=new URLSearchParams(window.location.search).get("entry");s=t.find(r=>r.entry_id===i)}this._linked=!0,s&&await this.openPatient(s.entry_id)}async openPatient(t){this.editing=null,this.error="",this.confirming="",this.tab="today",this.acting=t;try{await this.reloadDetail(t)}catch(s){let i=(this.patients||[]).find(a=>a.entry_id===t)?.patient||"this entry",r=s?.message||String(s);this.single?(this.loadFailed=!0,this.error=`Couldn't open ${i}: ${r}`):this.error=`Couldn't open ${i}: ${r}. Tap to try again.`}finally{this.acting=""}}async reloadDetail(t=this.detail?.entry_id){this.detail=await this.ws("patient",{entry_id:t}),this.resetForms()}alertsBase(){let t=this.detail,s={...t.settings,nag_minutes:t.reminder?.nag_minutes,nag_interval:t.reminder?.nag_interval};return delete s.caretakers,delete s.travels_with,s}resetForms(){let t=this.detail;this.alertsForm=this.alertsBase(),this.petForm={caretakers:t.settings.caretakers||[],travels_with:t.settings.travels_with||""},this.setupForm={...t.setup||{}}}back(){this.detail=null,this.editing=null,this.error="",this.confirming="",this.loadPatients()}toast(t){this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:t},bubbles:!0,composed:!0}))}async run(t,s){this.busy=!0,this.error="";try{return await t(),s&&this.toast(s),!0}catch(i){return this.error=i?.message||String(i),!1}finally{this.busy=!1}}differs(t,s){return Object.keys(t).some(i=>D(t[i])!==D(s?.[i]))}dirty(){if(!this.detail)return!1;if(this.editing)return D(this.form)!==this._formBase;let t=this.detail;return this.tab==="alerts"?this.differs(this.alertsForm,this.alertsBase()):this.tab==="pet"?D(this.petForm.caretakers||[])!==D(t.settings.caretakers||[])||(this.petForm.travels_with||"")!==(t.settings.travels_with||""):this.tab==="setup"?this.differs(this.setupForm,t.setup):!1}subject(){return this.editing?`this ${this.editing.kind}`:this.tab==="alerts"?"the alert settings":this.tab==="pet"?"pet care":"setup"}leave(t){if(this.dirty()){this.leaving=t;return}this.editing=null,t()}async saveCurrent(){return this.editing?.kind==="dose"?this.saveDose():this.editing?.kind==="supply"?this.saveSupply():this.editing?.kind==="medication"?this.saveMedication():this.tab==="alerts"?this.saveAlerts():this.tab==="pet"?this.savePetCare():this.saveSetup()}async guardSave(){let t=this.leaving;await this.saveCurrent()&&(this.leaving=null,t?.())}guardDiscard(){let t=this.leaving;this.leaving=null,this.editing=null,this.error="",this.resetForms(),t?.()}showTab(t){t!==this.tab&&this.leave(()=>{this.tab=t,this.error="",this.confirming=""})}st(t){return t?this.hass?.states?.[t]:void 0}todayDoses(t){return(t?.dose_switches||[]).map(s=>this.st(s)).filter(s=>s&&s.attributes.medications!==void 0).filter(s=>s.attributes.scheduled_today||s.attributes.schedule_type==="prn").sort((s,i)=>String(s.attributes.scheduled_at||s.attributes.dose_time).localeCompare(String(i.attributes.scheduled_at||i.attributes.dose_time)))}async act(t,s,i,r,a={}){this.acting||(this.acting=i,await this.run(()=>this.hass.callService(t,s,{entity_id:i,...a}),r),this.acting="")}async remindHere(){let t="";await this.run(async()=>{t=(await this.ws("place/add",{entry_id:this.detail.entry_id}))?.place?.name||"this spot"},""),t&&this.toast(`Saved "${t}". Reminders now reach you here.`)}open(t,s){this.error="",this.confirming="",this.editing=t,this.form=s,this._formBase=D(s)}editDose(t){this.open({kind:"dose",key:t},t===null?{time:"08:00",meds:[],schedule_type:"weekdays",days:Kt.map(s=>s.value),dose_units:0,ask_units:!1}:Bt(this.detail.doses[t]))}async saveDose(){let t={entry_id:this.detail.entry_id,dose:zt(this.form)};this.editing?.key!==null&&this.editing?.key!==void 0&&(t.index=this.editing.key);let s=await this.run(()=>this.ws("dose/save",t),"Dose saved");return s&&(this.editing=null,await this.reloadDetail()),s}async deleteDose(t){await this.run(()=>this.ws("dose/remove",{entry_id:this.detail.entry_id,index:t}),"Dose deleted")&&(this.editing=null,await this.reloadDetail())}supplyLive(t){return this.st(this.detail.entities?.supplies?.[Z(t)])}editSupply(t){let s=(this.detail.supplies||[]).find(r=>r.supply_med===t),i=s?this.supplyLive(s.supply_med):void 0;this.open({kind:"supply",key:t},s?{supply_cost:0,supply_refills:0,...s,...i?{supply_units:Number(i.state)}:{}}:{supply_med:"",supply_units:30,supply_per_dose:1,supply_threshold:7,supply_refill_to:30,supply_cost:0,supply_refills:0})}async saveSupply(){let t=jt(this.form),s=this.detail.entities?.supplies?.[Z(String(t.supply_med||""))],i=this.st(s),r=await this.run(async()=>{this.editing?.key&&i&&Number(i.state)!==t.supply_units&&await this.hass.callService("number","set_value",{entity_id:s,value:t.supply_units}),await this.ws("supply/save",{entry_id:this.detail.entry_id,supply:t})},"Supply saved");return r&&(this.editing=null,await this.reloadDetail()),r}async deleteSupply(t){await this.run(()=>this.ws("supply/remove",{entry_id:this.detail.entry_id,med:t}),`Stopped tracking ${t}`)&&(this.editing=null,await this.reloadDetail())}editMedication(t){let s=(this.detail.medications||[]).find(i=>i.med_name===t);this.open({kind:"medication",key:t},{...s||{},med_name:t??""})}async saveMedication(){let t={...this.form,med_name:String(this.form.med_name||"").trim()},s=await this.run(()=>this.ws("medication/save",{entry_id:this.detail.entry_id,medication:t}),"Medication saved");return s&&(this.editing=null,await this.reloadDetail()),s}async deleteMedication(t,s=!1){await this.run(()=>this.ws("medication/remove",{entry_id:this.detail.entry_id,name:t,keep_details:s}),s?`${t} stopped`:`${t} deleted`)&&(this.editing=null,await this.reloadDetail())}async saveAlerts(){let t=this.alertsForm,s={delivery:t.delivery,critical:!!t.critical,travel_miles:Number(t.travel_miles),alert_zones:t.alert_zones&&t.alert_zones.length?t.alert_zones:["zone.home"]};t.watch_device!==void 0&&(s.watch_device=t.watch_device||null);let i={nag_minutes:Number(t.nag_minutes),nag_interval:Number(t.nag_interval)},r=await this.run(()=>this.ws("alerts/save",{entry_id:this.detail.entry_id,settings:s,reminder:i}),"Alert settings saved");return r&&await this.reloadDetail(),r}async savePetCare(){let t={caretakers:this.petForm.caretakers||[],travels_with:this.petForm.travels_with||null},s=await this.run(()=>this.ws("settings/update",{entry_id:this.detail.entry_id,settings:t}),"Pet care saved");return s&&await this.reloadDetail(),s}async saveSetup(){let t={...this.setupForm,reset_time:String(this.setupForm.reset_time||"00:01").slice(0,5)},s=await this.run(()=>this.ws("setup/save",{entry_id:this.detail.entry_id,setup:t}),"Setup saved");return s&&await this.reloadDetail(),s}render(){if(!this.hass)return h;let t=this.detail&&!this.single;return o`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        ${t?o`<button class="icon" data-action="back" title="All people and pets" aria-label="All people and pets"
              @click=${()=>this.leave(()=>this.back())}>←</button>`:h}
        <h1>${this.detail?this.detail.patient:"Pill Watch"}</h1>
        <span class="spacer"></span>
        ${this.hass.user?.is_admin?o`<a class="link" href=${gt}>Add a person or pet</a>`:h}
      </div>
      <div class="content">
        ${this.error&&!this.loadFailed&&!this.errorIsInline()?o`<div class="strip danger" role="alert">${this.error}</div>`:h}
        ${this.loadFailed||!this.detail?this.renderOverview():this.renderPatient()}
      </div>
    `}errorIsInline(){return!!this.detail&&(this.editing!==null||this.tab==="alerts"||this.tab==="pet"||this.tab==="setup")}inlineError(){return this.error?o`<div class="error" role="alert">${this.error}</div>`:h}ask(t,s,i,r,a=!1){let l=()=>{this.confirming=""};return o`<div class="confirm" role="group" aria-label=${t}
        @keydown=${d=>{d.key==="Escape"&&l()}}>
      <div>${t}</div>
      <div class="item-actions">
        <button class=${a?"danger":"primary"} data-action="confirm" ?disabled=${this.busy}
          @click=${async()=>{l(),await r()}}>${s}</button>
        <button data-safe data-action="keep" @click=${l}>${i}</button>
      </div>
    </div>`}formFooter(t,s,i){return this.leaving?o`${this.inlineError()}
        <div class="confirm guard" role="group" aria-label="Unsaved changes"
            @keydown=${r=>{r.key==="Escape"&&(this.leaving=null)}}>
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
        <button class="primary" data-action="save" ?disabled=${this.busy} @click=${s}>${t}</button>
        ${i?o`<button class="quiet" data-action="cancel" @click=${i}>Cancel</button>`:h}
      </div>`}haForm(t,s,i){return o`<ha-form .hass=${this.hass} .data=${s} .schema=${t}
      .computeLabel=${r=>It[r.name]||r.name}
      .computeHelper=${r=>pe[r.name]||""}
      @value-changed=${r=>i({...r.detail.value})}></ha-form>`}renderOverview(){if(this.loadFailed)return o`<div class="empty" role="alert">
        <h2>Couldn't load Pill Watch</h2>
        <p>${this.error}</p>
        <button class="primary" data-action="retry" @click=${()=>this.loadPatients()}>Try again</button>
      </div>`;if(this.patients===null||this.single&&!this.detail){let i=this.single?this.patients?.[0]?.patient:"Pill Watch";return o`<div class="empty">Loading ${i}…</div>`}if(!this.patients.length)return o`<div class="empty">
        <h2>No one to manage yet</h2>
        <p>Add a person or pet in <a href=${gt}>Settings → Devices &amp; services</a>.
          A person you are linked to, or a pet you care for, then shows up here.</p>
      </div>`;let t=Date.now(),s={person:"\u{1F9D1}",dog:"\u{1F415}",cat:"\u{1F408}",bird:"\u{1F426}",rabbit:"\u{1F407}",other:"\u{1F43E}"};return o`<div class="card list">
      ${this.patients.map(i=>{let r=this.todayDoses(i.entities),a=Ht(r,t),l=this.st(i.entities?.alerts)?.state,d=this.st(i.entities?.local_time),p=r.find(m=>G(m,t).key==="upcoming"&&m.attributes.scheduled_at),u=p?M(p.attributes.scheduled_at,p.attributes.time_format):"",c={given:this.word(i.patient_type)};return o`<button class="patient-row" ?disabled=${this.acting===i.entry_id}
            @click=${()=>this.openPatient(i.entry_id)}>
          <span class="avatar" aria-hidden="true">${s[i.patient_type]||s.other}</span>
          <span class="who">
            <span class="name">${i.patient}</span>
            <span class="meta">${i.patient_type==="person"?"Person":i.patient_type}${d?o` · ${d.state}`:h}${u?o` · next ${u}`:h}</span>
          </span>
          <span class="chips">
            ${["missed","due","upcoming","given","skipped"].map(m=>a[m]?o`<span class="chip ${m}">${a[m]} ${c[m]||m}</span>`:h)}
            ${r.length?h:o`<span class="meta">No doses today</span>`}
            ${l==="off"?o`<span class="chip missed">Reminders off</span>`:h}
            ${l==="shadow"?o`<span class="chip due">Test mode</span>`:h}
          </span>
          <span class="chevron" aria-hidden="true">›</span>
        </button>`})}
    </div>`}tabs(){let t=[["today","Today"],["schedule","Schedule"],["supplies","Supplies"],["medications","Medications"],["alerts","Alerts"]];return this.isPet&&t.push(["pet","Pet care"]),this.hass.user?.is_admin&&t.push(["setup","Setup"]),t}tabKey(t){let s=this.tabs().map(([r])=>r),i=t.key==="ArrowRight"?1:t.key==="ArrowLeft"?-1:0;i&&(t.preventDefault(),this.showTab(s[(s.indexOf(this.tab)+i+s.length)%s.length]),this.updateComplete.then(()=>this.shadowRoot?.querySelector(".tab[aria-selected='true']")?.focus()))}renderPatient(){return o`
      <div class="tabs" role="tablist" aria-label="Sections" @keydown=${t=>this.tabKey(t)}>
        ${this.tabs().map(([t,s])=>o`<button class="tab" role="tab" id="tab-${t}"
          aria-selected=${this.tab===t?"true":"false"} aria-controls="tabpanel"
          tabindex=${this.tab===t?0:-1} data-tab=${t}
          @click=${()=>this.showTab(t)}>${s}</button>`)}
      </div>
      <div id="tabpanel" role="tabpanel" aria-labelledby="tab-${this.tab}">
        ${this.tab==="today"?this.renderToday():h}
        ${this.tab==="schedule"?this.renderSchedule():h}
        ${this.tab==="supplies"?this.renderSupplies():h}
        ${this.tab==="medications"?this.renderMedications():h}
        ${this.tab==="alerts"?this.renderAlerts():h}
        ${this.tab==="pet"?this.renderPet():h}
        ${this.tab==="setup"?this.renderSetup():h}
      </div>
    `}renderReminderState(){let t=this.detail.entities||{},s=this.st(t.alerts),i=s?.attributes||{},r=this.detail.patient,a=c=>o`<button data-action="open-alerts" @click=${()=>this.showTab("alerts")}>${c}</button>`,l=this.st(t.local_time),d=this.st(t.time_zone),u=l&&d&&d.state!==this.hass.config?.time_zone?o`<div class="meta clock">${r}'s time: ${M(`T${l.state}`,this.detail.setup?.time_format)}
          (${String(d.state).split("/").pop().replace(/_/g," ")})</div>`:h;if(s?.state==="live"){let c=i.closest_zone||"home",m=i.travelling?`Travelling, ${i.miles_from_last_zone??"?"} mi from ${c}`:i.in_zone?`At ${c}`:`Away from ${c}: reminders start again there`;return o`<div class="state-line" role="status">Reminders are on · ${m}</div>${u}`}return s?.state==="shadow"?o`<div class="strip warn" role="status">
        <div><strong>! Reminders are in test mode.</strong> Pill Watch logs each reminder but sends nothing
          to any phone.</div>${a("Turn reminders on")}</div>${u}`:s?.state==="off"?o`<div class="strip danger" role="alert">
        <div><strong>! Reminders are off.</strong> Nobody is reminded about ${r}'s doses.</div>
        ${a("Turn reminders on")}</div>${u}`:o`<div class="strip warn" role="status">
      <div><strong>! Can't tell if reminders are on.</strong></div>${a("Check alerts")}</div>${u}`}renderDose(t,s){let i=this.detail.entities||{},r=G(t,s),a=t.attributes.schedule_type==="prn",l=a?"":t.attributes.scheduled_at?M(t.attributes.scheduled_at,t.attributes.time_format):t.attributes.dose_time,d=t.attributes.medications,p=l?`${d} (${l})`:d,u=this.word(),c=t.entity_id,m=this.acting===c,v=i.pause_switches?.[c],b=r.key==="due"||r.key==="missed",$=h;return this.confirming===`skip:${c}`?$=this.ask("Skip this dose today? No more reminders for it today.","Skip dose","Keep dose",()=>this.act(vt,"skip_today",c,`Skipped for today: ${p}`)):r.key==="given"?$=o`<div class="item-actions"><button class="quiet" data-action="undo" ?disabled=${m}
        aria-label="Undo ${u}: ${p}"
        @click=${()=>this.act("switch","turn_off",c,`Marked not ${u}: ${p}`)}>Undo</button></div>`:r.key==="skipped"?$=o`<div class="item-actions"><button class="quiet" data-action="unskip" ?disabled=${m}
        aria-label="Undo skip: ${p}"
        @click=${()=>this.act(vt,"unskip_today",c,`Skip undone: ${p}`)}>Undo skip</button></div>`:r.key==="paused"?v&&this.st(v)?.state==="on"&&($=o`<div class="item-actions"><button data-action="resume" ?disabled=${this.acting===v}
          aria-label="Resume: ${p}"
          @click=${()=>this.act("switch","turn_off",v,`Resumed: ${p}`)}>Resume</button></div>`):$=o`<div class="item-actions">
        <button class=${b?"primary grow":"grow"} data-action="taken" ?disabled=${m}
          aria-label="Mark ${u}: ${p}"
          @click=${()=>this.act("switch","turn_on",c,`Marked ${u}: ${p}`)}>Mark ${u}</button>
        ${a?h:o`<button data-action="skip" ?disabled=${m} aria-label="Skip today: ${p}"
          @click=${()=>{this.confirming=`skip:${c}`}}>Skip today</button>`}
      </div>`,o`<div class="item">
      <div class="item-what">
        <span class="time">${l}</span>
        <span class="chip ${r.key}">${this.chipLabel(r,t)}</span>
        <span class="name">${d}</span>
      </div>
      ${$}
    </div>`}renderToday(){let t=this.detail.entities||{},s=Date.now(),i=this.todayDoses(t),r=this.st(t.alerts)?.attributes||{},a=this.st(t.skip_next),l=this.detail.setup?.time_format||"12h";return o`
      ${this.renderReminderState()}
      <div class="card">
        ${i.length?i.map(d=>this.renderDose(d,s)):o`<div class="muted">No doses today.</div>`}
      </div>
      <div class="card">
        <h3>Controls</h3>
        ${a?o`<div class="row"><span>Skip the next dose${a.attributes.target_dose_time?` (${a.attributes.target_dose_time})`:""}</span>
              <button data-action="skip-next" ?disabled=${this.acting===t.skip_next}
                @click=${()=>this.act("switch","toggle",t.skip_next,a.state==="on"?"The next dose is back on":"The next dose will be skipped")}>
                ${a.state==="on"?"Don't skip it":"Skip next"}</button></div>`:h}
        ${t.remind_me_here?o`<div class="row"><span>Away from home? Get reminders at this spot.</span>
              <button data-action="remind-here" ?disabled=${this.busy}
                @click=${()=>this.remindHere()}>Remind me here</button></div>`:h}
      </div>
      <div class="card">
        <h3>Recent reminders</h3>
        ${(r.recent||[]).length?(r.recent||[]).map(d=>o`<div class="row">
              <span class="meta">${M(d.time,l)} · ${this.st(d.dose)?.attributes?.medications||d.dose}</span>
              <span class="chip ${d.kind}">${me[d.kind]||d.kind}${d.in_zone?"":" (away)"}</span></div>`):o`<div class="muted">No reminders yet.</div>`}
      </div>
    `}entitySelect(t,s,i,r={}){let a=l=>r[l]||l.charAt(0).toUpperCase()+l.slice(1);return o`<select aria-label=${i} ?disabled=${this.acting===s} @change=${l=>this.act("select","select_option",s,`${i}: ${a(l.target.value)}`,{option:l.target.value})}>
      ${(t.attributes.options||[]).map(l=>o`<option value=${l} ?selected=${l===t.state}>${a(l)}</option>`)}
    </select>`}doseSchema(){let t={days:{name:"days",selector:{select:{multiple:!0,mode:"list",options:Kt}}},interval_days:{name:"interval_days",selector:f(1,365)},cycle_on:{name:"cycle_on",selector:f(1,365)},cycle_off:{name:"cycle_off",selector:f(0,365)},month_days:{name:"month_days",selector:{select:{multiple:!0,mode:"dropdown",options:Array.from({length:31},(s,i)=>String(i+1))}}},relative_count:{name:"relative_count",selector:f(2,12)},relative_offset_hours:{name:"relative_offset_hours",selector:f(.5,24,.5)},min_interval_hours:{name:"min_interval_hours",selector:f(0,48,.5)},max_per_day:{name:"max_per_day",selector:f(0,24)},anchor_date:{name:"anchor_date",selector:{date:{}}},end_date:{name:"end_date",selector:{date:{}}}};return[{name:"time",required:!0,selector:{time:{}}},{name:"meds",required:!0,selector:{select:{multiple:!0,custom_value:!0,mode:"dropdown",options:yt(this.detail.doses,this.detail.medications).map(s=>s.name)}}},{name:"schedule_type",required:!0,selector:{select:{mode:"dropdown",options:j([["weekdays","On days of the week"],["interval","Every N days"],["cycle","On/off cycle"],["monthly","Monthly"],["relative","Several a day, timed from the last"],["prn","As needed"]])}}},...ut(this.form.schedule_type).map(s=>t[s]),{name:"dose_units",selector:f(0,99,.25)},...this.form.schedule_type==="relative"?[]:[{name:"ask_units",selector:{boolean:{}}}]]}removal(t,s,i,r,a,l){return this.leaving?h:o`<div class="removal">
      ${this.confirming===t?this.ask(i,r,a,l,!0):o`<button class="danger" data-action="remove" @click=${()=>{this.confirming=t}}>${s}</button>`}
    </div>`}renderSchedule(){let t=this.detail,s=this.editing?.kind==="dose"&&this.editing.key===null,i=()=>this.haForm(this.doseSchema(),this.form,r=>this.form=r);return o`<div class="card">
      ${(t.doses||[]).length?t.doses.map((r,a)=>{let l=this.editing?.kind==="dose"&&this.editing.key===a,d=r.schedule_type==="prn"?"":M(`T${r.time}`,t.setup?.time_format);return o`<div class="item">
              <div class="item-what">
                <span class="time">${d}</span>
                <span class="name">${r.meds}
                  <span class="meta">${qt(r)}${r.end_date?` until ${r.end_date}`:""}</span></span>
              </div>
              ${l?h:o`<div class="item-actions"><button data-action="edit"
                    aria-label="Edit: ${r.meds}${d?`, ${d}`:""}"
                    @click=${()=>this.leave(()=>this.editDose(a))}>Edit</button></div>`}
            </div>
            ${l?o`<div class="editor"><h3 tabindex="-1">Edit dose</h3>
                  <div class="meta">Changing the time or the medications starts this dose's history again.</div>
                  ${i()}
                  ${this.formFooter("Save dose",()=>this.saveDose(),this.cancelEdit)}
                  ${this.removal("delete-dose","Delete this dose",`Delete the ${d||"as-needed"} dose (${r.meds})? Its reminders stop.`,"Delete dose","Keep dose",()=>this.deleteDose(a))}
                </div>`:h}`}):o`<div class="muted">No doses yet.</div>`}
      ${s?o`<div class="editor"><h3 tabindex="-1">Add a dose</h3>${i()}
            ${this.formFooter("Save dose",()=>this.saveDose(),this.cancelEdit)}</div>`:o`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${()=>this.leave(()=>this.editDose(null))}>Add a dose</button></div>`}
    </div>`}renderSupplies(){let t=this.detail,s=t.entities||{},i=mt(t.doses),r=new Set((t.supplies||[]).map(u=>u.supply_med)),a=i.filter(u=>!r.has(u)),l=this.editing?.kind==="supply"&&!this.editing.key,d=[{name:"supply_med",required:!0,selector:{select:{mode:"dropdown",options:this.editing?.key?[this.editing.key]:a}}},{name:"supply_units",required:!0,selector:f(0,1e4)},{name:"supply_per_dose",required:!0,selector:f(0,99,.25)},{name:"supply_threshold",required:!0,selector:f(0,1e4)},{name:"supply_refill_to",required:!0,selector:f(0,1e4)},{name:"supply_unit",selector:{text:{}}},{name:"supply_refill_add",selector:{boolean:{}}},{name:"supply_cost",selector:f(0,1e5,.01)},{name:"supply_refills",selector:f(0,99)}],p=()=>this.haForm(d,this.form,u=>this.form=u);return o`<div class="card">
      ${(t.supplies||[]).length?t.supplies.map(u=>{let c=u.supply_med,m=this.supplyLive(c),v=s.refill_buttons?.[Z(c)],b=Number(m?m.state:u.supply_units),$=b<=Number(u.supply_threshold),Q=u.supply_unit?` ${u.supply_unit}`:"",X=u.supply_refill_add?b+Number(u.supply_refill_to):Number(u.supply_refill_to),ft=this.editing?.kind==="supply"&&this.editing.key===c,Wt=this.confirming===`refill:${c}`;return o`<div class="item">
              <div class="item-what">
                <span class="name">${c}
                  <span class="meta">${b}${Q} on hand · warn at ${u.supply_threshold}</span></span>
                ${$?o`<span class="chip missed">Low</span>`:h}
              </div>
              ${ft?h:Wt?this.ask(`Refill ${c}? The count goes from ${b} to ${X}${Q}.`,`Refill to ${X}`,"Cancel",()=>this.act("button","press",v,`${c} refilled to ${X}${Q}`)):o`<div class="item-actions">
                    ${v?o`<button class=${$?"primary grow":"grow"} data-action="refill"
                      ?disabled=${this.acting===v} aria-label="Refill: ${c}"
                      @click=${()=>{this.confirming=`refill:${c}`}}>Refill</button>`:h}
                    <button data-action="edit" aria-label="Edit supply: ${c}"
                      @click=${()=>this.leave(()=>this.editSupply(c))}>Edit</button>
                  </div>`}
            </div>
            ${ft?o`<div class="editor"><h3 tabindex="-1">Edit supply</h3>${p()}
                  ${this.formFooter("Save supply",()=>this.saveSupply(),this.cancelEdit)}
                  ${this.removal("remove-supply","Stop tracking this supply",`Stop tracking the supply of ${c}?`,"Stop tracking","Keep",()=>this.deleteSupply(c))}
                </div>`:h}`}):o`<div class="muted">No supplies tracked yet.${i.length?"":" Add a dose first: a supply belongs to a medication on the schedule."}</div>`}
      ${l?o`<div class="editor"><h3 tabindex="-1">Track a supply</h3>${p()}
            ${this.formFooter("Save supply",()=>this.saveSupply(),this.cancelEdit)}</div>`:a.length?o`<div class="item-actions add"><button class="primary" data-action="add"
              @click=${()=>this.leave(()=>this.editSupply(null))}>Track a supply</button></div>`:h}
    </div>`}renderMedications(){let t=this.detail,s=new Map((t.medications||[]).map(p=>[p.med_name,p])),i=yt(t.doses,t.medications),r=["full_name","strength","brand","prescribed_for","dosage","prescriber"],a=this.editing?.kind==="medication"&&this.editing.key===null,l=[...a?[{name:"med_name",required:!0,selector:{text:{}}}]:[],...r.map(p=>({name:p,selector:{text:{}}}))],d=()=>this.haForm(l,this.form,p=>this.form=a?p:{...p,med_name:this.editing?.key});return o`<div class="card">
      ${i.map(({name:p,scheduled:u})=>{let c=s.get(p)||{},m=[c.full_name,c.strength,c.brand,c.prescribed_for&&`for ${c.prescribed_for}`,c.dosage,c.prescriber&&`prescribed by ${c.prescriber}`].filter(Boolean).join(" \xB7 "),v=this.editing?.kind==="medication"&&this.editing.key===p;return o`<div class="item">
          <div class="item-what">
            <span class="name">${p}<span class="meta">${m||"No details yet"}</span></span>
            ${u?h:o`<span class="chip">${c.stopped?`Stopped ${c.stopped}`:"Not scheduled"}</span>`}
          </div>
          ${v?h:o`<div class="item-actions"><button data-action="edit" aria-label="Edit: ${p}"
            @click=${()=>this.leave(()=>this.editMedication(p))}>Edit</button></div>`}
        </div>
        ${v?o`<div class="editor"><h3 tabindex="-1">Details</h3>${d()}
              ${this.formFooter("Save medication",()=>this.saveMedication(),this.cancelEdit)}
              ${this.medicationRemoval(p,u)}
            </div>`:h}`})}
      ${i.length?h:o`<div class="muted">No medications yet.</div>`}
      ${a?o`<div class="editor"><h3 tabindex="-1">Add a medication</h3>${d()}
            ${this.formFooter("Save medication",()=>this.saveMedication(),this.cancelEdit)}</div>`:o`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${()=>this.leave(()=>this.editMedication(null))}>Add a medication</button></div>`}
    </div>`}medicationRemoval(t,s){if(this.leaving)return h;let i=(this.detail.doses||[]).filter(a=>J(String(a.meds||"")).includes(t)).length,r=`${i} dose${i===1?"":"s"}`;return this.confirming==="stop-med"?o`<div class="removal">${this.ask(`Stop ${t}? It is taken out of ${r} and its supply is no longer tracked. Its details are kept, marked stopped.`,"Stop taking","Keep",()=>this.deleteMedication(t,!0),!0)}</div>`:this.confirming==="remove-med"?o`<div class="removal">${this.ask(s?`Delete ${t}? It is taken out of ${r}, its supply is no longer tracked and its details are deleted.`:`Delete ${t} and its details?`,"Delete medication","Keep",()=>this.deleteMedication(t),!0)}</div>`:o`<div class="removal item-actions">
      ${s?o`<button data-action="stop"
        @click=${()=>{this.confirming="stop-med"}}>Stop taking</button>`:h}
      <button class="danger" data-action="remove"
        @click=${()=>{this.confirming="remove-med"}}>Delete</button>
    </div>`}section(t,s,i,r,a){return o`<section>
      <h3>${t}</h3>
      ${s?o`<div class="meta">${s}</div>`:h}
      ${this.haForm(i,r,a)}
    </section>`}deliverySchema(){return[{name:"delivery",required:!0,selector:{select:{mode:"list",options:j([["live","On: send reminders to the phone"],["shadow","Test mode: log reminders, send nothing"],["off","Off: no reminders"]])}}},{name:"critical",selector:{boolean:{}}}]}watchSchema(){return(this.hass.config?.components||[]).includes("wrist_assistant")?[{name:"watch_device",selector:{device:{filter:[{integration:"wrist_assistant",model:"Apple Watch"}]}}}]:[]}watchLabel(){return It.watch_device}renderSendTo(){let t=this.detail,s=t.entities?.alert_to,i=this.st(s),r=i?.attributes?.options||[],a=(t.settings?.caretakers||[]).length,l=this.watchSchema();return o`<section>
      <h3>Send reminders to</h3>
      <div class="row">
        <span>${a?"Phones: each caretaker's (see Pet care)":o`Phone: ${t.setup?.notify||"not set"}`}
          <span class="meta">The phone is not chosen here. ${this.hass.user?.is_admin?'It is "Who to notify" in Setup.':"An administrator sets it."}</span></span>
        ${this.hass.user?.is_admin&&!a?o`<button data-action="open-setup" @click=${()=>this.showTab("setup")}>Change in Setup</button>`:h}
      </div>
      ${l.length?this.haForm(l,this.alertsForm,d=>this.alertsForm=d):h}
      ${r.length>1?o`<div class="row"><span>Use
            <span class="meta">Changes right away. A watch reminder cannot break through silent mode;
              the phone can.</span></span>${this.entitySelect(i,s,"Send reminders to",ue)}</div>`:o`<div class="meta">Phone only.${l.length?" To also use a watch, choose it above and save; Watch, and Phone and watch, then appear here.":" Sending to an Apple Watch needs the Wrist Assistant integration."}</div>`}
    </section>`}renderAlerts(){let t=this.detail.patient,s=p=>this.alertsForm=p,i=this.deliverySchema(),r=[{name:"alert_zones",selector:{entity:{domain:"zone",multiple:!0}}},{name:"travel_miles",required:!0,selector:f(5,2e3,5)}],a=[{name:"nag_interval",required:!0,selector:f(5,120,5)},{name:"nag_minutes",required:!0,selector:f(5,720,5)}],l=this.detail.settings.delivery==="live"&&this.alertsForm.delivery!=="live",d=this.st(this.detail.entities?.alerts)?.attributes?.places||[];return o`<div class="card">
      ${this.section("Delivery","Whether reminders are sent, and how loudly.",i,this.alertsForm,s)}
      ${this.renderSendTo()}
      ${this.section("Where",`Reminders repeat while ${t} is at one of these places. Away from them there is one notice, and reminders start on return.`,r,this.alertsForm,s)}
      ${this.section("Timing","How often Pill Watch reminds, and when it gives up.",a,this.alertsForm,s)}
      ${l?o`<div class="strip warn" role="status"><div><strong>! Saving this stops reminders
            reaching ${t}'s phone.</strong></div></div>`:h}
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
    </div>`}renderPet(){let t=this.detail.entities||{},s=this.st(t.whereabouts),i=[{name:"caretakers",selector:{entity:{domain:"person",multiple:!0}}},{name:"travels_with",selector:{entity:{domain:"person"}}}];return o`<div class="card">
      ${s?o`<div class="row"><span>Whereabouts</span>${this.entitySelect(s,t.whereabouts,"Whereabouts")}</div>`:h}
      ${this.haForm(i,this.petForm,r=>this.petForm=r)}
      ${this.formFooter("Save pet care",()=>this.savePetCare())}
    </div>`}renderSetup(){let t=this.detail.patient,s=c=>this.setupForm=c,i=this.setupForm,r=[{name:"patient_type",required:!0,selector:{select:{mode:"dropdown",options:ye}}}],a=[{name:"notify",required:!0,selector:{select:{mode:"dropdown",custom_value:!0,options:this.detail.notify_services||[]}}}],l=["skip_buttons","plan_view","pause_switches","streak"].map(c=>({name:c,selector:{boolean:{}}})),d=[{name:"time_format",required:!0,selector:{select:{mode:"dropdown",options:j([["12h","12-hour"],["24h","24-hour"]])}}},{name:"reset_time",required:!0,selector:{time:{}}}],p=this.detail.setup||{},u=["plan_view","pause_switches","streak"].filter(c=>p[c]&&!i[c]);return o`<div class="card">
      ${this.section(`About ${t}`,"",r,i,s)}
      ${this.section("Who to notify","",a,i,s)}
      ${this.section("Extras","Each one adds controls in Home Assistant. Leave off what you don't use.",l,i,s)}
      ${this.section("Display","",d,i,s)}
      ${u.length?o`<div class="strip warn" role="status"><div><strong>! Saving removes the controls of what you
            turned off.</strong>${u.includes("pause_switches")?" Every paused dose is resumed.":""}</div></div>`:h}
      ${this.formFooter("Save setup",()=>this.saveSetup())}
      <div class="meta removal">To link ${t} to a person and phone, open
        <a href=${gt}>Configure in Home Assistant</a>.</div>
    </div>`}};y.styles=et`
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
  `,g([P({attribute:!1})],y.prototype,"hass",2),g([P({type:Boolean})],y.prototype,"narrow",2),g([P({attribute:!1})],y.prototype,"panel",2),g([_()],y.prototype,"patients",2),g([_()],y.prototype,"detail",2),g([_()],y.prototype,"single",2),g([_()],y.prototype,"tab",2),g([_()],y.prototype,"editing",2),g([_()],y.prototype,"form",2),g([_()],y.prototype,"alertsForm",2),g([_()],y.prototype,"petForm",2),g([_()],y.prototype,"setupForm",2),g([_()],y.prototype,"error",2),g([_()],y.prototype,"loadFailed",2),g([_()],y.prototype,"busy",2),g([_()],y.prototype,"acting",2),g([_()],y.prototype,"confirming",2),g([_()],y.prototype,"leaving",2),y=g([Ut("household-pill-watch-panel")],y);export{y as HouseholdPillWatchPanel};
