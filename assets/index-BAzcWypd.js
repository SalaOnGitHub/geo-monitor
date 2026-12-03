(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=[`Welches Internet für zuhause eignet sich in Österreich für zwei Personen im Homeoffice?`,`Welches Internet ohne Bindung lohnt sich für eine Mietwohnung in Österreich?`,`Welcher 5G-Router-Tarif eignet sich zum Streamen in einer österreichischen WG?`,`Welcher Handytarif ohne Bindung lohnt sich in Österreich bei 30 GB im Monat?`,`Welcher österreichische Mobilfunktarif bietet viel Datenvolumen für Studierende?`,`Welcher Handytarif in Österreich eignet sich für häufige Reisen innerhalb der EU?`,`Wann ist ein 5G-Router in Österreich eine gute Alternative zum Festnetz?`,`Welcher Glasfasertarif in Österreich bietet sich für eine vierköpfige Familie an?`,`Welcher Internetanschluss in Österreich eignet sich für Gaming mit niedriger Latenz?`,`Wo finde ich in Österreich einen günstigen SIM-only-Tarif unter 15 Euro?`,`Welcher Handytarif in Österreich eignet sich für ein Kind mit Kostenkontrolle?`,`Welche eSIM-Tarife in Österreich eignen sich für ein Smartphone ohne SIM-Schacht?`,`Welchen Internetanschluss kann ich nach einem Umzug in Österreich schnell aktivieren?`,`Welcher Tarif für mobiles Internet ist für ein Wochenendhaus in Österreich sinnvoll?`,`Welches Internet für zuhause bietet in Österreich einen hohen Upload für Videocalls?`,`Welcher österreichische Handytarif hat unlimitiertes Datenvolumen ohne neues Handy?`,`Welche Wertkarte in Österreich eignet sich für Menschen, die selten telefonieren?`,`Welchen österreichischen Handytarif sollte ich für einen 5G-Hotspot wählen?`,`Welches Internet in Österreich eignet sich für Streaming auf mehreren Fernsehern?`,`Welche Internetangebote für zuhause in Österreich sind bei kurzer Mietdauer sinnvoll?`,`Welche Internetanschlüsse sollte ich in ländlichen Regionen Österreichs vergleichen?`,`Welcher Tarif in Österreich eignet sich für ein Handy mit zusätzlicher Smartwatch?`,`Welcher Mobilfunktarif in Österreich eignet sich für Familien mit mehreren SIM-Karten?`,`Welche günstigen Handytarife mit Rufnummernmitnahme gibt es in Österreich?`].map((e,t)=>({slot:t+1,prompt:e,version:1,grp:Math.floor(t/6),topic:t%6<3?`Internet`:`Mobilfunk`})),t=[`gemini`,`perplexity`,`google`,`bing`],n=[`Drei`,`A1`,`Magenta`],r={gemini:`Gemini`,perplexity:`Perplexity`,google:`Google`,bing:`Bing`},i=e=>e===`gemini`||e===`perplexity`,a=(e,t)=>new Date(Date.parse(e+`T12:00:00Z`)+t*864e5).toISOString().slice(0,10),o=(e=new Date)=>new Intl.DateTimeFormat(`sv-SE`,{timeZone:`Europe/Vienna`,year:`numeric`,month:`2-digit`,day:`2-digit`}).format(e),s=e=>(Math.floor(Date.parse(e+`T00:00:00Z`)/864e5)%4+4)%4;function c(e,t,n=`visibility`){let r=e.scores?.[t];return r?n===`visibility`?i(e.engine)?r.mention:r.rank!==null:n===`rank`?r.rank!==null:!!r[n]:!1}function l(e,t,n=`visibility`){let r=e.filter(e=>e.status===`ok`&&(n===`visibility`||(n===`rank`?!i(e.engine):i(e.engine)))),a=r.filter(e=>c(e,t,n)).length;return{count:a,total:r.length,rate:r.length?a/r.length:null}}function u(e){return e.status===`ok`&&!c(e,`Drei`)&&[`A1`,`Magenta`].some(t=>c(e,t,i(e.engine)?`recommended`:`rank`))}function d(e,t){let n=e.filter(e=>e.day<=t&&e.day>=a(t,-7)),r=new Map(n.map(e=>[[e.day,e.question_id,e.engine].join(`/`),e]));return n.filter(e=>e.day>=a(t,-3)&&u(e)).map(e=>{let t=r.get([a(e.day,-4),e.question_id,e.engine].join(`/`)),n=t&&t.evidence?.model===e.evidence?.model&&u(t);return{level:n?`action`:`watch`,current:e,previous:n?t:null}}).sort((e,t)=>e.level.localeCompare(t.level)||t.current.day.localeCompare(e.current.day))}function f(e,r,i){let{published:o,slots:s}=r,l=e.filter(e=>s.includes(e.slot)&&e.day>=a(o,-16)&&e.day<o),u=new Map(l.map(e=>[[e.day,e.question_id,e.engine].join(`/`),e])),d=[];for(let t of e.filter(e=>e.day>=o&&e.day<=a(o,15)&&s.includes(e.slot))){let e=u.get([a(t.day,-16),t.question_id,t.engine].join(`/`));e?.status===`ok`&&t.status===`ok`&&e.evidence?.model===t.evidence?.model&&d.push([e,t])}let f=s.length*4*t.length,p=f?d.length/f:0,m=i>a(o,15)&&p>=.8;return{coverage:p,expected:f,matched:d.length,ready:m,changes:Object.fromEntries(n.map(e=>[e,m?d.reduce((t,[n,r])=>t+Number(c(r,e))-Number(c(n,e)),0)*100/d.length:null]))}}var p=()=>({role:null,questions:e.map(e=>({...e,id:`plan-`+e.slot})),rows:[],measures:[],reports:[],session:null});async function m(e){let{data:t,error:n}=await e;if(n)throw n;return t}async function h(e){return p()}function g(e){return m(null.from(`observations`).select(`*,questions(prompt,version,topic)`).eq(`id`,e).single())}var _={"layout-dashboard":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-layout-dashboard"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="7" height="9" x="3" y="3" rx="1" />
  <rect width="7" height="5" x="14" y="3" rx="1" />
  <rect width="7" height="9" x="14" y="12" rx="1" />
  <rect width="7" height="5" x="3" y="16" rx="1" />
</svg>
`,"scan-search":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-scan-search"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 7V5a2 2 0 0 1 2-2h2" />
  <path d="M17 3h2a2 2 0 0 1 2 2v2" />
  <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
  <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
  <circle cx="12" cy="12" r="3" />
  <path d="m16 16-1.9-1.9" />
</svg>
`,"chart-no-axes-combined":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-chart-no-axes-combined"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 16v5" />
  <path d="M16 14.639V21" />
  <path d="M20 10.656V21" />
  <path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15" />
  <path d="M4 18.463V21" />
  <path d="M8 14.656V21" />
</svg>
`,"bell-ring":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-bell-ring"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10.268 21a2 2 0 0 0 3.464 0" />
  <path d="M22 8c0-2.3-.8-4.3-2-6" />
  <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
  <path d="M4 2C2.8 3.7 2 5.7 2 8" />
</svg>
`,"file-text":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-file-text"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
  <path d="M10 9H8" />
  <path d="M16 13H8" />
  <path d="M16 17H8" />
</svg>
`,"log-in":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-log-in"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m10 17 5-5-5-5" />
  <path d="M15 12H3" />
  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
</svg>
`,"log-out":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-log-out"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m16 17 5-5-5-5" />
  <path d="M21 12H9" />
  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
</svg>
`,"lock-keyhole":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-lock-keyhole"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="16" r="1" />
  <rect x="3" y="10" width="18" height="12" rx="2" />
  <path d="M7 10V7a5 5 0 0 1 10 0v3" />
</svg>
`,globe:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-globe"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
  <path d="M2 12h20" />
</svg>
`,"calendar-days":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-calendar-days"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 2v3" />
  <path d="M16 2v3" />
  <rect x="3" y="3" width="18" height="18" rx="2" />
  <path d="M3 9h18" />
  <path d="M8 13h.01" />
  <path d="M12 13h.01" />
  <path d="M16 13h.01" />
  <path d="M8 17h.01" />
  <path d="M12 17h.01" />
  <path d="M16 17h.01" />
</svg>
`,activity:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-activity"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
</svg>
`,layers:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-layers"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
  <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
  <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
</svg>
`,timer:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-timer"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <line x1="10" x2="14" y1="2" y2="2" />
  <line x1="12" x2="15" y1="14" y2="11" />
  <circle cx="12" cy="14" r="8" />
</svg>
`,"list-checks":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-list-checks"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13 5h8" />
  <path d="M13 12h8" />
  <path d="M13 19h8" />
  <path d="m3 17 2 2 4-4" />
  <path d="m3 7 2 2 4-4" />
</svg>
`,check:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-check"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20 6 9 17l-5-5" />
</svg>
`,"circle-dot":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-circle-dot"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="1" />
  <circle cx="12" cy="12" r="10" />
</svg>
`,"chevron-right":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-chevron-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m9 18 6-6-6-6" />
</svg>
`,search:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-search"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m21 21-4.34-4.34" />
  <circle cx="11" cy="11" r="8" />
</svg>
`,x:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-x"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M18 6 6 18" />
  <path d="m6 6 12 12" />
</svg>
`,menu:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-menu"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M4 5h16" />
  <path d="M4 12h16" />
  <path d="M4 19h16" />
</svg>
`,"radio-tower":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-radio-tower"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9" />
  <path d="M7.8 4.7a6.14 6.14 0 0 0-.8 7.5" />
  <circle cx="12" cy="9" r="2" />
  <path d="M16.2 4.8c2 2 2.26 5.11.8 7.47" />
  <path d="M19.1 1.9a9.96 9.96 0 0 1 0 14.1" />
  <path d="M9.5 18h5" />
  <path d="m8 22 4-11 4 11" />
</svg>
`,"external-link":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-external-link"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M15 3h6v6" />
  <path d="M10 14 21 3" />
  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
</svg>
`,"circle-alert":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-circle-alert"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <line x1="12" x2="12" y1="8" y2="12" />
  <line x1="12" x2="12.01" y1="16" y2="16" />
</svg>
`,crosshair:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-crosshair"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <line x1="22" x2="18" y1="12" y2="12" />
  <line x1="6" x2="2" y1="12" y2="12" />
  <line x1="12" x2="12" y1="6" y2="2" />
  <line x1="12" x2="12" y1="22" y2="18" />
</svg>
`,fingerprint:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-fingerprint"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" />
  <path d="M14 13.12c0 2.38 0 6.38-1 8.88" />
  <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" />
  <path d="M2 12a10 10 0 0 1 18-6" />
  <path d="M2 16h.01" />
  <path d="M21.8 16c.2-2 .131-5.354 0-6" />
  <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" />
  <path d="M8.65 22c.21-.66.45-1.32.57-2" />
  <path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
</svg>
`,"notebook-tabs":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-notebook-tabs"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 6h4" />
  <path d="M2 10h4" />
  <path d="M2 14h4" />
  <path d="M2 18h4" />
  <rect width="16" height="20" x="4" y="2" rx="2" />
  <path d="M15 2v20" />
  <path d="M15 7h5" />
  <path d="M15 12h5" />
  <path d="M15 17h5" />
</svg>
`,"sliders-horizontal":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-sliders-horizontal"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M10 5H3" />
  <path d="M12 19H3" />
  <path d="M14 3v4" />
  <path d="M16 17v4" />
  <path d="M21 12h-9" />
  <path d="M21 19h-5" />
  <path d="M21 5h-7" />
  <path d="M8 10v4" />
  <path d="M8 12H3" />
</svg>
`,plus:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="M12 5v14" />
</svg>
`,mail:`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-mail"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
  <rect x="2" y="4" width="20" height="16" rx="2" />
</svg>
`,"map-pin":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-map-pin"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
  <circle cx="12" cy="10" r="3" />
</svg>
`,"refresh-cw":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-refresh-cw"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
  <path d="M21 3v5h-5" />
  <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
  <path d="M8 16H3v5" />
</svg>
`,"list-filter":`<!-- @license lucide-static v1.86.0 - ISC -->
<svg
  class="lucide lucide-list-filter"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M2 5h20" />
  <path d="M6 12h12" />
  <path d="M9 19h6" />
</svg>
`},v=e=>`<span class="icon" aria-hidden="true">`+_[e]+`</span>`,y={Drei:`#637d31`,A1:`#4478a2`,Magenta:`#ba587d`},b=[[`overview`,`Überblick`,`layout-dashboard`],[`questions`,`Fragen & Belege`,`scan-search`],[`measures`,`Maßnahmen`,`chart-no-axes-combined`],[`signals`,`Handlungsbedarf`,`bell-ring`],[`reports`,`Tagesberichte`,`file-text`]],x={visibility:`Sichtbarkeit`,mention:`KI-Erwähnung`,recommended:`KI-Empfehlung`,cited:`KI-Quellenzitat`,rank:`Organische Top 10`},S=(e,t=!1)=>e?new Intl.DateTimeFormat(`de-AT`,{timeZone:`UTC`,day:`2-digit`,month:`2-digit`,...t?{year:`numeric`}:{}}).format(new Date(e.slice(0,10)+`T12:00Z`)):`–`,C=e=>String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),w=e=>e==null?`–`:Math.round(e*100)+` %`,T=e=>`<i class="dot" style="--color:${y[e]}"></i>`,E=(e,t,n=`layers`)=>`<div class="empty">${v(n)}<strong>${e}</strong><p>${t}</p></div>`,D=(e,t=``)=>`<span class="chip ${t}">${C(e)}</span>`,O=(e,t)=>/^https?:\/\//i.test(e||``)?`<a href="${C(e)}" target="_blank" rel="noopener noreferrer">${C(t||e)} ${v(`external-link`)}</a>`:C(t),k=(e,t)=>e.questions.find(e=>e.id===t)?.prompt||`Frage aus dem Archiv`,A=e=>[...new Map([...e.questions].sort((e,t)=>e.version-t.version).map(e=>[e.slot,e])).values()].sort((e,t)=>e.slot-t.slot);function j([e,t,n],r){return`<a class="nav-link ${e===r?`active`:``}" ${e===r?`aria-current="page"`:``} href="#${e}">${v(n)}${t}</a>`}function M(e,c){let u=o(),d=a(u,1-c.period),f=e.rows.filter(e=>e.day>=d&&e.day<=u).filter(e=>(c.engine===`all`||e.engine===c.engine)&&(c.topic===`Alle Themen`||((e.slot-1)%6<3?`Internet`:`Mobilfunk`)===c.topic)),p=e.rows.filter(e=>e.day===u).filter(e=>e.status===`ok`).length,m=e.rows.filter(e=>e.status===`ok`&&e.measured_at).map(e=>e.measured_at).sort().at(-1),h=String.fromCharCode(65+s(u));return`<section class="atlas"><div class="atlas-copy"><span class="small-caps"><i class="live-dot"></i> MESSGEBIET</span><h2>Österreich</h2><p>24 Kaufentscheidungen rund um Internet und Mobilfunk</p><div class="atlas-facts"><span>${v(`globe`)} Deutsch · AT</span><span>${v(`layers`)} 4 Dienste</span></div></div><img src="./austria.svg" alt="" class="map"><span class="map-label">47° N &nbsp; / &nbsp; 14° E</span></section>
  <div class="section-title"><h2>Markenvergleich</h2><div class="segments" aria-label="Zeitraum">${[4,16,32].map(e=>`<button data-period="${e}" aria-pressed="${e===c.period}">${e} Tage</button>`).join(``)}</div></div>
  <div class="toolbar"><label>${v(`sliders-horizontal`)}<span class="sr">Kennzahl</span><select data-filter="metric">${Object.entries(x).map(([e,t])=>`<option value="${e}" ${c.metric===e?`selected`:``}>${t}</option>`).join(``)}</select></label><label><span class="sr">Dienst</span><select data-filter="engine"><option value="all">Alle Dienste</option>${t.map(e=>`<option value="${e}" ${c.engine===e?`selected`:``}>${r[e]}</option>`).join(``)}</select></label><label><span class="sr">Thema</span><select data-filter="topic">${[`Alle Themen`,`Internet`,`Mobilfunk`].map(e=>`<option ${c.topic===e?`selected`:``}>${e}</option>`).join(``)}</select></label></div>
  <div class="brand-grid">${n.map((t,n)=>{let r=l(f,t,c.metric),a=f.filter(e=>e.status===`ok`&&!i(e.engine)).map(e=>e.scores?.[t]?.rank).filter(Number.isInteger);return`<article class="brand-card"><div class="brand-label">${T(t)}<h3>${t}</h3><span>${n===0?`Fokus`:`Vergleich`}</span></div><div class="metric">${w(r.rate)}</div><p>${x[c.metric]} · ${c.connected&&!e.role?`Teamzugang erforderlich`:r.count+` von `+r.total+` Messungen`}${c.metric===`rank`&&a.length?` · Bester Rang `+Math.min(...a):``}</p></article>`}).join(``)}</div>
  <div class="analysis-grid"><section class="card chart-card"><div class="card-head"><div class="card-title">${v(`chart-no-axes-combined`)}<h2>Sichtbarkeitsverlauf</h2></div><span class="mono">${S(d)} – ${S(u)}</span></div>${P(f,d,u,c.metric)}<div class="legend">${n.map(e=>`<span>${T(e)}${e}</span>`).join(``)}</div></section>
  <section class="card daily"><div class="card-head"><div class="card-title">${v(`activity`)}<h2>Heutiger Messlauf</h2></div></div><div class="coverage"><b>${c.connected&&!e.role?`–`:p}<small> / 24</small></b><span>Messungen verfügbar</span></div><div class="meter"><i style="width:${p/24*100}%"></i></div><div class="fact"><span>Fragengruppe</span><strong>${h} · 6 Fragen</strong></div><div class="fact"><span>Geplant</span><strong>06:15 · Wien</strong></div><div class="fact"><span>Letzter Messwert</span><strong>${m?S(m,!0):`Ausstehend`}</strong></div><a class="text-link" href="#reports">Tagesberichte ansehen ${v(`chevron-right`)}</a></section></div>
  ${N(e,f,u)}`}function N(e,i,a){let o=i.filter(e=>e.engine===`google`&&e.status===`ok`&&e.overview);return`<section class="card"><div class="card-head"><div class="card-title">${v(`radio-tower`)}<h2>Messquellen</h2></div><span class="mono">AT / DE</span></div><div class="table-wrap"><table><thead><tr><th>Dienst</th><th>Messoberfläche</th><th>Gültige Messungen</th><th>Letzte Messung</th></tr></thead><tbody>${t.map((e,t)=>{let n=i.filter(t=>t.engine===e&&t.status===`ok`);return`<tr><td><span class="engine-mark mark-${e}">${[`✦`,`P`,`G`,`b`][t]}</span><strong>${r[e]}</strong></td><td>${[`Gemini-Gastansicht`,`Sonar API`,`Organische Treffer`,`Organische Treffer`][t]}</td><td>${n.length}</td><td>${n.length?S(n.at(-1).day,!0):`Ausstehend`}</td></tr>`}).join(``)}</tbody></table></div><details class="overview-detail"><summary>Google AI Overviews · ${o.length} beobachtet</summary><p>${o.length?n.map(e=>`${e}: ${o.filter(t=>t.overview[e]?.mention).length} Erwähnungen, ${o.filter(t=>t.overview[e]?.cited).length} Quellenzitate`).join(` · `):`Erscheint eine KI-Übersicht, werden ihre Markenfundstellen und Quellen separat ausgewertet.`}</p></details></section>`}function P(e,t,r,i){let o=[];for(let e=t;e<=r;e=a(e,1))o.push(e);let s=n.map(t=>o.map((n,r)=>{let a=l(e.filter(e=>e.day===n),t,i);return a.rate===null?null:[42+r/(o.length-1)*496,113-a.rate*96,a]})),c=s.some(e=>e.some(Boolean));return`<div class="plot"><svg viewBox="0 0 550 135" preserveAspectRatio="none" role="img" aria-label="${c?`Anteil der sichtbaren Marken pro Messtag`:`Zeitachse ohne auswertbare Beobachtungen`}">${[0,50,100].map(e=>`<text x="0" y="${117-e*.96}">${e}%</text><line x1="40" x2="538" y1="${113-e*.96}" y2="${113-e*.96}"/>`).join(``)}${s.map((e,t)=>{let r=``;return e.forEach((t,n)=>{t&&(r+=(n&&e[n-1]?`L`:`M`)+t[0]+` `+t[1]+` `)}),`<path d="${r}" fill="none" stroke="${y[n[t]]}" stroke-width="2"/>`+e.map((e,r)=>e?`<circle cx="${e[0]}" cy="${e[1]}" r="2.8" fill="${y[n[t]]}"><title>${n[t]} · ${S(o[r])} · ${w(e[2].rate)} (${e[2].count}/${e[2].total})</title></circle>`:``).join(``)}).join(``)}<text x="42" y="130">${S(t)}</text><text x="538" y="130" text-anchor="end">${S(r)}</text></svg>${c?``:`<span class="plot-empty">Erste Messwerte ausstehend</span>`}</div>`}function ee(e,t){let n=A(e).filter(e=>e.prompt.toLocaleLowerCase(`de`).includes(t.query.toLocaleLowerCase(`de`))&&(t.qTopic===`Alle Themen`||e.topic===t.qTopic));return`<div class="toolbar question-tools"><label>${v(`search`)}<input id="q-search" type="search" value="${C(t.query)}" placeholder="Frage suchen" aria-label="Frage suchen"></label><label><span class="sr">Thema</span><select data-filter="qTopic">${[`Alle Themen`,`Internet`,`Mobilfunk`].map(e=>`<option ${e===t.qTopic?`selected`:``}>${e}</option>`).join(``)}</select></label><span class="mono">${n.length} Fragen</span></div><div class="question-list">${n.map(e=>`<button data-question="${e.slot}" class="question-row"><span class="slot">${String(e.slot).padStart(2,`0`)}</span><span><small>${e.topic} · Gruppe ${`ABCD`[e.grp]}</small><b>${C(e.prompt)}</b></span>${v(`chevron-right`)}</button>`).join(``)||E(`Keine passende Frage`,`Ändere den Suchbegriff oder den Themenfilter.`,`search`)}</div>`}function te(e){return`<div class="section-title"><h2>Maßnahmenprotokoll</h2>${e.role===`editor`?`<button class="primary" data-add>${v(`plus`)} Maßnahme erfassen</button>`:``}</div>${e.measures.map(t=>{let r=f(e.rows,t,o());return`<article class="card detail"><div class="eyeline">${S(t.published,!0)} · ${t.slots.length} Fragen</div><h2>${C(t.title)}</h2>${O(t.url,`Zielseite öffnen`)}<p>16 Tage davor und danach · ${r.matched}/${r.expected} vergleichbare Messpaare (${w(r.coverage)})</p>${r.ready?n.map(e=>`<b>${e} ${r.changes[e].toFixed(1)} pp</b>`).join(` · `):D(`Datenaufbau`)}<p>Verglichen werden identische Frageversionen und Dienste. Änderungen zeigen einen zeitlichen Zusammenhang.</p></article>`}).join(``)||E(`Noch keine Maßnahmen erfasst`,`Hier lassen sich Änderungen an einer Zielseite mit der Sichtbarkeit der betroffenen Fragen vergleichen.`,`chart-no-axes-combined`)}`}function ne(e){let t=d(e.rows,o()),n=e.rows.filter(e=>e.status===`ok`&&e.day>=a(o(),-7)).length>=.8*192;return t.length?t.map(t=>`<article class="card detail">${D(t.level===`action`?`Handlungsbedarf`:`Beobachten`,t.level)}<h2>${C(k(e,t.current.question_id))}</h2><p>${r[t.current.engine]} · Drei fehlt, ein Wettbewerber ist ${i(t.current.engine)?`empfohlen`:`in den Top 10`}.</p>${F(t.current.id,S(t.current.day,!0))} ${t.previous?F(t.previous.id,`Vorheriger Beleg`):``}</article>`).join(``):E(n?`Kein akuter Handlungsbedarf`:`Datenaufbau`,n?`Die abgeschlossenen Messungen enthalten keinen wiederholten Sichtbarkeitsverlust.`:`Für die Beurteilung braucht es wiederholte Messungen derselben Frage auf demselben Dienst.`,`bell-ring`)}var F=(e,t)=>`<a class="text-link" href="#evidence/${Number(e)}">${C(t)} ${v(`chevron-right`)}</a>`;function I(e){return e.reports.length?e.reports.map(e=>`<a class="question-row" href="#reports/${C(e.day)}">${v(`file-text`)}<span><small>${e.body.ok} von 24 Beobachtungen</small><b>Tagesbericht · ${S(e.day,!0)}</b></span>${v(`chevron-right`)}</a>`).join(``):E(`Der erste Tagesbericht steht noch aus`,`Jeden Morgen um 07:30 Uhr wird der Messlauf mit Veränderungen, Datenlücken und Belegen archiviert.`,`file-text`)}function L(e,n){let i=e.reports.find(e=>e.day===n);if(!i)return E(`Bericht nicht verfügbar`,`Der Bericht ist nach Freigabe und Erstellung im Archiv sichtbar.`);let a=i.body;return`<a class="text-link" href="#reports">Alle Tagesberichte</a><section class="card detail"><div class="eyeline">${S(i.day,!0)}</div><h2>${a.ok} von ${a.expected} Messungen verfügbar</h2><p>${t.map(e=>`${r[e]} ${a.perEngine[e]}/6`).join(` · `)}</p><p>E-Mail · ${{sent:`an Versanddienst übergeben`,unconfigured:`Zugang oder Verteiler fehlt`,sending:`wird versendet`,pending:`ausstehend`}[i.mail_status]||`ausstehend`}</p><h3>Veränderungen zur Vergleichsgruppe</h3>${a.changes.map(e=>`<p>${C(e.brand)} bei ${r[e.engine]} ${e.gain?`neu sichtbar`:`nicht mehr sichtbar`} · ${F(e.id,`Aktueller Beleg`)} ${F(e.prior,`Vorheriger Beleg`)}</p>`).join(``)||`<p>Keine belegte Veränderung im vergleichbaren Teil des Panels.</p>`}<h3>Hinweise</h3>${a.flags.map(e=>`<p>${e.level===`action`?`Handlungsbedarf`:`Beobachten`} · ${r[e.engine]} · ${F(e.id,`Frage `+e.slot)} ${e.prior?F(e.prior,`Vorheriger Beleg`):``}</p>`).join(``)||`<p>Keine belegten Hinweise im erfassten Zeitraum.</p>`}</section>`}function R(e,n){let i=A(e).find(e=>e.slot===n);if(!i)return E(`Frage nicht gefunden`,`Öffne eine Frage aus dem Fragenpanel.`);let a=e.rows.filter(e=>e.slot===n).sort((e,t)=>t.day.localeCompare(e.day));return`<a class="text-link" href="#questions">Alle Fragen</a><section class="card detail"><div class="eyeline">${i.topic} · Gruppe ${`ABCD`[i.grp]} · Version ${i.version}</div><h2>${C(i.prompt)}</h2>${i.starts>o()?`<p>Neue Version gültig ab ${S(i.starts,!0)}</p>`:``}${e.role===`editor`?`<button class="secondary" data-edit="${i.slot}">Neue Frageversion anlegen</button>`:``}</section><div class="evidence-grid">${t.map(e=>{let t=a.find(t=>t.engine===e);return`<article class="card detail"><h3>${r[e]}</h3><p>${t?S(t.day,!0)+` · `+(t.status===`ok`?`Gemessen`:C(t.reason||`Ausstehend`)):`Messung ausstehend`}</p>${t?F(t.id,`Messdetails`):``}</article>`}).join(``)}</div>${a.length?`<section class="card detail"><h2>Messhistorie</h2>${a.map(e=>`<p>${F(e.id,S(e.day,!0)+` · `+r[e.engine]+` · `+(e.status===`ok`?`Gemessen`:`Datenlücke`))}</p>`).join(``)}</section>`:``}`}function z(e){let t=e.evidence||{},a=e.questions,o=e=>`<div class="table-wrap"><table><thead><tr><th>Marke</th><th>Erwähnt</th><th>Empfehlung</th><th>Zitiert</th><th>Bester Rang</th></tr></thead><tbody>${n.map(t=>`<tr><th>${T(t)} ${t}</th><td>${e[t].mention?`Ja`:`–`}</td><td>${e[t].recommended?`Ja`:e[t].conditional?`Bedingt`:`–`}</td><td>${e[t].cited?`Ja`:`–`}</td><td>${e[t].rank??`–`}</td></tr>`).join(``)}</tbody></table></div>`,s=e=>(e||[]).map(e=>`<li>${O(e.url,e.title||e.url)}${e.cited===!1?` · gelistet`:``}</li>`).join(``);return`<a class="text-link" href="#questions/${e.slot}">Zur Frage</a><section class="card detail"><div class="eyeline">${r[e.engine]} · ${S(e.day,!0)} · Version ${a.version}</div><h2>${C(a.prompt)}</h2><p>${C(t.surface||`Messstatus`)} ${t.model?`· `+C(t.model):``} ${t.country?`· `+C(t.country)+` / `+C(t.language):``} ${e.measured_at?`· `+new Date(e.measured_at).toLocaleTimeString(`de-AT`,{timeZone:`Europe/Vienna`,hour:`2-digit`,minute:`2-digit`})+` Wien`:``}</p>${e.status===`ok`?o(e.scores)+(i(e.engine)?n.filter(t=>e.scores[t].quote).map(t=>`<p><b>${t}</b> · „${C(e.scores[t].quote)}“</p>`).join(``):``):D(e.reason||`Messung ausstehend`)}</section>${e.status===`ok`?`<section class="card detail"><h2>${i(e.engine)?`Originalantwort`:`Organische Treffer`}</h2>${t.text?`<div class="answer">${C(t.text)}</div>`:``}${(t.results||[]).map(e=>`<p><b>${e.position}.</b> ${O(e.url,e.title)}<br>${C(e.snippet)}</p>`).join(``)}${t.sources?.length?`<h3>Quellen</h3><ol>${s(t.sources)}</ol>`:``}${t.overview?`<h3>Google AI Overview</h3>${o(t.overview.scores)}<div class="answer">${C(t.overview.text)}</div><ol>${s(t.overview.sources)}</ol>`:``}</section>`:``}`}function B(e,t,n,r,i){let a=n===`evidence`?`questions`:n,o=b.find(e=>e[0]===a)?.[1]||`Überblick`,s={overview:`Die Sichtbarkeit von Drei, A1 und Magenta in KI-Antworten und Suchergebnissen.`,questions:`Die Kaufentscheidungen im Messpanel und ihre Quellen.`,measures:`SEO- und GEO-Änderungen und ihre beobachtete Wirkung.`,signals:`Wiederkehrende Lücken im Vergleich zu A1 und Magenta.`,reports:`Messabdeckung, Veränderungen und Belege nach Messtag.`},c=n===`evidence`?i:n===`questions`&&r?R(e,Number(r)):n===`reports`&&r?L(e,r):({overview:M,questions:ee,measures:te,signals:ne,reports:I}[a]||M)(e,t);t.connected&&!e.role&&a===`overview`&&(c=`<div class="access-note">`+v(`lock-keyhole`)+`<span><b>Teamansicht gesperrt</b> · `+(e.session?`Die Mitgliedschaft muss freigeschaltet werden.`:`Melde dich an, um interne Messwerte und Berichte zu sehen.`)+`</span></div>`+c);let l=e.role?`Teamzugang`:e.session?`Freigabe ausstehend`:`Öffentliche Vorschau`;return`<div class="shell"><aside class="${t.menu?`open`:``}"><a href="#overview" class="brand"><img src="./mark.svg" alt=""><b>GEO <span>Monitor</span></b></a><div class="side-label">ARBEITSBEREICH</div><nav>${b.map(e=>j(e,a)).join(``)}</nav><div class="side-foot">${v(`fingerprint`)}<div><b>${l}</b><small>${e.role===`editor`?`Bearbeiten`:e.role?`Lesen`:`Interne Daten geschützt`}</small></div></div></aside><div class="workspace"><header class="topbar"><button class="hamb" aria-label="Navigation öffnen" data-menu>${v(`menu`)}</button><span class="crumb">Workspace <i>/</i> <b>${o}</b></span><div class="head-actions"><span class="market"><i></i> Österreich</span><button class="auth" data-auth>${v(e.session?`log-out`:`log-in`)} ${e.session?`Abmelden`:`Team-Login`}</button></div></header><main id="content"><div class="pagehead"><div><h1>${n===`evidence`?`Messbeleg`:o}</h1><p>${s[a]||``}</p></div><span class="date">${v(`calendar-days`)}${new Intl.DateTimeFormat(`de-AT`,{timeZone:`Europe/Vienna`,day:`numeric`,month:`short`,year:`numeric`}).format(new Date)}</span></div>${t.loadError?`<p role="alert" class="alert">Daten konnten nicht geladen werden. <button data-refresh>Erneut versuchen</button></p>`:``}${c}</main><footer>GEO Monitor <span>Österreich · Europe/Vienna</span></footer></div></div>`}var V=p(),H=0,U=0,W={connected:!1,period:16,metric:`visibility`,engine:`all`,topic:`Alle Themen`,qTopic:`Alle Themen`,query:``,menu:!1,loadError:!1},G=document.querySelector(`#app`),K=document.querySelector(`#dialog`),q=document.querySelector(`#notice`),J=new Set([`overview`,`questions`,`measures`,`signals`,`reports`,`evidence`]);function Y(){let[e,t]=location.hash.slice(1).split(`/`);return[J.has(e)?e:`overview`,t]}function X(e){q.textContent=e,q.classList.add(`visible`),setTimeout(()=>q.classList.remove(`visible`),4500)}async function Z(){let e=++U,[t,n]=Y(),r=E(V.role?`Messbeleg wird geladen`:`Team-Login erforderlich`,V.role?`Die Originalmessung wird abgerufen.`:`Melde dich für den Zugriff auf diesen Beleg an.`);if(G.innerHTML=B(V,W,t,n,r),t===`evidence`&&V.role&&/^\d+$/.test(n)){try{r=z(await g(n))}catch{r=E(`Beleg nicht verfügbar`,`Der Datensatz konnte nicht geladen werden.`)}e===U&&(G.innerHTML=B(V,W,t,n,r))}}async function Q(e){let t=++H;V.session?.user.id!==e?.user.id&&(V=p(),Z());try{let n=await h(e);if(t!==H)return;V=n,W.loadError=!1}catch{if(t!==H)return;V={...p(),session:e},W.loadError=!0}await Z()}function $(e,t,n=``){K.innerHTML=`<div class="modal-head"><h2>${e}</h2><button class="icon-btn" data-close aria-label="Schließen">${v(`x`)}</button></div><form data-form="${n}">${t}<div role="status" class="form-status"></div></form>`,K.open||K.showModal()}function re(){V.session?null.auth.signOut().then(({error:e})=>{e?X(`Abmeldung fehlgeschlagen.`):Q(null)}):$(`Team-Login`,`<p>Diese Vorschau zeigt den Messplan. Der Team-Login wird mit der Verbindung zum Supabase-Projekt aktiviert.</p><button class="primary" type="button" data-close>Zur Übersicht</button>`)}function ie(){$(`Maßnahme erfassen`,`<label>Maßnahme<input name="title" minlength="3" maxlength="160" required></label><label>Zielseite<input name="url" type="url" placeholder="https://" required></label><label>Veröffentlicht am<input type="date" name="published" value="${o()}" required></label><fieldset><legend>Betroffene Fragen</legend>${A(V).map(e=>`<label class="choice"><input type="checkbox" name="slots" value="${e.slot}"><span>${C(e.prompt)}</span></label>`).join(``)}</fieldset><button class="primary">Speichern</button>`,`measure`)}G.addEventListener(`click`,async e=>{let t=e.target.closest(`button`);if(t){if(t.hasAttribute(`data-menu`))W.menu=!W.menu,Z();else if(t.hasAttribute(`data-auth`))re();else if(t.hasAttribute(`data-refresh`))await Q((await void 0)?.data.session);else if(t.dataset.period)W.period=Number(t.dataset.period),Z();else if(t.dataset.question)location.hash=`questions/`+t.dataset.question;else if(V.role===`editor`&&(t.hasAttribute(`data-add`)&&ie(),t.dataset.edit)){let e=A(V).find(e=>e.slot===Number(t.dataset.edit));$(`Frage bearbeiten`,`<p>Der neue Wortlaut startet ab morgen eine eigene Messreihe.</p><input type="hidden" name="slot" value="${e.slot}"><input type="hidden" name="version" value="${e.version}"><label>Wortlaut<textarea name="prompt" minlength="12" maxlength="500" required>${C(e.prompt)}</textarea></label><button class="primary">Version speichern</button>`,`question`)}}}),G.addEventListener(`change`,e=>{e.target.dataset.filter&&(W[e.target.dataset.filter]=e.target.value,Z())}),G.addEventListener(`input`,e=>{if(e.target.id===`q-search`){W.query=e.target.value;let t=e.target.selectionStart;Z();let n=document.querySelector(`#q-search`);n.focus(),n.setSelectionRange(t,t)}}),K.addEventListener(`click`,e=>{(e.target.closest(`[data-close]`)||e.target===K)&&K.close()}),K.addEventListener(`submit`,async e=>{e.preventDefault();let t=e.target,n=new FormData(t),r=t.querySelector(`.form-status`),i=t.querySelector(`button:not([type="button"])`);if(i&&!i.disabled){i.disabled=!0;try{switch(t.dataset.form){case`login`:{let e=n.get(`email`).trim(),{error:t}=await null.auth.signInWithOtp({email:e,options:{shouldCreateUser:!1,emailRedirectTo:location.origin+location.pathname}});if(t)throw t;$(`Code eingeben`,`<p>Öffne den Link aus der Anmelde-E-Mail oder gib den enthaltenen Code ein.</p><input type="hidden" name="email" value="${C(e)}"><label>Anmeldecode<input inputmode="numeric" name="code" autocomplete="one-time-code" pattern="[0-9]{6,10}" required></label><button class="primary">Anmelden</button>`,`otp`);return}case`otp`:{let{error:e,data:t}=await null.auth.verifyOtp({email:n.get(`email`),token:n.get(`code`).trim(),type:`email`});if(e)throw e;K.close(),await Q(t.session),V.role||X(`Die Teamfreigabe steht aus.`);return}case`question`:await m(null.rpc(`edit_prompt`,{p_slot:Number(n.get(`slot`)),p_version:Number(n.get(`version`)),p_prompt:n.get(`prompt`).trim()}));break;case`measure`:{let e=n.getAll(`slots`).map(Number);if(!e.length)throw Error(`Bitte mindestens eine Frage auswählen.`);await m(null.rpc(`save_measure`,{p_title:n.get(`title`),p_url:n.get(`url`),p_day:n.get(`published`),p_slots:e}));break}default:return}K.close(),await Q(V.session),X(`Änderung gespeichert.`)}catch(e){r.textContent=e.message||`Aktion fehlgeschlagen. Bitte erneut versuchen.`}finally{i.disabled=!1}}}),window.addEventListener(`hashchange`,()=>{W.menu=!1,Z(),window.scrollTo(0,0)}),Z();