/*! household_pill_watch frontend 0.12.0 */
var ne=Object.defineProperty;var re=Object.getOwnPropertyDescriptor;var f=(r,s,t,e)=>{for(var i=e>1?void 0:e?re(s,t):s,n=r.length-1,a;n>=0;n--)(a=r[n])&&(i=(e?a(s,t,i):a(i))||i);return e&&i&&ne(s,t,i),i};var Y=globalThis,J=Y.ShadowRoot&&(Y.ShadyCSS===void 0||Y.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,at=Symbol(),Ct=new WeakMap,U=class{constructor(s,t,e){if(this._$cssResult$=!0,e!==at)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=t}get styleSheet(){let s=this.o,t=this.t;if(J&&s===void 0){let e=t!==void 0&&t.length===1;e&&(s=Ct.get(t)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),e&&Ct.set(t,s))}return s}toString(){return this.cssText}},Tt=r=>new U(typeof r=="string"?r:r+"",void 0,at),ot=(r,...s)=>{let t=r.length===1?r[0]:s.reduce((e,i,n)=>e+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[n+1],r[0]);return new U(t,r,at)},Rt=(r,s)=>{if(J)r.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of s){let e=document.createElement("style"),i=Y.litNonce;i!==void 0&&e.setAttribute("nonce",i),e.textContent=t.cssText,r.appendChild(e)}},dt=J?r=>r:r=>r instanceof CSSStyleSheet?(s=>{let t="";for(let e of s.cssRules)t+=e.cssText;return Tt(t)})(r):r;var{is:ae,defineProperty:oe,getOwnPropertyDescriptor:de,getOwnPropertyNames:le,getOwnPropertySymbols:ce,getPrototypeOf:he}=Object,Z=globalThis,Mt=Z.trustedTypes,pe=Mt?Mt.emptyScript:"",ue=Z.reactiveElementPolyfillSupport,O=(r,s)=>r,q={toAttribute(r,s){switch(s){case Boolean:r=r?pe:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,s){let t=r;switch(s){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},Q=(r,s)=>!ae(r,s),Pt={attribute:!0,type:String,converter:q,reflect:!1,useDefault:!1,hasChanged:Q};Symbol.metadata??=Symbol("metadata"),Z.litPropertyMetadata??=new WeakMap;var x=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,t=Pt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(s,t),!t.noAccessor){let e=Symbol(),i=this.getPropertyDescriptor(s,e,t);i!==void 0&&oe(this.prototype,s,i)}}static getPropertyDescriptor(s,t,e){let{get:i,set:n}=de(this.prototype,s)??{get(){return this[t]},set(a){this[t]=a}};return{get:i,set(a){let l=i?.call(this);n?.call(this,a),this.requestUpdate(s,l,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??Pt}static _$Ei(){if(this.hasOwnProperty(O("elementProperties")))return;let s=he(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(O("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(O("properties"))){let t=this.properties,e=[...le(t),...ce(t)];for(let i of e)this.createProperty(i,t[i])}let s=this[Symbol.metadata];if(s!==null){let t=litPropertyMetadata.get(s);if(t!==void 0)for(let[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let i=this._$Eu(t,e);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let t=[];if(Array.isArray(s)){let e=new Set(s.flat(1/0).reverse());for(let i of e)t.unshift(dt(i))}else s!==void 0&&t.push(dt(s));return t}static _$Eu(s,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(s.set(e,this[e]),delete this[e]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Rt(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,t,e){this._$AK(s,e)}_$ET(s,t){let e=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,e);if(i!==void 0&&e.reflect===!0){let n=(e.converter?.toAttribute!==void 0?e.converter:q).toAttribute(t,e.type);this._$Em=s,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(s,t){let e=this.constructor,i=e._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let n=e.getPropertyOptions(i),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:q;this._$Em=i;let l=a.fromAttribute(t,n.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(s,t,e,i=!1,n){if(s!==void 0){let a=this.constructor;if(i===!1&&(n=this[s]),e??=a.getPropertyOptions(s),!((e.hasChanged??Q)(n,t)||e.useDefault&&e.reflect&&n===this._$Ej?.get(s)&&!this.hasAttribute(a._$Eu(s,e))))return;this.C(s,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,t,{useDefault:e,reflect:i,wrapped:n},a){e&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,a??t??this[s]),n!==!0||a!==void 0)||(this._$AL.has(s)||(this.hasUpdated||e||(t=void 0),this._$AL.set(s,t)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[i,n]of e){let{wrapped:a}=n,l=this[i];a!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,n,l)}}let s=!1,t=this._$AL;try{s=this.shouldUpdate(t),s?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw s=!1,this._$EM(),e}s&&this._$AE(t)}willUpdate(s){}_$AE(s){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(s){}firstUpdated(s){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[O("elementProperties")]=new Map,x[O("finalized")]=new Map,ue?.({ReactiveElement:x}),(Z.reactiveElementVersions??=[]).push("2.1.2");var gt=globalThis,Nt=r=>r,X=gt.trustedTypes,Dt=X?X.createPolicy("lit-html",{createHTML:r=>r}):void 0,zt="$lit$",S=`lit$${Math.random().toFixed(9).slice(2)}$`,jt="?"+S,me=`<${jt}>`,T=document,j=()=>T.createComment(""),B=r=>r===null||typeof r!="object"&&typeof r!="function",yt=Array.isArray,ge=r=>yt(r)||typeof r?.[Symbol.iterator]=="function",lt=`[ 	
\f\r]`,z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ft=/-->/g,Lt=/>/g,E=RegExp(`>|${lt}(?:([^\\s"'>=/]+)(${lt}*=${lt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ut=/'/g,Ot=/"/g,Bt=/^(?:script|style|textarea|title)$/i,ft=r=>(s,...t)=>({_$litType$:r,strings:s,values:t}),o=ft(1),Pe=ft(2),Ne=ft(3),R=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),qt=new WeakMap,C=T.createTreeWalker(T,129);function Ht(r,s){if(!yt(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return Dt!==void 0?Dt.createHTML(s):s}var ye=(r,s)=>{let t=r.length-1,e=[],i,n=s===2?"<svg>":s===3?"<math>":"",a=z;for(let l=0;l<t;l++){let d=r[l],p,u,c=-1,m=0;for(;m<d.length&&(a.lastIndex=m,u=a.exec(d),u!==null);)m=a.lastIndex,a===z?u[1]==="!--"?a=Ft:u[1]!==void 0?a=Lt:u[2]!==void 0?(Bt.test(u[2])&&(i=RegExp("</"+u[2],"g")),a=E):u[3]!==void 0&&(a=E):a===E?u[0]===">"?(a=i??z,c=-1):u[1]===void 0?c=-2:(c=a.lastIndex-u[2].length,p=u[1],a=u[3]===void 0?E:u[3]==='"'?Ot:Ut):a===Ot||a===Ut?a=E:a===Ft||a===Lt?a=z:(a=E,i=void 0);let g=a===E&&r[l+1].startsWith("/>")?" ":"";n+=a===z?d+me:c>=0?(e.push(p),d.slice(0,c)+zt+d.slice(c)+S+g):d+S+(c===-2?l:g)}return[Ht(r,n+(r[t]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),e]},H=class r{constructor({strings:s,_$litType$:t},e){let i;this.parts=[];let n=0,a=0,l=s.length-1,d=this.parts,[p,u]=ye(s,t);if(this.el=r.createElement(p,e),C.currentNode=this.el.content,t===2||t===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(i=C.nextNode())!==null&&d.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let c of i.getAttributeNames())if(c.endsWith(zt)){let m=u[a++],g=i.getAttribute(c).split(S),$=/([.?@])?(.*)/.exec(m);d.push({type:1,index:n,name:$[2],strings:g,ctor:$[1]==="."?ht:$[1]==="?"?pt:$[1]==="@"?ut:D}),i.removeAttribute(c)}else c.startsWith(S)&&(d.push({type:6,index:n}),i.removeAttribute(c));if(Bt.test(i.tagName)){let c=i.textContent.split(S),m=c.length-1;if(m>0){i.textContent=X?X.emptyScript:"";for(let g=0;g<m;g++)i.append(c[g],j()),C.nextNode(),d.push({type:2,index:++n});i.append(c[m],j())}}}else if(i.nodeType===8)if(i.data===jt)d.push({type:2,index:n});else{let c=-1;for(;(c=i.data.indexOf(S,c+1))!==-1;)d.push({type:7,index:n}),c+=S.length-1}n++}}static createElement(s,t){let e=T.createElement("template");return e.innerHTML=s,e}};function N(r,s,t=r,e){if(s===R)return s;let i=e!==void 0?t._$Co?.[e]:t._$Cl,n=B(s)?void 0:s._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),n===void 0?i=void 0:(i=new n(r),i._$AT(r,t,e)),e!==void 0?(t._$Co??=[])[e]=i:t._$Cl=i),i!==void 0&&(s=N(r,i._$AS(r,s.values),i,e)),s}var ct=class{constructor(s,t){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:t},parts:e}=this._$AD,i=(s?.creationScope??T).importNode(t,!0);C.currentNode=i;let n=C.nextNode(),a=0,l=0,d=e[0];for(;d!==void 0;){if(a===d.index){let p;d.type===2?p=new G(n,n.nextSibling,this,s):d.type===1?p=new d.ctor(n,d.name,d.strings,this,s):d.type===6&&(p=new mt(n,this,s)),this._$AV.push(p),d=e[++l]}a!==d?.index&&(n=C.nextNode(),a++)}return C.currentNode=T,i}p(s){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(s,e,t),t+=e.strings.length-2):e._$AI(s[t])),t++}},G=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,t,e,i){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=s,this._$AB=t,this._$AM=e,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,t=this._$AM;return t!==void 0&&s?.nodeType===11&&(s=t.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,t=this){s=N(this,s,t),B(s)?s===h||s==null||s===""?(this._$AH!==h&&this._$AR(),this._$AH=h):s!==this._$AH&&s!==R&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):ge(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==h&&B(this._$AH)?this._$AA.nextSibling.data=s:this.T(T.createTextNode(s)),this._$AH=s}$(s){let{values:t,_$litType$:e}=s,i=typeof e=="number"?this._$AC(s):(e.el===void 0&&(e.el=H.createElement(Ht(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===i)this._$AH.p(t);else{let n=new ct(i,this),a=n.u(this.options);n.p(t),this.T(a),this._$AH=n}}_$AC(s){let t=qt.get(s.strings);return t===void 0&&qt.set(s.strings,t=new H(s)),t}k(s){yt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,i=0;for(let n of s)i===t.length?t.push(e=new r(this.O(j()),this.O(j()),this,this.options)):e=t[i],e._$AI(n),i++;i<t.length&&(this._$AR(e&&e._$AB.nextSibling,i),t.length=i)}_$AR(s=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);s!==this._$AB;){let e=Nt(s).nextSibling;Nt(s).remove(),s=e}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},D=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,t,e,i,n){this.type=1,this._$AH=h,this._$AN=void 0,this.element=s,this.name=t,this._$AM=i,this.options=n,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=h}_$AI(s,t=this,e,i){let n=this.strings,a=!1;if(n===void 0)s=N(this,s,t,0),a=!B(s)||s!==this._$AH&&s!==R,a&&(this._$AH=s);else{let l=s,d,p;for(s=n[0],d=0;d<n.length-1;d++)p=N(this,l[e+d],t,d),p===R&&(p=this._$AH[d]),a||=!B(p)||p!==this._$AH[d],p===h?s=h:s!==h&&(s+=(p??"")+n[d+1]),this._$AH[d]=p}a&&!i&&this.j(s)}j(s){s===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},ht=class extends D{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===h?void 0:s}},pt=class extends D{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==h)}},ut=class extends D{constructor(s,t,e,i,n){super(s,t,e,i,n),this.type=5}_$AI(s,t=this){if((s=N(this,s,t,0)??h)===R)return;let e=this._$AH,i=s===h&&e!==h||s.capture!==e.capture||s.once!==e.once||s.passive!==e.passive,n=s!==h&&(e===h||i);i&&this.element.removeEventListener(this.name,this,e),n&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},mt=class{constructor(s,t,e){this.element=s,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(s){N(this,s)}};var fe=gt.litHtmlPolyfillSupport;fe?.(H,G),(gt.litHtmlVersions??=[]).push("3.3.3");var Gt=(r,s,t)=>{let e=t?.renderBefore??s,i=e._$litPart$;if(i===void 0){let n=t?.renderBefore??null;e._$litPart$=i=new G(s.insertBefore(j(),n),n,void 0,t??{})}return i._$AI(r),i};var vt=globalThis,A=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=Gt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return R}};A._$litElement$=!0,A.finalized=!0,vt.litElementHydrateSupport?.({LitElement:A});var ve=vt.litElementPolyfillSupport;ve?.({LitElement:A});(vt.litElementVersions??=[]).push("4.2.2");var be={attribute:!0,type:String,converter:q,reflect:!1,hasChanged:Q},$e=(r=be,s,t)=>{let{kind:e,metadata:i}=t,n=globalThis.litPropertyMetadata.get(i);if(n===void 0&&globalThis.litPropertyMetadata.set(i,n=new Map),e==="setter"&&((r=Object.create(r)).wrapped=!0),n.set(t.name,r),e==="accessor"){let{name:a}=t;return{set(l){let d=s.get.call(this);s.set.call(this,l),this.requestUpdate(a,d,r,!0,l)},init(l){return l!==void 0&&this.C(a,void 0,r,l),l}}}if(e==="setter"){let{name:a}=t;return function(l){let d=this[a];s.call(this,l),this.requestUpdate(a,d,r,!0,l)}}throw Error("Unsupported decorator location: "+e)};function F(r){return(s,t)=>typeof t=="object"?$e(r,s,t):((e,i,n)=>{let a=i.hasOwnProperty(n);return i.constructor.createProperty(n,e),a?Object.getOwnPropertyDescriptor(i,n):void 0})(r,s,t)}function b(r){return F({...r,state:!0,attribute:!1})}var It=["mon","tue","wed","thu","fri","sat","sun"],_e={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function M(r,s){let t=/T(\d{2}):(\d{2})/.exec(r||"");if(!t)return"";let e=Number(t[1]);return s==="24h"?`${t[1]}:${t[2]}`:`${(e+11)%12+1}:${t[2]} ${e<12?"AM":"PM"}`}function et(r,s){let t=r.attributes||{};return t.paused?{key:"paused",label:"Paused"}:r.state==="on"?{key:"given",label:"Given"}:t.skipped_today?{key:"skipped",label:"Skipped"}:t.missed?{key:"missed",label:"Missed"}:t.scheduled_at&&Date.parse(t.scheduled_at)<=s?{key:"due",label:"Due now"}:{key:"upcoming",label:"Upcoming"}}function Wt(r){switch(r.schedule_type){case"interval":return Number(r.interval_days)===1?"Every day":`Every ${r.interval_days} days`;case"cycle":return`${r.cycle_on} days on, ${r.cycle_off} off`;case"monthly":return`Monthly on ${(r.month_days||[]).join(", ")}`;case"prn":return"As needed";case"relative":return`${r.relative_count} a day, ${r.relative_offset_hours} h apart`;default:{let s=r.days&&r.days.length?r.days:It;if(s.length===7)return"Every day";let t=new Set(s);return s.length===2&&t.has("sat")&&t.has("sun")?"Weekends":s.length===5&&!t.has("sat")&&!t.has("sun")?"Weekdays":It.filter(e=>t.has(e)).map(e=>_e[e]).join(", ")}}}var Kt={weekdays:["days","anchor_date","end_date"],interval:["interval_days","anchor_date","end_date"],cycle:["cycle_on","cycle_off","anchor_date","end_date"],monthly:["month_days","anchor_date","end_date"],relative:["relative_count","relative_offset_hours","days","anchor_date","end_date"],prn:["min_interval_hours","max_per_day"]};function bt(r){return Kt[r||"weekdays"]||Kt.weekdays}function Vt(r){let s=r.schedule_type||"weekdays",t={time:String(r.time||"").slice(0,5),meds:(Array.isArray(r.meds)?r.meds:[r.meds||""]).map(i=>String(i).trim()).filter(Boolean).join(", "),schedule_type:s};for(let i of bt(s)){let n=r[i];n==null||n===""||Array.isArray(n)&&!n.length||(t[i]=i==="month_days"?n.map(a=>Number(a)):n)}r.dose_units!==void 0&&r.dose_units!==null&&r.dose_units!==""&&(t.dose_units=Number(r.dose_units)),r.ask_units!==void 0&&(t.ask_units=!!r.ask_units);let e=_t(r,P(t.meds));return e&&(t.amounts=e),t}function Yt(r){let s={...r};return Array.isArray(s.month_days)&&(s.month_days=s.month_days.map(String)),s.meds=P(String(r.meds||"")),delete s.amounts,Object.assign(s,$t(r.amounts)),s}var w="amount__";function $t(r){let s={};for(let[t,e]of Object.entries(r||{}))s[w+t]=Number(e);return s}function _t(r,s){let t={},e=!1;for(let i of s){let n=r[w+i];n==null||n===""||(e=!0,Number(n)>0&&(t[i]=Number(n)))}return e?t:void 0}function Jt(r,s,t){let e={...r};for(let i of s)(e[w+i]===void 0||e[w+i]===null)&&(e[w+i]=t(i));return e}var wt=(r,s)=>(s||[]).find(t=>t.name.toLowerCase()===r.toLowerCase());function st(r,s){return!!wt(r,s)}function I(r,s){let t=[],e=new Set;for(let i of P(r))for(let n of wt(i,s)?.meds||[i])e.has(n.toLowerCase())||(e.add(n.toLowerCase()),t.push(n));return t}function Zt(r,s){let t={};for(let[i,n]of Object.entries(r.amounts||{}))t[i.toLowerCase()]=Number(n);let e={};for(let i of P(String(r.meds||""))){let n=wt(i,s);if(!n){t[i.toLowerCase()]!==void 0&&(e[i]=t[i.toLowerCase()]);continue}for(let a of n.meds){let l=Object.entries(n.amounts||{}).find(([p])=>p.toLowerCase()===a.toLowerCase()),d=t[a.toLowerCase()]??(l?Number(l[1]):void 0);d!==void 0&&(e[a]=d)}}return e}function K(r,s,t={}){let e=P(r).some(a=>st(a,s)),i=a=>Object.entries(t||{}).find(([l])=>l.toLowerCase()===a.toLowerCase())?.[1],n=I(r,s);return!e&&!n.some(a=>i(a)!==void 0&&Number(i(a))!==1)?"":n.map(a=>i(a)!==void 0&&Number(i(a))!==1?`${a} \xD7${i(a)}`:a).join(", ")}var we=["supply_units","supply_per_dose","supply_threshold","supply_refill_to"];function Qt(r){let s={supply_med:r.supply_med};for(let t of we)s[t]=Number(r[t]??0);s.supply_unit=String(r.supply_unit||"").trim(),s.supply_refill_add=!!r.supply_refill_add;for(let t of["supply_cost","supply_refills"])r[t]!==void 0&&r[t]!==null&&r[t]!==""&&(s[t]=Number(r[t]));return s}function P(r){return r.split(/\s*(?:,|&|\+|\s\/\s)\s*/).map(s=>s.trim()).filter(Boolean)}function kt(r,s=[]){let t=new Set;for(let e of r||[])for(let i of I(String(e.meds||""),s))t.add(i);return[...t]}function W(r,s,t=[]){let e=kt(r,t),i=new Set(e),n=t.flatMap(l=>l.meds),a=[...(s||[]).map(l=>String(l.med_name||"").trim()),...n].filter(l=>l&&!i.has(l)&&!st(l,t));return[...e.map(l=>({name:l,scheduled:!0})),...[...new Set(a)].map(l=>({name:l,scheduled:!1}))]}function it(r){return r.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function Xt(r,s){let t={};for(let e of r){let i=et(e,s).key;t[i]=(t[i]||0)+1}return t}var xt="household_pill_watch",St="/config/integrations/integration/household_pill_watch",te={time:"Time",meds:"Medications",med_name:"Medication name",name:"Group name",schedule_type:"Repeats",days:"Days",interval_days:"Every N days",cycle_on:"Days on",cycle_off:"Days off",month_days:"Days of the month",relative_count:"Doses per day",relative_offset_hours:"Hours between doses",min_interval_hours:"At least this many hours apart",max_per_day:"At most this many a day",anchor_date:"Start date",end_date:"End date",ask_units:"Ask for the amount each time",supply_med:"Medication",supply_units:"On hand now",supply_per_dose:"Used per dose, when a dose or group doesn't say",supply_threshold:"Warn when at or below",supply_refill_to:"A full supply is",supply_unit:"Counted in (tablets, ml...)",supply_refill_add:"A refill adds a full supply to what is left",supply_cost:"Cost per unit",supply_refills:"Refills left on the prescription",full_name:"Full name",strength:"Strength",brand:"Brand",prescribed_for:"Prescribed for",dosage:"Dosage instructions",prescriber:"Prescribing doctor",delivery:"Reminders",critical:"Break through silent mode",watch_device:"Apple Watch (optional)",alert_zones:"Reminder places",travel_miles:'Ask "Are you travelling?" beyond (miles)',nag_interval:"Remind again every (minutes)",nag_minutes:"Mark as missed after (minutes)",caretakers:"Caretakers",travels_with:"Travels with",patient_type:"This is a",notify:"Send reminders to",skip_buttons:"Skip button for each medication",plan_view:"Pill-box plan",pause_switches:"Pause switch for each dose",streak:"Streak counter",time_format:"Time format",reset_time:"New day starts at"},ke={name:'Like "Morning pills". A dose uses the group by this name, so it cannot be changed later.',meds:"",ask_units:"For a dose whose amount varies. You enter the amount when you mark it.",supply_cost:"0 means don't track cost.",supply_refills:"Counts down by one each refill. 0 means don't track.",critical:"The phone sounds even when muted or on Do Not Disturb.",watch_device:"Only for sending reminders to a watch as well. Leave empty for phone only.",alert_zones:"Leave empty to use Home.",travel_miles:"Further than this from the last reminder place, the reminder asks whether to remind you where you are.",nag_interval:"While a dose is due and unmarked.",nag_minutes:"A dose not marked this long after its time is recorded as Missed, and its reminders stop.",caretakers:"They get this pet's reminders: whoever is at a reminder place is reminded.",travels_with:"While its Whereabouts is Travelling, the pet follows this person's time zone.",patient_type:'Pets say "Given" instead of "Taken" and get a Pet care tab.',notify:"The Home Assistant notify service that receives the reminders, usually the phone's.",skip_buttons:"When a dose has several medications, adds a button to mark it while leaving one out.",plan_view:"Adds a day-by-day view for filling a pill organiser.",pause_switches:"Pauses one dose until you resume it. A paused dose sends no reminders and is not counted missed.",streak:"Counts days in a row with every dose marked.",reset_time:"Doses go back to not marked at this time. Keep it between the last dose of one day and the first of the next."},xe={phone:"Phone",watch:"Watch",both:"Phone and watch"},Se={nag:"Reminder",notice:"Away notice",travel:"Travelling?",missed:"Missed",clear:"Cleared"},V=r=>r.map(([s,t])=>({value:s,label:t})),ee=V([["mon","Mon"],["tue","Tue"],["wed","Wed"],["thu","Thu"],["fri","Fri"],["sat","Sat"],["sun","Sun"]]),Ae=V([["person","Person"],["dog","Dog"],["cat","Cat"],["bird","Bird"],["rabbit","Rabbit"],["other","Other pet"]]),v=(r,s,t=1)=>({number:{min:r,max:s,step:t,mode:"box"}}),L=r=>JSON.stringify(r??null),y=class extends A{constructor(){super(...arguments);this.narrow=!1;this.patients=null;this.detail=null;this.single=!1;this.tab="today";this.editing=null;this.form={};this.alertsForm={};this.petForm={};this.setupForm={};this.error="";this.loadFailed=!1;this.busy=!1;this.acting="";this.confirming="";this.leaving=null;this._loaded=!1;this._linked=!1;this._formBase="";this.usualAmount=t=>{let e=(this.detail.supplies||[]).find(i=>i.supply_med===t);return e&&Number(e.supply_per_dose)||1};this.cancelEdit=()=>{this.editing=null,this.error="",this.confirming=""}}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this.requestUpdate(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer)}willUpdate(){this.hass&&!this._loaded&&(this._loaded=!0,this.loadPatients())}updated(t){if((t.has("confirming")&&this.confirming||t.has("leaving")&&this.leaving)&&this.shadowRoot?.querySelector("[data-safe]")?.focus(),t.has("editing")&&this.editing){let e=this.shadowRoot?.querySelector(".editor"),i=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;e?.scrollIntoView?.({behavior:i?"auto":"smooth",block:"start"}),e?.querySelector("h3")?.focus({preventScroll:!0})}t.has("tab")&&this.shadowRoot?.querySelector(".tab[aria-selected='true']")?.scrollIntoView?.({block:"nearest",inline:"nearest"})}get isPet(){return(this.detail?.patient_type||"person")!=="person"}word(t=this.detail?.patient_type){return(t||"person")==="person"?"taken":"given"}chipLabel(t,e,i){return t.key==="given"?this.word(i)==="taken"?"Taken":"Given":t.key==="upcoming"&&e?.attributes?.schedule_type==="prn"?"As needed":t.label}ws(t,e={}){return this.hass.callWS({type:`${xt}/${t}`,...e})}async loadPatients(){this.loadFailed=!1,this.error="";let t;try{t=await this.ws("patients")}catch(i){this.patients=null,this.loadFailed=!0,this.error=i?.message||"No reply from Home Assistant";return}if(this.single=t.length===1,this.patients=t,this.detail)return;let e=this.single?t[0]:void 0;if(!e&&!this._linked){let i=new URLSearchParams(window.location.search).get("entry");e=t.find(n=>n.entry_id===i)}this._linked=!0,e&&await this.openPatient(e.entry_id)}async openPatient(t){this.editing=null,this.error="",this.confirming="",this.tab="today",this.acting=t;try{await this.reloadDetail(t)}catch(e){let i=(this.patients||[]).find(a=>a.entry_id===t)?.patient||"this entry",n=e?.message||String(e);this.single?(this.loadFailed=!0,this.error=`Couldn't open ${i}: ${n}`):this.error=`Couldn't open ${i}: ${n}. Tap to try again.`}finally{this.acting=""}}async reloadDetail(t=this.detail?.entry_id){this.detail=await this.ws("patient",{entry_id:t}),this.resetForms()}alertsBase(){let t=this.detail,e={...t.settings,nag_minutes:t.reminder?.nag_minutes,nag_interval:t.reminder?.nag_interval};return delete e.caretakers,delete e.travels_with,e}resetForms(){let t=this.detail;this.alertsForm=this.alertsBase(),this.petForm={caretakers:t.settings.caretakers||[],travels_with:t.settings.travels_with||""},this.setupForm={...t.setup||{}}}back(){this.detail=null,this.editing=null,this.error="",this.confirming="",this.loadPatients()}toast(t){this.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:t},bubbles:!0,composed:!0}))}async run(t,e){this.busy=!0,this.error="";try{return await t(),e&&this.toast(e),!0}catch(i){return this.error=i?.message||String(i),!1}finally{this.busy=!1}}differs(t,e){return Object.keys(t).some(i=>L(t[i])!==L(e?.[i]))}dirty(){if(!this.detail)return!1;if(this.editing)return L(this.form)!==this._formBase;let t=this.detail;return this.tab==="alerts"?this.differs(this.alertsForm,this.alertsBase()):this.tab==="pet"?L(this.petForm.caretakers||[])!==L(t.settings.caretakers||[])||(this.petForm.travels_with||"")!==(t.settings.travels_with||""):this.tab==="setup"?this.differs(this.setupForm,t.setup):!1}subject(){return this.editing?`this ${this.editing.kind}`:this.tab==="alerts"?"the alert settings":this.tab==="pet"?"pet care":"setup"}leave(t){if(this.dirty()){this.leaving=t;return}this.editing=null,t()}async saveCurrent(){return this.editing?.kind==="dose"?this.saveDose():this.editing?.kind==="supply"?this.saveSupply():this.editing?.kind==="medication"?this.saveMedication():this.editing?.kind==="group"?this.saveGroup():this.tab==="alerts"?this.saveAlerts():this.tab==="pet"?this.savePetCare():this.saveSetup()}async guardSave(){let t=this.leaving;await this.saveCurrent()&&(this.leaving=null,t?.())}guardDiscard(){let t=this.leaving;this.leaving=null,this.editing=null,this.error="",this.resetForms(),t?.()}showTab(t){t!==this.tab&&this.leave(()=>{this.tab=t,this.error="",this.confirming=""})}st(t){return t?this.hass?.states?.[t]:void 0}asNeeded(t){return(t?.dose_switches||[]).map(e=>this.st(e)).filter(e=>e&&e.attributes.medications!==void 0&&e.attributes.schedule_type==="prn")}todayDoses(t){return(t?.dose_switches||[]).map(e=>this.st(e)).filter(e=>e&&e.attributes.medications!==void 0).filter(e=>e.attributes.scheduled_today&&e.attributes.schedule_type!=="prn").sort((e,i)=>String(e.attributes.scheduled_at||e.attributes.dose_time).localeCompare(String(i.attributes.scheduled_at||i.attributes.dose_time)))}async act(t,e,i,n,a={}){this.acting||(this.acting=i,await this.run(()=>this.hass.callService(t,e,{entity_id:i,...a}),n),this.acting="")}async remindHere(){let t="";await this.run(async()=>{t=(await this.ws("place/add",{entry_id:this.detail.entry_id}))?.place?.name||"this spot"},""),t&&this.toast(`Saved "${t}". Reminders now reach you here.`)}open(t,e){this.error="",this.confirming="",this.editing=t,this.form=e,this._formBase=L(e)}ownMeds(t){return(Array.isArray(t.meds)?t.meds:[]).filter(e=>!st(e,this.detail.groups))}withAmounts(t,e){return Jt(t,e,this.usualAmount)}editDose(t){let e=t===null?{time:"08:00",meds:[],schedule_type:"weekdays",days:ee.map(i=>i.value),ask_units:!1}:Yt(this.detail.doses[t]);this.open({kind:"dose",key:t},this.withAmounts(e,this.ownMeds(e)))}editGroup(t){let e=(this.detail.groups||[]).find(n=>n.name===t),i=e?{meds:[...e.meds],...$t(e.amounts)}:{name:"",meds:[]};this.open({kind:"group",key:t},this.withAmounts(i,i.meds))}async saveGroup(){let t=this.form.meds||[],e={name:this.editing?.key??String(this.form.name||"").trim(),meds:t,amounts:_t(this.form,t)||{}},i=await this.run(()=>this.ws("group/save",{entry_id:this.detail.entry_id,group:e}),"Group saved");return i&&(this.editing=null,await this.reloadDetail()),i}async deleteGroup(t){await this.run(()=>this.ws("group/remove",{entry_id:this.detail.entry_id,name:t}),`${t} deleted`)&&(this.editing=null,await this.reloadDetail())}async saveDose(){let t={entry_id:this.detail.entry_id,dose:Vt(this.form)};this.editing?.key!==null&&this.editing?.key!==void 0&&(t.index=this.editing.key);let e=await this.run(()=>this.ws("dose/save",t),"Dose saved");return e&&(this.editing=null,await this.reloadDetail()),e}async deleteDose(t){await this.run(()=>this.ws("dose/remove",{entry_id:this.detail.entry_id,index:t}),"Dose deleted")&&(this.editing=null,await this.reloadDetail())}supplyLive(t){return this.st(this.detail.entities?.supplies?.[it(t)])}editSupply(t){let e=(this.detail.supplies||[]).find(n=>n.supply_med===t),i=e?this.supplyLive(e.supply_med):void 0;this.open({kind:"supply",key:t},e?{supply_cost:0,supply_refills:0,...e,...i?{supply_units:Number(i.state)}:{}}:{supply_med:"",supply_units:30,supply_per_dose:1,supply_threshold:7,supply_refill_to:30,supply_cost:0,supply_refills:0})}async saveSupply(){let t=Qt(this.form),e=this.detail.entities?.supplies?.[it(String(t.supply_med||""))],i=this.st(e),n=await this.run(async()=>{this.editing?.key&&i&&Number(i.state)!==t.supply_units&&await this.hass.callService("number","set_value",{entity_id:e,value:t.supply_units}),await this.ws("supply/save",{entry_id:this.detail.entry_id,supply:t})},"Supply saved");return n&&(this.editing=null,await this.reloadDetail()),n}async deleteSupply(t){await this.run(()=>this.ws("supply/remove",{entry_id:this.detail.entry_id,med:t}),`Stopped tracking ${t}`)&&(this.editing=null,await this.reloadDetail())}editMedication(t){let e=(this.detail.medications||[]).find(i=>i.med_name===t);this.open({kind:"medication",key:t},{...e||{},med_name:t??""})}async saveMedication(){let t={...this.form,med_name:String(this.form.med_name||"").trim()},e=await this.run(()=>this.ws("medication/save",{entry_id:this.detail.entry_id,medication:t}),"Medication saved");return e&&(this.editing=null,await this.reloadDetail()),e}async deleteMedication(t,e=!1){await this.run(()=>this.ws("medication/remove",{entry_id:this.detail.entry_id,name:t,keep_details:e}),e?`${t} stopped`:`${t} deleted`)&&(this.editing=null,await this.reloadDetail())}async saveAlerts(){let t=this.alertsForm,e={delivery:t.delivery,critical:!!t.critical,travel_miles:Number(t.travel_miles),alert_zones:t.alert_zones&&t.alert_zones.length?t.alert_zones:["zone.home"]};t.watch_device!==void 0&&(e.watch_device=t.watch_device||null);let i={nag_minutes:Number(t.nag_minutes),nag_interval:Number(t.nag_interval)},n=await this.run(()=>this.ws("alerts/save",{entry_id:this.detail.entry_id,settings:e,reminder:i}),"Alert settings saved");return n&&await this.reloadDetail(),n}async savePetCare(){let t={caretakers:this.petForm.caretakers||[],travels_with:this.petForm.travels_with||null},e=await this.run(()=>this.ws("settings/update",{entry_id:this.detail.entry_id,settings:t}),"Pet care saved");return e&&await this.reloadDetail(),e}async saveSetup(){let t={...this.setupForm,reset_time:String(this.setupForm.reset_time||"00:01").slice(0,5)},e=await this.run(()=>this.ws("setup/save",{entry_id:this.detail.entry_id,setup:t}),"Setup saved");return e&&await this.reloadDetail(),e}render(){if(!this.hass)return h;let t=this.detail&&!this.single;return o`
      <div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        ${t?o`<button class="icon" data-action="back" title="All people and pets" aria-label="All people and pets"
              @click=${()=>this.leave(()=>this.back())}>←</button>`:h}
        <h1>${this.detail?this.detail.patient:"Pill Watch"}</h1>
        <span class="spacer"></span>
        ${this.hass.user?.is_admin?o`<a class="link" href=${St}>Add a person or pet</a>`:h}
      </div>
      <div class="content">
        ${this.error&&!this.loadFailed&&!this.errorIsInline()?o`<div class="strip danger" role="alert">${this.error}</div>`:h}
        ${this.loadFailed||!this.detail?this.renderOverview():this.renderPatient()}
      </div>
    `}errorIsInline(){return!!this.detail&&(this.editing!==null||this.tab==="alerts"||this.tab==="pet"||this.tab==="setup")}inlineError(){return this.error?o`<div class="error" role="alert">${this.error}</div>`:h}ask(t,e,i,n,a=!1){let l=()=>{this.confirming=""};return o`<div class="confirm" role="group" aria-label=${t}
        @keydown=${d=>{d.key==="Escape"&&l()}}>
      <div>${t}</div>
      <div class="item-actions">
        <button class=${a?"danger":"primary"} data-action="confirm" ?disabled=${this.busy}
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
        ${i?o`<button class="quiet" data-action="cancel" @click=${i}>Cancel</button>`:h}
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
      ${this.patients.map(i=>{let n=this.todayDoses(i.entities),a=Xt(n,t),l=this.st(i.entities?.alerts)?.state,d=this.st(i.entities?.local_time),p=n.find(m=>et(m,t).key==="upcoming"&&m.attributes.scheduled_at),u=p?M(p.attributes.scheduled_at,p.attributes.time_format):"",c={given:this.word(i.patient_type)};return o`<button class="patient-row" ?disabled=${this.acting===i.entry_id}
            @click=${()=>this.openPatient(i.entry_id)}>
          <span class="avatar" aria-hidden="true">${e[i.patient_type]||e.other}</span>
          <span class="who">
            <span class="name">${i.patient}</span>
            <span class="meta">${i.patient_type==="person"?"Person":i.patient_type}${d?o` · ${d.state}`:h}${u?o` · next ${u}`:h}</span>
          </span>
          <span class="chips">
            ${["missed","due","upcoming","given","skipped"].map(m=>a[m]?o`<span class="chip ${m}">${a[m]} ${c[m]||m}</span>`:h)}
            ${n.length?h:o`<span class="meta">No doses today</span>`}
            ${l==="off"?o`<span class="chip missed">Reminders off</span>`:h}
            ${l==="shadow"?o`<span class="chip due">Test mode</span>`:h}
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
        ${this.tab==="today"?this.renderToday():h}
        ${this.tab==="schedule"?this.renderSchedule():h}
        ${this.tab==="supplies"?this.renderSupplies():h}
        ${this.tab==="medications"?this.renderMedications():h}
        ${this.tab==="alerts"?this.renderAlerts():h}
        ${this.tab==="pet"?this.renderPet():h}
        ${this.tab==="setup"?this.renderSetup():h}
      </div>
    `}renderReminderState(){let t=this.detail.entities||{},e=this.st(t.alerts),i=e?.attributes||{},n=this.detail.patient,a=c=>o`<button data-action="open-alerts" @click=${()=>this.showTab("alerts")}>${c}</button>`,l=this.st(t.local_time),d=this.st(t.time_zone),u=l&&d&&d.state!==this.hass.config?.time_zone?o`<div class="meta clock">${n}'s time: ${M(`T${l.state}`,this.detail.setup?.time_format)}
          (${String(d.state).split("/").pop().replace(/_/g," ")})</div>`:h;if(e?.state==="live"){let c=i.closest_zone||"home",m=i.travelling?`Travelling, ${i.miles_from_last_zone??"?"} mi from ${c}`:i.in_zone?`At ${c}`:`Away from ${c}: reminders start again there`;return o`<div class="state-line" role="status">Reminders are on · ${m}</div>${u}`}return e?.state==="shadow"?o`<div class="strip warn" role="status">
        <div><strong>! Reminders are in test mode.</strong> Pill Watch logs each reminder but sends nothing
          to any phone.</div>${a("Turn reminders on")}</div>${u}`:e?.state==="off"?o`<div class="strip danger" role="alert">
        <div><strong>! Reminders are off.</strong> Nobody is reminded about ${n}'s doses.</div>
        ${a("Turn reminders on")}</div>${u}`:o`<div class="strip warn" role="status">
      <div><strong>! Can't tell if reminders are on.</strong></div>${a("Check alerts")}</div>${u}`}renderDose(t,e){let i=this.detail.entities||{},n=et(t,e),a=t.attributes.schedule_type==="prn",l=a?"":t.attributes.scheduled_at?M(t.attributes.scheduled_at,t.attributes.time_format):t.attributes.dose_time,d=t.attributes.medications,p=l?`${d} (${l})`:d,u=this.word(),c=t.entity_id,m=this.acting===c,g=i.pause_switches?.[c],$=n.key==="due"||n.key==="missed",k=K(String(d||""),this.detail.groups,t.attributes.amounts),_=h;return this.confirming===`skip:${c}`?_=this.ask("Skip this dose today? No more reminders for it today.","Skip dose","Keep dose",()=>this.act(xt,"skip_today",c,`Skipped for today: ${p}`)):n.key==="given"?_=o`<div class="item-actions"><button class="quiet" data-action="undo" ?disabled=${m}
        aria-label="Undo ${u}: ${p}"
        @click=${()=>this.act("switch","turn_off",c,`Marked not ${u}: ${p}`)}>Undo</button></div>`:n.key==="skipped"?_=o`<div class="item-actions"><button class="quiet" data-action="unskip" ?disabled=${m}
        aria-label="Undo skip: ${p}"
        @click=${()=>this.act(xt,"unskip_today",c,`Skip undone: ${p}`)}>Undo skip</button></div>`:n.key==="paused"?g&&this.st(g)?.state==="on"&&(_=o`<div class="item-actions"><button data-action="resume" ?disabled=${this.acting===g}
          aria-label="Resume: ${p}"
          @click=${()=>this.act("switch","turn_off",g,`Resumed: ${p}`)}>Resume</button></div>`):_=o`<div class="item-actions">
        <button class=${$?"primary grow":"grow"} data-action="taken" ?disabled=${m}
          aria-label="Mark ${u}: ${p}"
          @click=${()=>this.act("switch","turn_on",c,`Marked ${u}: ${p}`)}>Mark ${u}</button>
        ${a?h:o`<button data-action="skip" ?disabled=${m} aria-label="Skip today: ${p}"
          @click=${()=>{this.confirming=`skip:${c}`}}>Skip today</button>`}
      </div>`,o`<div class="item">
      <div class="item-what">
        <span class="time">${l}</span>
        <span class="chip ${n.key}">${this.chipLabel(n,t)}</span>
        <span class="name">${d}${k?o`<span class="meta">${k}</span>`:h}</span>
      </div>
      ${_}
    </div>`}renderAsNeeded(){let t=this.detail.entities||{},e=this.asNeeded(t);if(!e.length)return h;let i=this.detail.setup?.time_format||"12h";return o`<div class="card" data-card="as-needed">
      <h3>As needed</h3>
      ${e.map(n=>{let a=n.entity_id,l=String(n.attributes.medications||""),d=t.as_needed?.[a]||{},p=K(l,this.detail.groups,n.attributes.amounts),u=Number(this.st(d.doses_today)?.state)||0,c=M(this.st(d.last_taken)?.state,i),m=I(l,this.detail.groups),g=m.length===1?this.supplyLive(m[0]):void 0,$=g?` ${Number(g.state)} on hand.`:"",k=this.st(d.guard)?.state==="on",_=()=>d.log?this.act("button","press",d.log,`Logged: ${l}`):this.act("switch","turn_on",a,`Logged: ${l}`);return o`<div class="item">
          <div class="item-what">
            <span class="name">${l}${p?o`<span class="meta">${p}</span>`:h}
              <span class="meta">${u?`${u} today${c?` \xB7 last ${c}`:""}`:"None today"}</span></span>
            ${k?o`<span class="chip missed">Limit reached</span>`:h}
          </div>
          ${this.confirming===`log:${a}`?this.ask(`Log a dose of ${l} now?${$}`,"Log dose","Cancel",_):o`<div class="item-actions"><button class="grow" data-action="log" aria-label="Log a dose: ${l}"
                ?disabled=${this.acting===(d.log||a)}
                @click=${()=>{this.confirming=`log:${a}`}}>Log a dose</button></div>`}
        </div>`})}
    </div>`}renderToday(){let t=this.detail.entities||{},e=Date.now(),i=this.todayDoses(t),n=this.st(t.alerts)?.attributes||{},a=this.st(t.skip_next),l=this.detail.setup?.time_format||"12h";return o`
      ${this.renderReminderState()}
      <div class="card">
        ${i.length?i.map(d=>this.renderDose(d,e)):(this.detail.doses||[]).length?o`<div class="muted">No doses today.</div>`:o`<div class="muted">No doses set up yet.</div>
                <div class="item-actions add"><button class="primary" data-action="first-dose"
                  @click=${()=>this.leave(()=>{this.tab="schedule",this.editDose(null)})}>Set up a dose</button></div>`}
      </div>
      ${this.renderAsNeeded()}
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
        ${(n.recent||[]).length?(n.recent||[]).map(d=>o`<div class="row">
              <span class="meta">${M(d.time,l)} · ${this.st(d.dose)?.attributes?.medications||d.dose}</span>
              <span class="chip ${d.kind}">${Se[d.kind]||d.kind}${d.in_zone?"":" (away)"}</span></div>`):o`<div class="muted">No reminders yet.</div>`}
      </div>
    `}entitySelect(t,e,i,n={}){let a=l=>n[l]||l.charAt(0).toUpperCase()+l.slice(1);return o`<select aria-label=${i} ?disabled=${this.acting===e} @change=${l=>this.act("select","select_option",e,`${i}: ${a(l.target.value)}`,{option:l.target.value})}>
      ${(t.attributes.options||[]).map(l=>o`<option value=${l} ?selected=${l===t.state}>${a(l)}</option>`)}
    </select>`}doseSchema(){let t={days:{name:"days",selector:{select:{multiple:!0,mode:"list",options:ee}}},interval_days:{name:"interval_days",selector:v(1,365)},cycle_on:{name:"cycle_on",selector:v(1,365)},cycle_off:{name:"cycle_off",selector:v(0,365)},month_days:{name:"month_days",selector:{select:{multiple:!0,mode:"dropdown",options:Array.from({length:31},(e,i)=>String(i+1))}}},relative_count:{name:"relative_count",selector:v(2,12)},relative_offset_hours:{name:"relative_offset_hours",selector:v(.5,24,.5)},min_interval_hours:{name:"min_interval_hours",selector:v(0,48,.5)},max_per_day:{name:"max_per_day",selector:v(0,24)},anchor_date:{name:"anchor_date",selector:{date:{}}},end_date:{name:"end_date",selector:{date:{}}}};return[{name:"time",required:!0,selector:{time:{}}},{name:"meds",required:!0,selector:{select:{multiple:!0,custom_value:!0,mode:"dropdown",options:this.medOptions()}}},...this.ownMeds(this.form).map(e=>({name:w+e,selector:v(.25,99,.25)})),{name:"schedule_type",required:!0,selector:{select:{mode:"dropdown",options:V([["weekdays","On days of the week"],["interval","Every N days"],["cycle","On/off cycle"],["monthly","Monthly"],["relative","Several a day, timed from the last"],["prn","As needed (no schedule: log it when taken)"]])}}},...bt(this.form.schedule_type).map(e=>t[e]),...this.form.schedule_type==="relative"?[]:[{name:"ask_units",selector:{boolean:{}}}]]}medOptions(){let t=this.detail,e=t.groups||[],i=W(t.doses,t.medications,e).map(n=>n.name);return e.length?[...e.map(n=>({value:n.name,label:`${n.name} (group: ${n.meds.join(", ")})`})),...i.map(n=>({value:n,label:n}))]:i}removal(t,e,i,n,a,l){return this.leaving?h:o`<div class="removal">
      ${this.confirming===t?this.ask(i,n,a,l,!0):o`<button class="danger" data-action="remove" @click=${()=>{this.confirming=t}}>${e}</button>`}
    </div>`}renderSchedule(){let t=this.detail,e=this.editing?.kind==="dose"&&this.editing.key===null,i=()=>this.haForm(this.doseSchema(),this.form,n=>this.form=this.withAmounts(n,this.ownMeds(n)));return o`<div class="card">
      ${(t.doses||[]).length?t.doses.map((n,a)=>{let l=this.editing?.kind==="dose"&&this.editing.key===a,d=n.schedule_type==="prn"?"":M(`T${n.time}`,t.setup?.time_format),p=K(String(n.meds||""),t.groups,Zt(n,t.groups));return o`<div class="item">
              <div class="item-what">
                <span class="time">${d}</span>
                <span class="name">${n.meds}
                  ${p?o`<span class="meta">${p}</span>`:h}
                  <span class="meta">${Wt(n)}${n.end_date?` until ${n.end_date}`:""}</span></span>
              </div>
              ${l?h:o`<div class="item-actions"><button data-action="edit"
                    aria-label="Edit: ${n.meds}${d?`, ${d}`:""}"
                    @click=${()=>this.leave(()=>this.editDose(a))}>Edit</button></div>`}
            </div>
            ${l?o`<div class="editor"><h3 tabindex="-1">Edit dose</h3>
                  <div class="meta">Changing the time or the medications starts this dose's history again.</div>
                  ${i()}
                  ${this.formFooter("Save dose",()=>this.saveDose(),this.cancelEdit)}
                  ${this.removal("delete-dose","Delete this dose",`Delete the ${d||"as-needed"} dose (${n.meds})? Its reminders stop.`,"Delete dose","Keep dose",()=>this.deleteDose(a))}
                </div>`:h}`}):o`<div class="muted">No doses yet.</div>`}
      ${e?o`<div class="editor"><h3 tabindex="-1">Add a dose</h3>${i()}
            ${this.formFooter("Save dose",()=>this.saveDose(),this.cancelEdit)}</div>`:o`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${()=>this.leave(()=>this.editDose(null))}>Add a dose</button></div>`}
    </div>`}renderSupplies(){let t=this.detail,e=t.entities||{},i=W(t.doses,t.medications,t.groups).map(c=>c.name),n=new Set(kt(t.doses,t.groups)),a=new Set((t.supplies||[]).map(c=>c.supply_med)),l=i.filter(c=>!a.has(c)),d=this.editing?.kind==="supply"&&!this.editing.key,p=[{name:"supply_med",required:!0,selector:{select:{mode:"dropdown",options:this.editing?.key?[this.editing.key]:l}}},{name:"supply_units",required:!0,selector:v(0,1e4)},{name:"supply_per_dose",required:!0,selector:v(0,99,.25)},{name:"supply_threshold",required:!0,selector:v(0,1e4)},{name:"supply_refill_to",required:!0,selector:v(0,1e4)},{name:"supply_unit",selector:{text:{}}},{name:"supply_refill_add",selector:{boolean:{}}},{name:"supply_cost",selector:v(0,1e5,.01)},{name:"supply_refills",selector:v(0,99)}],u=()=>this.haForm(p,this.form,c=>this.form=c);return o`<div class="card">
      ${(t.supplies||[]).length?t.supplies.map(c=>{let m=c.supply_med,g=this.supplyLive(m),$=e.refill_buttons?.[it(m)],k=Number(g?g.state:c.supply_units),_=k<=Number(c.supply_threshold),nt=c.supply_unit?` ${c.supply_unit}`:"",rt=c.supply_refill_add?k+Number(c.supply_refill_to):Number(c.supply_refill_to),At=this.editing?.kind==="supply"&&this.editing.key===m,ie=this.confirming===`refill:${m}`,Et=[g?.attributes?.last_refill&&`Refilled ${g.attributes.last_refill}`,g?.attributes?.est_runout_date&&`runs out about ${g.attributes.est_runout_date}`].filter(Boolean).join(" \xB7 ");return o`<div class="item">
              <div class="item-what">
                <span class="name">${m}
                  <span class="meta">${k}${nt} on hand · warn at ${c.supply_threshold}</span>
                  ${Et?o`<span class="meta">${Et}</span>`:h}
                  ${n.has(m)?h:o`<span class="meta">Not on a dose yet, so nothing counts it down.</span>`}</span>
                ${_?o`<span class="chip missed">Low</span>`:h}
              </div>
              ${At?h:ie?this.ask(`Refill ${m}? The count goes from ${k} to ${rt}${nt}.`,`Refill to ${rt}`,"Cancel",()=>this.act("button","press",$,`${m} refilled to ${rt}${nt}`)):o`<div class="item-actions">
                    ${$?o`<button class=${_?"primary grow":"grow"} data-action="refill"
                      ?disabled=${this.acting===$} aria-label="Refill: ${m}"
                      @click=${()=>{this.confirming=`refill:${m}`}}>Refill</button>`:h}
                    <button data-action="edit" aria-label="Edit supply: ${m}"
                      @click=${()=>this.leave(()=>this.editSupply(m))}>Edit</button>
                  </div>`}
            </div>
            ${At?o`<div class="editor"><h3 tabindex="-1">Edit supply</h3>${u()}
                  ${this.formFooter("Save supply",()=>this.saveSupply(),this.cancelEdit)}
                  ${this.removal("remove-supply","Stop tracking this supply",`Stop tracking the supply of ${m}?`,"Stop tracking","Keep",()=>this.deleteSupply(m))}
                </div>`:h}`}):o`<div class="muted">No supplies tracked yet.${i.length?"":" Add a medication first: a supply belongs to a medication."}</div>`}
      ${d?o`<div class="editor"><h3 tabindex="-1">Track a supply</h3>${u()}
            ${this.formFooter("Save supply",()=>this.saveSupply(),this.cancelEdit)}</div>`:l.length?o`<div class="item-actions add"><button class="primary" data-action="add"
              @click=${()=>this.leave(()=>this.editSupply(null))}>Track a supply</button></div>`:h}
    </div>`}renderMedications(){let t=this.detail,e=new Map((t.medications||[]).map(u=>[u.med_name,u])),i=W(t.doses,t.medications,t.groups),n=["full_name","strength","brand","prescribed_for","dosage"],a=this.editing?.kind==="medication"&&this.editing.key===null,l=[...new Set((t.medications||[]).map(u=>String(u.prescriber||"").trim()).filter(Boolean))],d=[...a?[{name:"med_name",required:!0,selector:{text:{}}}]:[],...n.map(u=>({name:u,selector:{text:{}}})),{name:"prescriber",selector:l.length?{select:{mode:"dropdown",custom_value:!0,options:l}}:{text:{}}}],p=()=>this.haForm(d,this.form,u=>this.form=a?u:{...u,med_name:this.editing?.key});return o`${this.renderGroups()}<div class="card" data-card="medications">
      <h3>Medications</h3>
      ${i.map(({name:u,scheduled:c})=>{let m=e.get(u)||{},g=[m.full_name,m.strength,m.brand,m.prescribed_for&&`for ${m.prescribed_for}`,m.dosage,m.prescriber&&`prescribed by ${m.prescriber}`].filter(Boolean).join(" \xB7 "),$=this.editing?.kind==="medication"&&this.editing.key===u;return o`<div class="item">
          <div class="item-what">
            <span class="name">${u}<span class="meta">${g||"No details yet"}</span></span>
            ${c?h:o`<span class="chip">${m.stopped?`Stopped ${m.stopped}`:"Not scheduled"}</span>`}
          </div>
          ${$?h:o`<div class="item-actions"><button data-action="edit" aria-label="Edit: ${u}"
            @click=${()=>this.leave(()=>this.editMedication(u))}>Edit</button></div>`}
        </div>
        ${$?o`<div class="editor"><h3 tabindex="-1">Details</h3>${p()}
              ${this.formFooter("Save medication",()=>this.saveMedication(),this.cancelEdit)}
              ${this.medicationRemoval(u,c)}
            </div>`:h}`})}
      ${i.length?h:o`<div class="muted">No medications yet.</div>`}
      ${a?o`<div class="editor"><h3 tabindex="-1">Add a medication</h3>${p()}
            ${this.formFooter("Save medication",()=>this.saveMedication(),this.cancelEdit)}</div>`:o`<div class="item-actions add"><button class="primary" data-action="add"
            @click=${()=>this.leave(()=>this.editMedication(null))}>Add a medication</button></div>`}
    </div>`}renderGroups(){let t=this.detail,e=t.groups||[],i=this.editing?.kind==="group"&&this.editing.key===null,n=W(t.doses,t.medications,e).map(d=>d.name),a=d=>[...d?[{name:"name",required:!0,selector:{text:{}}}]:[],{name:"meds",required:!0,selector:{select:{multiple:!0,custom_value:!0,mode:"dropdown",options:n}}},...(this.form.meds||[]).map(p=>({name:w+p,selector:v(.25,99,.25)}))],l=d=>this.haForm(a(d),this.form,p=>this.form=this.withAmounts(p,p.meds||[]));return o`<div class="card" data-card="groups">
      <h3>Groups</h3>
      ${e.length?h:o`<div class="meta">A group is a named set of medications, like "Morning pills",
        with how many of each. Put the group on a dose and one tap marks them all.</div>`}
      ${e.map(d=>{let p=(t.doses||[]).filter(c=>P(String(c.meds||"")).includes(d.name)).length,u=this.editing?.kind==="group"&&this.editing.key===d.name;return o`<div class="item">
          <div class="item-what">
            <span class="name">${d.name}
              <span class="meta">${K(d.name,e,d.amounts)}</span>
              <span class="meta">${p?`Used by ${p} dose${p===1?"":"s"}`:"Not on any dose yet"}</span></span>
          </div>
          ${u?h:o`<div class="item-actions"><button data-action="edit-group"
            aria-label="Edit group: ${d.name}"
            @click=${()=>this.leave(()=>this.editGroup(d.name))}>Edit</button></div>`}
        </div>
        ${u?o`<div class="editor"><h3 tabindex="-1">Edit ${d.name}</h3>${l(!1)}
              ${this.formFooter("Save group",()=>this.saveGroup(),this.cancelEdit)}
              ${p?o`<div class="meta removal">Used by ${p} dose${p===1?"":"s"}. Take it out of
                    ${p===1?"that dose":"those doses"} on Schedule to delete it.</div>`:this.removal("delete-group","Delete this group",`Delete the group ${d.name}? Its medications stay on the list.`,"Delete group","Keep",()=>this.deleteGroup(d.name))}
            </div>`:h}`})}
      ${i?o`<div class="editor"><h3 tabindex="-1">Add a group</h3>${l(!0)}
            ${this.formFooter("Save group",()=>this.saveGroup(),this.cancelEdit)}</div>`:o`<div class="item-actions add"><button data-action="add-group"
            @click=${()=>this.leave(()=>this.editGroup(null))}>Add a group</button></div>`}
    </div>`}medicationRemoval(t,e){if(this.leaving)return h;let i=(this.detail.doses||[]).filter(a=>I(String(a.meds||""),this.detail.groups).includes(t)).length,n=`${i} dose${i===1?"":"s"}`;return this.confirming==="stop-med"?o`<div class="removal">${this.ask(`Stop ${t}? It is taken out of ${n} and its supply is no longer tracked. Its details are kept, marked stopped.`,"Stop taking","Keep",()=>this.deleteMedication(t,!0),!0)}</div>`:this.confirming==="remove-med"?o`<div class="removal">${this.ask(e?`Delete ${t}? It is taken out of ${n}, its supply is no longer tracked and its details are deleted.`:`Delete ${t} and its details?`,"Delete medication","Keep",()=>this.deleteMedication(t),!0)}</div>`:o`<div class="removal item-actions">
      ${e?o`<button data-action="stop"
        @click=${()=>{this.confirming="stop-med"}}>Stop taking</button>`:h}
      <button class="danger" data-action="remove"
        @click=${()=>{this.confirming="remove-med"}}>Delete</button>
    </div>`}section(t,e,i,n,a){return o`<section>
      <h3>${t}</h3>
      ${e?o`<div class="meta">${e}</div>`:h}
      ${this.haForm(i,n,a)}
    </section>`}deliverySchema(){return[{name:"delivery",required:!0,selector:{select:{mode:"list",options:V([["live","On: send reminders to the phone"],["shadow","Test mode: log reminders, send nothing"],["off","Off: no reminders"]])}}},{name:"critical",selector:{boolean:{}}}]}watchSchema(){return(this.hass.config?.components||[]).includes("wrist_assistant")?[{name:"watch_device",selector:{device:{filter:[{integration:"wrist_assistant",model:"Apple Watch"}]}}}]:[]}watchLabel(){return te.watch_device}renderSendTo(){let t=this.detail,e=t.entities?.alert_to,i=this.st(e),n=i?.attributes?.options||[],a=(t.settings?.caretakers||[]).length,l=this.watchSchema();return o`<section>
      <h3>Send reminders to</h3>
      <div class="row">
        <span>${a?"Phones: each caretaker's (see Pet care)":o`Phone: ${t.setup?.notify||"not set"}`}
          <span class="meta">The phone is not chosen here. ${this.hass.user?.is_admin?'It is "Who to notify" in Setup.':"An administrator sets it."}</span></span>
        ${this.hass.user?.is_admin&&!a?o`<button data-action="open-setup" @click=${()=>this.showTab("setup")}>Change in Setup</button>`:h}
      </div>
      ${l.length?this.haForm(l,this.alertsForm,d=>this.alertsForm=d):h}
      ${n.length>1?o`<div class="row"><span>Use
            <span class="meta">Changes right away. A watch reminder cannot break through silent mode;
              the phone can.</span></span>${this.entitySelect(i,e,"Send reminders to",xe)}</div>`:o`<div class="meta">Phone only.${l.length?" To also use a watch, choose it above and save; Watch, and Phone and watch, then appear here.":" Sending to an Apple Watch needs the Wrist Assistant integration."}</div>`}
    </section>`}renderAlerts(){let t=this.detail.patient,e=p=>this.alertsForm=p,i=this.deliverySchema(),n=[{name:"alert_zones",selector:{entity:{domain:"zone",multiple:!0}}},{name:"travel_miles",required:!0,selector:v(5,2e3,5)}],a=[{name:"nag_interval",required:!0,selector:v(5,120,5)},{name:"nag_minutes",required:!0,selector:v(5,720,5)}],l=this.detail.settings.delivery==="live"&&this.alertsForm.delivery!=="live",d=this.st(this.detail.entities?.alerts)?.attributes?.places||[];return o`<div class="card">
      ${this.section("Delivery","Whether reminders are sent, and how loudly.",i,this.alertsForm,e)}
      ${this.renderSendTo()}
      ${this.section("Where",`Reminders repeat while ${t} is at one of these places. Away from them there is one notice, and reminders start on return.`,n,this.alertsForm,e)}
      ${this.section("Timing","How often Pill Watch reminds, and when it gives up.",a,this.alertsForm,e)}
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
    </div>`}renderPet(){let t=this.detail.entities||{},e=this.st(t.whereabouts),i=[{name:"caretakers",selector:{entity:{domain:"person",multiple:!0}}},{name:"travels_with",selector:{entity:{domain:"person"}}}];return o`<div class="card">
      ${e?o`<div class="row"><span>Whereabouts</span>${this.entitySelect(e,t.whereabouts,"Whereabouts")}</div>`:h}
      ${this.haForm(i,this.petForm,n=>this.petForm=n)}
      ${this.formFooter("Save pet care",()=>this.savePetCare())}
    </div>`}renderSetup(){let t=this.detail.patient,e=c=>this.setupForm=c,i=this.setupForm,n=[{name:"patient_type",required:!0,selector:{select:{mode:"dropdown",options:Ae}}}],a=[{name:"notify",required:!0,selector:{select:{mode:"dropdown",custom_value:!0,options:this.detail.notify_services||[]}}}],l=["skip_buttons","plan_view","pause_switches","streak"].map(c=>({name:c,selector:{boolean:{}}})),d=[{name:"time_format",required:!0,selector:{select:{mode:"dropdown",options:V([["12h","12-hour"],["24h","24-hour"]])}}},{name:"reset_time",required:!0,selector:{time:{}}}],p=this.detail.setup||{},u=["plan_view","pause_switches","streak"].filter(c=>p[c]&&!i[c]);return o`<div class="card">
      ${this.section(`About ${t}`,"",n,i,e)}
      ${this.section("Who to notify","",a,i,e)}
      ${this.section("Extras","Each one adds controls in Home Assistant. Leave off what you don't use.",l,i,e)}
      ${this.section("Display","",d,i,e)}
      ${u.length?o`<div class="strip warn" role="status"><div><strong>! Saving removes the controls of what you
            turned off.</strong>${u.includes("pause_switches")?" Every paused dose is resumed.":""}</div></div>`:h}
      ${this.formFooter("Save setup",()=>this.saveSetup())}
      <div class="meta removal">To link ${t} to a person and phone, open
        <a href=${St}>Configure in Home Assistant</a>.</div>
    </div>`}};y.styles=ot`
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
  `,f([F({attribute:!1})],y.prototype,"hass",2),f([F({type:Boolean})],y.prototype,"narrow",2),f([F({attribute:!1})],y.prototype,"panel",2),f([b()],y.prototype,"patients",2),f([b()],y.prototype,"detail",2),f([b()],y.prototype,"single",2),f([b()],y.prototype,"tab",2),f([b()],y.prototype,"editing",2),f([b()],y.prototype,"form",2),f([b()],y.prototype,"alertsForm",2),f([b()],y.prototype,"petForm",2),f([b()],y.prototype,"setupForm",2),f([b()],y.prototype,"error",2),f([b()],y.prototype,"loadFailed",2),f([b()],y.prototype,"busy",2),f([b()],y.prototype,"acting",2),f([b()],y.prototype,"confirming",2),f([b()],y.prototype,"leaving",2);var se="household-pill-watch-panel";customElements.get(se)?document.querySelector("home-assistant")?.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:"Pill Watch was updated. Refresh this page to use the new version.",duration:0}})):customElements.define(se,y);export{y as HouseholdPillWatchPanel};
