(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e,t,n){let r=t/Math.max(1,n),i=Math.max(e.w,e.h*r),a=i/r;return{x:e.x+(e.w-i)/2,y:e.y+(e.h-a)/2,w:i,h:a}}function t(e,t,n){let r=Math.max(2e3,Math.min(15e4,e.w*t)),i=r/e.w;return{x:n.x-(n.x-e.x)*i,y:n.y-(n.y-e.y)*i,w:r,h:e.h*i}}function n(e,t,n){let r={x:Math.round(t.x),y:Math.round(t.y)};return n&&(Math.abs(t.x-e.x)>Math.abs(t.y-e.y)?r.y=e.y:r.x=e.x),r}var r=class{container;host;mode=`select`;svg=null;floor=-1;views=new Map;base={x:0,y:0,w:25e3,h:18e3};fitted=!0;space=!1;drag=null;measure=null;measuring=!1;constructor(e,t){this.container=e,this.host=t,e.addEventListener(`wheel`,e=>{this.host.active()&&this.svg&&(e.preventDefault(),e.stopImmediatePropagation(),this.zoom(Math.exp(Math.max(-200,Math.min(200,e.deltaY))*.0018),e.clientX,e.clientY))},{passive:!1,capture:!0}),e.addEventListener(`pointerdown`,e=>this.down(e),{capture:!0}),e.addEventListener(`click`,e=>{this.host.active()&&this.mode!==`select`&&(e.preventDefault(),e.stopImmediatePropagation())},{capture:!0}),e.addEventListener(`pointermove`,e=>this.move(e)),e.addEventListener(`pointerup`,e=>this.up(e)),e.addEventListener(`pointercancel`,()=>this.end()),window.addEventListener(`blur`,()=>{this.space=!1,this.end()}),document.addEventListener(`keydown`,e=>{this.host.active()&&!e.target?.closest(`input,textarea,select,[contenteditable=true]`)&&(e.code===`Space`&&(e.preventDefault(),this.space=!0,this.cursor()),e.key===`Escape`&&this.mode!==`select`&&(this.setMode(`select`),e.preventDefault()))}),document.addEventListener(`keyup`,e=>{e.code===`Space`&&(this.space=!1,this.cursor())}),new ResizeObserver(()=>{if(this.host.active()&&this.svg&&this.container.clientHeight){if(this.fitted)this.fit();else{let e=this.view(),t=e.w*this.container.clientHeight/Math.max(1,this.container.clientWidth);this.views.set(this.floor,{...e,y:e.y+(e.h-t)/2,h:t}),this.paint()}}}).observe(e)}sync(e,t){this.svg=e;let[n,r,i,a]=e.getAttribute(`viewBox`).split(/\s+/).map(Number);if(this.base={x:n,y:r,w:i,h:a},this.floor!==t&&(this.floor=t,this.measure=null,this.fitted=!this.views.has(t)),this.fitted||!this.views.has(t))this.views.set(t,this.fitView());else{let e=this.view(),n=e.w*(this.container.clientHeight||700)/(this.container.clientWidth||1e3);this.views.set(t,{...e,y:e.y+(e.h-n)/2,h:n})}this.paint()}setMode(e){this.end(),this.mode=e,this.measuring=!1,e!==`measure`&&(this.measure=null);for(let t of document.querySelectorAll(`[data-canvas-tool]`)){let n=t.dataset.canvasTool===e;t.classList.toggle(`active`,n),t.setAttribute(`aria-pressed`,String(n))}let t=document.getElementById(`editor-mode-hint`);t&&(t.textContent=e===`measure`?`依次点击两点测距 · Shift 锁定水平 / 竖直 · Esc 退出`:e===`pan`?`拖动画布平移 · 滚轮缩放 · Esc 返回选择`:``,t.hidden=e===`select`),this.cursor(),this.paintMeasure()}fit(){this.svg&&(this.fitted=!0,this.views.set(this.floor,this.fitView()),this.paint())}zoom(e,n,r){if(!this.svg)return;let i=this.svg.getBoundingClientRect(),a=this.view(),o=n==null?.5:(n-i.left)/i.width,s=r==null?.5:(r-i.top)/i.height;this.views.set(this.floor,t(a,e,{x:a.x+o*a.w,y:a.y+s*a.h})),this.fitted=!1,this.paint()}focus(e){if(!this.svg)return;let t=this.svg.getBoundingClientRect(),n=this.view(),r={x:n.x+(e.x+e.width/2-t.x)/t.width*n.w,y:n.y+(e.y+e.height/2-t.y)/t.height*n.h},i=Math.max(5e3,n.w*Math.max(e.width/t.width,e.height/t.height)*2.5),a=i*t.height/t.width;this.views.set(this.floor,{x:r.x-i/2,y:r.y-a/2,w:i,h:a}),this.fitted=!1,this.paint()}fitView(){return e(this.base,this.container.clientWidth||1e3,this.container.clientHeight||700)}view(){return this.views.get(this.floor)??this.fitView()}worldPoint(e){let t=this.svg.querySelector(`.plan-world`),n=new DOMPoint(e.clientX,e.clientY).matrixTransform(t.getScreenCTM().inverse());return{x:Math.round(n.x),y:Math.round(n.y)}}down(e){if(!this.host.active()||!this.svg||!e.isPrimary)return;if(this.mode===`measure`&&e.button===0&&!this.space){e.preventDefault(),e.stopImmediatePropagation();let t=this.worldPoint(e);this.measuring?(this.measure.end=n(this.measure.start,t,e.shiftKey),this.measuring=!1):(this.measure={start:t,end:t},this.measuring=!0),this.paintMeasure();return}let t=e.target.closest(`[data-edit],[data-room],[data-furniture]`);(e.button===1||e.button===0&&(this.space||this.mode===`pan`||!t&&this.host.selecting()))&&(e.preventDefault(),e.stopImmediatePropagation(),this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,view:{...this.view()},moved:!1},this.container.setPointerCapture(e.pointerId),this.cursor())}move(e){if(!this.host.active()||!this.svg)return;this.mode===`measure`&&this.measuring&&this.measure&&(this.measure.end=n(this.measure.start,this.worldPoint(e),e.shiftKey),this.paintMeasure());let t=this.drag;if(!t||t.id!==e.pointerId)return;let r=this.svg.getBoundingClientRect(),i=e.clientX-t.x,a=e.clientY-t.y;Math.hypot(i,a)>3&&(t.moved=!0),this.views.set(this.floor,{...t.view,x:t.view.x-i/r.width*t.view.w,y:t.view.y-a/r.height*t.view.h}),this.fitted=!1,this.paint()}up(e){this.drag&&this.drag.id===e.pointerId&&(!this.drag.moved&&this.mode===`select`&&!this.space&&this.host.clearSelection(),this.end())}end(){this.drag&&this.container.hasPointerCapture(this.drag.id)&&this.container.releasePointerCapture(this.drag.id),this.drag=null,this.cursor()}cursor(){this.container.style.cursor=this.drag?`grabbing`:this.space||this.mode===`pan`?`grab`:this.mode===`measure`?`crosshair`:``}paint(){if(!this.svg)return;let e=this.view();this.svg.setAttribute(`viewBox`,`${e.x} ${e.y} ${e.w} ${e.h}`);let t=Math.max(.001,this.svg.getBoundingClientRect().width/e.w);this.svg.style.setProperty(`--editor-name-size`,`${Math.max(290,12/t)}px`),this.svg.style.setProperty(`--editor-area-size`,`${Math.max(170,8/t)}px`),this.svg.style.setProperty(`--editor-dim-size`,`${Math.max(220,9/t)}px`);for(let e of this.svg.querySelectorAll(`.room-label[data-label-x]`)){let n=Number(e.dataset.labelX),r=Number(e.dataset.labelZ),i=Math.max(180,7/t);for(let[a,o]of Array.from(e.querySelectorAll(`text`)).entries()){let e=r+(a===0?i:-i-(a-1)*Math.max(300,13/t));o.setAttribute(`y`,String(e)),o.setAttribute(`transform`,`rotate(180 ${n} ${e})`)}}for(let e of this.svg.querySelectorAll(`rect.edit-handle`)){let n=Number(e.getAttribute(`x`)),r=Number(e.getAttribute(`y`)),i=Number(e.getAttribute(`width`)),a=Number(e.getAttribute(`height`)),o=9/t;e.setAttribute(`x`,String(n+i/2-o/2)),e.setAttribute(`y`,String(r+a/2-o/2)),e.setAttribute(`width`,String(o)),e.setAttribute(`height`,String(o))}for(let e of this.svg.querySelectorAll(`circle.edit-rotate-handle`))e.setAttribute(`r`,String(6/t));let n=[100,200,500,1e3,2e3,5e3,1e4].find(e=>e*t>=55)??1e4,r=document.getElementById(`editor-scale-line`),i=document.getElementById(`editor-scale-value`);r&&(r.style.width=`${n*t}px`),i&&(i.textContent=`${n} mm`),this.host.viewChanged(Math.round(this.fitView().w/e.w*100)),this.paintMeasure()}paintMeasure(){if(this.svg?.querySelector(`.editor-measure`)?.remove(),!this.svg||!this.measure)return;let{start:e,end:t}=this.measure,n=this.svg.getBoundingClientRect().width/this.view().w,r=12/n,i=(e.x+t.x)/2,a=(e.y+t.y)/2;this.svg.querySelector(`.plan-world`)?.insertAdjacentHTML(`beforeend`,`<g class="editor-measure" pointer-events="none"><path d="M${e.x} ${e.y} L${t.x} ${t.y}"/><circle cx="${e.x}" cy="${e.y}" r="${3/n}"/><circle cx="${t.x}" cy="${t.y}" r="${3/n}"/><text x="${i}" y="${a+r}" font-size="${r}" text-anchor="middle" transform="rotate(180 ${i} ${a+r})">${Math.round(Math.hypot(t.x-e.x,t.y-e.y))}</text></g>`)}};function i(e,t){let n=e.ownerDocument.createElement(`template`);n.innerHTML=t,a(e,n.content)}function a(e,t){let n=[...t.childNodes];for(n.forEach((t,n)=>{let r=e.childNodes[n];if(!r)e.appendChild(t.cloneNode(!0));else if(r.nodeType!==t.nodeType||r.nodeName!==t.nodeName)e.replaceChild(t.cloneNode(!0),r);else if(r.nodeType===1){let e=r,n=t;for(let t of[...e.attributes])n.hasAttribute(t.name)||e.removeAttribute(t.name);for(let t of[...n.attributes])e.getAttribute(t.name)!==t.value&&(t.namespaceURI?e.setAttributeNS(t.namespaceURI,t.name,t.value):e.setAttribute(t.name,t.value));a(e,n)}else r.nodeValue!==t.nodeValue&&(r.nodeValue=t.nodeValue)});e.childNodes.length>n.length;)e.removeChild(e.lastChild)}function o(e){return e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}function s({id:e,text:t,hidden:n=!0,className:r=``}){return`<div id="${o(e)}" class="app-loading-overlay${r?` ${o(r)}`:``}"${n?` hidden`:``} role="status" aria-live="polite" aria-busy="${!n}"><span class="app-loading-spinner" aria-hidden="true"></span><span id="${o(e)}-text" data-loading-text>${o(t)}</span></div>`}var c=new WeakMap;function l(){return new Promise(e=>{typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>requestAnimationFrame(()=>e())):setTimeout(e,0)})}function u(e,t){let n=[...t.tasks.values()],r=n.length>0;if(e.hidden=!r,e.setAttribute(`aria-busy`,String(r)),r){let t=e.querySelector(`[data-loading-text]`);t&&(t.textContent=n[n.length-1])}}async function d(e,t,n,{keepUntilPaint:r=!0}={}){let i=c.get(e);i||(i={tasks:new Map},c.set(e,i));let a=Symbol(`loading-task`);i.tasks.set(a,t),e.classList.remove(`is-error`),u(e,i);try{return await l(),await n()}finally{r&&await l(),i.tasks.delete(a),u(e,i),i.tasks.size||c.delete(e)}}var f=1e3;function p(e,t){return e*t/(f*f)}function m(e){return Number.isFinite(e)?String(Math.round(e)):`0`}function h(e){return String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}var g=`壬山丙向`,_=e=>e*Math.PI/180,v=e=>(165+e+360)%360,y=e=>(e-165+540)%360-180,b=e=>`${e>0?`+`:``}${e}°`,x={x:-5850,z:7290,yaw:-.37},S=x.yaw-_(165),C=e=>_(e)+S,w={x:-Math.cos(S),z:Math.sin(S)},T={x:-w.z,z:w.x},E=({x:e,z:t})=>e*w.x+t*w.z;function D(e,t,n){let r=Math.cos(e.yaw),i=Math.sin(e.yaw);return{x:e.x+r*t+i*n,z:e.z-i*t+r*n}}var O={houseBearingOffset:{label:`新宅朝向偏移（°）`,value:25,min:-180,max:180},westGap:{label:`新宅西侧邻房最小间距`,value:2e3,min:0,max:8e3},houseRearGap:{label:`新宅屋后预留净距`,value:1e3,min:300,max:6e3},plotRearWidth:{label:`宅基地后边宽`,value:28500,min:6e3,max:6e4},plotWestDepth:{label:`宅基地西侧沿墙进深`,value:18430,min:6e3,max:6e4},plotEastDepth:{label:`宅基地东侧进深上限`,value:28862,min:6e3,max:6e4},houseWidth:{label:`老宅面宽`,value:14500,min:5e3,max:24e3},houseDepth:{label:`老宅进深`,value:8230,min:4e3,max:15e3},plotWidth:{label:`测绘范围后边宽`,value:17800,min:6e3,max:3e4},courtEast:{label:`前坪东侧进深`,value:10500,min:1e3,max:18e3},courtWest:{label:`前坪西侧进深`,value:4e3,min:1e3,max:18e3},courtStraight:{label:`东侧临路直段`,value:2600,min:0,max:7e3},rearDepth:{label:`老宅后段进深`,value:6200,min:500,max:12e3},houseHeight:{label:`老宅高度（估）`,value:6350,min:2500,max:12e3},rearGap:{label:`东邻后檐至自然坡脚留空`,value:1100,min:300,max:5e3},rearRise:{label:`高处院坪高差`,value:7050,min:2800,max:14e3},rearRun:{label:`上排院坝进深调整`,value:4200,min:1500,max:1e4},rearWallHeight:{label:`坡顶挡墙高度`,value:1650,min:300,max:4500},rearWallThickness:{label:`挡墙压顶宽`,value:180,min:80,max:500}},k=Object.keys(O),A=[`plotRearWidth`,`plotWestDepth`,`plotEastDepth`],j=[`rearGap`,`rearRise`,`rearRun`,`rearWallHeight`,`rearWallThickness`],M=Object.fromEntries(k.map(e=>[e,O[e].value]));function N(e){if(e===void 0)return{...M};if(!e||typeof e!=`object`||Array.isArray(e))throw Error(`场地尺寸格式无效。`);let t=e,n={...M};for(let e of k){if(!Object.hasOwn(t,e))continue;let r=t[e],{label:i,min:a,max:o}=O[e];if(typeof r!=`number`||!Number.isSafeInteger(r)||r<a||r>o)throw Error(`${i}须为 ${a}–${o}${e===`houseBearingOffset`?`°`:` mm`} 的整数。`);n[e]=r}if(!Object.hasOwn(t,`houseBearingOffset`)){if(Object.hasOwn(t,`houseSouthOffset`)){let e=t.houseSouthOffset,{min:r,max:i}=O.houseBearingOffset;if(typeof e!=`number`||!Number.isSafeInteger(e)||e<r||e>i)throw Error(`旧版新宅朝向偏移须为 ${r}–${i}° 的整数。`);n.houseBearingOffset=y(180+e)}else if(Object.hasOwn(t,`houseBearing`)){let e=t.houseBearing;if(typeof e!=`number`||!Number.isSafeInteger(e)||e<0||e>=360)throw Error(`旧版新宅罗盘朝向须为 0–359° 的整数。`);n.houseBearingOffset=y(e)}}if(n.plotWidth<n.houseWidth||n.courtStraight>=n.plotWidth)throw Error(`测绘范围后边宽须不小于老宅面宽，并大于东侧直段长度。`);if(n.courtEast<n.courtWest)throw Error(`前坪东侧进深须不小于西侧进深。`);if(n.rearWallHeight>=n.rearRise)throw Error(`坡顶挡墙高度须小于高处院坪高差。`);return n}function P(e){return{east:e.courtEast+e.houseDepth,diagonal:Math.round(Math.hypot(e.plotWidth-e.courtStraight,e.courtEast-e.courtWest)/10)*10}}var F=[{id:`fp-bed-double-1800`,type:`bed`,name:`双人床 1.8m`,w:1800,d:2e3,color:`#c9d6df`,category:`卧室`},{id:`fp-bed-double-1500`,type:`bed`,name:`双人床 1.5m`,w:1500,d:2e3,color:`#d8c7dc`,category:`卧室`},{id:`fp-bed-single`,type:`bed`,name:`单人床`,w:1200,d:2e3,color:`#e8d5b5`,category:`卧室`},{id:`fp-crib`,type:`crib`,name:`婴儿床`,w:1250,d:700,color:`#efe3d0`,category:`卧室`},{id:`fp-nightstand`,type:`nightstand`,name:`床头柜`,w:450,d:400,color:`#e8dccb`,category:`卧室`},{id:`fp-wardrobe`,type:`wardrobe`,name:`衣柜`,w:2e3,d:600,color:`#efe6d8`,category:`卧室`},{id:`fp-wardrobe-small`,type:`wardrobe`,name:`小衣柜`,w:1200,d:550,color:`#efe6d8`,category:`卧室`},{id:`fp-dresser`,type:`dresser`,name:`梳妆台`,w:1e3,d:450,color:`#efe6d8`,category:`卧室`},{id:`fp-desk`,type:`desk`,name:`书桌`,w:1200,d:600,color:`#e2cfb4`,category:`卧室`},{id:`fp-chair`,type:`chair`,name:`椅子`,w:450,d:480,color:`#cfc6b8`,category:`卧室`},{id:`fp-bookshelf`,type:`bookshelf`,name:`书架`,w:800,d:300,color:`#e2cfb4`,category:`卧室`},{id:`fp-baycushion`,type:`baycushion`,name:`飘窗垫`,w:520,d:1800,color:`#e7dccd`,category:`卧室`},{id:`fp-sofa-three`,type:`sofa`,name:`三人沙发`,w:2400,d:900,color:`#b7c4b0`,category:`客厅`},{id:`fp-sofa-two`,type:`sofa`,name:`双人沙发`,w:1700,d:880,color:`#c3cbd6`,category:`客厅`},{id:`fp-cornersofa`,type:`cornersofa`,name:`转角沙发`,w:2800,d:1700,color:`#b7c4b0`,category:`客厅`},{id:`fp-armchair`,type:`armchair`,name:`单人沙发`,w:850,d:850,color:`#d6b99a`,category:`客厅`},{id:`fp-beanbag`,type:`beanbag`,name:`懒人沙发`,w:800,d:800,color:`#e0b98f`,category:`客厅`},{id:`fp-coffeetable`,type:`coffeetable`,name:`茶几`,w:1300,d:650,color:`#e8dccb`,category:`客厅`},{id:`fp-sidetable`,type:`sidetable`,name:`边几`,w:500,d:500,color:`#d9c3a3`,category:`客厅`},{id:`fp-tvstand`,type:`tvstand`,name:`电视柜`,w:2400,d:400,color:`#e2cfb4`,category:`客厅`},{id:`fp-rug`,type:`rug`,name:`地毯`,w:2400,d:1700,color:`#d9cbb8`,category:`客厅`},{id:`fp-shoecab`,type:`shoecab`,name:`鞋柜`,w:1e3,d:350,color:`#efe6d8`,category:`客厅`},{id:`fp-entry-cabinet`,type:`shoecab`,name:`玄关柜`,w:1400,d:380,color:`#e6dccc`,category:`客厅`},{id:`fp-hunan-shrine`,type:`hunanShrine`,name:`湖南壁挂神龛`,w:1080,d:300,color:`#71352d`,category:`客厅`},{id:`fp-offering-table`,type:`offeringTable`,name:`落地供桌`,w:1600,d:500,color:`#71352d`,category:`客厅`},{id:`fp-floorlamp`,type:`floorlamp`,name:`落地灯`,w:450,d:450,color:`#3d3a34`,category:`客厅`},{id:`fp-plant`,type:`plant`,name:`绿植`,w:500,d:500,color:`#a9c39b`,category:`客厅`},{id:`fp-plant-large`,type:`plant`,name:`大绿植`,w:700,d:700,color:`#9dbb8c`,category:`客厅`},{id:`fp-table`,type:`table`,name:`餐桌`,w:1400,d:800,color:`#e2cfb4`,category:`餐厨`},{id:`fp-table-six`,type:`table`,name:`六人餐桌`,w:1800,d:900,color:`#d8c2a2`,category:`餐厨`},{id:`fp-roundtable`,type:`roundtable`,name:`圆桌`,w:1e3,d:1e3,color:`#e2cfb4`,category:`餐厨`},{id:`fp-dining-chair`,type:`chair`,name:`餐椅`,w:450,d:480,color:`#cfc6b8`,category:`餐厨`},{id:`fp-island`,type:`island`,name:`岛台`,w:1800,d:900,color:`#e9e5de`,category:`餐厨`},{id:`fp-barstool`,type:`barstool`,name:`吧椅`,w:420,d:420,color:`#6b5d4c`,category:`餐厨`},{id:`fp-counter`,type:`counter`,name:`橱柜台面`,w:1600,d:600,color:`#e9e5de`,category:`餐厨`},{id:`fp-stove`,type:`stove`,name:`燃气灶`,w:750,d:450,color:`#dcdcdc`,category:`餐厨`},{id:`fp-ksink`,type:`ksink`,name:`水槽`,w:800,d:450,color:`#e1e6ea`,category:`餐厨`},{id:`fp-fridge`,type:`fridge`,name:`冰箱`,w:700,d:700,color:`#dfe4e8`,category:`餐厨`},{id:`fp-sideboard`,type:`cabinet`,name:`餐边柜`,w:1600,d:400,color:`#efe6d8`,category:`餐厨`},{id:`fp-toilet`,type:`toilet`,name:`马桶`,w:400,d:700,color:`#ffffff`,category:`卫浴`},{id:`fp-squat-toilet`,type:`squatToilet`,name:`蹲便`,w:450,d:600,color:`#ffffff`,category:`卫浴`},{id:`fp-vanity`,type:`vanity`,name:`浴室柜`,w:800,d:500,color:`#eef1f3`,category:`卫浴`},{id:`fp-vanity-double`,type:`vanity`,name:`双盆浴室柜`,w:1200,d:500,color:`#eef1f3`,category:`卫浴`},{id:`fp-shower`,type:`shower`,name:`淋浴房`,w:900,d:900,color:`#e4edf2`,category:`卫浴`},{id:`fp-bathtub`,type:`bathtub`,name:`浴缸`,w:1600,d:750,color:`#eef3f6`,category:`卫浴`},{id:`fp-washer`,type:`washer`,name:`洗衣机`,w:600,d:600,color:`#e6ebee`,category:`卫浴`},{id:`fp-waterheater`,type:`waterheater`,name:`电热水器`,w:800,d:450,color:`#f4f4f2`,category:`卫浴`},{id:`fp-storage-cabinet`,type:`cabinet`,name:`储物柜`,w:1e3,d:400,color:`#efe6d8`,category:`卫浴`},{id:`fp-tv-65`,type:`tv`,name:`65 寸电视`,w:1450,d:80,color:`#1d1d1f`,category:`家电`},{id:`fp-tv-55`,type:`tv`,name:`55 寸电视`,w:1230,d:80,color:`#1d1d1f`,category:`家电`},{id:`fp-fridge-double`,type:`fridge`,name:`对开门冰箱`,w:910,d:700,color:`#c9ced3`,category:`家电`},{id:`fp-aircon`,type:`aircon`,name:`柜机空调`,w:500,d:380,color:`#f6f7f8`,category:`家电`},{id:`fp-acwall`,type:`acwall`,name:`挂机空调`,w:900,d:250,color:`#f6f7f8`,category:`家电`},{id:`fp-dishwasher`,type:`dishwasher`,name:`洗碗机`,w:600,d:600,color:`#c9ced3`,category:`家电`},{id:`fp-ovencol`,type:`ovencol`,name:`蒸烤箱高柜`,w:600,d:600,color:`#efe6d8`,category:`家电`},{id:`fp-dryer`,type:`dryer`,name:`烘干机`,w:600,d:600,color:`#e6ebee`,category:`家电`},{id:`fp-purifier`,type:`purifier`,name:`空气净化器`,w:400,d:300,color:`#f4f4f2`,category:`家电`},{id:`fp-desk-long`,type:`desk`,name:`长书桌`,w:1600,d:700,color:`#d8c2a2`,category:`书房 · 休闲`},{id:`fp-tea-table`,type:`teaTable`,name:`功夫茶桌（含茶具）`,w:1600,d:800,color:`#916346`,category:`书房 · 休闲`},{id:`fp-officechair`,type:`officechair`,name:`办公椅`,w:620,d:620,color:`#4a4f55`,category:`书房 · 休闲`},{id:`fp-bookshelf-large`,type:`bookshelf`,name:`大书架`,w:1600,d:350,color:`#e2cfb4`,category:`书房 · 休闲`},{id:`fp-piano`,type:`piano`,name:`立式钢琴`,w:1500,d:600,color:`#1f1d1b`,category:`书房 · 休闲`},{id:`fp-treadmill`,type:`treadmill`,name:`跑步机`,w:800,d:1800,color:`#3a3a3c`,category:`书房 · 休闲`},{id:`fp-reading-chair`,type:`armchair`,name:`阅读椅`,w:750,d:800,color:`#c9a98a`,category:`书房 · 休闲`}],I=[`卧室`,`客厅`,`餐厨`,`卫浴`,`家电`,`书房 · 休闲`],ee=new Map(F.map(e=>[e.id,e]));function te(e){return ee.get(e)}var ne=[`bed`,`tv`,`sofa`,`coffeeTable`,`table`,`roundTable`,`chair`,`dressingTable`,`cabinet`,`wardrobe`,`basin`,`toilet`,`squatToilet`,`shower`,`counter`,`stove`,`hob`,`sink`,`altar`,`shrine`,`railing`,...F.map(e=>e.id)],re={bed:`床（含两侧床头柜）`,tv:`电视机`,sofa:`沙发`,coffeeTable:`茶几`,table:`长桌`,roundTable:`圆桌`,chair:`椅子`,dressingTable:`梳妆台`,cabinet:`柜子`,wardrobe:`衣柜`,basin:`洗漱台`,toilet:`马桶`,squatToilet:`蹲便`,shower:`淋浴间`,counter:`厨柜`,stove:`柴火灶`,hob:`灶台`,sink:`水槽`,altar:`神案`,shrine:`神龛（湖南堂屋）`,railing:`栏杆`},L={bed:`后方＝床头（枕头／床头柜）；前方＝床尾；左右＝两侧床头柜`,tv:`后方＝机背贴墙；前方＝屏幕朝向观看区`,sofa:`后方＝靠背；前方＝落座；左右＝双侧扶手`,coffeeTable:`无固定朝向；四周可坐`,table:`无固定朝向；长边为宽`,roundTable:`无朝向；直径取宽`,chair:`后方＝靠背；前方＝落座`,dressingTable:`后方＝贴墙；前方＝镜面／人坐侧`,cabinet:`后方＝贴墙；前方＝柜门`,wardrobe:`后方＝贴墙；前方＝柜门`,basin:`后方＝贴墙；前方＝站人洗漱`,toilet:`后方＝水箱贴墙；前方＝坐人`,squatToilet:`后方＝贴墙／排污侧；前方＝蹲向`,shower:`后方＝贴墙及花洒侧；玻璃门位置可选`,counter:`后方＝贴墙；前方＝操作边`,stove:`后方＝贴墙；前方＝烧火／站人`,hob:`后方＝贴墙；前方＝灶眼操作边`,sink:`后方＝贴墙；前方＝洗碗站人`,altar:`后方＝贴墙；前方＝供奉朝向`,shrine:`后方＝贴墙柜背；前方＝龛台／供人面朝`,railing:`宽＝栏杆长度；深＝栏杆厚度；后方＝楼板／安全侧，前方＝临空侧`},ie={...re,...Object.fromEntries(F.map(e=>[e.id,e.name]))},ae={bed:`后方＝床头与枕头；前方＝床尾；床头柜为独立模型`,crib:`后方＝床头；前方＝床尾`,nightstand:`后方＝贴墙；前方＝抽屉`,wardrobe:`后方＝贴墙；前方＝柜门`,dresser:`后方＝镜面与贴墙；前方＝使用位；座椅需另行放置`,desk:`后方＝贴墙；前方＝坐人`,chair:`后方＝靠背；前方＝落座`,bookshelf:`后方＝贴墙；前方＝取书`,baycushion:`长边沿飘窗，按现场方向旋转`,sofa:`后方＝靠背；前方＝落座`,cornersofa:`后方＝长靠背；前方＝落座与贵妃位`,armchair:`后方＝靠背；前方＝落座`,beanbag:`后方＝靠背；前方＝落座`,coffeetable:`无固定朝向；长边为宽`,hunanShrine:`后方＝贴墙背板；前方＝供奉面；挂装底高从本层地面计算`,offeringTable:`后方＝靠墙；前方＝供奉及抽屉面；可与壁挂神龛搭配`,teaTable:`后方＝主泡茶位；前方＝客人侧；座椅独立放置`,sidetable:`无固定朝向；四周可用`,tvstand:`后方＝贴墙；前方＝柜门`,rug:`无固定前后；宽深为地毯边长`,shoecab:`后方＝贴墙；前方＝柜门`,floorlamp:`无固定朝向`,plant:`无固定朝向`,table:`无固定朝向；长边为宽`,roundtable:`无朝向；宽深均为直径`,island:`前方＝操作与收纳面`,barstool:`前方＝落座`,counter:`后方＝挡水与贴墙；前方＝操作边`,stove:`后方＝贴墙；前方＝旋钮与灶眼操作边`,ksink:`后方＝水龙头；前方＝洗碗站人`,fridge:`后方＝机背贴墙；前方＝冰箱门`,cabinet:`后方＝贴墙；前方＝柜门`,toilet:`后方＝水箱；前方＝坐盆`,squatToilet:`后方＝贴墙／排污侧；前方＝蹲向`,vanity:`后方＝镜面与水龙头；前方＝洗漱`,shower:`后方＝贴墙及花洒侧；玻璃门位置可选`,bathtub:`后方＝水龙头；按现场方向旋转`,washer:`后方＝机背贴墙；前方＝滚筒门`,waterheater:`后方＝贴墙；前方＝检修面`,tv:`后方＝机背贴墙；前方＝屏幕`,aircon:`后方＝机背贴墙；前方＝出风口`,acwall:`后方＝贴墙；前方＝出风方向`,dishwasher:`后方＝机背贴墙；前方＝柜门`,ovencol:`后方＝贴墙；前方＝蒸烤箱门`,dryer:`后方＝机背贴墙；前方＝滚筒门`,purifier:`前方＝操作面`,officechair:`后方＝靠背；前方＝落座`,piano:`后方＝贴墙；前方＝琴键`,treadmill:`后方＝仪表台；前方＝跑带进入侧`};({...L,...Object.fromEntries(F.map(e=>[e.id,ae[e.type]]))});function oe(e){let t=te(e);return t?[`bed`,`wardrobe`,`cabinet`,`toilet`,`squatToilet`,`vanity`,`ksink`,`stove`,`dresser`].includes(t.type):[`bed`,`wardrobe`,`cabinet`,`toilet`,`squatToilet`,`basin`,`sink`,`stove`,`hob`,`dressingTable`].includes(e)}F.map(e=>e.id);var se={w:450,d:400,gap:20};function ce(e){let t=se,n=t.w,r=t.gap,i=e.w-2*(n+r);if(i<900){let a=Math.max(0,(e.w-900)/2);n=Math.min(t.w,Math.max(0,a*.85)),r=Math.min(t.gap,Math.max(0,a-n)),i=e.w-2*(n+r)}return i<600||n<120?{mattressW:e.w,nsW:0,gap:0,nsD:0,showNightstands:!1}:{mattressW:i,nsW:n,gap:r,nsD:Math.min(t.d,e.d*.45),showNightstands:!0}}function le(e){let t=te(e);if(t)return{w:t.w,d:t.d};switch(e){case`bed`:return{w:2960,d:2220};case`tv`:return{w:1200,d:350};case`sofa`:return{w:2200,d:900};case`coffeeTable`:return{w:1100,d:600};case`table`:return{w:1600,d:800};case`roundTable`:return{w:1200,d:1200};case`chair`:return{w:500,d:550};case`dressingTable`:return{w:1e3,d:450};case`cabinet`:return{w:1e3,d:550};case`wardrobe`:return{w:1600,d:550};case`basin`:return{w:800,d:450};case`toilet`:return{w:400,d:700};case`squatToilet`:return{w:450,d:650};case`shower`:return{w:900,d:900};case`counter`:return{w:1500,d:600};case`stove`:return{w:900,d:700};case`hob`:return{w:750,d:600};case`sink`:return{w:800,d:550};case`altar`:return{w:1200,d:500};case`shrine`:return{w:1500,d:450};case`railing`:return{w:3600,d:100};default:throw Error(`未知家具类型：${e}`)}}function ue(e){return e.label?.trim()||(ie[e.kind]??e.kind)}function de(e,t,n){let{w:r,d:i}=le(e);return{kind:e,x:t,z:n,w:r,d:i,rotation:0,label:ie[e],...e===`fp-hunan-shrine`?{mountHeight:1400}:{}}}function fe(e){if(!Number.isFinite(e))return 0;let t=Math.PI*2,n=e%t;return n<=-Math.PI&&(n+=t),n>Math.PI&&(n-=t),Object.is(n,-0)?0:n}function pe(e){return Math.round((fe(e)*180/Math.PI%360+360)%360)}var me={room:900,kitchen:800,bath:750,sliding:1500},he={livingVoid:{at:2250,w:3600},hall:{at:6750,w:3200},tea:{at:11250,w:2400,sill:750,h:2700}};he.livingVoid,he.tea.w,he.tea.sill,he.tea.h;var ge=[`door`,`bathroomDoor`,`doubleDoor`,`slidingDoor`,`passage`,`window`],_e={door:`单开门`,bathroomDoor:`浴室门`,doubleDoor:`双开门`,slidingDoor:`推拉门`,passage:`门洞（无门）`,window:`窗`};function ve(e){switch(e){case`door`:return me.room;case`bathroomDoor`:return 800;case`doubleDoor`:return 1800;case`slidingDoor`:return 2e3;case`passage`:return 1200;case`window`:return 1500}}function ye(e){let t=e.kind&&ge.includes(e.kind)?e.kind:`door`;return{offset:e.offset,width:e.width,kind:t,...t===`window`&&Number.isFinite(e.height)&&e.height>=200?{height:Math.round(e.height)}:{},...t===`window`&&Number.isFinite(e.sill)&&e.sill>=0?{sill:Math.round(e.sill)}:{},hinge:e.hinge===`end`?`end`:`start`,side:e.side===`in`?`in`:`out`}}function R(e,t,n){return ye({kind:e,offset:t,width:n??ve(e),hinge:`start`,side:`out`})}function be(e,t=240){let n=ye(e),r=n.offset,i=n.offset+n.width,a=n.width,o=`<path d="M${r} 0 h${a}" class="door-gap" stroke-width="${t+40}"/>`;if(n.kind===`passage`)return o;if(n.kind===`window`){let e=(r+i)/2,n=t/2,a=Math.min(40,t/4);return`${o}
      <g stroke-width="${a}" class="window-symbol">
      <path d="M${r+a/2} ${-n+a/2} H${i-a/2} M${r+a/2} ${n-a/2} H${i-a/2}" class="window" style="stroke-width:inherit"/>
      <path d="M${e} ${-n+a/2} V${n-a/2}" class="window" style="stroke-width:inherit"/>
      <path d="M${r+a/2} ${-n+a/2} V${n-a/2} M${i-a/2} ${-n+a/2} V${n-a/2}" class="window" style="stroke-width:inherit"/></g>`}if(n.kind===`slidingDoor`){let e=a/2,n=e*.92,s=Math.min(60,t-30);return`${o}
      <rect x="${r+40}" y="${-s/2}" width="${n}" height="${s}" class="sliding-panel"/>
      <rect x="${i-n-40}" y="${-s/2}" width="${n}" height="${s}" class="sliding-panel"/>
      <path d="M${r+e*.35} 0 h${e*.25} m0 0 l-80 -60 m80 60 l-80 60" class="sliding-arrow"/>
      <path d="M${i-e*.35} 0 h${-e*.25} m0 0 l80 -60 m-80 60 l80 60" class="sliding-arrow"/>`}let s=n.side===`in`?-1:1,c=s>0?0:1,l=+(s>0);if(n.kind===`doubleDoor`){let e=r+a/2,t=a/2;return`${o}
      <path d="M${r} 0 v${s*t} A${t} ${t} 0 0 ${c} ${e} 0" class="door-swing"/>
      <path d="M${i} 0 v${s*t} A${t} ${t} 0 0 ${l} ${e} 0" class="door-swing"/>
      <path d="M${r} 0 L${r} ${s*t}" class="door-leaf"/>
      <path d="M${i} 0 L${i} ${s*t}" class="door-leaf"/>`}return n.hinge===`end`?`${o}
      <path d="M${i} 0 v${s*a} A${a} ${a} 0 0 ${l} ${r} 0" class="door-swing"/>
      <path d="M${i} 0 L${i} ${s*a}" class="door-leaf"/>`:`${o}
    <path d="M${r} 0 v${s*a} A${a} ${a} 0 0 ${c} ${i} 0" class="door-swing"/>
    <path d="M${r} 0 L${r} ${s*a}" class="door-leaf"/>`}var xe={glass:`玻璃 · 通透分片`,wood:`实木 · 扶手竖栏`,marble:`大理石栏杆`,steel:`钢制 · 简约竖杆`},Se=e=>e===`brick`?`marble`:e,z=e=>e===`brick`||typeof e==`string`&&Object.hasOwn(xe,e),Ce={living:`glass`,stair:`wood`},B=(e,t)=>Se(e??Ce[t]),we={bays:[4200,4200,5200,4200,4200],depth:11800,heights:[3600,3300,3300],entryRise:450,eave:650,crownRise:850,site:M},Te=[`一层`,`二层`,`三层`],Ee=[`left`,`right`],De={left:`左户`,right:`右户`},Oe=2200,ke=e=>e.bays.reduce((e,t)=>e+t,0),Ae=[`entry`,`hall-door`,`stair-door`,`room-door`,`terrace-door`,...ge],je=()=>({partitions:[],removedWalls:[]}),Me=()=>({project:`duplex-villa`,schema:2,floors:[je(),je(),je()]}),Ne=()=>({...Me(),blank:!0});function Pe(e){return!!e&&typeof e==`object`&&!Array.isArray(e)}function Fe(e,t,n){return typeof e==`number`&&Number.isSafeInteger(e)&&e>=t&&e<=n}function Ie(e){if(!Pe(e))throw Error(`尺寸文件不是有效对象。`);let{bays:t,depth:n,heights:r,entryRise:i,eave:a,crownRise:o}=e;if(!Array.isArray(t)||t.length!==5||!t.every(e=>Fe(e,3300,6800))||t[0]!==t[4]||t[1]!==t[3])throw Error(`开间须为左右对称的五个整数尺寸，每开间在 3300–6800 之间。`);if(!Fe(n,1e4,17e3))throw Error(`进深须在 10000–17000 之间，预留楼梯和交通空间。`);if(!Array.isArray(r)||r.length!==3||!r.every(e=>Fe(e,2800,4200))||!Fe(i,0,1200)||!Fe(a,250,1200)||!Fe(o,350,1500))throw Error(`请检查层高（2800–4200）、首层抬高（0–1200）、出檐（250–1200）和官帽抬高（350–1500）。`);return{bays:[...t],depth:n,heights:[...r],entryRise:i,eave:a,crownRise:o,site:N(e.site)}}function Le(e){return Pe(e)&&Fe(e.x,-11e3,11e3)&&Fe(e.z,0,11800)}function Re(e){return Pe(e)&&Le(e.a)&&Le(e.b)&&(e.a.x===e.b.x||e.a.z===e.b.z)&&at(e.a,e.b)>=150}var ze=[`partition`,`bearing`,`virtual`],Be=/^[a-z0-9][a-z0-9_/-]{0,95}$/i,Ve=e=>typeof e==`string`&&Be.test(e),He=e=>typeof e==`string`&&e.trim().length>0&&e.length<=80,Ue=e=>Pe(e)&&Fe(e.x0,-11e3,11e3)&&Fe(e.x1,e.x0+100,11e3)&&Fe(e.z0,0,11800)&&Fe(e.z1,e.z0+100,11800),We=(e,t)=>e===void 0||t(e),Ge=e=>Array.isArray(e)&&e.length>=4&&e.length<=240&&e.every(Le)&&e.every((t,n)=>{let r=e[(n+1)%e.length];return t.x===r.x!=(t.z===r.z)});function Ke(e,t,n,r){return Array.isArray(e)&&e.length<=r&&e.every(t)&&new Set(e.map(n)).size===e.length}function qe(e){return Pe(e)&&Ve(e.id)&&He(e.label)&&Ae.includes(String(e.kind))&&typeof e.fraction==`number`&&e.fraction>=0&&e.fraction<=1&&Fe(e.width,200,6800)&&Fe(e.height,150,4200)&&Fe(e.bottom,0,3400)&&(e.hinge===void 0||e.hinge===`start`||e.hinge===`end`)&&(e.side===void 0||e.side===`in`||e.side===`out`)}function Je(e){return Pe(e)&&Ve(e.id)&&He(e.label)&&Ue(e.rect)&&[`left`,`right`,`shared`].includes(String(e.unit))&&(e.kind===void 0||Ve(e.kind))&&(e.bedroom===void 0||typeof e.bedroom==`boolean`)&&(e.terrace===void 0||typeof e.terrace==`boolean`)&&We(e.outline,Ge)&&We(e.railing,z)}function Ye(e){return Pe(e)&&Ve(e.id)&&ne.some(t=>t===e.kind)&&Fe(e.x,-11e3,11e3)&&Fe(e.z,0,11800)&&Fe(e.w,80,1e4)&&Fe(e.d,60,1e4)&&(e.rotation===void 0||typeof e.rotation==`number`&&Math.abs(e.rotation)<=2*Math.PI)&&(e.label===void 0||He(e.label))&&(e.mountHeight===void 0||Fe(e.mountHeight,0,4e3))&&(e.showerDoorSide===void 0||[`front`,`left`,`right`].includes(String(e.showerDoorSide)))&&(e.showerShape===void 0||[`inline`,`corner`,`quadrant`,`open`].includes(String(e.showerShape)))&&(e.showerOpening===void 0||Fe(e.showerOpening,100,2e3))}function Xe(e){return Pe(e)&&Object.entries(e).every(([e,t])=>(e===`left`||e===`right`)&&Pe(t)&&(t.model===`double`||t.model===`triple`)&&We(t.railing,z))}function Ze(e){return Pe(e)&&Ve(e.id)&&typeof e.text==`string`&&e.text.trim().length>0&&e.text.length<=1e3}function Qe(e){return Pe(e)&&Ve(e.wallId)&&Ke(e.items,qe,e=>e.id,80)}function $e(e){if(!Pe(e)||e.project!==`duplex-villa`)throw Error(`请选择双排别墅专用的户型文件。`);if(e.schema===1)throw Error(`此文件是前后两栋的旧占位稿，不能用于当前三层联建住宅。`);if(e.schema!==2||!Array.isArray(e.floors)||e.floors.length!==3)throw Error(`户型文件必须包含一、二、三层。`);if(e.blank!==void 0&&typeof e.blank!=`boolean`)throw Error(`户型底图标识无效。`);let t=e.floors.map(e=>{if(!Pe(e)||!Array.isArray(e.partitions)||e.partitions.length>250||!e.partitions.every(e=>Re(e)&&(e.id===void 0||Ve(e.id))&&(e.role===void 0||ze.includes(e.role))&&(e.thickness===void 0||Fe(e.thickness,60,600)))||!Array.isArray(e.removedWalls)||!e.removedWalls.every(Ve))throw Error(`户型文件含无效的隔墙数据。`);if(e.openings!==void 0&&!Ke(e.openings,Qe,e=>e.wallId,300)||e.rooms!==void 0&&!Ke(e.rooms,Je,e=>e.id,160)||e.furniture!==void 0&&!Ke(e.furniture,Ye,e=>e.id,180)||e.stairs!==void 0&&!Xe(e.stairs)||e.notes!==void 0&&!Ke(e.notes,Ze,e=>e.id,80))throw Error(`户型文件含无效的门窗、房间、家具或楼梯数据。`);return structuredClone(e)});return{project:`duplex-villa`,schema:2,...e.blank?{blank:!0}:{},floors:t}}var et=[-11e3,-6800,-2600,2600,6800,11e3];function tt(e){let t=[-ke(e)/2];for(let n of e.bays)t.push(t.at(-1)+n);return t}function nt(e,t,n){let r=t.findIndex((t,n)=>n>0&&e<=t),i=r<0?t.length-1:r;return n[i-1]+(n[i]-n[i-1])*(e-t[i-1])/(t[i]-t[i-1])}function rt(e,t){return{x:Math.round(nt(e.x,tt(t),et)),z:Math.round(e.z*11800/t.depth)}}function it(e){let t=tt(e);return n=>({x:Math.round(nt(n.x,et,t)),z:Math.round(n.z*e.depth/we.depth)})}var at=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z);function ot(e,t){let n=t/at(e.a,e.b);return{x:e.a.x+(e.b.x-e.a.x)*n,z:e.a.z+(e.b.z-e.a.z)*n}}var st=(e,t,n=`room-door`,r=900,i=2150)=>({along:e,kind:n,label:t,width:r,height:i,bottom:0}),ct=(e,t=2050,n=850)=>({along:e,kind:`window`,label:`窗`,width:t,bottom:n,height:1550});function lt(e,t){let n=Ie(e),r=$e(t),i=it(n),a=ke(n),o=(e,t,n,r)=>{let a=i({x:e,z:n}),o=i({x:t,z:r});return{x0:Math.min(a.x,o.x),x1:Math.max(a.x,o.x),z0:a.z,z1:o.z}},s=Ee.map(e=>{let t=e===`left`?-1:1,n=o(t*4150,t*6580,4150,7750);if(n.x1-n.x0<2130)throw Error(`${De[e]}楼梯间宽度不足。`);return{unit:e,rect:n}}),c=n.entryRise;return{dimensions:n,width:a,floors:n.heights.map((e,t)=>{let l=[],u=[],d=(e,t,n,a,o,s,c=!1,u,d=!1)=>{let f=i({x:t,z:n}),p=i({x:a,z:o}),m=t===a,h=s.map(({along:e,...r})=>{let a=i({x:m?t:e,z:m?e:n});return{...r,at:at(f,a)}}).sort((e,t)=>e.at-t.at),g=c||e===`party`||/-(hall|stair-(front|inner|outer|back))$/.test(e);(!r.blank||g)&&l.push({id:e,a:f,b:p,openings:h.map((t,n)=>({...t,id:`${e}/${n}`})),exterior:c,unit:u,editable:d||!g,fixed:g})},f=t===2?Oe:0;if(t===0)d(`front`,-11e3,0,11e3,0,[ct(-8900),st(-4700,`左户正门`,`entry`,1550,2600),st(0,`堂屋正门`,`entry`,2300,2700),st(4700,`右户正门`,`entry`,1550,2600),ct(8900)],!0);else{let e=t===1?11e3:6800;d(`front`,-e,0,e,0,[...t===1?[ct(-8900)]:[],ct(-4700,2180,670),ct(-1200,1550,670),ct(1200,1550,670),ct(4700,2180,670),...t===1?[ct(8900)]:[]],!0),d(`party`,0,0,0,11800,[])}d(`rear`,11e3,11800,-11e3,11800,[-8900,-4700,-1200,1200,4700,8900].map(e=>ct(e,1460)),!0),t===0&&u.push({id:`shared-hall`,label:`共用堂屋`,unit:`shared`,rect:o(-2600,2600,350,11450)});for(let e of Ee){let n=e===`left`?-1:1,r=(t,r,i,a,o,s=[],c=!1,l=!1)=>d(`${e}-${t}`,n*r,i,n*a,o,r===a?s:s.map(e=>({...e,along:n*e.along})),l,e,c),i=(t,r,i,a,s,c=!1,l=!1)=>u.push({id:`${e}-room-${u.length}`,label:t,unit:e,bedroom:c,terrace:l,rect:o(n*r,n*i,a,s)});r(`side`,11e3,f,11e3,11800,[ct(t===2?3440:2160,1200),ct(9850,1400)],!1,!0),t===2&&(r(`return`,6800,0,6800,Oe,[],!1,!0),r(`terrace`,6800,Oe,11e3,Oe,[st(8890,`露台门`,`terrace-door`,1800,2250)],!1,!0),i(`独立露台`,6950,10900,120,2e3,!1,!0)),t===0?(r(`hall`,2600,0,2600,11800,[st(1880,`堂屋侧门（可关闭）`,`hall-door`,1e3)]),r(`living`,6800,0,6800,3890,[st(2390,`客厅`,`room-door`,1400)]),r(`elder`,2600,8050,6800,8050,[st(3560,`老人房`)]),r(`rear-split`,6800,7750,6800,11800),r(`kitchen`,6800,8050,11e3,8050,[st(9360,`厨房`,`room-door`,980)]),i(`入户门厅`,2700,6500,200,3900),i(`客厅`,7e3,10800,220,3890),i(`餐区`,8670,10800,4550,7900),i(`厨房`,7010,10800,8250,11650),i(`老人房`,2790,6600,8250,11650,!0)):(r(`rear-bedroom`,6800,8050,11e3,8050,[st(9260,t===1?`次卧`:`客房`)]),r(`rear-split`,6800,8050,6800,11800),t===1?(r(`master-side`,6800,0,6800,2990,[st(2110,`主卧`)]),r(`master-depth`,6800,2990,11e3,2990),i(`主卧`,6990,10800,220,2820,!0),i(`家庭起居`,160,6600,250,3900)):(r(`study`,6800,2200,6800,2990,[],!0),i(`书房／休闲`,160,6600,250,3900)),i(t===1?`次卧`:`客房`,7050,10750,8270,11650,!0)),t===0&&r(`stair-front`,4150,4150,6580,4150,[st(4840,`独立楼梯门`,`stair-door`)]),r(`stair-outer`,6580,4150,6580,7750),t<2&&(r(`stair-inner`,4150,4150,4150,7750),r(`stair-back`,4150,7750,6580,7750)),r(`bath-front`,6800,4250,8660,4250),r(`bath-outer`,8660,4250,8660,6470,[st(5420,`公卫`,`room-door`,820)]),r(`bath-back`,6800,6470,8660,6470),r(`bath-inner`,6800,4250,6800,6470),i(`公卫`,6910,8550,4360,6360)}let p=r.floors[t];if(p.removedWalls.some(e=>!l.some(t=>t.id===e&&t.editable)))throw Error(`户型稿尝试移除固定墙体。`);let m=l.filter(e=>!p.removedWalls.includes(e.id)),h=new Map(p.openings?.map(e=>[e.wallId,e.items])),g=n=>{let r=at(n.a,n.b),i=h.get(n.id);if(i){if(n.id===`party`&&i.length)throw Error(`二、三层分户墙不设门窗。`);if(n.openings.some(e=>[`stair-door`,`hall-door`].includes(e.kind)&&!i.some(t=>t.id===e.id&&t.kind===e.kind)))throw Error(`请保留堂屋侧门及各户楼梯入口。`);n.openings=i.map(({fraction:e,...t})=>({...t,at:Math.round(e*r)})).sort((e,t)=>e.at-t.at),h.delete(n.id)}if(n.openings.some((t,n,i)=>t.at-t.width/2<80||t.at+t.width/2>r-80||t.bottom+t.height>e-150||n>0&&t.at-t.width/2<i[n-1].at+i[n-1].width/2+50))throw Error(`第 ${t+1} 层的门窗超出墙段、净高或与其他门窗重叠。`)};m.forEach(g);let _=s.map(({rect:e})=>({x0:e.x0-60,x1:e.x1+60,z0:e.z0-(t>0?850:60),z1:e.z1+60}));for(let[e,r]of p.partitions.entries()){let o=i(r.a),s=i(r.b),c={x:(o.x+s.x)/2,z:(o.z+s.z)/2},l=r.role!==`virtual`&&m.some(e=>e.openings.some(t=>{let n=ot(e,t.at);return pt({a:o,b:s},{x0:n.x-(e.a.x===e.b.x?140:t.width/2),x1:n.x+(e.a.x===e.b.x?140:t.width/2),z0:n.z-(e.a.z===e.b.z?140:t.width/2),z1:n.z+(e.a.z===e.b.z?140:t.width/2)})})),u=a/2,d=i({x:6800,z:Oe});if(Math.abs(c.x)>=u||c.z<=0||c.z>=n.depth||t===2&&[o,s].some(e=>Math.abs(e.x)>d.x&&e.z<d.z)||r.role!==`virtual`&&_.some(e=>pt({a:o,b:s},e))||l||m.some(e=>e.role===`virtual`==(r.role===`virtual`)&&mt({a:o,b:s},e)))throw Error(`第 ${t+1} 层隔墙与外墙、露台、门窗或楼梯冲突。`);let f=r.id??`added-${e}`;if(m.some(e=>e.id===f))throw Error(`隔墙编号重复。`);let p={...r,id:f,a:o,b:s,exterior:!1,openings:[],editable:!0};g(p),m.push(p)}if(h.size)throw Error(`户型稿有找不到宿主墙的门窗。`);let v=t<2?s.map(t=>{let n=Math.ceil(e/180/2)*2;if((t.rect.z1-t.rect.z0-1130)/(n/2-1)<235)throw Error(`${De[t.unit]}楼梯进深不足，请调整层高或进深。`);let r=p.stairs?.[t.unit];return{...t,rise:e,steps:n,model:`double`,...r}}):[],y=p.rooms?.map(e=>({...e,rect:o(e.rect.x0,e.rect.x1,e.rect.z0,e.rect.z1),...e.outline?{outline:e.outline.map(i)}:{}}))??(r.blank?u.filter(e=>e.unit===`shared`||e.terrace):u);if(y.some(e=>e.kind===`void`&&(t!==1||_.some(t=>dt(e.rect,t))||m.some(t=>t.role!==`virtual`&&pt(t,e.rect)))))throw Error(`挑空只能放在二层，范围内须避开实体墙和楼梯洞口。`);let b=(p.furniture??[]).map(e=>({...e,...i(e)}));if(m.flatMap(e=>e.openings.map(e=>e.id)).length!==new Set(m.flatMap(e=>e.openings.map(e=>e.id))).size)throw Error(`门窗编号重复。`);if(b.some(e=>e.x<=-a/2||e.x>=a/2||e.z<=0||e.z>=n.depth))throw Error(`家具中心必须位于本层建筑轮廓内。`);let x={base:c,height:e,walls:m,rooms:y,furniture:b,stairs:v,stairVoids:t>0?s:[]};return c+=e,x})}}function ut(e){return e.role===`virtual`?0:e.thickness??(e.exterior||e.role===`bearing`?240:120)}function dt(e,t){return e.x0<t.x1&&t.x0<e.x1&&e.z0<t.z1&&t.z0<e.z1}var ft=e=>e.kind===`roundTable`||e.kind===`fp-roundtable`;function pt({a:e,b:t},n){return Math.max(e.x,t.x)>n.x0&&Math.min(e.x,t.x)<n.x1&&Math.max(e.z,t.z)>n.z0&&Math.min(e.z,t.z)<n.z1}function mt(e,t){return e.a.x===e.b.x&&e.a.x===t.a.x&&t.a.x===t.b.x?Math.min(Math.max(e.a.z,e.b.z),Math.max(t.a.z,t.b.z))>Math.max(Math.min(e.a.z,e.b.z),Math.min(t.a.z,t.b.z)):e.a.z===e.b.z&&e.a.z===t.a.z&&t.a.z===t.b.z&&Math.min(Math.max(e.a.x,e.b.x),Math.max(t.a.x,t.b.x))>Math.max(Math.min(e.a.x,e.b.x),Math.min(t.a.x,t.b.x))}var ht={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},gt={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},_t=1e3,vt=1001,yt=1002,bt=1003,xt=1004,St=1005,Ct=1006,wt=1007,Tt=1008,Et=1009,Dt=1010,Ot=1011,kt=1012,At=1013,jt=1014,Mt=1015,Nt=1016,Pt=1017,Ft=1018,It=1020,Lt=35902,Rt=35899,zt=1021,Bt=1022,Vt=1023,Ht=1026,Ut=1027,Wt=1028,Gt=1029,Kt=1030,qt=1031,Jt=1033,Yt=33776,Xt=33777,Zt=33778,Qt=33779,$t=35840,en=35841,tn=35842,nn=35843,rn=36196,an=37492,on=37496,sn=37488,cn=37489,ln=37490,un=37491,dn=37808,fn=37809,pn=37810,mn=37811,hn=37812,gn=37813,_n=37814,vn=37815,yn=37816,bn=37817,xn=37818,Sn=37819,Cn=37820,wn=37821,Tn=36492,En=36494,Dn=36495,On=36283,kn=36284,An=36285,jn=36286,Mn=2300,Nn=2301,Pn=2302,Fn=2303,In=2400,Ln=2401,Rn=2402,zn=3200,Bn=`srgb`,Vn=`srgb-linear`,Hn=`linear`,Un=`srgb`,Wn=7680,Gn=35044,Kn=2e3;function qn(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Jn(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Yn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Xn(){let e=Yn(`canvas`);return e.style.display=`block`,e}var Zn={};function Qn(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function $n(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function V(...e){e=$n(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function H(...e){e=$n(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function er(...e){let t=e.join(` `);t in Zn||(Zn[t]=!0,V(...e))}function tr(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var nr={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},rr=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},ir=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ar=1234567,or=Math.PI/180,sr=180/Math.PI;function cr(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(ir[e&255]+ir[e>>8&255]+ir[e>>16&255]+ir[e>>24&255]+`-`+ir[t&255]+ir[t>>8&255]+`-`+ir[t>>16&15|64]+ir[t>>24&255]+`-`+ir[n&63|128]+ir[n>>8&255]+`-`+ir[n>>16&255]+ir[n>>24&255]+ir[r&255]+ir[r>>8&255]+ir[r>>16&255]+ir[r>>24&255]).toLowerCase()}function U(e,t,n){return Math.max(t,Math.min(n,e))}function lr(e,t){return(e%t+t)%t}function ur(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function dr(e,t,n){return e===t?0:(n-e)/(t-e)}function fr(e,t,n){return(1-n)*e+n*t}function pr(e,t,n,r){return fr(e,t,1-Math.exp(-n*r))}function mr(e,t=1){return t-Math.abs(lr(e,t*2)-t)}function hr(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function gr(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function _r(e,t){return e+Math.floor(Math.random()*(t-e+1))}function vr(e,t){return e+Math.random()*(t-e)}function yr(e){return e*(.5-Math.random())}function br(e){e!==void 0&&(ar=e);let t=ar+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function xr(e){return e*or}function Sr(e){return e*sr}function Cr(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function wr(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Tr(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Er(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:V(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Dr(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}function Or(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}var kr={DEG2RAD:or,RAD2DEG:sr,generateUUID:cr,clamp:U,euclideanModulo:lr,mapLinear:ur,inverseLerp:dr,lerp:fr,damp:pr,pingpong:mr,smoothstep:hr,smootherstep:gr,randInt:_r,randFloat:vr,randFloatSpread:yr,seededRandom:br,degToRad:xr,radToDeg:Sr,isPowerOfTwo:Cr,ceilPowerOfTwo:wr,floorPowerOfTwo:Tr,setQuaternionFromProperEuler:Er,normalize:Or,denormalize:Dr},W=class e{static{e.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(U(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ar=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:V(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(U(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class e{static{e.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Mr.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Mr.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this.z=U(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this.z=U(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return jr.copy(this).projectOnVector(e),this.sub(jr)}reflect(e){return this.sub(jr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(U(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},jr=new G,Mr=new Ar,K=class e{static{e.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return er(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Nr.makeScale(e,t)),this}rotate(e){return er(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Nr.makeRotation(-e)),this}translate(e,t){return er(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Nr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Nr=new K,Pr=new K().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Fr=new K().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ir(){let e={enabled:!0,workingColorSpace:Vn,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Rr(e.r),e.g=Rr(e.g),e.b=Rr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=zr(e.r),e.g=zr(e.g),e.b=zr(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Hn:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return er(`ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return er(`ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Vn]:{primaries:t,whitePoint:r,transfer:Hn,toXYZ:Pr,fromXYZ:Fr,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Bn},outputColorSpaceConfig:{drawingBufferColorSpace:Bn}},[Bn]:{primaries:t,whitePoint:r,transfer:Un,toXYZ:Pr,fromXYZ:Fr,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Bn}}}),e}var Lr=Ir();function Rr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function zr(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Br,Vr=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Br===void 0&&(Br=Yn(`canvas`)),Br.width=e.width,Br.height=e.height;let t=Br.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Br}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Yn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Rr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Rr(t[e]/255)*255):t[e]=Rr(t[e]);return{data:t,width:e.width,height:e.height}}return V(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Hr=0,Ur=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Hr++}),this.uuid=cr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Wr(r[t].image)):e.push(Wr(r[t]))}else e=Wr(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Wr(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Vr.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(V(`Texture: Unable to serialize Texture.`),{})}var Gr=0,Kr=new G,qr=class e extends rr{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=vt,i=vt,a=Ct,o=Tt,s=Vt,c=Et,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Gr++}),this.uuid=cr(),this.name=``,this.source=new Ur(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new W(0,0),this.repeat=new W(1,1),this.center=new W(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new K,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Kr).x}get height(){return this.source.getSize(Kr).y}get depth(){return this.source.getSize(Kr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){V(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?V(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _t:e.x-=Math.floor(e.x);break;case vt:e.x=e.x<0?0:1;break;case yt:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case _t:e.y-=Math.floor(e.y);break;case vt:e.y=e.y<0?0:1;break;case yt:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};qr.DEFAULT_IMAGE=null,qr.DEFAULT_MAPPING=300,qr.DEFAULT_ANISOTROPY=1;var Jr=class e{static{e.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this.z=U(this.z,e.z,t.z),this.w=U(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this.z=U(this.z,e,t),this.w=U(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Yr=class extends rr{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ct,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Jr(0,0,e,t),this.scissorTest=!1,this.viewport=new Jr(0,0,e,t),this.textures=[];let r=new qr({width:e,height:t,depth:n.depth}),i=n.count;for(let e=0;e<i;e++)this.textures[e]=r.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Ct,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Ur(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Xr=class extends Yr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Zr=class extends qr{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=bt,this.minFilter=bt,this.wrapR=vt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Qr=class extends qr{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=bt,this.minFilter=bt,this.wrapR=vt,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},$r=class e{static{e.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ei.setFromMatrixColumn(e,0).length(),i=1/ei.setFromMatrixColumn(e,1).length(),a=1/ei.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ni,e,ri)}lookAt(e,t,n){let r=this.elements;return oi.subVectors(e,t),oi.lengthSq()===0&&(oi.z=1),oi.normalize(),ii.crossVectors(n,oi),ii.lengthSq()===0&&(Math.abs(n.z)===1?oi.x+=1e-4:oi.z+=1e-4,oi.normalize(),ii.crossVectors(n,oi)),ii.normalize(),ai.crossVectors(oi,ii),r[0]=ii.x,r[4]=ai.x,r[8]=oi.x,r[1]=ii.y,r[5]=ai.y,r[9]=oi.y,r[2]=ii.z,r[6]=ai.z,r[10]=oi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ei.set(r[0],r[1],r[2]).length(),o=ei.set(r[4],r[5],r[6]).length(),s=ei.set(r[8],r[9],r[10]).length();i<0&&(a=-a),ti.copy(this);let c=1/a,l=1/o,u=1/s;return ti.elements[0]*=c,ti.elements[1]*=c,ti.elements[2]*=c,ti.elements[4]*=l,ti.elements[5]*=l,ti.elements[6]*=l,ti.elements[8]*=u,ti.elements[9]*=u,ti.elements[10]*=u,t.setFromRotationMatrix(ti),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Kn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Kn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ei=new G,ti=new $r,ni=new G(0,0,0),ri=new G(1,1,1),ii=new G,ai=new G,oi=new G,si=new $r,ci=new Ar,li=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(U(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-U(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(U(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-U(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(U(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-U(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:V(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return si.makeRotationFromQuaternion(e),this.setFromRotationMatrix(si,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ci.setFromEuler(this),this.setFromQuaternion(ci,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};li.DEFAULT_ORDER=`XYZ`;var ui=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},di=0,fi=new G,pi=new Ar,mi=new $r,hi=new G,gi=new G,_i=new G,vi=new Ar,yi=new G(1,0,0),bi=new G(0,1,0),xi=new G(0,0,1),Si={type:`added`},Ci={type:`removed`},wi={type:`childadded`,child:null},Ti={type:`childremoved`,child:null},Ei=class e extends rr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:di++}),this.uuid=cr(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new G,n=new li,r=new Ar,i=new G(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new $r},normalMatrix:{value:new K}}),this.matrix=new $r,this.matrixWorld=new $r,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ui,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pi.setFromAxisAngle(e,t),this.quaternion.multiply(pi),this}rotateOnWorldAxis(e,t){return pi.setFromAxisAngle(e,t),this.quaternion.premultiply(pi),this}rotateX(e){return this.rotateOnAxis(yi,e)}rotateY(e){return this.rotateOnAxis(bi,e)}rotateZ(e){return this.rotateOnAxis(xi,e)}translateOnAxis(e,t){return fi.copy(e).applyQuaternion(this.quaternion),this.position.add(fi.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(yi,e)}translateY(e){return this.translateOnAxis(bi,e)}translateZ(e){return this.translateOnAxis(xi,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(mi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?hi.copy(e):hi.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),gi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?mi.lookAt(gi,hi,this.up):mi.lookAt(hi,gi,this.up),this.quaternion.setFromRotationMatrix(mi),r&&(mi.extractRotation(r.matrixWorld),pi.setFromRotationMatrix(mi),this.quaternion.premultiply(pi.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(H(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Si),wi.child=e,this.dispatchEvent(wi),wi.child=null):H(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ci),Ti.child=e,this.dispatchEvent(Ti),Ti.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),mi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),mi.multiply(e.parent.matrixWorld)),e.applyMatrix4(mi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Si),wi.child=e,this.dispatchEvent(wi),wi.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gi,e,_i),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gi,vi,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Ei.DEFAULT_UP=new G(0,1,0),Ei.DEFAULT_MATRIX_AUTO_UPDATE=!0,Ei.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Di=class extends Ei{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Oi={type:`move`},ki=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Di,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Di,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Di,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Oi)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Di;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Ai={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ji={h:0,s:0,l:0},Mi={h:0,s:0,l:0};function Ni(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var q=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Bn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Lr.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Lr.workingColorSpace){return this.r=e,this.g=t,this.b=n,Lr.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Lr.workingColorSpace){if(e=lr(e,1),t=U(t,0,1),n=U(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Ni(i,r,e+1/3),this.g=Ni(i,r,e),this.b=Ni(i,r,e-1/3)}return Lr.colorSpaceToWorking(this,r),this}setStyle(e,t=Bn){function n(t){t!==void 0&&parseFloat(t)<1&&V(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:V(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);V(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Bn){let n=Ai[e.toLowerCase()];return n===void 0?V(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Rr(e.r),this.g=Rr(e.g),this.b=Rr(e.b),this}copyLinearToSRGB(e){return this.r=zr(e.r),this.g=zr(e.g),this.b=zr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Bn){return Lr.workingToColorSpace(Pi.copy(this),e),Math.round(U(Pi.r*255,0,255))*65536+Math.round(U(Pi.g*255,0,255))*256+Math.round(U(Pi.b*255,0,255))}getHexString(e=Bn){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Lr.workingColorSpace){Lr.workingToColorSpace(Pi.copy(this),t);let n=Pi.r,r=Pi.g,i=Pi.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Lr.workingColorSpace){return Lr.workingToColorSpace(Pi.copy(this),t),e.r=Pi.r,e.g=Pi.g,e.b=Pi.b,e}getStyle(e=Bn){Lr.workingToColorSpace(Pi.copy(this),e);let t=Pi.r,n=Pi.g,r=Pi.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ji),this.setHSL(ji.h+e,ji.s+t,ji.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ji),e.getHSL(Mi);let n=fr(ji.h,Mi.h,t),r=fr(ji.s,Mi.s,t),i=fr(ji.l,Mi.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Pi=new q;q.NAMES=Ai;var Fi=class extends Ei{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new li,this.environmentIntensity=1,this.environmentRotation=new li,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ii=new G,Li=new G,Ri=new G,zi=new G,Bi=new G,Vi=new G,Hi=new G,Ui=new G,Wi=new G,Gi=new G,Ki=new Jr,qi=new Jr,Ji=new Jr,Yi=class e{constructor(e=new G,t=new G,n=new G){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Ii.subVectors(e,t),r.cross(Ii);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Ii.subVectors(r,t),Li.subVectors(n,t),Ri.subVectors(e,t);let a=Ii.dot(Ii),o=Ii.dot(Li),s=Ii.dot(Ri),c=Li.dot(Li),l=Li.dot(Ri),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,zi)!==null&&zi.x>=0&&zi.y>=0&&zi.x+zi.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,zi)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,zi.x),s.addScaledVector(a,zi.y),s.addScaledVector(o,zi.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Ki.setScalar(0),qi.setScalar(0),Ji.setScalar(0),Ki.fromBufferAttribute(e,t),qi.fromBufferAttribute(e,n),Ji.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Ki,i.x),a.addScaledVector(qi,i.y),a.addScaledVector(Ji,i.z),a}static isFrontFacing(e,t,n,r){return Ii.subVectors(n,t),Li.subVectors(e,t),Ii.cross(Li).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ii.subVectors(this.c,this.b),Li.subVectors(this.a,this.b),Ii.cross(Li).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Bi.subVectors(r,n),Vi.subVectors(i,n),Ui.subVectors(e,n);let s=Bi.dot(Ui),c=Vi.dot(Ui);if(s<=0&&c<=0)return t.copy(n);Wi.subVectors(e,r);let l=Bi.dot(Wi),u=Vi.dot(Wi);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(Bi,a);Gi.subVectors(e,i);let f=Bi.dot(Gi),p=Vi.dot(Gi);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Vi,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Hi.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Hi,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Bi,a).addScaledVector(Vi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Xi=class{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Qi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Qi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Qi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Qi):Qi.fromBufferAttribute(r,t),Qi.applyMatrix4(e.matrixWorld),this.expandByPoint(Qi);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),$i.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),$i.copy(e.boundingBox)),$i.applyMatrix4(e.matrixWorld),this.union($i)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Qi),Qi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(oa),sa.subVectors(this.max,oa),ea.subVectors(e.a,oa),ta.subVectors(e.b,oa),na.subVectors(e.c,oa),ra.subVectors(ta,ea),ia.subVectors(na,ta),aa.subVectors(ea,na);let t=[0,-ra.z,ra.y,0,-ia.z,ia.y,0,-aa.z,aa.y,ra.z,0,-ra.x,ia.z,0,-ia.x,aa.z,0,-aa.x,-ra.y,ra.x,0,-ia.y,ia.x,0,-aa.y,aa.x,0];return!ua(t,ea,ta,na,sa)||(t=[1,0,0,0,1,0,0,0,1],!ua(t,ea,ta,na,sa))?!1:(ca.crossVectors(ra,ia),t=[ca.x,ca.y,ca.z],ua(t,ea,ta,na,sa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Qi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Qi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Zi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Zi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Zi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Zi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Zi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Zi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Zi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Zi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Zi)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Zi=[new G,new G,new G,new G,new G,new G,new G,new G],Qi=new G,$i=new Xi,ea=new G,ta=new G,na=new G,ra=new G,ia=new G,aa=new G,oa=new G,sa=new G,ca=new G,la=new G;function ua(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){la.fromArray(e,a);let o=i.x*Math.abs(la.x)+i.y*Math.abs(la.y)+i.z*Math.abs(la.z),s=t.dot(la),c=n.dot(la),l=r.dot(la);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var da=new G,fa=new W,pa=0,ma=class extends rr{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:pa++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Gn,this.updateRanges=[],this.gpuType=Mt,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)fa.fromBufferAttribute(this,t),fa.applyMatrix3(e),this.setXY(t,fa.x,fa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)da.fromBufferAttribute(this,t),da.applyMatrix3(e),this.setXYZ(t,da.x,da.y,da.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)da.fromBufferAttribute(this,t),da.applyMatrix4(e),this.setXYZ(t,da.x,da.y,da.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)da.fromBufferAttribute(this,t),da.applyNormalMatrix(e),this.setXYZ(t,da.x,da.y,da.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)da.fromBufferAttribute(this,t),da.transformDirection(e),this.setXYZ(t,da.x,da.y,da.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Dr(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Or(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Dr(t,this.array)),t}setX(e,t){return this.normalized&&(t=Or(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Dr(t,this.array)),t}setY(e,t){return this.normalized&&(t=Or(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Dr(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Or(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Dr(t,this.array)),t}setW(e,t){return this.normalized&&(t=Or(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Or(t,this.array),n=Or(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=Or(t,this.array),n=Or(n,this.array),r=Or(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=Or(t,this.array),n=Or(n,this.array),r=Or(r,this.array),i=Or(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}},ha=class extends ma{constructor(e,t,n){super(new Uint16Array(e),t,n)}},ga=class extends ma{constructor(e,t,n){super(new Uint32Array(e),t,n)}},J=class extends ma{constructor(e,t,n){super(new Float32Array(e),t,n)}},_a=new Xi,va=new G,ya=new G,ba=class{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?_a.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;va.subVectors(e,this.center);let t=va.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(va,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ya.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(va.copy(e.center).add(ya)),this.expandByPoint(va.copy(e.center).sub(ya))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},xa=0,Sa=new $r,Ca=new Ei,wa=new G,Ta=new Xi,Ea=new Xi,Da=new G,Oa=class e extends rr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xa++}),this.uuid=cr(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(qn(e)?ga:ha)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new K().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Sa.makeRotationFromQuaternion(e),this.applyMatrix4(Sa),this}rotateX(e){return Sa.makeRotationX(e),this.applyMatrix4(Sa),this}rotateY(e){return Sa.makeRotationY(e),this.applyMatrix4(Sa),this}rotateZ(e){return Sa.makeRotationZ(e),this.applyMatrix4(Sa),this}translate(e,t,n){return Sa.makeTranslation(e,t,n),this.applyMatrix4(Sa),this}scale(e,t,n){return Sa.makeScale(e,t,n),this.applyMatrix4(Sa),this}lookAt(e){return Ca.lookAt(e),Ca.updateMatrix(),this.applyMatrix4(Ca.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(wa).negate(),this.translate(wa.x,wa.y,wa.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new J(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&V(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)H(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Ta.setFromBufferAttribute(n),this.morphTargetsRelative?(Da.addVectors(this.boundingBox.min,Ta.min),this.boundingBox.expandByPoint(Da),Da.addVectors(this.boundingBox.max,Ta.max),this.boundingBox.expandByPoint(Da)):(this.boundingBox.expandByPoint(Ta.min),this.boundingBox.expandByPoint(Ta.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&H(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ba);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)H(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new G,1/0);else if(e){let n=this.boundingSphere.center;if(Ta.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Ea.setFromBufferAttribute(n),this.morphTargetsRelative?(Da.addVectors(Ta.min,Ea.min),Ta.expandByPoint(Da),Da.addVectors(Ta.max,Ea.max),Ta.expandByPoint(Da)):(Ta.expandByPoint(Ea.min),Ta.expandByPoint(Ea.max))}Ta.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Da.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Da));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Da.fromBufferAttribute(a,t),o&&(wa.fromBufferAttribute(e,t),Da.add(wa)),r=Math.max(r,n.distanceToSquared(Da))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&H(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){H(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new ma(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new G,s[e]=new G;let c=new G,l=new G,u=new G,d=new W,f=new W,p=new W,m=new G,h=new G;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new G,y=new G,b=new G,x=new G;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new ma(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new G,i=new G,a=new G,o=new G,s=new G,c=new G,l=new G,u=new G;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Da.fromBufferAttribute(e,t),Da.normalize(),e.setXYZ(t,Da.x,Da.y,Da.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new ma(a,r,i)}if(this.index===null)return V(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ka=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=Gn,this.updateRanges=[],this.version=0,this.uuid=cr()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=cr()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=cr()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let t={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return t.usage=this.usage,t}},Aa=new G,ja=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Aa.fromBufferAttribute(this,t),Aa.applyMatrix4(e),this.setXYZ(t,Aa.x,Aa.y,Aa.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Aa.fromBufferAttribute(this,t),Aa.applyNormalMatrix(e),this.setXYZ(t,Aa.x,Aa.y,Aa.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Aa.fromBufferAttribute(this,t),Aa.transformDirection(e),this.setXYZ(t,Aa.x,Aa.y,Aa.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Dr(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Or(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Or(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Or(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Or(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Or(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Dr(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Dr(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Dr(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Dr(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Or(t,this.array),n=Or(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Or(t,this.array),n=Or(n,this.array),r=Or(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=Or(t,this.array),n=Or(n,this.array),r=Or(r,this.array),i=Or(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Qn(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new ma(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Qn(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Ma=new G,Na=new G,Pa=new K,Fa=class{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Ma.subVectors(n,t).cross(Na.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Ma),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Pa.getNormalMatrix(e),r=this.coplanarPoint(Ma).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Ia=0,La=class extends rr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ia++}),this.uuid=cr(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new q(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Wn,this.stencilZFail=Wn,this.stencilZPass=Wn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){V(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?V(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new q().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Fa().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new W().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new W().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Ra=class extends La{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new q(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},za,Ba=new G,Va=new G,Ha=new G,Ua=new W,Wa=new W,Ga=new $r,Ka=new G,qa=new G,Ja=new G,Ya=new W,Xa=new W,Za=new W,Qa=class extends Ei{constructor(e=new Ra){if(super(),this.isSprite=!0,this.type=`Sprite`,za===void 0){za=new Oa;let e=new ka(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);za.setIndex([0,1,2,0,2,3]),za.setAttribute(`position`,new ja(e,3,0,!1)),za.setAttribute(`uv`,new ja(e,2,3,!1))}this.geometry=za,this.material=e,this.center=new W(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&H(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),Va.setFromMatrixScale(this.matrixWorld),Ga.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ha.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Va.multiplyScalar(-Ha.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;$a(Ka.set(-.5,-.5,0),Ha,a,Va,r,i),$a(qa.set(.5,-.5,0),Ha,a,Va,r,i),$a(Ja.set(.5,.5,0),Ha,a,Va,r,i),Ya.set(0,0),Xa.set(1,0),Za.set(1,1);let o=e.ray.intersectTriangle(Ka,qa,Ja,!1,Ba);if(o===null&&($a(qa.set(-.5,.5,0),Ha,a,Va,r,i),Xa.set(0,1),o=e.ray.intersectTriangle(Ka,Ja,qa,!1,Ba),o===null))return;let s=e.ray.origin.distanceTo(Ba);s<e.near||s>e.far||t.push({distance:s,point:Ba.clone(),uv:Yi.getInterpolation(Ba,Ka,qa,Ja,Ya,Xa,Za,new W),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function $a(e,t,n,r,i,a){Ua.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?Wa.copy(Ua):(Wa.x=a*Ua.x-i*Ua.y,Wa.y=i*Ua.x+a*Ua.y),e.copy(t),e.x+=Wa.x,e.y+=Wa.y,e.applyMatrix4(Ga)}var eo=new G,to=new G,no=new G,ro=new G,io=class{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,eo)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=eo.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(eo.copy(this.origin).addScaledVector(this.direction,t),eo.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){to.copy(e).add(t).multiplyScalar(.5),no.copy(t).sub(e).normalize(),ro.copy(this.origin).sub(to);let i=e.distanceTo(t)*.5,a=-this.direction.dot(no),o=ro.dot(this.direction),s=-ro.dot(no),c=ro.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(to).addScaledVector(no,d),f}intersectSphere(e,t){if(e.radius<0)return null;eo.subVectors(e.center,this.origin);let n=eo.dot(this.direction),r=eo.dot(eo)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,eo)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,ee=T-P*D,te=E-F*D,ne=O-P*A,re=k-F*A,L=j-P*N,ie=M-F*N,ae=L*re-ie*ne,oe=ee*ie-te*L,se=ne*te-re*ee;if(r){if(ae<0||oe<0||se<0)return null}else if((ae<0||oe<0||se<0)&&(ae>0||oe>0||se>0))return null;let ce=ae+oe+se;if(ce===0)return null;let le=I*(ae*D+oe*A+se*N);return(ce>0?le<0:le>0)?null:this.at(le/ce,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ao=class extends La{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new q(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},oo=new $r,so=new io,co=new ba,lo=new G,uo=new G,fo=new G,po=new G,mo=new G,ho=new G,go=new G,_o=new G,Y=class extends Ei{constructor(e=new Oa,t=new ao){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){ho.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(mo.fromBufferAttribute(s,e),a?ho.addScaledVector(mo,r):ho.addScaledVector(mo.sub(t),r))}t.add(ho)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),co.copy(n.boundingSphere),co.applyMatrix4(i),so.copy(e.ray).recast(e.near),co.containsPoint(so.origin)===!1&&(so.intersectSphere(co,lo)===null||so.origin.distanceToSquared(lo)>(e.far-e.near)**2)||(oo.copy(i).invert(),so.copy(e.ray).applyMatrix4(oo),(n.boundingBox===null||so.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,so)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=yo(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=yo(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=yo(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=yo(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function vo(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;_o.copy(s),_o.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(_o);return l<n.near||l>n.far?null:{distance:l,point:_o.clone(),object:e}}function yo(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,uo),e.getVertexPosition(c,fo),e.getVertexPosition(l,po);let u=vo(e,t,n,r,uo,fo,po,go);if(u){let e=new G;Yi.getBarycoord(go,uo,fo,po,e),i&&(u.uv=Yi.getInterpolatedAttribute(i,s,c,l,e,new W)),a&&(u.uv1=Yi.getInterpolatedAttribute(a,s,c,l,e,new W)),o&&(u.normal=Yi.getInterpolatedAttribute(o,s,c,l,e,new G),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new G,materialIndex:0};Yi.getNormal(uo,fo,po,t.normal),u.face=t,u.barycoord=e}return u}var bo=class extends qr{constructor(e=null,t=1,n=1,r,i,a,o,s,c=bt,l=bt,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},xo=new ba,So=new W(.5,.5),Co=new G,wo=class{constructor(e=new Fa,t=new Fa,n=new Fa,r=new Fa,i=new Fa,a=new Fa){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Kn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),xo.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),xo.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(xo)}intersectsSprite(e){return xo.center.set(0,0,0),xo.radius=.7071067811865476+So.distanceTo(e.center),xo.applyMatrix4(e.matrixWorld),this.intersectsSphere(xo)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Co.x=r.normal.x>0?e.max.x:e.min.x,Co.y=r.normal.y>0?e.max.y:e.min.y,Co.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Co)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},To=class extends La{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new q(16777215),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Eo=new G,Do=new G,Oo=new $r,ko=new io,Ao=new ba,jo=new G,Mo=new G,No=class extends Ei{constructor(e=new Oa,t=new To){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Eo.fromBufferAttribute(t,e-1),Do.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Eo.distanceTo(Do);e.setAttribute(`lineDistance`,new J(n,1))}else V(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ao.copy(n.boundingSphere),Ao.applyMatrix4(r),Ao.radius+=i,e.ray.intersectsSphere(Ao)===!1)return;Oo.copy(r).invert(),ko.copy(e.ray).applyMatrix4(Oo);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=Po(this,e,ko,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=Po(this,e,ko,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=Po(this,e,ko,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=Po(this,e,ko,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Po(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(Eo.fromBufferAttribute(s,i),Do.fromBufferAttribute(s,a),n.distanceSqToSegment(Eo,Do,jo,Mo)>r)return;jo.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(jo);if(!(c<t.near||c>t.far))return{distance:c,point:Mo.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Fo=new G,Io=new G,Lo=class extends No{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Fo.fromBufferAttribute(t,e),Io.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Fo.distanceTo(Io);e.setAttribute(`lineDistance`,new J(n,1))}else V(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Ro=class extends qr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},zo=class extends qr{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Bo=class extends qr{constructor(e,t,n=jt,r,i,a,o=bt,s=bt,c,l=Ht,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ur(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Vo=class extends Bo{constructor(e,t=jt,n=301,r,i,a=bt,o=bt,s,c=Ht){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ho=class extends qr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Uo=class e extends Oa{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new J(c,3)),this.setAttribute(`normal`,new J(l,3)),this.setAttribute(`uv`,new J(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new G;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Wo=class e extends Oa{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new G,l=new W;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new J(a,3)),this.setAttribute(`normal`,new J(o,3)),this.setAttribute(`uv`,new J(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Go=class e extends Oa{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new J(u,3)),this.setAttribute(`normal`,new J(d,3)),this.setAttribute(`uv`,new J(f,2));function _(){let a=new G,_=new G,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new W,m=new G,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ko=class e extends Oa{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new J(i,3)),this.setAttribute(`normal`,new J(i.slice(),3)),this.setAttribute(`uv`,new J(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new G,r=new G,i=new G;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new G;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new G;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new G,t=new G,n=new G,r=new G,o=new W,s=new W,c=new W;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},qo=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){V(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new W:new G);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new G,r=[],i=[],a=[],o=new G,s=new $r;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new G)}i[0]=new G,a[0]=new G;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(U(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(U(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Jo=class extends qo{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new W){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Yo=class extends Jo{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Xo(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Zo=new G,Qo=new G,$o=new Xo,es=new Xo,ts=new Xo,ns=class extends qo{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new G){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(Qo.subVectors(r[0],r[1]).add(r[0]),c=Qo);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Zo.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Zo),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),$o.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),es.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),ts.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&($o.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),es.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),ts.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set($o.calc(s),es.calc(s),ts.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new G().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function rs(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function is(e,t){let n=1-e;return n*n*t}function as(e,t){return 2*(1-e)*e*t}function os(e,t){return e*e*t}function ss(e,t,n,r){return is(e,t)+as(e,n)+os(e,r)}function cs(e,t){let n=1-e;return n*n*n*t}function ls(e,t){let n=1-e;return 3*n*n*e*t}function us(e,t){return 3*(1-e)*e*e*t}function ds(e,t){return e*e*e*t}function fs(e,t,n,r,i){return cs(e,t)+ls(e,n)+us(e,r)+ds(e,i)}var ps=class extends qo{constructor(e=new W,t=new W,n=new W,r=new W){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(fs(e,r.x,i.x,a.x,o.x),fs(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ms=class extends qo{constructor(e=new G,t=new G,n=new G,r=new G){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(fs(e,r.x,i.x,a.x,o.x),fs(e,r.y,i.y,a.y,o.y),fs(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},hs=class extends qo{constructor(e=new W,t=new W){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new W){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},gs=class extends qo{constructor(e=new G,t=new G){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new G){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new G){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},_s=class extends qo{constructor(e=new W,t=new W,n=new W){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(ss(e,r.x,i.x,a.x),ss(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},vs=class extends qo{constructor(e=new G,t=new G,n=new G){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(ss(e,r.x,i.x,a.x),ss(e,r.y,i.y,a.y),ss(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ys=class extends qo{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new W){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(rs(o,s.x,c.x,l.x,u.x),rs(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new W().fromArray(n))}return this}},bs=Object.freeze({__proto__:null,ArcCurve:Yo,CatmullRomCurve3:ns,CubicBezierCurve:ps,CubicBezierCurve3:ms,EllipseCurve:Jo,LineCurve:hs,LineCurve3:gs,QuadraticBezierCurve:_s,QuadraticBezierCurve3:vs,SplineCurve:ys}),xs=class extends qo{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new bs[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new bs[n.type]().fromJSON(n))}return this}},Ss=class extends xs{constructor(e){super(),this.type=`Path`,this.currentPoint=new W,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new hs(this.currentPoint.clone(),new W(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new _s(this.currentPoint.clone(),new W(e,t),new W(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new ps(this.currentPoint.clone(),new W(e,t),new W(n,r),new W(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new ys([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Jo(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Cs=class extends Ss{constructor(e){super(e),this.uuid=cr(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new Ss().fromJSON(n))}return this}};function ws(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=Ts(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=Ms(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return Ds(a,o,n,s,c,l,0),o}function Ts(e,t,n,r,i){let a;if(i===nc(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=$s(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=$s(i/r|0,e[i],e[i+1],a);return a&&Gs(a,a.next)&&(ec(a),a=a.next),a}function Es(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(Gs(n,n.next)||Ws(n.prev,n,n.next)===0)){if(ec(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function Ds(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Ls(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?ks(e,r,i,a):Os(e))t.push(c.i,e.i,l.i),ec(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=As(Es(e),t),Ds(e,t,n,r,i,a,2)):o===2&&js(e,t,n,r,i,a):Ds(Es(e),t,n,r,i,a,1);break}}}function Os(e){let t=e.prev,n=e,r=e.next;if(Ws(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&Hs(i,s,a,c,o,l,m.x,m.y)&&Ws(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ks(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Ws(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=zs(p,m,t,n,r),v=zs(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Hs(s,u,c,d,l,f,y.x,y.y)&&Ws(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Hs(s,u,c,d,l,f,b.x,b.y)&&Ws(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Hs(s,u,c,d,l,f,y.x,y.y)&&Ws(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Hs(s,u,c,d,l,f,b.x,b.y)&&Ws(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function As(e,t){let n=e;do{let r=n.prev,i=n.next.next;!Gs(r,i)&&Ks(r,n,n.next,i)&&Xs(r,i)&&Xs(i,r)&&(t.push(r.i,n.i,i.i),ec(n),ec(n.next),n=e=i),n=n.next}while(n!==e);return Es(n)}function js(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&Us(o,e)){let s=Qs(o,e);o=Es(o,o.next),s=Es(s,s.next),Ds(o,t,n,r,i,a,0),Ds(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function Ms(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=Ts(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(Bs(o))}i.sort(Ns);for(let e=0;e<i.length;e++)n=Ps(i[e],n);return n}function Ns(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function Ps(e,t){let n=Fs(e,t);if(!n)return t;let r=Qs(n,e);return Es(r,r.next),Es(n,n.next)}function Fs(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Gs(e,n))return n;do{if(Gs(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&Vs(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);Xs(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&Is(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function Is(e,t){return Ws(e.prev,e,t.prev)<0&&Ws(t.next,e,e.next)<0}function Ls(e,t,n,r){let i=e;do i.z===0&&(i.z=zs(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Rs(i)}function Rs(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function zs(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function Bs(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function Vs(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function Hs(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&Vs(e,t,n,r,i,a,o,s)}function Us(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!Ys(e,t)&&(Xs(e,t)&&Xs(t,e)&&Zs(e,t)&&(Ws(e.prev,e,t.prev)||Ws(e,t.prev,t))||Gs(e,t)&&Ws(e.prev,e,e.next)>0&&Ws(t.prev,t,t.next)>0)}function Ws(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Gs(e,t){return e.x===t.x&&e.y===t.y}function Ks(e,t,n,r){let i=Js(Ws(e,t,n)),a=Js(Ws(e,t,r)),o=Js(Ws(n,r,e)),s=Js(Ws(n,r,t));return!!(i!==a&&o!==s||i===0&&qs(e,n,t)||a===0&&qs(e,r,t)||o===0&&qs(n,e,r)||s===0&&qs(n,t,r))}function qs(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Js(e){return e>0?1:e<0?-1:0}function Ys(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Ks(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function Xs(e,t){return Ws(e.prev,e,e.next)<0?Ws(e,t,e.next)>=0&&Ws(e,e.prev,t)>=0:Ws(e,t,e.prev)<0||Ws(e,e.next,t)<0}function Zs(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function Qs(e,t){let n=tc(e.i,e.x,e.y),r=tc(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function $s(e,t,n,r){let i=tc(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function ec(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function tc(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function nc(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var rc=class{static triangulate(e,t,n=2){return ws(e,t,n)}},ic=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];ac(e),oc(n,e);let a=e.length;t.forEach(ac);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,oc(n,t[e]);let o=rc.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function ac(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function oc(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var sc=class e extends Oa{constructor(e=new Cs([new W(.5,.5),new W(-.5,.5),new W(-.5,-.5),new W(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++){let n=e[t];a(n)}this.setAttribute(`position`,new J(r,3)),this.setAttribute(`uv`,new J(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?cc:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new G,b=new G,x=new G}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!ic.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];ic.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||H(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new W(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new W(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let M=[],N,P=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),P=P.concat(N)}let F;if(p===0)F=ic.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);L(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];N=M[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],N[e],a);L(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}F=ic.triangulateShape(e,t)}let I=F.length,ee=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],P[e],ee):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),L(x.x,x.y,x.z)):L(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],P[t],ee):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),L(x.x,x.y,x.z)):L(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);L(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],N[e],r);_?L(i.x,i.y+g[s-1].y,g[s-1].x+n):L(i.x,i.y,c+n)}}}te(),ne();function te(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<I;e++){let n=F[e];ie(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<I;e++){let n=F[e];ie(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<I;e++){let t=F[e];ie(t[2],t[1],t[0])}for(let e=0;e<I;e++){let t=F[e];ie(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function ne(){let e=r.length/3,t=0;re(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];re(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function re(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);ae(t+r+n,t+i+n,t+i+a,t+r+a)}}}function L(e,t,n){a.push(e),a.push(t),a.push(n)}function ie(e,t,i){oe(e),oe(t),oe(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);se(o[0]),se(o[1]),se(o[2])}function ae(e,t,i,a){oe(e),oe(t),oe(a),oe(t),oe(i),oe(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);se(s[0]),se(s[1]),se(s[3]),se(s[1]),se(s[2]),se(s[3])}function oe(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function se(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return lc(t,n,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new bs[i.type]().fromJSON(i)),new e(r,t.options)}},cc={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new W(a,o),new W(s,c),new W(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new W(o,1-c),new W(l,1-d),new W(f,1-m),new W(h,1-_)]:[new W(s,1-c),new W(u,1-d),new W(p,1-m),new W(g,1-_)]}};function lc(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var uc=class e extends Ko{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},dc=class e extends Oa{constructor(e=[new W(0,-.5),new W(.5,0),new W(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=U(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new G,d=new W,f=new G,p=new G,m=new G,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=g*1,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=g*1,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new J(a,3)),this.setAttribute(`uv`,new J(o,2)),this.setAttribute(`normal`,new J(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},fc=class e extends Oa{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new J(p,3)),this.setAttribute(`normal`,new J(m,3)),this.setAttribute(`uv`,new J(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},pc=class e extends Oa{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new G,d=new G,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new J(p,3)),this.setAttribute(`normal`,new J(m,3)),this.setAttribute(`uv`,new J(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},mc=class e extends Oa{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new G,f=new G,p=new G;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new J(c,3)),this.setAttribute(`normal`,new J(l,3)),this.setAttribute(`uv`,new J(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},hc=class e extends Oa{constructor(e=new vs(new G(-1,-1,0),new G(-1,1,0),new G(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new G,s=new G,c=new W,l=new G,u=[],d=[],f=[],p=[];m(),this.setIndex(p),this.setAttribute(`position`,new J(u,3)),this.setAttribute(`normal`,new J(d,3)),this.setAttribute(`uv`,new J(f,2));function m(){for(let e=0;e<t;e++)h(e);h(i===!1?t:0),_(),g()}function h(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function g(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}function _(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new bs[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},gc=class extends Oa{constructor(e=null){if(super(),this.type=`WireframeGeometry`,this.parameters={geometry:e},e!==null){let t=[],n=new Set,r=new G,i=new G;if(e.index!==null){let a=e.attributes.position,o=e.index,s=e.groups;s.length===0&&(s=[{start:0,count:o.count,materialIndex:0}]);for(let e=0,c=s.length;e<c;++e){let c=s[e],l=c.start,u=c.count;for(let e=l,s=l+u;e<s;e+=3)for(let s=0;s<3;s++){let c=o.getX(e+s),l=o.getX(e+(s+1)%3);r.fromBufferAttribute(a,c),i.fromBufferAttribute(a,l),_c(r,i,n)===!0&&(t.push(r.x,r.y,r.z),t.push(i.x,i.y,i.z))}}}else{let a=e.attributes.position;for(let e=0,o=a.count/3;e<o;e++)for(let o=0;o<3;o++){let s=3*e+o,c=3*e+(o+1)%3;r.fromBufferAttribute(a,s),i.fromBufferAttribute(a,c),_c(r,i,n)===!0&&(t.push(r.x,r.y,r.z),t.push(i.x,i.y,i.z))}}this.setAttribute(`position`,new J(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function _c(e,t,n){let r=`${e.x},${e.y},${e.z}-${t.x},${t.y},${t.z}`,i=`${t.x},${t.y},${t.z}-${e.x},${e.y},${e.z}`;return n.has(r)===!0||n.has(i)===!0?!1:(n.add(r),n.add(i),!0)}function vc(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(bc(i))i.isRenderTargetTexture?(V(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(bc(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function yc(e){let t={};for(let n=0;n<e.length;n++){let r=vc(e[n]);for(let e in r)t[e]=r[e]}return t}function bc(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function xc(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Sc(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Lr.workingColorSpace}var Cc={clone:vc,merge:yc},wc=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tc=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ec=class extends La{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wc,this.fragmentShader=Tc,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=vc(e.uniforms),this.uniformsGroups=xc(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new q().setHex(r.value);break;case`v2`:this.uniforms[n].value=new W().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new G().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Jr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new K().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new $r().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Dc=class extends Ec{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Oc=class extends La{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new q(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new q(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new W(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},kc=class extends Oc{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new W(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return U(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new q(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new q(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new q(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},Ac=class extends La{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=zn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},jc=class extends La{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Mc(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Nc(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Pc=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Fc=class extends Pc{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:In,endingEnd:In}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ln:i=e,o=2*t-n;break;case Rn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Ln:a=e,s=2*n-t;break;case Rn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Ic=class extends Pc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Lc=class extends Pc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Rc=class extends Pc{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Vc(n,t,g,y,r);i[p]=zc(x,o,_,b,m)}return i}};function zc(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Bc(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Vc(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=zc(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Bc(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Hc=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Mc(t,this.TimeBufferType),this.values=Mc(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Mc(e.times,Array),values:Mc(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Nc(e.settings)&&(n.settings={inTangents:Mc(e.settings.inTangents,Array),outTangents:Mc(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Lc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ic(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Fc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Rc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Mn:t=this.InterpolantFactoryMethodDiscrete;break;case Nn:t=this.InterpolantFactoryMethodLinear;break;case Pn:t=this.InterpolantFactoryMethodSmooth;break;case Fn:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return V(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Mn;case this.InterpolantFactoryMethodLinear:return Nn;case this.InterpolantFactoryMethodSmooth:return Pn;case this.InterpolantFactoryMethodBezier:return Fn}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Nc(this.settings)&&(Uc(this.settings.inTangents,e),Uc(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(H(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(H(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){H(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){H(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Jn(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){H(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Pn,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,Nc(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function Uc(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Hc.prototype.ValueTypeName=``,Hc.prototype.TimeBufferType=Float32Array,Hc.prototype.ValueBufferType=Float32Array,Hc.prototype.DefaultInterpolation=Nn;var Wc=class extends Hc{constructor(e,t,n){super(e,t,n)}};Wc.prototype.ValueTypeName=`bool`,Wc.prototype.ValueBufferType=Array,Wc.prototype.DefaultInterpolation=Mn,Wc.prototype.InterpolantFactoryMethodLinear=void 0,Wc.prototype.InterpolantFactoryMethodSmooth=void 0;var Gc=class extends Hc{constructor(e,t,n,r){super(e,t,n,r)}};Gc.prototype.ValueTypeName=`color`;var Kc=class extends Hc{constructor(e,t,n,r){super(e,t,n,r)}};Kc.prototype.ValueTypeName=`number`;var qc=class extends Pc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Ar.slerpFlat(i,0,a,c-o,a,c,s);return i}},Jc=class extends Hc{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new qc(this.times,this.values,this.getValueSize(),e)}};Jc.prototype.ValueTypeName=`quaternion`,Jc.prototype.InterpolantFactoryMethodSmooth=void 0;var Yc=class extends Hc{constructor(e,t,n){super(e,t,n)}};Yc.prototype.ValueTypeName=`string`,Yc.prototype.ValueBufferType=Array,Yc.prototype.DefaultInterpolation=Mn,Yc.prototype.InterpolantFactoryMethodLinear=void 0,Yc.prototype.InterpolantFactoryMethodSmooth=void 0;var Xc=class extends Hc{constructor(e,t,n,r){super(e,t,n,r)}};Xc.prototype.ValueTypeName=`vector`;var Zc=class extends Ei{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new q(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Qc=class extends Zc{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Ei.DEFAULT_UP),this.updateMatrix(),this.groundColor=new q(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},$c=new $r,el=new G,tl=new G,nl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new W(512,512),this.mapType=Et,this.map=null,this.mapPass=null,this.matrix=new $r,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new wo,this._frameExtents=new W(1,1),this._viewportCount=1,this._viewports=[new Jr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;el.setFromMatrixPosition(e.matrixWorld),t.position.copy(el),tl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(tl),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){$c.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix($c,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply($c)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},rl=new G,il=new Ar,al=new G,ol=class extends Ei{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new $r,this.projectionMatrix=new $r,this.projectionMatrixInverse=new $r,this.coordinateSystem=Kn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(rl,il,al),al.x===1&&al.y===1&&al.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(rl,il,al.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(rl,il,al),al.x===1&&al.y===1&&al.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(rl,il,al.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},sl=new G,cl=new W,ll=new W,ul=class extends ol{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=sr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(or*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return sr*2*Math.atan(Math.tan(or*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){sl.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(sl.x,sl.y).multiplyScalar(-e/sl.z),sl.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(sl.x,sl.y).multiplyScalar(-e/sl.z)}getViewSize(e,t){return this.getViewBounds(e,cl,ll),t.subVectors(ll,cl)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(or*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},dl=class extends nl{constructor(){super(new ul(90,1,.5,500)),this.isPointLightShadow=!0}},fl=class extends Zc{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new dl}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},pl=class extends ol{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ml=class extends nl{constructor(){super(new pl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},hl=class extends Zc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Ei.DEFAULT_UP),this.updateMatrix(),this.target=new Ei,this.shadow=new ml}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},gl=class extends Oa{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},_l=-90,vl=1,yl=class extends Ei{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ul(_l,vl,e,t);r.layers=this.layers,this.add(r);let i=new ul(_l,vl,e,t);i.layers=this.layers,this.add(i);let a=new ul(_l,vl,e,t);a.layers=this.layers,this.add(a);let o=new ul(_l,vl,e,t);o.layers=this.layers,this.add(o);let s=new ul(_l,vl,e,t);s.layers=this.layers,this.add(s);let c=new ul(_l,vl,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},bl=class extends ul{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},xl=`\\[\\]\\.:\\/`,Sl=RegExp(`[\\[\\]\\.:\\/]`,`g`),Cl=`[^\\[\\]\\.:\\/]`,wl=`[^`+xl.replace(`\\.`,``)+`]`,Tl=`((?:WC+[\\/:])*)`.replace(`WC`,Cl),El=`(WCOD+)?`.replace(`WCOD`,wl),Dl=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Cl),Ol=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Cl),kl=RegExp(`^`+Tl+El+Dl+Ol+`$`),Al=[`material`,`materials`,`bones`,`map`],jl=class{constructor(e,t,n){let r=n||Ml.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ml=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Sl,``)}static parseTrackName(e){let t=kl.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Al.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){V(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){H(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){H(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){H(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){H(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){H(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){H(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){H(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;H(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){H(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){H(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ml.Composite=jl,Ml.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Ml.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Ml.prototype.GetterByBindingType=[Ml.prototype._getValue_direct,Ml.prototype._getValue_array,Ml.prototype._getValue_arrayElement,Ml.prototype._getValue_toArray],Ml.prototype.SetterByBindingTypeAndVersioning=[[Ml.prototype._setValue_direct,Ml.prototype._setValue_direct_setNeedsUpdate,Ml.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ml.prototype._setValue_array,Ml.prototype._setValue_array_setNeedsUpdate,Ml.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ml.prototype._setValue_arrayElement,Ml.prototype._setValue_arrayElement_setNeedsUpdate,Ml.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ml.prototype._setValue_fromArray,Ml.prototype._setValue_fromArray_setNeedsUpdate,Ml.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Nl=class extends ka{constructor(e,t,n=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){let t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){let t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}},Pl=new $r,Fl=class{constructor(e,t,n=0,r=1/0){this.ray=new io(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new ui,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):H(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return Pl.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Pl),this}intersectObject(e,t=!0,n=[]){return Ll(e,this,n,t),n.sort(Il),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)Ll(e[r],this,n,t);return n.sort(Il),n}};function Il(e,t){return e.distance-t.distance}function Ll(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)Ll(r[e],t,n,!0)}}var Rl=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){let e=1e-6;return this.phi=U(this.phi,e,Math.PI-e),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(U(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};(class e{static{e.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var zl=new G,Bl=new G,Vl=new G,Hl=new G,Ul=new G,Wl=new G,Gl=new G,Kl=class{constructor(e=new G,t=new G){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){zl.subVectors(e,this.start),Bl.subVectors(this.end,this.start);let n=Bl.dot(Bl);if(n===0)return 0;let r=Bl.dot(zl)/n;return t&&(r=U(r,0,1)),r}closestPointToPoint(e,t,n){let r=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(r).add(this.start)}distanceSqToLine3(e,t=Wl,n=Gl){let r=1e-8*1e-8,i,a,o=this.start,s=e.start,c=this.end,l=e.end;Vl.subVectors(c,o),Hl.subVectors(l,s),Ul.subVectors(o,s);let u=Vl.dot(Vl),d=Hl.dot(Hl),f=Hl.dot(Ul);if(u<=r&&d<=r)return t.copy(o),n.copy(s),t.sub(n),t.dot(t);if(u<=r)i=0,a=f/d,a=U(a,0,1);else{let e=Vl.dot(Ul);if(d<=r)a=0,i=U(-e/u,0,1);else{let t=Vl.dot(Hl),n=u*d-t*t;i=n===0?0:U((t*f-e*d)/n,0,1),a=(t*i+f)/d,a<0?(a=0,i=U(-e/u,0,1)):a>1&&(a=1,i=U((t-e)/u,0,1))}}return t.copy(o).addScaledVector(Vl,i),n.copy(s).addScaledVector(Hl,a),t.distanceToSquared(n)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}},ql=class extends Lo{constructor(e,t=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),r=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],i=new Oa;i.setIndex(new ma(n,1)),i.setAttribute(`position`,new J(r,3)),super(i,new To({color:t,toneMapped:!1})),this.box=e,this.type=`Box3Helper`,this.geometry.computeBoundingSphere()}updateMatrixWorld(e){let t=this.box;t.isEmpty()||(t.getCenter(this.position),t.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(e))}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Jl=class extends rr{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Yl(e,t,n,r){let i=Xl(r);switch(n){case zt:return e*t;case Wt:return e*t/i.components*i.byteLength;case Gt:return e*t/i.components*i.byteLength;case Kt:return e*t*2/i.components*i.byteLength;case qt:return e*t*2/i.components*i.byteLength;case Bt:return e*t*3/i.components*i.byteLength;case Vt:return e*t*4/i.components*i.byteLength;case Jt:return e*t*4/i.components*i.byteLength;case Yt:case Xt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Zt:case Qt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case en:case nn:return Math.max(e,16)*Math.max(t,8)/4;case $t:case tn:return Math.max(e,8)*Math.max(t,8)/2;case rn:case an:case sn:case cn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case on:case ln:case un:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case dn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case fn:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case pn:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case mn:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case hn:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case gn:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case _n:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case vn:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case yn:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case bn:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case xn:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Sn:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Cn:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case wn:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Tn:case En:case Dn:return Math.ceil(e/4)*Math.ceil(t/4)*16;case On:case kn:return Math.ceil(e/4)*Math.ceil(t/4)*8;case An:case jn:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Xl(e){switch(e){case Et:case Dt:return{byteLength:1,components:1};case kt:case Ot:case Nt:return{byteLength:2,components:1};case Pt:case Ft:return{byteLength:2,components:4};case jt:case At:case Mt:return{byteLength:4,components:1};case Lt:case Rt:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`186`}})),typeof window<`u`&&(window.__THREE__?V(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`186`);function Zl(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Ql(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var $l={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},X={common:{diffuse:{value:new q(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new K},alphaMap:{value:null},alphaMapTransform:{value:new K},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new K}},envmap:{envMap:{value:null},envMapRotation:{value:new K},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new K}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new K}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new K},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new K},normalScale:{value:new W(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new K},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new K}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new K}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new K}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new q(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new G},probesMax:{value:new G},probesResolution:{value:new G}},points:{diffuse:{value:new q(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new K},alphaTest:{value:0},uvTransform:{value:new K}},sprite:{diffuse:{value:new q(16777215)},opacity:{value:1},center:{value:new W(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new K},alphaMap:{value:null},alphaMapTransform:{value:new K},alphaTest:{value:0}}},eu={basic:{uniforms:yc([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.fog]),vertexShader:$l.meshbasic_vert,fragmentShader:$l.meshbasic_frag},lambert:{uniforms:yc([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new q(0)},envMapIntensity:{value:1}}]),vertexShader:$l.meshlambert_vert,fragmentShader:$l.meshlambert_frag},phong:{uniforms:yc([X.common,X.specularmap,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.fog,X.lights,{emissive:{value:new q(0)},specular:{value:new q(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:$l.meshphong_vert,fragmentShader:$l.meshphong_frag},standard:{uniforms:yc([X.common,X.envmap,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.roughnessmap,X.metalnessmap,X.fog,X.lights,{emissive:{value:new q(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$l.meshphysical_vert,fragmentShader:$l.meshphysical_frag},toon:{uniforms:yc([X.common,X.aomap,X.lightmap,X.emissivemap,X.bumpmap,X.normalmap,X.displacementmap,X.gradientmap,X.fog,X.lights,{emissive:{value:new q(0)}}]),vertexShader:$l.meshtoon_vert,fragmentShader:$l.meshtoon_frag},matcap:{uniforms:yc([X.common,X.bumpmap,X.normalmap,X.displacementmap,X.fog,{matcap:{value:null}}]),vertexShader:$l.meshmatcap_vert,fragmentShader:$l.meshmatcap_frag},points:{uniforms:yc([X.points,X.fog]),vertexShader:$l.points_vert,fragmentShader:$l.points_frag},dashed:{uniforms:yc([X.common,X.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$l.linedashed_vert,fragmentShader:$l.linedashed_frag},depth:{uniforms:yc([X.common,X.displacementmap]),vertexShader:$l.depth_vert,fragmentShader:$l.depth_frag},normal:{uniforms:yc([X.common,X.bumpmap,X.normalmap,X.displacementmap,{opacity:{value:1}}]),vertexShader:$l.meshnormal_vert,fragmentShader:$l.meshnormal_frag},sprite:{uniforms:yc([X.sprite,X.fog]),vertexShader:$l.sprite_vert,fragmentShader:$l.sprite_frag},background:{uniforms:{uvTransform:{value:new K},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$l.background_vert,fragmentShader:$l.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new K}},vertexShader:$l.backgroundCube_vert,fragmentShader:$l.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$l.cube_vert,fragmentShader:$l.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$l.equirect_vert,fragmentShader:$l.equirect_frag},distance:{uniforms:yc([X.common,X.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$l.distance_vert,fragmentShader:$l.distance_frag},shadow:{uniforms:yc([X.lights,X.fog,{color:{value:new q(0)},opacity:{value:1}}]),vertexShader:$l.shadow_vert,fragmentShader:$l.shadow_frag}};eu.physical={uniforms:yc([eu.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new K},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new K},clearcoatNormalScale:{value:new W(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new K},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new K},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new K},sheen:{value:0},sheenColor:{value:new q(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new K},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new K},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new K},transmissionSamplerSize:{value:new W},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new K},attenuationDistance:{value:0},attenuationColor:{value:new q(0)},specularColor:{value:new q(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new K},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new K},anisotropyVector:{value:new W},anisotropyMap:{value:null},anisotropyMapTransform:{value:new K}}]),vertexShader:$l.meshphysical_vert,fragmentShader:$l.meshphysical_frag};var tu={r:0,b:0,g:0},nu=new $r,ru=new K;ru.set(-1,0,0,0,1,0,0,0,1);function iu(e,t,n,r,i,a){let o=new q(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new Y(new Uo(1,1,1),new Ec({name:`BackgroundCubeMaterial`,uniforms:vc(eu.backgroundCube.uniforms),vertexShader:eu.backgroundCube.vertexShader,fragmentShader:eu.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(nu.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ru),l.material.toneMapped=Lr.getTransfer(i.colorSpace)!==Un,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Y(new fc(2,2),new Ec({name:`BackgroundMaterial`,uniforms:vc(eu.background.uniforms),vertexShader:eu.background.vertexShader,fragmentShader:eu.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Lr.getTransfer(i.colorSpace)!==Un,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(tu,Sc(e)),n.buffers.color.setClear(tu.r,tu.g,tu.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function au(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function ou(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function su(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(V(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&V(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function cu(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Fa,s=new K,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var lu=4,uu=6,du=20,fu=256,pu=new pl,mu=new q,hu=null,gu=0,_u=0,vu=!1,yu=new G,bu=new G,xu=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=yu}=i;hu=this._renderer.getRenderTarget(),gu=this._renderer.getActiveCubeFace(),_u=this._renderer.getActiveMipmapLevel(),vu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ou(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Du(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(hu,gu,_u),this._renderer.xr.enabled=vu,e.scissorTest=!1,wu(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),hu=this._renderer.getRenderTarget(),gu=this._renderer.getActiveCubeFace(),_u=this._renderer.getActiveMipmapLevel(),vu=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Ct,minFilter:Ct,generateMipmaps:!1,type:Nt,format:Vt,colorSpace:Vn,depthBuffer:!1},r=Cu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Cu(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Su(r)),this._blurMaterial=Eu(r,e,t),this._ggxMaterial=Tu(r,e,t)}return r}_compileMaterial(e){let t=new Y(new Oa,e);this._renderer.compile(t,pu)}_sceneToCubeUV(e,t,n,r,i){let a=new ul(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(mu),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Y(new Uo,new ao({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(mu),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;wu(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ou()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Du());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;wu(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,pu)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-lu?n-d+lu:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,wu(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,pu),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,wu(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,pu)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];wu(t,3*l*(r>this._lodMax-lu?r-this._lodMax+lu:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,pu)}};function Su(e){let t=[],n=[],r=e,i=e-lu+1+uu;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?bu.set(1,r,n):e===1?bu.set(-n,1,-r):e===2?bu.set(-n,r,1):e===3?bu.set(-1,r,-n):e===4?bu.set(-n,-1,r):bu.set(n,r,-1),bu.toArray(l,(e*6+t)*3)}}let u=new Oa;u.setAttribute(`position`,new ma(c,3)),u.setAttribute(`outputDirection`,new ma(l,3)),n.push(new Y(u,null)),r>lu&&r--}return{lodMeshes:n,sizeLods:t}}function Cu(e,t,n){let r=new Xr(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function wu(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Tu(e,t,n){return new Ec({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:fu,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:ku(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Eu(e,t,n){return new Ec({name:`SphericalGaussianBlur`,defines:{SAMPLES:du,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:ku(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Du(){return new Ec({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:ku(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ou(){return new Ec({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ku(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function ku(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Au=class extends Xr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Ro(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Uo(5,5,5),i=new Ec({name:`CubemapFromEquirect`,uniforms:vc(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Y(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Ct),new yl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function ju(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new Au(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new xu(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new xu(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Mu(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&er(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Nu(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?ga:ha)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function Pu(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Fu(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:H(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Iu(e,t,n){let r=new WeakMap,i=new Jr;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Zr(h,p,m,u);g.type=Mt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new W(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Lu(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Ru={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function zu(e,t,n,r,i,a){let o=new Xr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new Oa;l.setAttribute(`position`,new J([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new J([0,2,0,0,2,0],2));let u=new Dc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Y(l,u),f=new pl(-1,1,1,-1,0,1),p=null,m=null,h=!1,g,_=null,v=[],y=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<v.length;n++){let r=v[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){v=e,y=v.length>0&&v[0].isRenderPass===!0;let t=o.width,n=o.height;v.length>0&&s===null&&(s=new Xr(t,n,{type:Nt,depthBuffer:!1,stencilBuffer:!1}),c=new Xr(t,n,{type:Nt,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<v.length;e++){let r=v[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&v.length===0)return!1;if(_=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return y===!1&&e.setRenderTarget(o),g=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return y},this.end=function(e,t){e.toneMapping=g,h=!0;let n=o,r=s;for(let i=0;i<v.length;i++){let a=v[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},Lr.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=Ru[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(_),e.render(d,f),_=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var Bu=new qr,Vu=new Bo(1,1),Hu=new Zr,Uu=new Qr,Wu=new Ro,Gu=[],Ku=[],qu=new Float32Array(16),Ju=new Float32Array(9),Yu=new Float32Array(4);function Xu(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Gu[i];if(a===void 0&&(a=new Float32Array(i),Gu[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Zu(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Qu(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function $u(e,t){let n=Ku[t];n===void 0&&(n=new Int32Array(t),Ku[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ed(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function td(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Zu(n,t))return;e.uniform2fv(this.addr,t),Qu(n,t)}}function nd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Zu(n,t))return;e.uniform3fv(this.addr,t),Qu(n,t)}}function rd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Zu(n,t))return;e.uniform4fv(this.addr,t),Qu(n,t)}}function id(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Zu(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Qu(n,t)}else{if(Zu(n,r))return;Yu.set(r),e.uniformMatrix2fv(this.addr,!1,Yu),Qu(n,r)}}function ad(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Zu(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Qu(n,t)}else{if(Zu(n,r))return;Ju.set(r),e.uniformMatrix3fv(this.addr,!1,Ju),Qu(n,r)}}function od(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Zu(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Qu(n,t)}else{if(Zu(n,r))return;qu.set(r),e.uniformMatrix4fv(this.addr,!1,qu),Qu(n,r)}}function sd(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function cd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Zu(n,t))return;e.uniform2iv(this.addr,t),Qu(n,t)}}function ld(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Zu(n,t))return;e.uniform3iv(this.addr,t),Qu(n,t)}}function ud(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Zu(n,t))return;e.uniform4iv(this.addr,t),Qu(n,t)}}function dd(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function fd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Zu(n,t))return;e.uniform2uiv(this.addr,t),Qu(n,t)}}function pd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Zu(n,t))return;e.uniform3uiv(this.addr,t),Qu(n,t)}}function md(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Zu(n,t))return;e.uniform4uiv(this.addr,t),Qu(n,t)}}function hd(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(Vu.compareFunction=n.isReversedDepthBuffer()?518:515,a=Vu):a=Bu,n.setTexture2D(t||a,i)}function gd(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Uu,i)}function _d(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||Wu,i)}function vd(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Hu,i)}function yd(e){switch(e){case 5126:return ed;case 35664:return td;case 35665:return nd;case 35666:return rd;case 35674:return id;case 35675:return ad;case 35676:return od;case 5124:case 35670:return sd;case 35667:case 35671:return cd;case 35668:case 35672:return ld;case 35669:case 35673:return ud;case 5125:return dd;case 36294:return fd;case 36295:return pd;case 36296:return md;case 35678:case 36198:case 36298:case 36306:case 35682:return hd;case 35679:case 36299:case 36307:return gd;case 35680:case 36300:case 36308:case 36293:return _d;case 36289:case 36303:case 36311:case 36292:return vd}}function bd(e,t){e.uniform1fv(this.addr,t)}function xd(e,t){let n=Xu(t,this.size,2);e.uniform2fv(this.addr,n)}function Sd(e,t){let n=Xu(t,this.size,3);e.uniform3fv(this.addr,n)}function Cd(e,t){let n=Xu(t,this.size,4);e.uniform4fv(this.addr,n)}function wd(e,t){let n=Xu(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Td(e,t){let n=Xu(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Ed(e,t){let n=Xu(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Dd(e,t){e.uniform1iv(this.addr,t)}function Od(e,t){e.uniform2iv(this.addr,t)}function kd(e,t){e.uniform3iv(this.addr,t)}function Ad(e,t){e.uniform4iv(this.addr,t)}function jd(e,t){e.uniform1uiv(this.addr,t)}function Md(e,t){e.uniform2uiv(this.addr,t)}function Nd(e,t){e.uniform3uiv(this.addr,t)}function Pd(e,t){e.uniform4uiv(this.addr,t)}function Fd(e,t,n){let r=this.cache,i=t.length,a=$u(n,i);Zu(r,a)||(e.uniform1iv(this.addr,a),Qu(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Vu:Bu;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Id(e,t,n){let r=this.cache,i=t.length,a=$u(n,i);Zu(r,a)||(e.uniform1iv(this.addr,a),Qu(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Uu,a[e])}function Ld(e,t,n){let r=this.cache,i=t.length,a=$u(n,i);Zu(r,a)||(e.uniform1iv(this.addr,a),Qu(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||Wu,a[e])}function Rd(e,t,n){let r=this.cache,i=t.length,a=$u(n,i);Zu(r,a)||(e.uniform1iv(this.addr,a),Qu(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Hu,a[e])}function zd(e){switch(e){case 5126:return bd;case 35664:return xd;case 35665:return Sd;case 35666:return Cd;case 35674:return wd;case 35675:return Td;case 35676:return Ed;case 5124:case 35670:return Dd;case 35667:case 35671:return Od;case 35668:case 35672:return kd;case 35669:case 35673:return Ad;case 5125:return jd;case 36294:return Md;case 36295:return Nd;case 36296:return Pd;case 35678:case 36198:case 36298:case 36306:case 35682:return Fd;case 35679:case 36299:case 36307:return Id;case 35680:case 36300:case 36308:case 36293:return Ld;case 36289:case 36303:case 36311:case 36292:return Rd}}var Bd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=yd(t.type)}},Vd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=zd(t.type)}},Hd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Ud=/(\w+)(\])?(\[|\.)?/g;function Wd(e,t){e.seq.push(t),e.map[t.id]=t}function Gd(e,t,n){let r=e.name,i=r.length;for(Ud.lastIndex=0;;){let a=Ud.exec(r),o=Ud.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Wd(n,l===void 0?new Bd(s,e,t):new Vd(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Hd(s),Wd(n,e)),n=e}}}var Kd=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Gd(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function qd(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Jd=37297,Yd=0;function Xd(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Zd=new K;function Qd(e){Lr._getMatrix(Zd,Lr.workingColorSpace,e);let t=`mat3( ${Zd.elements.map(e=>e.toFixed(4))} )`;switch(Lr.getTransfer(e)){case Hn:return[t,`LinearTransferOETF`];case Un:return[t,`sRGBTransferOETF`];default:return V(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function $d(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Xd(e.getShaderSource(t),r)}return i}function ef(e,t){let n=Qd(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var tf={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function nf(e,t){let n=tf[t];return n===void 0?(V(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var rf=new G;function af(){return Lr.getLuminanceCoefficients(rf),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${rf.x.toFixed(4)}, ${rf.y.toFixed(4)}, ${rf.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function of(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(lf).join(`
`)}function sf(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function cf(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function lf(e){return e!==``}function uf(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function df(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ff=/^[ \t]*#include +<([\w\d./]+)>/gm;function pf(e){return e.replace(ff,hf)}var mf=new Map;function hf(e,t){let n=$l[t];if(n===void 0){let e=mf.get(t);if(e!==void 0)n=$l[e],V(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return pf(n)}var gf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _f(e){return e.replace(gf,vf)}function vf(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function yf(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var bf={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function xf(e){return bf[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Sf={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function Cf(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:Sf[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var wf={302:`ENVMAP_MODE_REFRACTION`};function Tf(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:wf[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Ef={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Df(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Ef[e.combine]||`ENVMAP_BLENDING_NONE`}function Of(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function kf(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=xf(n),l=Cf(n),u=Tf(n),d=Df(n),f=Of(n),p=of(n),m=sf(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(lf).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(lf).join(`
`),_.length>0&&(_+=`
`)):(g=[yf(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(lf).join(`
`),_=[yf(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:$l.tonemapping_pars_fragment,n.toneMapping===0?``:nf(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,$l.colorspace_pars_fragment,ef(`linearToOutputTexel`,n.outputColorSpace),af(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(lf).join(`
`)),o=pf(o),o=uf(o,n),o=df(o,n),s=pf(s),s=uf(s,n),s=df(s,n),o=_f(o),s=_f(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=qd(i,i.VERTEX_SHADER,y),S=qd(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=$d(i,x,`vertex`),n=$d(i,S,`fragment`);H(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):V(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new Kd(i,h),T=cf(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,Jd)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Yd++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var Af=0,jf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Mf(e),t.set(e,n)),n}},Mf=class{constructor(e){this.id=Af++,this.code=e,this.usedTimes=0}};function Nf(e){return e===1030||e===37490||e===36285}function Pf(e,t,n,r,i,a){let o=new ui,s=new jf,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&V(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,O,k,A;if(C){let e=eu[C];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=h.isInstancedMesh===!0,P=h.isBatchedMesh===!0,F=!!i.map,I=!!i.matcap,ee=!!x,te=!!i.aoMap,ne=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,L=!!i.normalMap,ie=!!i.displacementMap,ae=!!i.emissiveMap,oe=!!i.metalnessMap,se=!!i.roughnessMap,ce=i.anisotropy>0,le=i.clearcoat>0,ue=i.dispersion>0,de=i.retroreflectivity>0,fe=i.iridescence>0,pe=i.sheen>0,me=i.transmission>0,he=ce&&!!i.anisotropyMap,ge=le&&!!i.clearcoatMap,_e=le&&!!i.clearcoatNormalMap,ve=le&&!!i.clearcoatRoughnessMap,ye=fe&&!!i.iridescenceMap,R=fe&&!!i.iridescenceThicknessMap,be=pe&&!!i.sheenColorMap,xe=pe&&!!i.sheenRoughnessMap,Se=!!i.specularMap,z=!!i.specularColorMap,Ce=!!i.specularIntensityMap,B=me&&!!i.transmissionMap,we=me&&!!i.thicknessMap,Te=!!i.gradientMap,Ee=!!i.alphaMap,De=i.alphaTest>0,Oe=!!i.alphaHash,ke=!!i.extensions,Ae=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(Ae=e.toneMapping);let je={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:P,batchingColor:P&&h._colorsTexture!==null,instancing:N,instancingColor:N&&h.instanceColor!==null,instancingMorph:N&&h.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:Lr.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:F,matcap:I,envMap:ee,envMapMode:ee&&x.mapping,envMapCubeUVHeight:S,aoMap:te,lightMap:ne,bumpMap:re,normalMap:L,displacementMap:ie,emissiveMap:ae,normalMapObjectSpace:L&&i.normalMapType===1,normalMapTangentSpace:L&&i.normalMapType===0,packedNormalMap:L&&i.normalMapType===0&&Nf(i.normalMap.format),metalnessMap:oe,roughnessMap:se,anisotropy:ce,anisotropyMap:he,clearcoat:le,clearcoatMap:ge,clearcoatNormalMap:_e,clearcoatRoughnessMap:ve,dispersion:ue,retroreflection:de,iridescence:fe,iridescenceMap:ye,iridescenceThicknessMap:R,sheen:pe,sheenColorMap:be,sheenRoughnessMap:xe,specularMap:Se,specularColorMap:z,specularIntensityMap:Ce,transmission:me,transmissionMap:B,thicknessMap:we,gradientMap:Te,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ee,alphaTest:De,alphaHash:Oe,combine:i.combine,mapUv:F&&m(i.map.channel),aoMapUv:te&&m(i.aoMap.channel),lightMapUv:ne&&m(i.lightMap.channel),bumpMapUv:re&&m(i.bumpMap.channel),normalMapUv:L&&m(i.normalMap.channel),displacementMapUv:ie&&m(i.displacementMap.channel),emissiveMapUv:ae&&m(i.emissiveMap.channel),metalnessMapUv:oe&&m(i.metalnessMap.channel),roughnessMapUv:se&&m(i.roughnessMap.channel),anisotropyMapUv:he&&m(i.anisotropyMap.channel),clearcoatMapUv:ge&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:_e&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ve&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:ye&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:R&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:be&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:xe&&m(i.sheenRoughnessMap.channel),specularMapUv:Se&&m(i.specularMap.channel),specularColorMapUv:z&&m(i.specularColorMap.channel),specularIntensityMapUv:Ce&&m(i.specularIntensityMap.channel),transmissionMapUv:B&&m(i.transmissionMap.channel),thicknessMapUv:we&&m(i.thicknessMap.channel),alphaMapUv:Ee&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(L||ce),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(F||Ee),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&L===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ae,decodeVideoTexture:F&&i.map.isVideoTexture===!0&&Lr.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ae&&i.emissiveMap.isVideoTexture===!0&&Lr.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ke&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ke&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return je.vertexUv1s=c.has(1),je.vertexUv2s=c.has(2),je.vertexUv3s=c.has(3),c.clear(),je}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=eu[t];n=Cc.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new kf(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function Ff(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function If(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Lf(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Rf(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||If),r.length>1&&r.sort(t||Lf),i.length>1&&i.sort(t||Lf)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function zf(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Rf,e.set(t,[i])):n>=r.length?(i=new Rf,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Bf(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new G,color:new q};break;case`SpotLight`:n={position:new G,direction:new G,color:new q,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new G,color:new q,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new G,skyColor:new q,groundColor:new q};break;case`RectAreaLight`:n={color:new q,position:new G,halfWidth:new G,halfHeight:new G}}return e[t.id]=n,n}}}function Vf(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new W};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new W};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new W,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Hf=0;function Uf(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Wf(e){let t=new Bf,n=Vf(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new G);let i=new G,a=new $r,o=new $r;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Uf);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=X.LTC_FLOAT_1,r.rectAreaLTC2=X.LTC_FLOAT_2):(r.rectAreaLTC1=X.LTC_HALF_1,r.rectAreaLTC2=X.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Hf++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Gf(e){let t=new Wf(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function Kf(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Gf(e),t.set(n,[a])):r>=i.length?(a=new Gf(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var qf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Jf=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Yf=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],Xf=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],Zf=new $r,Qf=new G,$f=new G;function ep(e,t,n){let r=new wo,i=new W,a=new W,o=new Jr,s=new Ac,c=new jc,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new Ec({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new W},radius:{value:4}},vertexShader:qf,fragmentShader:Jf}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Oa;m.setAttribute(`position`,new ma(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Y(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(V(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){V(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){V(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Xr(i.x,i.y,{format:Kt,type:Nt,minFilter:Ct,magFilter:Ct,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Bo(i.x,i.y,Mt),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=Ht,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=bt,d.map.depthTexture.magFilter=bt}else l.isPointLight?(d.map=new Au(i.x),d.map.depthTexture=new Vo(i.x,jt)):(d.map=new Xr(i.x,i.y),d.map.depthTexture=new Bo(i.x,i.y,jt)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=Ht,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=Ct,d.map.depthTexture.magFilter=Ct):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=bt,d.map.depthTexture.magFilter=bt);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Qf.setFromMatrixPosition(l.matrixWorld),e.position.copy(Qf),$f.copy(e.position),$f.add(Yf[t]),e.up.copy(Xf[t]),e.lookAt($f),e.updateMatrixWorld(),n.makeTranslation(-Qf.x,-Qf.y,-Qf.z),Zf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Zf,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Xr(i.x,i.y,{format:Kt,type:Nt}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=y(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)b(c[e],i,a,o,s)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function tp(e,t){function n(){let t=!1,n=new Jr,r=null,i=new Jr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=nr[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new q(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=P>=1);let I=null,ee={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new Jr().fromArray(te),L=new Jr().fromArray(ne);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),oe(e.DEPTH_TEST),o.setFunc(3),he(!1),ge(1),oe(e.CULL_FACE),pe(0);function oe(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function se(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ce(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function le(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ue(t){return h!==t&&(e.useProgram(t),h=t,!0)}let de={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};de[103]=e.MIN,de[104]=e.MAX;let fe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function pe(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(se(e.BLEND),g=!1);else if(g===!1&&(oe(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:H(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:H(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:H(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:H(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(de[n],de[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(fe[r],fe[i],fe[o],fe[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function me(t,n){t.side===2?se(e.CULL_FACE):oe(e.CULL_FACE);let r=t.side===1;n&&(r=!r),he(r),t.blending===1&&t.transparent===!1?pe(0):pe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ve(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)}function he(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ge(t){t===0?se(e.CULL_FACE):(oe(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function _e(t){t!==k&&(N&&e.lineWidth(t),k=t)}function ve(t,n,r){t?(oe(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):se(e.POLYGON_OFFSET_FILL)}function ye(t){t?oe(e.SCISSOR_TEST):se(e.SCISSOR_TEST)}function R(t){t===void 0&&(t=e.TEXTURE0+M-1),I!==t&&(e.activeTexture(t),I=t)}function be(t,n,r){r===void 0&&(r=I===null?e.TEXTURE0+M-1:I);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(I!==r&&(e.activeTexture(r),I=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)}function xe(){let t=ee[I];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Se(){try{e.compressedTexImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function z(){try{e.compressedTexImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Ce(){try{e.texSubImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function B(){try{e.texSubImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function we(){try{e.compressedTexSubImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Te(){try{e.compressedTexSubImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Ee(){try{e.texStorage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function De(){try{e.texStorage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Oe(){try{e.texImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}}function ke(){try{e.texImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}}function Ae(t){return d[t]===void 0?e.getParameter(t):d[t]}function je(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Me(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))}function Ne(t){L.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),L.copy(t))}function Pe(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function Fe(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function Ie(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},I=null,ee={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new q(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,re.set(0,0,e.canvas.width,e.canvas.height),L.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:oe,disable:se,bindFramebuffer:ce,drawBuffers:le,useProgram:ue,setBlending:pe,setMaterial:me,setFlipSided:he,setCullFace:ge,setLineWidth:_e,setPolygonOffset:ve,setScissorTest:ye,activeTexture:R,bindTexture:be,unbindTexture:xe,compressedTexImage2D:Se,compressedTexImage3D:z,texImage2D:Oe,texImage3D:ke,pixelStorei:je,getParameter:Ae,updateUBOMapping:Pe,uniformBlockBinding:Fe,texStorage2D:Ee,texStorage3D:De,texSubImage2D:Ce,texSubImage3D:B,compressedTexSubImage2D:we,compressedTexSubImage3D:Te,scissor:Me,viewport:Ne,reset:Ie}}function np(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new W,u=new WeakMap,d=new Set,f,p=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function h(e,t){return m?new OffscreenCanvas(e,t):Yn(`canvas`)}function g(e,t,n){let r=1,i=Se(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=h(n,a));let o=t?h(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),V(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&V(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function _(e){return e.generateMipmaps}function v(t){e.generateMipmap(t)}function y(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function b(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];V(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||V(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Hn:Lr.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function x(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,V(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function S(e,t){return _(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),T(t),t.isVideoTexture&&u.delete(t),t.isHTMLTexture&&d.delete(t)}function w(e){let t=e.target;t.removeEventListener(`dispose`,w),D(t)}function T(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&E(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function E(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function D(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let O=0;function k(){O=0}function A(){return O}function j(e){O=e}function M(){let e=O;return e>=i.maxTextures&&V(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),O+=1,e}function N(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function P(t,i){let a=r.get(t);if(t.isVideoTexture&&be(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)V(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)V(`WebGLRenderer: Texture marked for update but image is incomplete`);else{se(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function F(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?se(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function I(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?se(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function ee(t,i){let a=r.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let te={[_t]:e.REPEAT,[vt]:e.CLAMP_TO_EDGE,[yt]:e.MIRRORED_REPEAT},ne={[bt]:e.NEAREST,[xt]:e.NEAREST_MIPMAP_NEAREST,[St]:e.NEAREST_MIPMAP_LINEAR,[Ct]:e.LINEAR,[wt]:e.LINEAR_MIPMAP_NEAREST,[Tt]:e.LINEAR_MIPMAP_LINEAR},re={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function L(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&V(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,te[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,te[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,te[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ne[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ne[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,re[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ie(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,C));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=N(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&E(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ae(e,t,n){return Math.floor(Math.floor(e/n)/t)}function oe(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ae(n.start,r.width,4),c=ae(t.start,r.width,4);n.start<=i+1&&a===c&&ae(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function se(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ie(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Lr.getPrimaries(Lr.workingColorSpace),r=o.colorSpace===``?null:Lr.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=g(o.image,!1,i.maxTextureSize);t=xe(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=b(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);L(c,o);let h,y=o.mipmaps,C=o.isVideoTexture!==!0,w=f.__version===void 0||l===!0,T=u.dataReady,E=S(o,t);if(o.isDepthTexture)m=x(o.format===Ut,o.type),w&&(C?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(y.length>0){C&&w&&n.texStorage2D(e.TEXTURE_2D,E,m,y[0].width,y[0].height);for(let t=0,i=y.length;t<i;t++)h=y[t],C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else C?(w&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&oe(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){C&&w&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,y[0].width,y[0].height,t.depth);for(let i=0,a=y.length;i<a;i++)if(h=y[i],o.format!==1023){if(r!==null){if(C){if(T){if(o.layerUpdates.size>0){let t=Yl(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else C?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{C&&w&&n.texStorage2D(e.TEXTURE_2D,E,m,y[0].width,y[0].height);for(let t=0,i=y.length;t<i;t++)h=y[t],o.format===1023?C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):C?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(C){if(w&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=Yl(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)C?(w&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(w){if(C)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(y.length>0){if(C&&w){let t=Se(y[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=y.length;t<i;t++)h=y[t],C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(C){if(w){let r=Se(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);_(o)&&v(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ce(t,o,s){if(o.image.length!==6)return;let c=ie(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Lr.getPrimaries(Lr.workingColorSpace),r=o.colorSpace===``?null:Lr.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=g(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=xe(o,m[e]);let h=m[0],y=a.convert(o.format,o.colorSpace),x=a.convert(o.type),C=b(o.internalFormat,y,x,o.normalized,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=S(o,h);L(e.TEXTURE_CUBE_MAP,o);let O;if(f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,h.width,h.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,y,x,i.data):y===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=Se(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,y,x,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,y,x,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,y,x,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,y,x,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,y,x,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,y,x,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,y,x,i.image[t])}}}_(o)&&v(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function le(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=b(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),R(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,ye(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ue(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=x(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;R(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ye(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ye(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=b(o.internalFormat,c,l,o.normalized,o.colorSpace);R(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ye(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ye(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function de(t,i,o){let c=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let l=r.get(i.depthTexture);if(l.__renderTarget=i,l.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),c){if(l.__webglInit===void 0&&(l.__webglInit=!0,i.depthTexture.addEventListener(`dispose`,C)),l.__webglTexture===void 0){l.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,l.__webglTexture),L(e.TEXTURE_CUBE_MAP,i.depthTexture);let t=a.convert(i.depthTexture.format),r=a.convert(i.depthTexture.type),o;i.depthTexture.format===1026?o=e.DEPTH_COMPONENT24:i.depthTexture.format===1027&&(o=e.DEPTH24_STENCIL8);for(let n=0;n<6;n++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0,o,i.width,i.height,0,t,r,null)}}else P(i.depthTexture,0);let u=l.__webglTexture,d=ye(i),f=c?e.TEXTURE_CUBE_MAP_POSITIVE_X+o:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)R(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)R(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function fe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)de(i.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?de(i.__webglFramebuffer[0],t,0):de(i.__webglFramebuffer,t,0)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ue(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ue(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function pe(t,n,i){let a=r.get(t);n!==void 0&&le(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&fe(t)}function me(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,w);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&R(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=b(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=ye(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ue(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),L(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)le(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else le(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);_(i)&&v(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),L(c,a),le(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),_(a)&&v(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),L(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)le(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else le(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);_(i)&&v(r),n.unbindTexture()}t.depthBuffer&&fe(t)}function he(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(_(a)){let t=y(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),v(t),n.unbindTexture()}}}let ge=[],_e=[];function ve(t){if(t.samples>0){if(R(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ge.length=0,_e.length=0,ge.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(ge.push(l),_e.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,_e)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ge))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function ye(e){return Math.min(i.maxSamples,e.samples)}function R(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function be(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function xe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Lr.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&V(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):H(`WebGLTextures: Unsupported texture color space:`,n)),t}function Se(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=M,this.resetTextureUnits=k,this.getTextureUnits=A,this.setTextureUnits=j,this.setTexture2D=P,this.setTexture2DArray=F,this.setTexture3D=I,this.setTextureCube=ee,this.rebindTextures=pe,this.setupRenderTarget=me,this.updateRenderTargetMipmap=he,this.updateMultisampleRenderTarget=ve,this.setupDepthRenderbuffer=fe,this.setupFrameBufferTexture=le,this.useMultisampledRTT=R,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function rp(e,t){function n(n,r=``){let i,a=Lr.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var ip=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ap=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,op=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ho(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ec({vertexShader:ip,fragmentShader:ap,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Y(new fc(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},sp=class extends rr{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new op,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new W,C=null,w=null,T=new ul;T.viewport=new Jr;let E=new ul;E.viewport=new Jr;let D=[T,E],O=new bl,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new ki,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new ki,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new ki,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,L.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?Ut:Ht,a=_.stencil?It:jt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Xr(d.textureWidth,d.textureHeight,{format:Vt,type:Et,depthTexture:new Bo(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Xr(f.framebufferWidth,f.framebufferHeight,{format:Vt,type:Et,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),L.setContext(r),L.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}let P=new G,F=new G;function I(e,t,n){P.setFromMatrixPosition(t.matrixWorld),F.setFromMatrixPosition(n.matrixWorld);let r=P.distanceTo(F),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function ee(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;ee(O,i);for(let e=0;e<a.length;e++)ee(a[e],i);a.length===2?I(O,T,E):O.projectionMatrix.copy(T.projectionMatrix),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),te(e,O,i)};function te(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=sr*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ne=null;function re(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new ul,o.layers.enable(n),o.viewport=new Jr,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Ho,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ne&&ne(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let L=new Zl;L.setAnimationLoop(re),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}},cp=new $r,lp=new K;lp.set(-1,0,0,0,1,0,0,0,1);function up(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Sc(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(cp.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(lp),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function dp(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return H(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=_(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?V(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):V(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var fp=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),pp=null;function mp(){return pp===null&&(pp=new bo(fp,16,16,Kt,Nt),pp.name=`DFG_LUT`,pp.minFilter=Ct,pp.magFilter=Ct,pp.wrapS=vt,pp.wrapT=vt,pp.generateMipmaps=!1,pp.needsUpdate=!0),pp}var hp=class{constructor(e={}){let{canvas:t=Xn(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Et}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([Jt,qt,Gt]),g=new Set([Et,jt,kt,It,Pt,Ft]),_=new Uint32Array(4),v=new Int32Array(4),y=new G,b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=Bn;let j=0,M=0,N=null,P=-1,F=null,I=new Jr,ee=new Jr,te=null,ne=new q(0),re=0,L=t.width,ie=t.height,ae=1,oe=null,se=null,ce=new Jr(0,0,L,ie),le=new Jr(0,0,L,ie),ue=!1,de=new wo,fe=!1,pe=!1,me=new $r,he=new G,ge=new Jr,_e={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ve=!1;function ye(){return N===null?ae:1}let R=n;function be(e,n){return t.getContext(e,n)}let xe,Se,z,Ce,B,we,Te,Ee,De,Oe,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,We,!1),t.addEventListener(`webglcontextrestored`,Ge,!1),t.addEventListener(`webglcontextcreationerror`,Ke,!1),R===null){let t=`webgl2`;if(R=be(t,e),R===null)throw be(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}He()}catch(e){throw t.removeEventListener(`webglcontextlost`,We,!1),t.removeEventListener(`webglcontextrestored`,Ge,!1),t.removeEventListener(`webglcontextcreationerror`,Ke,!1),H(`WebGLRenderer: `+e.message),e}function He(){xe=new Mu(R),xe.init(),ze=new rp(R,xe),Se=new su(R,xe,e,ze),z=new tp(R,xe),Se.reversedDepthBuffer&&d&&z.buffers.depth.setReversed(!0),O=R.createFramebuffer(),k=R.createFramebuffer(),A=R.createFramebuffer(),Ce=new Fu(R),B=new Ff,we=new np(R,xe,z,B,Se,ze,Ce),Te=new ju(T),Ee=new Ql(R),Be=new au(R,Ee),De=new Nu(R,Ee,Ce,Be),Oe=new Lu(R,De,Ee,Be,Ce),Ie=new Iu(R,Se,we),Ne=new cu(B),ke=new Pf(T,Te,xe,Se,Be,Ne),Ae=new up(T,B),je=new zf,Me=new Kf(xe),Fe=new iu(T,Te,z,Oe,p,s),Pe=new ep(T,Oe,Se),Ve=new dp(R,Ce,Se,z),Le=new ou(R,xe,Ce),Re=new Pu(R,xe,Ce),Ce.programs=ke.programs,T.capabilities=Se,T.extensions=xe,T.properties=B,T.renderLists=je,T.shadowMap=Pe,T.state=z,T.info=Ce}m!==1009&&(w=new zu(m,t.width,t.height,o,r,i));let Ue=new sp(T,R);this.xr=Ue,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let e=xe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=xe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ae},this.setPixelRatio=function(e){e!==void 0&&(ae=e,this.setSize(L,ie,!1))},this.getSize=function(e){return e.set(L,ie)},this.setSize=function(e,n,r=!0){Ue.isPresenting?V(`WebGLRenderer: Can't change size while VR device is presenting.`):(L=e,ie=n,t.width=Math.floor(e*ae),t.height=Math.floor(n*ae),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(L*ae,ie*ae).floor()},this.setDrawingBufferSize=function(e,n,r){L=e,ie=n,ae=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)H(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){V(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(ce)},this.setViewport=function(e,t,n,r){e.isVector4?ce.set(e.x,e.y,e.z,e.w):ce.set(e,t,n,r),z.viewport(I.copy(ce).multiplyScalar(ae).round())},this.getScissor=function(e){return e.copy(le)},this.setScissor=function(e,t,n,r){e.isVector4?le.set(e.x,e.y,e.z,e.w):le.set(e,t,n,r),z.scissor(ee.copy(le).multiplyScalar(ae).round())},this.getScissorTest=function(){return ue},this.setScissorTest=function(e){z.setScissorTest(ue=e)},this.setOpaqueSort=function(e){oe=e},this.setTransparentSort=function(e){se=e},this.getClearColor=function(e){return e.copy(Fe.getClearColor())},this.setClearColor=function(){Fe.setClearColor(...arguments)},this.getClearAlpha=function(){return Fe.getClearAlpha()},this.setClearAlpha=function(){Fe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Fe.getClearColor(),r=Fe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,R.clearBufferuiv(R.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,R.clearBufferiv(R.COLOR,0,v))}else r|=R.COLOR_BUFFER_BIT}t&&(r|=R.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&R.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,We,!1),t.removeEventListener(`webglcontextrestored`,Ge,!1),t.removeEventListener(`webglcontextcreationerror`,Ke,!1),Fe.dispose(),je.dispose(),Me.dispose(),B.dispose(),Te.dispose(),Oe.dispose(),Be.dispose(),Ve.dispose(),ke.dispose(),Ue.dispose(),Ue.removeEventListener(`sessionstart`,$e),Ue.removeEventListener(`sessionend`,et),tt.stop()};function We(e){e.preventDefault(),Qn(`WebGLRenderer: Context Lost.`),E=!0}function Ge(){Qn(`WebGLRenderer: Context Restored.`),E=!1;let e=Ce.autoReset,t=Pe.enabled,n=Pe.autoUpdate,r=Pe.needsUpdate,i=Pe.type;He(),Ce.autoReset=e,Pe.enabled=t,Pe.autoUpdate=n,Pe.needsUpdate=r,Pe.type=i}function Ke(e){H(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function qe(e){let t=e.target;t.removeEventListener(`dispose`,qe),Je(t)}function Je(e){Ye(e),B.remove(e)}function Ye(e){let t=B.get(e).programs;t!==void 0&&(t.forEach(function(e){ke.releaseProgram(e)}),e.isShaderMaterial&&ke.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=_e);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=dt(e,t,n,r,i);z.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=De.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Be.setup(i,r,s,n,c);let h,g=Le;if(c!==null&&(h=Ee.get(c),g=Re,g.setIndex(h)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*ye()),g.setMode(R.LINES)):g.setMode(R.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*ye()),i.isLineSegments?g.setMode(R.LINES):i.isLineLoop?g.setMode(R.LINE_LOOP):g.setMode(R.LINE_STRIP)}else i.isPoints?g.setMode(R.POINTS):i.isSprite&&g.setMode(R.TRIANGLES);if(i.isBatchedMesh){if(xe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ee.get(c).bytesPerElement:1,o=B.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(R,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function Xe(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),fe===!0&&Ne.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,st(e,t,r),e.side=0,e.needsUpdate=!0,st(e,t,r),e.side=2):st(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Me.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),pe=this.localClippingEnabled,fe=Ne.init(this.clippingPlanes,pe),fe===!0&&Ne.setGlobalState(this.clippingPlanes,t),D!==null&&Pe.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];Xe(o,n,t,e),r.add(o)}else Xe(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=B.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}xe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Ze=null;function Qe(e){Ze&&Ze(e)}function $e(){tt.stop()}function et(){tt.start()}let tt=new Zl;tt.setAnimationLoop(Qe),typeof self<`u`&&tt.setContext(self),this.setAnimationLoop=function(e){Ze=e,Ue.setAnimationLoop(e),e===null?tt.stop():tt.start()},Ue.addEventListener(`sessionstart`,$e),Ue.addEventListener(`sessionend`,et),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){H(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Ue.enabled===!0&&Ue.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ue.enabled===!0&&Ue.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Ue.cameraAutoUpdate===!0&&Ue.updateCamera(t),t=Ue.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=Me.get(e,C.length),x.init(t),x.state.textureUnits=we.getTextureUnits(),C.push(x),me.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),de.setFromProjectionMatrix(me,Kn,t.reversedDepth),pe=this.localClippingEnabled,fe=Ne.init(this.clippingPlanes,pe),b=je.get(e,S.length),b.init(),S.push(b),Ue.enabled===!0&&Ue.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&nt(e,t,-1/0,T.sortObjects)}nt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(oe,se),ve=Ue.enabled===!1||Ue.isPresenting===!1||Ue.hasDepthSensing()===!1,ve&&Fe.addToRenderList(b,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),fe===!0&&Ne.beginShadows();let i=x.state.shadowsArray;if(Pe.render(i,e,t),fe===!0&&Ne.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];it(n,r,e,a)}ve&&Fe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];rt(b,e,n,n.viewport)}}else r.length>0&&it(n,r,e,t),ve&&Fe.render(e),rt(b,e,t)}N!==null&&M===0&&(we.updateMultisampleRenderTarget(N),we.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),Be.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],we.setTextureUnits(x.state.textureUnits),fe===!0&&Ne.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function nt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)x.pushLightProbeGrid(e);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(de)){r&&ge.setFromMatrixPosition(e.matrixWorld).applyMatrix4(me);let i=Oe.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ge.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(de))){let i=Oe.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ge.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ge.copy(e.boundingSphere.center)),ge.applyMatrix4(e.matrixWorld).applyMatrix4(me)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ge.z,s,t)}}else a.visible&&b.push(e,i,a,n,ge.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)nt(i[e],t,n,r)}function rt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),fe===!0&&Ne.setGlobalState(T.clippingPlanes,n),r&&z.viewport(I.copy(r)),i.length>0&&at(i,t,n),a.length>0&&at(a,t,n),o.length>0&&at(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function it(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=xe.has(`EXT_color_buffer_half_float`)||xe.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new Xr(1,1,{generateMipmaps:!0,type:e?Nt:Et,minFilter:Tt,samples:Math.max(4,Se.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Lr.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ne),re=T.getClearAlpha(),re<1&&T.setClearColor(16777215,.5),T.clear(),ve&&Fe.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),fe===!0&&Ne.setGlobalState(T.clippingPlanes,r),at(e,n,r),we.updateMultisampleRenderTarget(a),we.updateRenderTargetMipmap(a),xe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,ot(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(we.updateMultisampleRenderTarget(a),we.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ne,re),d!==void 0&&(r.viewport=d),T.toneMapping=u}function at(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&ot(o,t,n,s,l,c)}}function ot(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function st(e,t,n){t.isScene!==!0&&(t=_e);let r=B.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=ke.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=ke.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Te.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,qe),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return lt(e,s),d}else s.uniforms=ke.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=ke.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ne.uniform),lt(e,s),r.needsLights=pt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=x.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function ct(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Kd.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function lt(e,t){let n=B.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ut(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];y.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(y))return n}return null}function dt(e,t,n,r,i){t.isScene!==!0&&(t=_e),we.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:Lr.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Te.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=B.get(r),y=x.state.lights;if(fe===!0&&(pe===!0||e!==F)){let t=e===F&&r.id===P;Ne.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ne.numPlanes||v.numIntersection!==Ne.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=x.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;b===!0&&(S=st(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,S,v));let C=!1,w=!1,E=!1,O=S.getUniforms(),k=v.uniforms;if(z.useProgram(S.program)&&(C=!0,w=!0,E=!0),r.id!==P&&(P=r.id,w=!0),v.needsLights){let e=ut(x.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,w=!0)}if(C||F!==e){z.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),O.setValue(R,`projectionMatrix`,e.projectionMatrix),O.setValue(R,`viewMatrix`,e.matrixWorldInverse);let t=O.map.cameraPosition;t!==void 0&&t.setValue(R,he.setFromMatrixPosition(e.matrixWorld)),Se.logarithmicDepthBuffer&&O.setValue(R,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&O.setValue(R,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,w=!0,E=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&O.setValue(R,`sunShadowMap`,y.state.sunShadowMap,we),y.state.directionalShadowMap.length>0&&O.setValue(R,`directionalShadowMap`,y.state.directionalShadowMap,we),y.state.spotShadowMap.length>0&&O.setValue(R,`spotShadowMap`,y.state.spotShadowMap,we),y.state.pointShadowMap.length>0&&O.setValue(R,`pointShadowMap`,y.state.pointShadowMap,we)),i.isSkinnedMesh){O.setOptional(R,i,`bindMatrix`),O.setOptional(R,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),O.setValue(R,`boneTexture`,e.boneTexture,we))}i.isBatchedMesh&&(O.setOptional(R,i,`batchingTexture`),O.setValue(R,`batchingTexture`,i._matricesTexture,we),O.setOptional(R,i,`batchingIdTexture`),O.setValue(R,`batchingIdTexture`,i._indirectTexture,we),O.setOptional(R,i,`batchingColorTexture`),i._colorsTexture!==null&&O.setValue(R,`batchingColorTexture`,i._colorsTexture,we));let A=n.morphAttributes;if((A.position!==void 0||A.normal!==void 0||A.color!==void 0)&&Ie.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,O.setValue(R,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(k.envMapIntensity.value=t.environmentIntensity),k.dfgLUT!==void 0&&(k.dfgLUT.value=mp()),w){if(O.setValue(R,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&ft(k,E),a&&r.fog===!0&&Ae.refreshFogUniforms(k,a),Ae.refreshMaterialUniforms(k,r,ae,ie,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;k.probesSH.value=e.texture,k.probesMin.value.copy(e.boundingBox.min),k.probesMax.value.copy(e.boundingBox.max),k.probesResolution.value.copy(e.resolution)}Kd.upload(R,ct(v),k,we)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Kd.upload(R,ct(v),k,we),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&O.setValue(R,`center`,i.center),O.setValue(R,`modelViewMatrix`,i.modelViewMatrix),O.setValue(R,`normalMatrix`,i.normalMatrix),O.setValue(R,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Ve.update(n,S),Ve.bind(n,S)}}return S}function ft(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function pt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=B.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),B.get(e.texture).__webglTexture=t,B.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=B.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=B.get(e);if(o.__useDefaultFramebuffer!==void 0){z.bindFramebuffer(R.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest,z.viewport(I),z.scissor(ee),z.setScissorTest(te),P=-1;return}if(o.__webglFramebuffer===void 0)we.setupRenderTarget(e);else if(o.__hasExternalTextures)we.rebindTextures(e,B.get(e.texture).__webglTexture,B.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&B.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);we.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=B.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&we.useMultisampledRTT(e)===!1?B.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest}else I.copy(ce).multiplyScalar(ae).floor(),ee.copy(le).multiplyScalar(ae).floor(),te=ue;if(n!==0&&(r=O),z.bindFramebuffer(R.FRAMEBUFFER,r)&&z.drawBuffers(e,r),z.viewport(I),z.scissor(ee),z.setScissorTest(te),i){let r=B.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=B.get(e.textures[t]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=B.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,t.__webglTexture,n)}P=-1};function mt(e){let t=B.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Se.textureFormatReadable(e.format),t.__typeReadable=Se.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){H(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){z.bindFramebuffer(R.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let u=mt(o);if(u.__formatReadable===!1){H(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){H(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&R.readPixels(t,n,r,i,ze.convert(c),ze.convert(l),a)}finally{let e=N===null?null:B.get(N).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=B.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){z.bindFramebuffer(R.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let d=mt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.bufferData(R.PIXEL_PACK_BUFFER,a.byteLength,R.STREAM_READ),R.readPixels(t,n,r,i,ze.convert(l),ze.convert(u),0),R.bindBuffer(R.PIXEL_PACK_BUFFER,null);let p=N===null?null:B.get(N).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,p);let m=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await tr(R,m,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,a),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),R.deleteBuffer(f),R.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;we.setTexture2D(e,0),R.copyTexSubImage2D(R.TEXTURE_2D,n,0,0,o,s,i,a),z.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=ze.convert(t.format),_=ze.convert(t.type),v;t.isData3DTexture?(we.setTexture3D(t,0),v=R.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(we.setTexture2DArray(t,0),v=R.TEXTURE_2D_ARRAY):(we.setTexture2D(t,0),v=R.TEXTURE_2D),z.activeTexture(R.TEXTURE0),z.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,t.flipY),z.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),z.pixelStorei(R.UNPACK_ALIGNMENT,t.unpackAlignment);let y=z.getParameter(R.UNPACK_ROW_LENGTH),b=z.getParameter(R.UNPACK_IMAGE_HEIGHT),x=z.getParameter(R.UNPACK_SKIP_PIXELS),S=z.getParameter(R.UNPACK_SKIP_ROWS),C=z.getParameter(R.UNPACK_SKIP_IMAGES);z.pixelStorei(R.UNPACK_ROW_LENGTH,h.width),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,h.height),z.pixelStorei(R.UNPACK_SKIP_PIXELS,l),z.pixelStorei(R.UNPACK_SKIP_ROWS,u),z.pixelStorei(R.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=B.get(e),r=B.get(t),h=B.get(n.__renderTarget),g=B.get(r.__renderTarget);z.bindFramebuffer(R.READ_FRAMEBUFFER,h.__webglFramebuffer),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(e).__webglTexture,i,d+n),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,B.get(t).__webglTexture,a,m+n)),R.blitFramebuffer(l,u,o,s,f,p,o,s,R.DEPTH_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||B.has(e)){let n=B.get(e),r=B.get(t);z.bindFramebuffer(R.READ_FRAMEBUFFER,k),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,n.__webglTexture,i),T?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,r.__webglTexture,a),i===0?T?R.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):R.copyTexSubImage2D(v,a,f,p,l,u,o,s):R.blitFramebuffer(l,u,o,s,f,p,o,s,R.COLOR_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?R.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h);z.pixelStorei(R.UNPACK_ROW_LENGTH,y),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,b),z.pixelStorei(R.UNPACK_SKIP_PIXELS,x),z.pixelStorei(R.UNPACK_SKIP_ROWS,S),z.pixelStorei(R.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&R.generateMipmap(v),z.unbindTexture()},this.initRenderTarget=function(e){B.get(e).__webglFramebuffer===void 0&&we.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?we.setTextureCube(e,0):e.isData3DTexture?we.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?we.setTexture2DArray(e,0):we.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,z.reset(),Be.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Lr._getDrawingBufferColorSpace(e),t.unpackColorSpace=Lr._getUnpackColorSpace()}},gp={inline:`一字型（三面靠墙）`,corner:`方形转角（两面靠墙）`,quadrant:`扇弧转角（两面靠墙）`,open:`开放式花洒（无玻璃门）`},_p=e=>e.kind===`shower`||e.kind===`fp-shower`;function vp(e){let t=e.w,n=e.d;if((e.showerShape??`inline`)===`quadrant`){let r=e.showerDoorSide===`right`?-1:1;return[new W(r*t/2,n/2),...Array.from({length:33},(e,i)=>{let a=Math.PI/2*i/32;return new W(r*(t/2-t*Math.cos(a)),n/2-n*Math.sin(a))})]}return[new W(-t/2,-n/2),new W(t/2,-n/2),new W(t/2,n/2),new W(-t/2,n/2)]}function yp(e,t){let n=new Di;n.name=e.showerShape===`open`?`开放式花洒`:`推拉门淋浴房`;let r=e.showerShape??`inline`,i=(e.showerOpening??0)/100,a=new Oc({color:7831424,metalness:.8,roughness:.28}),o=r===`open`?void 0:t?t.clone():new Oc({color:13230039,transparent:!0,opacity:.3,roughness:.12});if(o&&(o.side=2),r!==`open`){let t=new Oc({color:15657698,roughness:.5}),r=new sc(new Cs(vp(e)),{depth:40,bevelEnabled:!1});r.rotateX(Math.PI/2),r.translate(0,40,0);let i=new Y(r,t);i.name=`淋浴房底盘`,n.add(i)}let s=(e,t,r,i)=>{let o=t.clone().sub(e),s=new Y(new Go(r,r,o.length(),10),a);s.quaternion.setFromUnitVectors(new G(0,1,0),o.normalize()),s.position.copy(e).add(t).multiplyScalar(.5),s.name=i,n.add(s)},c=(e,t)=>(n,r=0)=>{let i=e.clone().lerp(t,n),a=t.clone().sub(e).normalize();return i.add(new W(-a.y,a.x).multiplyScalar(r))},l=(t,n=0)=>{let i=Math.PI/2;return new W((r===`quadrant`&&e.showerDoorSide===`right`?-1:1)*(e.w/2-18-(e.w-36-n)*Math.cos(t*i)),e.d/2-18-(e.d-36-n)*Math.sin(t*i))},u=(e,t,i,a,c)=>{let l=r===`quadrant`?24:1,u=[],d=[];for(let n=0;n<=l;n++){let r=e(t+(i-t)*n/l,a);if(u.push(r.x,70,r.y,r.x,1960,r.y),n<l){let e=n*2;d.push(e,e+1,e+2,e+1,e+3,e+2)}}let f=new Oa;f.setAttribute(`position`,new J(u,3)),f.setIndex(d),f.computeVertexNormals();let p=new Y(f,o);p.name=c?`推拉活动玻璃`:`固定玻璃`,n.add(p);for(let n of[t,i]){let t=e(n,a);s(new G(t.x,65,t.y),new G(t.x,1970,t.y),5,`玻璃竖边密封条`)}if(c){let n=e(t<.5?i-.035:t+.035,a+25);s(new G(n.x,900,n.y),new G(n.x,1150,n.y),8,`移门拉手`);for(let n of[t+.035,i-.035]){let t=e(n,a);s(new G(t.x,1955,t.y),new G(t.x,1985,t.y),14,`移门滑轮`)}}},d=(e,t)=>{for(let t of[55,1990]){let r=new Y(new hc(new ns(Array.from({length:49},(n,r)=>{let i=e(r/48);return new G(i.x,t,i.y)})),48,t===55?8:16,8,!1),a);r.name=`推拉门连续导轨`,n.add(r)}t?(u(e,0,.25,0,!1),u(e,.75,1,0,!1),u(e,.24-.23*i,.505-.23*i,18,!0),u(e,.495+.23*i,.76+.23*i,18,!0)):u(e,0,1,0,!1)},f=c(new W(-e.w/2+18,-e.d/2+18),new W(e.w/2-18,-e.d/2+18)),p=e.showerDoorSide??`front`,m=c(new W((p===`right`?1:-1)*(e.w/2-18),-e.d/2+18),new W((p===`right`?1:-1)*(e.w/2-18),e.d/2-18)),h=p===`right`?m:(e,t)=>m(1-e,-(t??0));r===`quadrant`?d(l,!0):r===`corner`?(d(f,p===`front`),d(h,p!==`front`)):r!==`open`&&d(p===`front`?f:h,!0);let g=e.d/2-35;s(new G(0,1e3,g),new G(0,1900,g),12,`花洒升降杆`),s(new G(0,1900,g),new G(0,2030,g-180),10,`花洒弯管`);let _=new Y(new Go(95,95,12,24),a);if(_.position.set(0,2025,g-180),_.name=`花洒顶喷`,n.add(_),s(new G(-65,1050,g),new G(65,1050,g),24,`花洒混水阀`),r!==`open`){let t=new Y(new Uo(160,4,50),a);t.position.set(0,43,e.d/2-90),t.name=`淋浴地漏`,n.add(t)}return n}function bp(e,t=``){if(e.showerShape===`open`){let n=e.d/2-80;return`<g class="furniture ${e.kind}"${t}><circle class="floorplan-furniture-shape"${t} cx="0" cy="${n}" r="65" fill="#fff" stroke="#718886" stroke-width="12"/><circle class="floorplan-furniture-shape"${t} cx="0" cy="${n}" r="25" fill="#718886"/></g>`}let n=vp(e).map(e=>`${e.x},${e.y}`).join(` `),r=e.showerShape===`quadrant`,i=e.showerDoorSide??`front`,a=r||i===`front`?`M${-e.w*.18} ${-e.d*.3}h${e.w*.36}m-35 -25l35 25-35 25`:`M${(i===`right`?1:-1)*e.w*.3} ${-e.d*.18}v${e.d*.36}m-25 -35l25 35 25-35`;return`<g class="furniture ${e.kind}"${t}><polygon class="floorplan-furniture-shape"${t} points="${n}" fill="#e4edf2" stroke="#778b8b" stroke-width="12"/><path d="${a}" fill="none" stroke="#718886" stroke-width="12"/><circle cx="0" cy="${e.d/2-80}" r="35" fill="#fff" stroke="#718886" stroke-width="10"/></g>`}var xp=new G;function Sp(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;xp.copy(t),xp[r]=0,xp.normalize();let l=.5*o/(o+s),u=1-xp.angleTo(e)/c;return Math.sign(xp[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Cp=class e extends Uo{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new G,c=new G,l=new G(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new G,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=Sp(m,c,`z`,`y`,i,n),f[a+1]=1-Sp(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-Sp(m,c,`z`,`y`,i,n),f[a+1]=1-Sp(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-Sp(m,c,`x`,`z`,i,e),f[a+1]=Sp(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-Sp(m,c,`x`,`z`,i,e),f[a+1]=1-Sp(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-Sp(m,c,`x`,`y`,i,e),f[a+1]=1-Sp(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=Sp(m,c,`x`,`y`,i,e),f[a+1]=1-Sp(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function wp(e){e=e.replace(`#`,``),e.length===3&&(e=e.split(``).map(e=>e+e).join(``));let t=parseInt(e,16);return[t>>16&255,t>>8&255,t&255]}function Tp(e,t){let n=e=>Math.max(0,Math.min(255,Math.round(t>1?e+(255-e)*(t-1)*2:e*t)));return`#`+wp(e).map(e=>n(e).toString(16).padStart(2,`0`)).join(``)}var Ep=`stroke="#3d3a34" stroke-width="1" vector-effect="non-scaling-stroke"`,Z=(e,t,n,r,i,a=``)=>`<rect x="${e}" y="${t}" width="${Math.max(0,n)}" height="${Math.max(0,r)}" fill="${i}" ${Ep} ${a}/>`,Dp=(e,t,n,r,i,a=``)=>`<ellipse cx="${e}" cy="${t}" rx="${Math.max(0,n)}" ry="${Math.max(0,r)}" fill="${i}" ${Ep} ${a}/>`,Op=(e,t,n,r,i=``)=>`<line x1="${e}" y1="${t}" x2="${n}" y2="${r}" ${Ep} ${i}/>`,kp=(e,t=`none`,n=``)=>`<path d="${e}" fill="${t}" ${Ep} ${n}/>`,Ap=`stroke-dasharray="4 3"`;function jp(e,t,n,r,i){let a=-t/2,o=-n/2,s=Math.min(t,n);switch(e){case`bed`:{let e=Z(a,o,t,n,`#fbf8f2`,`rx="30"`)+Z(a,o,t,Math.min(90,n*.05),Tp(r,.62),`rx="20"`),i=Math.min(360,n*.18),s=o+150;if(t>=1300){let n=(t-240)/2;e+=Z(a+80,s,n,i,`#fff`,`rx="70"`)+Z(a+160+n,s,n,i,`#fff`,`rx="70"`)}else e+=Z(a+80,s,t-160,i,`#fff`,`rx="70"`);let c=s+i+110,l=o+n-15-c;return e+=Z(a+15,c,t-30,l,r,`rx="40"`)+kp(`M${a+15} ${c+300}H${a+t-15}`,`none`,Ap),e+=kp(`M${a+t-15-Math.min(420,t*.3)} ${c}L${a+t-15} ${c}L${a+t-15} ${c+Math.min(420,t*.3)}Z`,Tp(r,1.12)),e}case`sofa`:case`armchair`:{let i=n*.24,s=Math.min(200,t*.13),c=e===`armchair`?1:t>2200?3:2,l=(t-2*s)/c,u=Tp(r,.85),d=Z(a,o,t,n,u,`rx="60"`);for(let e=0;e<c;e++)d+=Z(a+s+e*l,o+i,l,n-i-40,r,`rx="40"`);return d+Z(a,o,t,i,u,`rx="50"`)+Z(a,o,s,n,u,`rx="50" data-part="sofa-arm"`)+Z(a+t-s,o,s,n,u,`rx="50" data-part="sofa-arm"`)}case`cornersofa`:{let e=Math.min(950,n*.56,t*.4),i=Tp(r,.85),s=kp(`M${a} ${o}H${a+t}V${o+e}H${a+e}V${o+n}H${a}Z`,i),c=(t-220-200)/2;return s+=Z(a+220,o+220,c,e-220-30,r,`rx="40"`)+Z(a+220+c,o+220,c,e-220-30,r,`rx="40"`)+Z(a+220,o+e,e-220-30,n-e-200,r,`rx="40"`),s+Z(a,o,t,220,i,`rx="50"`)+Z(a,o,220,n,i,`rx="50"`)+Z(a+t-200,o,200,e,i,`rx="50"`)+Z(a,o+n-200,e,200,i,`rx="50"`)}case`nightstand`:return Z(a,o,t,n,r,`rx="30"`)+`<circle r="${s*.24}" fill="#fff6dd" ${Ep}/><circle r="${s*.08}" fill="${Tp(r,.8)}" ${Ep}/>`;case`wardrobe`:{let e=Z(a,o,t,n,r)+Op(a+50,0,a+t-50,0);for(let r=a+160;r<a+t-100;r+=180)e+=Op(r-45,-n*.28,r+45,n*.28,`opacity=".6"`);return e}case`cabinet`:case`shoecab`:return Z(a,o,t,n,r)+Op(a,o+n,a+t,o);case`dresser`:return Z(a,o,t,n,r,`rx="20"`)+Z(a+t*.2,o,t*.6,55,`#dfe9ee`);case`desk`:return Z(a,o,t,n,r,`rx="20"`)+Z(-t*.18,o+50,t*.36,45,`#555`)+Z(-t*.14,o+n*.45,t*.28,n*.28,`#f4f4f4`,`rx="10"`);case`chair`:return Z(a+25,o+n*.16,t-50,n*.84,r,`rx="60"`)+Z(a,o,t,n*.2,Tp(r,.78),`rx="40"`);case`bookshelf`:{let e=Z(a,o,t,n,r);for(let r=a+400;r<a+t-50;r+=400)e+=Op(r,o,r,o+n);return e}case`baycushion`:return Z(a,o,t,n,r,`rx="60"`)+Z(a+60,o+80,t-120,Math.min(300,n*.2),`#fff`,`rx="60"`)+Z(a+60,o+n-80-Math.min(300,n*.2),t-120,Math.min(300,n*.2),`#fff`,`rx="60"`);case`coffeetable`:return Z(a,o,t,n,r,`rx="80"`)+Z(a+60,o+60,t-120,n-120,Tp(r,1.06),`rx="50"`);case`tvstand`:return Z(a,o,t,n,r)+Z(a+t*.15,o+30,t*.7,55,`#3a3a3a`);case`rug`:return Z(a,o,t,n,r,`rx="40" fill-opacity=".6"`)+Z(a+90,o+90,t-180,n-180,`none`,`rx="30" stroke-dasharray="3 3" opacity=".6"`);case`plant`:{let e=`<circle r="${s/2}" fill="${r}" fill-opacity=".85" ${Ep}/>`;for(let t=0;t<8;t++)e+=`<ellipse cx="0" cy="${-s*.27}" rx="${s*.1}" ry="${s*.21}" transform="rotate(${t*45})" fill="${Tp(r,.8)}" ${Ep}/>`;return e+`<circle r="${s*.1}" fill="#8a6a4a" ${Ep}/>`}case`table`:return Z(a,o,t,n,r,`rx="30"`)+Z(a+50,o+50,t-100,n-100,`none`,`rx="20" opacity=".4"`);case`roundtable`:return Dp(0,0,t/2,n/2,r)+Dp(0,0,t/2-50,n/2-50,`none`,`opacity=".4"`);case`counter`:return Z(a,o,t,n,r)+Op(a,o+n-40,a+t,o+n-40,Ap);case`stove`:{let e=Z(a,o,t,n,`#2f2f2f`,`rx="20"`),r=s*.26;return(t/n>1.4?[[-t/4,0],[t/4,0]]:[[-t/4,-n/4],[t/4,-n/4],[-t/4,n/4],[t/4,n/4]]).forEach(([t,n])=>e+=`<circle cx="${t}" cy="${n}" r="${r}" fill="none" stroke="#bbb" stroke-width="1" vector-effect="non-scaling-stroke"/><circle cx="${t}" cy="${n}" r="${r*.45}" fill="#666"/>`),e}case`ksink`:return Z(a,o,t,n,r,`rx="20"`)+Z(a+t*.06,o+n*.18,t*.42,n*.66,`#fff`,`rx="50"`)+Z(a+t*.52,o+n*.18,t*.42,n*.66,`#fff`,`rx="50"`)+`<circle cx="0" cy="${o+n*.09}" r="22" fill="#999"/>`;case`fridge`:return Z(a,o,t,n,r,`rx="30"`)+Op(a,o+n*.14,a+t,o+n*.14)+Op(0,o+n*.14,0,o+n)+Z(-70,o+n*.5,40,n*.25,`#aab`)+Z(30,o+n*.5,40,n*.25,`#aab`);case`toilet`:return Z(a+t*.04,o,t*.92,n*.27,r,`rx="30"`)+Dp(0,o+n*.27+n*.365,t*.5,n*.365,r)+Dp(0,o+n*.27+n*.4,t*.3,n*.24,`#eef4f7`);case`squatToilet`:{let e=Z(a,o,t,n,r,`rx="35"`)+Dp(0,0,t*.22,n*.32,`#d9e1e3`);for(let r of[-1,1])for(let i of[-.2,-.08,.04,.16])e+=Op(r*t*.31-t*.06,n*i,r*t*.31+t*.06,n*i);return e}case`vanity`:return Z(a,o,t,n,r,`rx="20"`)+Dp(0,o+n*.57,Math.min(t*.32,260),n*.28,`#fff`)+`<circle cx="0" cy="${o+n*.17}" r="26" fill="#999"/>`;case`shower`:return Z(a,o,t,n,r)+(i===`left`?Op(a+t,o,a+t,o+n):i===`right`?Op(a,o,a,o+n):Op(a,o+n,a+t,o+n))+`<circle r="45" fill="#fff" ${Ep}/>`;case`bathtub`:return Z(a,o,t,n,r,`rx="40"`)+Z(a+80,o+80,t-160,n-160,`#fff`,`rx="${s*.33}"`)+`<circle cx="${a+t-260}" cy="0" r="35" fill="#ccc" ${Ep}/>`;case`washer`:case`dryer`:return Z(a,o,t,n,r,`rx="30"`)+Z(a,o,t,n*.14,Tp(r,.9))+`<circle cy="${n*.06}" r="${s*.34}" fill="#fff" ${Ep}/><circle cy="${n*.06}" r="${s*.24}" fill="${e===`dryer`?`#e9dccb`:`#cfdde4`}" ${Ep}/>`;case`crib`:{let e=Z(a,o,t,n,r,`rx="20"`)+Z(a+45,o+45,t-90,n-90,`#fff`,`rx="20"`);for(let r=a+90;r<a+t-60;r+=90)e+=Op(r,o,r,o+45,`opacity=".5"`)+Op(r,o+n-45,r,o+n,`opacity=".5"`);return e}case`beanbag`:return Dp(0,0,t/2,n/2,r)+Dp(-t*.04,-n*.06,t*.3,n*.28,Tp(r,1.12),`opacity=".9"`);case`sidetable`:return Dp(0,0,t/2,n/2,r)+Dp(0,0,t*.12,n*.12,`none`,`opacity=".5"`);case`floorlamp`:return`<circle r="${s*.5}" fill="#fff6dd" fill-opacity=".85" ${Ep}/><circle r="${s*.32}" fill="none" ${Ep} ${Ap}/><circle r="${s*.07}" fill="${r}" ${Ep}/>`;case`island`:return Z(a,o,t,n,r)+Op(a,o+n-250,a+t,o+n-250,Ap);case`barstool`:return`<circle r="${s/2}" fill="${r}" ${Ep}/><circle r="${s*.3}" fill="${Tp(r,1.15)}" ${Ep}/>`;case`waterheater`:return Z(a,o,t,n,r,`rx="${n/2}" ${Ap}`)+Op(a+t*.2,0,a+t*.8,0,Ap);case`tv`:return Z(a,o,t,n,r,`rx="10"`);case`aircon`:return Z(a,o,t,n,r,`rx="30"`)+Op(a+40,o+n*.72,a+t-40,o+n*.72)+Op(a+40,o+n*.86,a+t-40,o+n*.86);case`acwall`:{let e=Z(a,o,t,n,r,`rx="30" ${Ap}`);return[.25,.5,.75].forEach(r=>e+=Op(a+t*r,o+n*.45,a+t*r,o+n,`${Ap} opacity=".6"`)),e}case`dishwasher`:return Z(a,o,t,n,r,`rx="15"`)+Op(a,o+n-70,a+t,o+n-70)+Z(a+t*.3,o+n-45,t*.4,25,`#888`);case`ovencol`:return Z(a,o,t,n,r)+Op(a,o,a+t,o+n)+Op(a+t,o,a,o+n);case`purifier`:return Z(a,o,t,n,r,`rx="60"`)+Z(a+45,o+45,t-90,n-90,`none`,`rx="40" ${Ap}`);case`officechair`:{let e=``;for(let t=0;t<5;t++)e+=`<line x1="0" y1="0" x2="0" y2="${s*.48}" transform="rotate(${t*72+36})" stroke="#555" stroke-width="2" vector-effect="non-scaling-stroke"/>`;return e+Z(a+t*.12,o+n*.22,t*.76,n*.78,r,`rx="80"`)+Z(a+t*.15,o,t*.7,n*.2,Tp(r,.78),`rx="40"`)+Z(a,o+n*.3,t*.12,n*.45,Tp(r,.7),`rx="30"`)+Z(a+t*.88,o+n*.3,t*.12,n*.45,Tp(r,.7),`rx="30"`)}case`piano`:{let e=Z(a,o,t,n*.55,r,`rx="10"`)+Z(a+40,o+n*.55,t-80,n*.45,Tp(r,1.4),`rx="10"`),i=a+90,s=t-180,c=n*.2;e+=Z(i,o+n*.55,s,c,`#faf8f3`);for(let t=1;t<26;t++)e+=Op(i+s*t/26,o+n*.55,i+s*t/26,o+n*.55+c,`opacity=".5"`);return e}case`treadmill`:return Z(a,o,t,n,r,`rx="50"`)+Z(a+90,o+320,t-180,n-400,`#1c1c1e`,`rx="25"`)+Z(a,o,t,230,Tp(r,1.4),`rx="40"`);default:return Z(a,o,t,n,r)}}function Mp(e,t){let n=e=>e/1e3,r=new Map;function i(e,t={}){let n=e+JSON.stringify(t);if(!r.has(n)){let i=new Oc({color:e,roughness:.7,...t});r.set(n,i)}return r.get(n)}function a(e){return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}let o=e=>typeof e==`string`?i(e):e,s=e=>(e.castShadow=e.receiveShadow=!0,e),c=(e,t)=>s(new Y(e,o(t))),l=(e,t=0,n=0,r=0)=>(e.rotation.set(t,n,r),e);function u(e,t,n,r,i=0,a=0,o=0){let s=c(new Uo(e,t,n),r);return s.position.set(i,a+t/2,o),s}function d(e,t,n,r,i=0,a=0,o=0,s=.04){let l=c(new Cp(e,t,n,3,Math.min(s,e/2-.001,t/2-.001,n/2-.001)),r);return l.position.set(i,a+t/2,o),l}function f(e,t,n,r,i=0,a=0,o=0,s=28){let l=c(new Go(e,t,n,s),r);return l.position.set(i,a+n/2,o),l}function p(e,t,n=0,r=0,i=0,a=40){let o=c(new dc(e.map(([e,t])=>new W(Math.max(e,1e-4),t)),a),t);return o.position.set(n,r,i),o}function m(e,t,n,r,i=n,a=12){let o=new G(...e),s=new G(...t),l=c(new Go(i,n,o.distanceTo(s),a),r);return l.position.copy(o).add(s).multiplyScalar(.5),l.quaternion.setFromUnitVectors(new G(0,1,0),s.sub(o).normalize()),l}let h=(e,t,n,r=40)=>c(new hc(new ns(e.map(e=>new G(...e)),!1,`centripetal`),r,t,10),n);function g(e,t,n,r,i=0,a=0,o=0,s=24){let l=c(new pc(1,s,Math.round(s*.7)),r);return l.scale.set(e,t,n),l.position.set(i,a,o),l}function _(e,t,n,r=0,i=0,a=0){let o=c(new mc(e,t,10,48),n);return o.rotation.x=Math.PI/2,o.position.set(r,i,a),o}function v(e,t,n){let r=new Cs,i=-e/2,a=-t/2;return n=Math.min(n,e/2-.001,t/2-.001),r.moveTo(i+n,a),r.lineTo(i+e-n,a),r.quadraticCurveTo(i+e,a,i+e,a+n),r.lineTo(i+e,a+t-n),r.quadraticCurveTo(i+e,a+t,i+e-n,a+t),r.lineTo(i+n,a+t),r.quadraticCurveTo(i,a+t,i,a+t-n),r.lineTo(i,a+n),r.quadraticCurveTo(i,a,i+n,a),r}function y(e,t,n,r,i,a,o=0,s=0,l=0){let u=v(e,t,i);u.holes.push(v(e-2*r,t-2*r,Math.max(.004,i-r)));let d=new sc(u,{depth:n,bevelEnabled:!1,curveSegments:10});d.rotateX(-Math.PI/2);let f=c(d,a);return f.position.set(o,s,l),f}let b=(e,t=.8)=>`#`+new q(e).multiplyScalar(t).getHexString(),x=(e,t=.2)=>`#`+new q(e).lerp(new q(`#ffffff`),t).getHexString(),S=(e,t,n,r,i,a=.05,o=.02)=>[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([s,c])=>e.add(m([s*(t/2-a),0,c*(n/2-a)],[s*(t/2-a),r,c*(n/2-a)],o*.7,i,o))),C=()=>i(`#cfd2d4`,{metalness:.9,roughness:.25}),w=()=>i(`#eef0f2`,{metalness:1,roughness:.08}),T=()=>i(`#b9b3a8`,{metalness:.85,roughness:.3}),E=()=>i(`#2b2b2d`,{metalness:.6,roughness:.4}),D=()=>i(`#dfeaee`,{metalness:.55,roughness:.06}),O=(e={})=>i(`#fbfbf9`,{roughness:.12,...e}),k=e=>i(e,{roughness:.96}),A=e=>i(e,{roughness:.55}),j=(e=`#1a2636`)=>i(`#0b0e13`,{roughness:.1,metalness:.3,emissive:e,emissiveIntensity:.35}),M=(e=`#fff4dc`,t=`#ffdca0`,n=.5)=>i(e,{emissive:t,emissiveIntensity:n,roughness:.9,side:2});function N(e,t,n,r,i,a){let o=T(),s=new Di;s.add(n?u(.01,t,.01,o,0,-t/2,.028):u(t,.01,.01,o,0,-.005,.028)),[-1,1].forEach(e=>s.add(n?u(.008,.008,.028,o,0,e*(t/2-.015)-.004,.014):u(.008,.008,.028,o,e*(t/2-.015),-.004,.014))),s.position.set(r,i,a),e.add(s)}function P(e,t,n,r){let i=f(.011,.014,.02,T(),t,n-.01,r+.01,16);i.rotation.x=Math.PI/2,e.add(i,g(.014,.014,.008,T(),t,n,r+.022,12))}function F(e,t,n,r,i,a,o,s,c,l=`bar`,f=null){let p=.005,m=r/o,h=i/s,g=a+.018;e.add(u(r,i,.002,`#2a2724`,t+r/2,n,a+.001));for(let r=0;r<o;r++)for(let i=0;i<s;i++){let s=t+m*(r+.5),_=n+h*i,v=h<.4&&m>=h;if(e.add(d(m-p,h-p,.018,c,s,_+p/2,a+.009,.003)),l===`none`)continue;if(l===`edge`){e.add(u(m-.05,.01,.006,`#3c3a37`,s,_+h-p-.018,g));continue}if(v){l===`knob`?P(e,s,_+h/2,g):N(e,Math.min(.3,m*.45),!1,s,_+h/2,g);continue}let y=Math.min(.45,h*.35),b=o===1?s+m/2-.045:r%2?s-m/2+.04:s+m/2-.04,x=Math.min(_+h-.05-y/2,Math.max(_+.05+y/2,f??_+h/2));l===`knob`?P(e,b,x,g):N(e,y,!0,b,x,g)}}let I=(e,t)=>[[0,0],[e*.65,0],[e,t*.32],[e*.92,t*.62],[e*.42,t*.86],[e*.5,t]];function ee(e,t,n,r,a,o,s,c,l=!0){if(e.add(p(I(a,o),i(s,{roughness:.35,side:2}),t,n,r,32)),!l)return;let u=[`#f3e6d8`,`#e8b4a0`,`#f6d27a`,`#ffffff`];for(let i=0;i<5;i++){let a=i*1.26+c()*.4,s=.03+c()*.05,l=[t+Math.cos(a)*s,n+o+.12+c()*.14,r+Math.sin(a)*s];e.add(m([t,n+o*.6,r],l,.003,`#6f8f4a`,.003,6),g(.022,.018,.022,u[i%4],...l,12))}}function te(e,t,n,r,i=1){e.add(p([[0,0],[.06*i,0],[.075*i,.05*i],[.08*i,.12*i],[.055*i,.2*i],[.018*i,.25*i],[.012*i,.3*i]],O({roughness:.3}),t,n,r,32)),e.add(p([[.13*i,0],[.1*i,.18*i]],M(`#f6ecd9`,`#ffdca0`,.35),t,n+.26*i,r,40),g(.03*i,.03*i,.03*i,M(`#fff`,`#ffe2b0`,1),t,n+.31*i,r,12))}let ne=(e,t,n,r,i)=>e.add(p([[0,0],[t*.6,0],[t*.72,.008],[t,.02]],O({side:2}),n,r,i,32)),re=t?.clone()??new kc({color:13625071,roughness:.05,transparent:!0,opacity:.28,depthWrite:!1,side:2}),L=i(`#5d6166`,{roughness:.5,metalness:.4});function ie(e){let t=new Di,r=n(e.w),o=n(e.d),v=e.color||`#ddd`,T=-o/2,P=a(Math.round(e.w*7+e.d*13+e.cx+e.cy));switch(e.type){case`bed`:{let e=A(`#8d7258`),n=k(v),i=Math.max(3,Math.round(r/.28)),a=(r-.04)/i;t.add(u(r-.12,.06,o-.14,`#4a3e33`,0,0,.03),d(r,.24,o-.08,e,0,.06,.04,.015)),t.add(d(r,1.08,.06,e,0,0,T+.03,.012));for(let e=0;e<i;e++)t.add(d(a-.006,.62,.06,k(b(v,.8)),-r/2+.02+a*(e+.5),.42,T+.08,.025));let s=o-.13,c=s*.66,f=o/2-.015-c/2;t.add(d(r-.06,.22,s,`#f6f3ee`,0,.3,T+.11+s/2,.07)),t.add(d(r+.02,.27,c,n,0,.32,f,.04),d(r+.024,.06,.22,k(`#fbfaf7`),0,.545,f-c/2+.11,.025)),t.add(d(r+.05,.285,.42,k(b(v,.62)),0,.31500000000000006,o/2-.35,.03));let p=r>=1.3?2:1,m=(r-.16-(p-1)*.06)/p;for(let e=0;e<p;e++){let n=-r/2+.08+m/2+e*(m+.06);t.add(l(d(m,.15,.42,k(`#ffffff`),n,.51,T+.34,.07),-.28),l(d(m*.62,.3,.1,k(e?`#efe7da`:b(v,.7)),n,.52,T+.54,.045),-.3))}break}case`sofa`:case`armchair`:{let n=k(v),i=k(b(v,.88)),a=Math.min(.18,r*.14),s=e.type===`armchair`?1:r>2.2?3:2,c=(r-2*a)/s,u=Math.min(.2,o*.24),f=.12,p=o-u-.02;S(t,r,o,f,A(`#3a3027`),.07,.018),t.add(d(r,.16,o,i,0,f,0,.03),d(r,.73,u,i,0,f,T+u/2,.06)),[-1,1].forEach(e=>t.add(d(a,.5,o,i,e*(r/2-a/2),f,0,.07)));for(let e=0;e<s;e++){let i=-r/2+a+c/2+e*c;t.add(d(c-.012,.15,p,n,i,.28,T+u+p/2,.055),l(d(c-.03,.44,.16,n,i,.42,T+u+.08,.07),-.16))}s>1?[-1,1].forEach(e=>t.add(l(d(.42,.42,.12,k(e<0?`#ece5d8`:b(v,.7)),e*(r/2-a-.26),.44,T+u+.22,.06),-.3,e*-.25))):t.add(l(d(.4,.26,.1,k(`#ece5d8`),0,.45,T+u+.2,.05),-.25));break}case`cornersofa`:{let e=Math.min(.95,o*.56,r*.4),n=.2,i=k(v),a=k(b(v,.88)),s=.1,c=(r-n-.2)/2;[[-r/2+.07,T+.07],[r/2-.07,T+.07],[r/2-.07,T+e-.07],[-r/2+.07,o/2-.07],[-r/2+e-.07,o/2-.07],[-r/2+e-.07,T+e-.07]].forEach(([e,n])=>t.add(m([e,0,n],[e,s,n],.012,A(`#3a3027`),.018))),t.add(d(r,.18,e,a,0,s,T+e/2,.03),d(e,.18,o-e+.02,a,-r/2+e/2,s,T+e+(o-e)/2-.01,.03)),t.add(d(r,.72,n,a,0,s,T+n/2,.06),d(n,.72,o,a,-r/2+n/2,s,0,.06),d(.2,.5,e,a,r/2-.1,s,T+e/2,.07),d(e,.5,.2,a,-r/2+e/2,s,o/2-.1,.07));for(let a=0;a<2;a++){let o=-r/2+n+c/2+a*c;t.add(d(c-.012,.15,e-n-.02,i,o,.28,T+n+(e-n)/2,.055),l(d(c-.04,.42,.16,i,o,.4,T+n+.07,.07),-.16))}t.add(d(e-n-.02,.15,o-e-.22,i,-r/2+n+(e-n)/2,.28,T+e+(o-e-.2)/2,.055));let u=o-.2-n-.18,f=Math.max(1,Math.round(u/.75));for(let e=0;e<f;e++)t.add(l(d(.16,.42,u/f-.03,i,-r/2+n+.07,.4,T+n+.18+u/f*(e+.5),.07),0,0,.16));t.add(l(d(.42,.42,.12,k(`#ece5d8`),-r/2+n+.3,.44000000000000006,T+n+.24,.06),-.35,.6),l(d(.4,.4,.12,k(b(v,.7)),r/2-.5,.44000000000000006,T+n+.2,.06),-.3,-.25));break}case`nightstand`:{let e=A(v);S(t,r,o,.1,A(`#5a4a3b`),.04,.014),t.add(d(r,.4,o-.02,e,0,.1,-.01,.012)),F(t,-r/2+.02,.12,r-.04,.36,o/2-.02,1,2,e,`bar`),te(t,-r*.12,.5,-o*.12),t.add(u(.16,.025,.22,`#2f5d62`,r*.24,.5,.04),u(.14,.02,.2,`#e6dccd`,r*.24,.525,.04));break}case`wardrobe`:case`cabinet`:case`shoecab`:{let n=i(v,{roughness:.55}),a=o/2-.02;if(e.type===`wardrobe`){let e=Math.max(1,Math.round(r/.5));t.add(u(r-.02,.08,o-.06,`#4a4641`,0,0,-.03),u(r,2.12,o-.02,n,0,.08,-.01)),F(t,-r/2,.08,r,2.1,a,e,1,n,`bar`,1.05),t.add(u(r,.02,o-.02,b(v,.9),0,2.18,-.01))}else if(e.type===`shoecab`){let e=.16,i=Math.max(1,Math.round(r/.45));t.add(u(r,.84,o-.02,n,0,e,-.01),u(r-.04,.01,.03,M(`#fff7e6`,`#ffe9c4`,.8),0,.15,a-.06)),F(t,-r/2,e,r,.84,a,i,1,n,`edge`),t.add(d(r+.01,.025,o,A(b(v,.8)),0,1,0,.006)),t.add(d(.22,.015,.14,A(`#6b543f`),-r*.25,1.025,0,.006)),ee(t,r*.28,1.025,-.03,.05,.2,`#d8cfc2`,P)}else{let e=.85,s=Math.max(1,Math.round(r/.5));S(t,r,o,.1,A(`#3a3027`),.05,.016),t.add(u(r,.72,o-.02,n,0,.1,-.01)),F(t,-r/2,.62,r,.2,a,s,1,n,`bar`),F(t,-r/2,.1,r,.52,a,s,1,n,`bar`,.52),t.add(d(r+.02,.03,o+.01,A(b(v,.78)),0,.82,0,.008)),ee(t,r*.3,e,0,.07,.24,`#e9e2d6`,P),t.add(l(u(.3,.38,.02,A(`#3a3027`),-r*.25,e,T+.06),-.12),l(u(.25,.33,.005,`#d9cfbf`,-r*.25,.88,T+.075),-.12)),t.add(p([[0,0],[.05,0],[.12,.06],[.13,.07]],i(`#b8a58c`,{roughness:.5,side:2}),0,e,.02,32));for(let e=0;e<3;e++)t.add(g(.035,.035,.035,[`#d98c4a`,`#c9ad4f`,`#b5463a`][e],Math.cos(e*2.1)*.04,.895,.02+Math.sin(e*2.1)*.04,14))}break}case`dresser`:{let e=A(v),n=Math.min(.34,r*.3);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([n,i])=>t.add(m([n*(r/2-.04),0,i*(o/2-.04)],[n*(r/2-.05),.58,i*(o/2-.05)],.012,e,.02))),t.add(u(r-.04,.14,o-.04,e,0,.58),d(r,.03,o,e,0,.72,0,.008)),F(t,-r/2+.03,.585,r-.06,.13,o/2-.02,2,1,e,`knob`);let a=new Y(new mc(n,.018,12,64),A(b(v,.7)));a.position.set(0,.77+n,T+.04),s(a);let c=new Y(new Wo(n,64),D());c.position.set(0,.77+n,T+.035),t.add(a,c,u(.08,.03,.06,A(b(v,.7)),0,.75,T+.04)),[[`#e7c9b5`,.03,.09],[`#b9d0d8`,.025,.12],[`#f0e3cf`,.02,.07]].forEach(([e,n,a],o)=>t.add(f(n,n,a,i(e,{roughness:.15,transparent:!0,opacity:.8}),r*.25+o*.06,.75,.02))),t.add(d(.16,.06,.1,A(`#6b543f`),-r*.28,.75,.03,.01));break}case`desk`:{let e=A(v),n=E();t.add(d(r,.025,o,e,0,.72,0,.006)),[-1,1].forEach(e=>{let i=e*(r/2-.06);t.add(u(.03,.72,.03,n,i,0,o/2-.06),u(.03,.72,.03,n,i,0,T+.06),u(.03,.03,o-.1,n,i,0,0),u(.03,.03,o-.1,n,i,.69,0))}),t.add(u(r-.12,.04,.015,n,0,.66,T+.06),u(.4,.09,o-.12,e,r/2-.32,.63,0)),N(t,.16,!1,r/2-.32,.675,o/2-.06);let i=.745,a=T+.15;t.add(d(.22,.012,.16,n,0,i,a,.004),m([0,i,a-.02],[0,.9450000000000001,a-.03],.012,n)),t.add(d(.62,.37,.02,`#1d1d1f`,0,.865,a-.04,.006),u(.6,.33,.002,j(`#27405c`),0,.895,a-.029)),t.add(d(.42,.015,.13,`#e8e8ea`,0,i,.06,.004),d(.4,.004,.11,`#d2d2d6`,0,.759,.06,.002),g(.03,.015,.05,`#e8e8ea`,.3,.757,.07,16));let s=-r/2+.15,c=T+.12;t.add(f(.07,.075,.02,n,s,i,c,28),h([[s,.765,c],[s,1.045,c+.03],[s+.12,1.165,c+.1]],.008,n));let l=f(.02,.06,.1,n,s+.14,1.085,c+.12,24);l.rotation.x=.5,t.add(l),t.add(f(.04,.038,.09,O({roughness:.3}),r/2-.15,i,.05,20),d(.2,.015,.28,`#3b5566`,-r/2+.3,i,.1,.004));break}case`chair`:{let e=A(`#6b543f`),n=k(v),i=.44;[[-1,1],[1,1]].forEach(([n])=>t.add(m([n*(r/2-.04),0,o/2-.05],[n*(r/2-.05),i,o/2-.07],.012,e,.018))),[-1,1].forEach(n=>t.add(m([n*(r/2-.04),0,T+.03],[n*(r/2-.05),.86,T+.07],.012,e,.018))),t.add(u(r-.08,.025,.02,e,0,.15,o/2-.06),u(r-.08,.025,.02,e,0,.15,T+.05)),[-1,1].forEach(n=>t.add(u(.02,.025,o-.12,e,n*(r/2-.045),.18,0))),t.add(u(r-.06,.04,o-.1,e,0,.41000000000000003,0),d(r-.04,.05,o-.08,n,0,i,.005,.022)),t.add(l(d(r-.08,.15,.025,e,0,.66,T+.065,.012),-.12),l(u(r-.08,.025,.02,e,0,.52,T+.055),-.12));break}case`bookshelf`:{let e=1.8,n=.022,a=A(v),s=[`#b88a6a`,`#6f8f8a`,`#d9c08c`,`#9aa58c`,`#a8675e`,`#e6dccd`,`#7d8ea3`,`#c9bfae`];t.add(u(r,e,.012,A(b(v,.85)),0,0,T+.006),u(n,e,o,a,-r/2+n/2),u(n,e,o,a,r/2-n/2),u(r-2*n,.06,o-.03,a,0,0,0));for(let e=0;e<=5;e++){let c=e<5?.06+e*.3436:1.778;if(t.add(u(r-2*n,n,o-.012,a,0,c,.006)),e===5)break;let l=c+n,d=r/2-n-.01,f=-r/2+n+.01,p=P()<.55?f+P()*(r-.45):99;for(;f<d-.03;){if(f>=p){if(p=99,P()<.5)ee(t,f+.07,l,0,.045,.16,s[Math.floor(P()*8)],P,!1);else for(let e=0;e<3;e++)t.add(u(.2-e*.02,.028,o*.7,i(s[Math.floor(P()*8)],{roughness:.8}),f+.1,l+e*.028,.01));f+=.2;continue}if(P()<.07){f+=.03+P()*.05;continue}let e=.018+P()*.03,n=Math.min(.3216-.03,.17+P()*.13),r=o*(.62+P()*.22);if(f+e>d)break;t.add(u(e,n,r,i(s[Math.floor(P()*8)],{roughness:.75}),f+e/2,l,o/2-.015-r/2)),f+=e+.002}}break}case`baycushion`:t.add(d(r,.08,o,k(v),0,.45,0,.03)),t.add(l(d(r-.1,.34,.14,k(`#ffffff`),0,.52,T+.14,.06),.25),l(d(r-.1,.34,.14,k(`#f0e6d6`),0,.52,o/2-.14,.06),-.25)),t.add(d(r*.8,.04,.3,k(b(v,.7)),0,.53,o*.12,.02),d(.28,.015,.2,A(`#8d7258`),0,.53,-o*.15,.006),f(.035,.03,.06,O(),0,.545,-o*.15,20));break;case`coffeetable`:{let e=i(v,{roughness:.35}),n=A(`#3a3027`);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([e,i])=>t.add(m([e*(r/2-.05),0,i*(o/2-.05)],[e*(r/2-.07),.365,i*(o/2-.07)],.012,n,.02))),t.add(d(r,.035,o,e,0,.365,0,.015),d(r-.12,.02,o-.12,A(b(v,.85)),0,.12,0,.006)),t.add(u(.3,.03,.22,`#2f5d62`,r*.2,.14,0),u(.26,.025,.19,`#d9b36c`,r*.2,.17,.01)),t.add(d(.38,.015,.24,A(`#6b543f`),-r*.2,.4,0,.006),u(.22,.025,.16,`#e6dccd`,-r*.22,.415,0)),t.add(p([[0,0],[.025,0],[.035,.07],[.034,.08]],O({side:2}),-r*.12,.415,.06,20)),ee(t,r*.24,.4,-.05,.055,.18,`#e9e2d6`,P);break}case`tvstand`:{let e=i(v,{roughness:.5}),n=Math.max(2,Math.round(r/.6));S(t,r,o,.1,E(),.08,.012),t.add(d(r,.4,o-.02,e,0,.1,-.01,.01)),F(t,-r/2+.005,.105,r-.01,.39,o/2-.02,n,1,e,`edge`),t.add(d(1.45,.84,.025,i(`#18181a`,{roughness:.4,metalness:.3}),0,.95,T+.03,.004),u(1.43,.81,.002,j(),0,.962,T+.0435)),t.add(d(.9,.06,.09,`#2a2a2c`,0,.5,-.02,.02),u(.86,.045,.002,k(`#3a3a3c`),0,.507,.026)),ee(t,r/2-.25,.5,0,.06,.26,`#d8cfc2`,P),t.add(u(.25,.035,.18,`#a9433b`,-r/2+.3,.5,0),u(.22,.03,.16,`#e6dccd`,-r/2+.3,.535,0));break}case`rug`:[[r,o,.01,v,0],[r-.16,o-.16,.002,b(v,.82),.01],[r-.26,o-.26,.002,x(v,.12),.0115]].forEach(([e,n,r,a,o])=>{let s=u(e,r,n,i(a,{roughness:1}),0,o+.002);s.castShadow=!1,t.add(s)});break;case`plant`:{let e=Math.min(r,o)/2,n=.9+e*1.6,a=i(`#d9d2c5`,{roughness:.6}),s=[i(`#5f8f4e`,{roughness:.6,side:2}),i(`#79a862`,{roughness:.6,side:2})];t.add(p([[0,0],[e*.4,0],[e*.44,.02],[e*.54,.36],[e*.57,.4],[e*.52,.4],[e*.5,.37],[0,.37]],a,0,0,0,36),f(e*.49,e*.49,.005,`#4a3a2c`,0,.368,0,28)),t.add(m([0,.37,0],[.02,n*.62,-.01],.016,`#6b5540`,.009));let c=20+Math.round(e*36),l=Math.sqrt(e/.25);for(let e=0;e<c;e++){let r=e/c,i=e*2.399+P()*.3,a=(.14+P()*.08)*(1.1-r*.4)*l,o=.03+P()*.08*l,d=new Di;d.position.set(0,n*(.42+.58*r),0),d.rotation.set(0,-i,.1+r*.5+P()*.3,`YXZ`);let f=g(a/2,.005,a*.27,s[e%2],o+a/2,0,0,16);f.rotation.z=-.3,d.add(u(o,.005,.005,`#6f8f4a`,o/2,0,0),f),t.add(d)}break}case`table`:{let e=i(v,{roughness:.4}),n=A(b(v,.55)),a=Math.max(1,Math.round(r/.62)),s=.75;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([e,i])=>t.add(m([e*(r/2-.08),0,i*(o/2-.08)],[e*(r/2-.1),.715,i*(o/2-.1)],.016,n,.026))),t.add(d(r,.035,o,e,0,.715,0,.012),u(r-.22,.07,o-.22,n,0,.645)),t.add(u(r*.7,.003,.32,k(`#b9a58c`),0,s,0));for(let e=0;e<a;e++)[-1,1].forEach(n=>{let c=-r/2+r/a*(e+.5),l=n*(o/2-.17);t.add(u(.38,.003,.28,k(`#e7dfd1`),c,s,l)),ne(t,.12,c,.753,l),t.add(f(.03,.026,.1,i(`#dfeef3`,{transparent:!0,opacity:.35,roughness:.05}),c+.15,.753,l-n*.1,16))});ee(t,0,.753,0,.06,.2,`#e9e2d6`,P);break}case`roundtable`:{let e=Math.min(.25,r*.3),n=A(`#4a3e33`),a=.75;t.add(p([[e,0],[e,.015],[e*.8,.035],[.06,.12],[.045,.35],[.05,.6],[.12,.69],[.18,.715]],n,0,0,0,40),f(r/2,r/2,.035,i(v,{roughness:.4}),0,.715,0,64));for(let e=0;e<4;e++){let n=e*Math.PI/2+.4,i=r/2-.17;ne(t,.11,Math.cos(n)*i,a,Math.sin(n)*i)}ee(t,0,a,0,.05,.18,`#e9e2d6`,P);break}case`counter`:{let e=i(v,{roughness:.45}),n=i(`#dcd7cf`,{roughness:.22}),a=Math.max(1,Math.round(r/.6)),s=o/2-.04;if(t.add(u(r-.01,.1,o-.1,`#4a4641`,0,0,-.05),u(r,.72,o-.04,e,0,.1,-.02)),F(t,-r/2,.64,r,.18,s,a,1,e,`bar`),F(t,-r/2,.1,r,.54,s,a,1,e,`bar`,.56),t.add(d(r+.01,.04,o,n,0,.82,0,.004),u(r,.62,.01,i(`#efece6`,{roughness:.3}),0,.86,T+.005)),t.add(u(r,.7,.33,e,0,1.48,T+.165)),F(t,-r/2,1.48,r,.7,T+.33,a,1,e,`bar`,1.56),t.add(u(r-.04,.01,.02,M(`#fff7e6`,`#ffe9c4`,.8),0,1.47,T+.29)),r>=.8){t.add(d(.36,.018,.25,A(`#c9a27a`),-r/2+.3,.86,0,.005)),[.07,.06,.05].forEach((e,n)=>t.add(f(e,e,.16-n*.03,i([`#e9e2d6`,`#d6cfc3`,`#bfb6a8`][n],{roughness:.4}),r/2-.15-n*.15,.86,T+.1,24))),t.add(f(.05,.045,.14,O({roughness:.3}),r/2-.6,.86,T+.1,20));for(let e=0;e<4;e++)t.add(m([r/2-.6,.9,T+.1],[r/2-.6+(e-1.5)*.018,1.1,T+.1+(e%2-.5)*.02],.005,A(`#8d7258`),.006,6))}break}case`stove`:{let e=i(`#b9bec3`,{metalness:.8,roughness:.3});t.add(d(r,.012,o,i(`#0d0d0e`,{roughness:.06,metalness:.3}),0,.862,0,.004)),(r/o>1.4?[[-r/4,0],[r/4,0]]:[[-r/4,-o/4],[r/4,-o/4],[-r/4,o/4],[r/4,o/4]]).forEach(([e,n])=>{t.add(f(.085,.09,.008,`#2b2b2b`,e,.874,n,32),f(.045,.05,.014,i(`#6b5a45`,{metalness:.7,roughness:.35}),e,.874,n,28),f(.028,.028,.022,`#1a1a1a`,e,.874,n,20));for(let r=0;r<5;r++){let i=r*Math.PI*2/5;t.add(l(u(.07,.014,.012,`#1c1c1c`,e+Math.cos(i)*.1,.874,n+Math.sin(i)*.1),0,-i))}t.add(f(.02,.022,.018,`#222`,e,.874,o/2-.04,20))}),t.add(d(r,.06,.5,e,0,1.55,T+.25,.01),u(.3,.72,.26,e,0,1.61,T+.13)),t.add(l(u(r-.02,.3,.008,i(`#15181b`,{roughness:.05,metalness:.5}),0,1.58,T+.38),-.9),u(.16,.012,.003,i(`#101214`,{emissive:`#6fd0ff`,emissiveIntensity:.6}),0,1.575,T+.502));break}case`ksink`:{let e=i(`#c7ccd1`,{metalness:.85,roughness:.28}),n=i(`#9aa1a8`,{metalness:.8,roughness:.35}),a=r>=.75,s=a?r*.42:r*.7,c=o*.66;t.add(u(r,.008,o,e,0,.862,0)),(a?[-r*.23,r*.23]:[0]).forEach(r=>t.add(y(s,c,.02,.015,.04,e,r,.862,.03),u(s-.03,.002,c-.03,n,r,.87,.03),f(.03,.03,.003,w(),r,.872,.03,20)));let d=a?0:r*.3,p=w();t.add(f(.025,.028,.03,p,d,.87,T+.06,20),h([[d,.9,T+.06],[d,1.12,T+.06],[d,1.17,T+.1],[d,1.14,T+.18],[d,1.08,T+.2]],.012,p)),t.add(l(u(.012,.012,.09,p,d+.035,.98,T+.09),-.3));break}case`fridge`:{let e=i(v,{metalness:.45,roughness:.28}),n=o/2-.05;t.add(u(r-.02,.06,o-.06,`#2a2c2e`,0,0,-.03),d(r,1.74,o-.05,e,0,.06,-.025,.02),u(r-.01,1.73,.003,`#2a2c2e`,0,.065,n+.0015)),r>.85?([-1,1].forEach(i=>{t.add(d(r/2-.004,1.72,.04,e,i*r/4,.07,n+.023,.012)),N(t,.8,!0,i*.035,1.05,n+.043)}),t.add(u(.1,.14,.003,j(`#2a6f8f`),-r/4,1.25,n+.044))):(t.add(d(r-.006,1.06,.04,e,0,.72,n+.023,.012),d(r-.006,.64,.04,e,0,.07,n+.023,.012)),N(t,.5,!0,-r/2+.06,1.05,n+.043),N(t,r*.5,!1,0,.64,n+.043),t.add(u(.08,.1,.003,j(`#2a6f8f`),r*.22,1.4,n+.044)));break}case`toilet`:{let e=O(),n=r*.45,a=T+o*.62,s=o*.37/n,c=w();t.add(d(r*.88,.4,o*.24,e,0,.36,T+o*.12,.04),d(r*.92,.03,o*.27,e,0,.76,T+o*.135,.012),f(.022,.022,.006,c,0,.79,T+o*.135,20));let l=p([[0,0],[n*.62,0],[n*.66,.02],[n*.56,.12],[n*.62,.22],[n*.92,.33],[n,.37]],e,0,0,a,40),m=f(n*1.01,n*1.01,.022,i(`#f4f4f2`,{roughness:.2}),0,.37,a,40),h=f(n*.97,n*.99,.02,i(`#f4f4f2`,{roughness:.2}),0,.392,a,40);l.scale.z=m.scale.z=h.scale.z=s,t.add(l,m,h),[-1,1].forEach(e=>t.add(u(.03,.02,.03,c,e*r*.18,.39,a-n*s-.005)));break}case`squatToilet`:{let e=O(),n=i(`#c9d3d5`,{roughness:.4});t.add(d(r,.025,o,e,0,0,0,.012)),t.add(g(r*.22,.003,o*.32,n,0,.026,0));for(let e of[-1,1])for(let i of[-.2,-.08,.04,.16])t.add(u(r*.12,.002,.006,n,e*r*.31,.025,o*i));break}case`vanity`:{let e=i(v,{roughness:.5}),n=i(`#fafafa`,{roughness:.18}),a=r>=1.1?2:1,s=o-.04,c=w();t.add(d(r,.45,s,e,0,.33,T+s/2,.008)),F(t,-r/2+.005,.335,r-.01,.44,o/2-.04,a,2,e,`edge`),t.add(d(r,.03,o,n,0,.78,0,.006));let m=Math.min(.19,r/a*.36);for(let e=0;e<a;e++){let n=a===1?0:e?r/4:-r/4;t.add(p([[0,0],[m*.55,0],[m*.85,.03],[m,.1],[m*.97,.12]],O({side:2}),n,.81,.03,40),f(.018,.018,.003,c,n,.812,.03,16)),t.add(f(.02,.022,.02,c,n,.81,T+.06,16),h([[n,.83,T+.06],[n,1.03,T+.06],[n,1.07,T+.11],[n,1.03,T+.15]],.01,c),l(u(.01,.01,.06,c,n,1.05,T+.04),.4))}let g=Math.min(r*.9,a*.7);t.add(d(g+.02,.82,.02,M(`#fff7e6`,`#ffe9c4`,.9),0,1.14,T+.01,.01),u(g,.8,.01,D(),0,1.15,T+.025)),t.add(f(.028,.028,.12,i(`#c8b8a6`,{roughness:.3}),r/2-.08,.81,T+.1,16),d(.18,.03,.12,k(`#e9e2d6`),-r/2+.12,.81,.05,.012));break}case`shower`:{let n=w(),a=-r/4;if(t.add(d(r,.05,o,i(`#f4f4f2`,{roughness:.3}),0,0,0,.01),u(r*.6,.003,.05,i(`#9aa1a8`,{metalness:.8,roughness:.3}),0,.05,T+.08)),e.showerDoorSide===`left`||e.showerDoorSide===`right`){let n=(e.showerDoorSide===`left`?1:-1)*(r/2-.005),i=u(.01,1.95,o,re,n,.05,0);i.castShadow=!1,t.add(i),t.add(u(.02,1.95,.02,L,n,.05,-o/2+.01),u(.02,1.95,.02,L,n,.05,o/2-.01)),t.add(u(.02,.015,o,L,n,1.985,0))}else{let e=u(r,1.95,.01,re,0,.05,o/2-.005);e.castShadow=!1,t.add(e),t.add(u(.02,1.95,.02,L,r/2-.01,.05,o/2-.01),u(.02,1.95,.03,L,-r/2+.01,.05,o/2-.005)),t.add(u(r,.015,.02,L,0,1.985,o/2-.005))}t.add(d(.14,.1,.04,n,a,1,T+.02,.01),m([a,1.1,T+.03],[a,1.95,T+.03],.012,n)),t.add(h([[a,1.95,T+.03],[a,2.02,T+.06],[a,2.03,T+.22]],.01,n),d(.24,.012,.24,n,a,2.02,T+.25,.004)),t.add(l(f(.015,.02,.2,n,a+.1,1.25,T+.05,16),.25),g(.03,.012,.03,n,a+.1,1.47,T+.08,16)),t.add(u(.26,.012,.1,O(),r/2-.2,1.2,T+.05)),[[`#e6dccd`,.03,.18],[`#2f5d62`,.025,.15],[`#f4f4f2`,.028,.12]].forEach(([e,n,a],o)=>t.add(f(n,n,a,i(e,{roughness:.3}),r/2-.28+o*.07,1.212,T+.05,16)));break}case`bathtub`:{let e=O(),n=.56,a=.07,s=w();t.add(y(r,o,n,a,.14,e),u(r-.1,.12,o-.1,e,0,0,0),u(r-2*a+.004,.004,o-2*a+.004,i(`#bfe0ea`,{roughness:.03,transparent:!0,opacity:.6}),0,.4,0));let c=r/2-a/2;t.add(h([[c,.54,0],[c,.66,0],[c-.06,.6900000000000001,0],[c-.13,.65,0]],.014,s)),[-1,1].forEach(e=>t.add(f(.02,.02,.04,s,c,n,e*.1,16))),t.add(l(d(.08,.16,.3,e,-r/2+a+.06,.44000000000000006,0,.04),0,0,-.5),d(.22,.05,.16,k(`#e9e2d6`),c-.05,n,o/2-.1,.02));break}case`washer`:case`dryer`:{let n=i(v,{roughness:.35}),a=Math.min(r,o)*.25,c=o/2-.02;t.add(u(r-.02,.04,o-.04,`#8f969b`,0,0,-.02),d(r,.81,o-.02,n,0,.04,-.01,.025)),t.add(u(r-.04,.1,.006,x(v,.3),0,.72,c+.003),d(.18,.07,.01,n,-r/2+.12,.735,c+.006,.004)),t.add(u(.12,.035,.003,j(`#1f6f6a`),r*.14,.745,c+.007));let l=f(.03,.03,.02,w(),-r*.02,.75,c+.016,28);l.rotation.x=Math.PI/2,t.add(l);let p=new Y(new Wo(a,40),i(`#1b1f22`,{roughness:.6}));p.position.set(0,.4,c+.004),t.add(p);let m=new Y(new mc(a+.02,.022,14,48),i(`#c7cfd5`,{metalness:.7,roughness:.25}));m.position.set(0,.4,c+.016),s(m),t.add(m);let h=a*1.42,g=new Y(new pc(h,32,12,0,Math.PI*2,0,.78),i(e.type===`dryer`?`#4a4038`:`#26343d`,{roughness:.04,metalness:.2,transparent:!0,opacity:.8}));g.rotation.x=Math.PI/2,g.position.set(0,.4,c+.012-h*Math.cos(.78)),t.add(g),t.add(u(r-.06,.004,.003,`#b9c3ca`,0,.08,c+.002));break}case`crib`:{let e=A(v);t.add(d(r-.09,.12,o-.09,k(`#ffffff`),0,.3,0,.04),u(r-.06,.025,o-.06,e,0,.28)),[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([n,i])=>t.add(d(.045,.95,.045,e,n*(r/2-.022),0,i*(o/2-.022),.008),g(.028,.028,.028,e,n*(r/2-.022),.97,i*(o/2-.022),14))),[-1,1].forEach(n=>{let i=n*(o/2-.022),a=n*(r/2-.022);t.add(d(r-.05,.035,.03,e,0,.88,i,.008),d(r-.05,.035,.03,e,0,.25,i,.008),d(.03,.035,o-.05,e,a,.88,0,.008),d(.03,.035,o-.05,e,a,.25,0,.008));for(let n=-r/2+.09;n<r/2-.05;n+=.075)t.add(m([n,.28,i],[n,.88,i],.009,e,.009,8));for(let n=-o/2+.09;n<o/2-.05;n+=.075)t.add(m([a,.28,n],[a,.88,n],.009,e,.009,8))}),t.add(d(r*.5,.03,o-.14,k(`#f3d9c9`),r*.12,.42,0,.015),d(.3,.06,.2,k(`#fbfaf7`),-r/2+.22,.42,0,.03));let n=-r*.3+.1,i=`#c9a27a`;t.add(g(.05,.06,.045,i,n,.5,.12),g(.045,.042,.04,i,n,.59,.12),g(.016,.016,.01,i,n-.032,.625,.12),g(.016,.016,.01,i,n+.032,.625,.12));break}case`beanbag`:{let e=i(v,{roughness:.95});t.add(g(r*.5,.3,o*.5,e,0,.3,0,40),g(r*.42,.22,o*.22,e,0,.5,T+o*.26,32));break}case`sidetable`:{let e=Math.min(r,o)/2,n=E();t.add(p([[e*.55,0],[e*.55,.012],[.03,.035],[.018,.3],[.025,.5],[.08,.52]],n,0,0,0,40),f(e,e*.98,.025,i(v,{roughness:.35}),0,.52,0,48)),t.add(u(.16,.02,.12,`#4f6b8a`,-e*.25,.545,0)),ee(t,e*.35,.545,-e*.1,.035,.12,`#e9e2d6`,P,!1);break}case`floorlamp`:{let e=Math.min(r,o)/2,n=i(v,{roughness:.35,metalness:.5});t.add(p([[0,0],[e*.55,0],[e*.58,.012],[e*.5,.03],[.02,.035]],n,0,0,0,40),m([0,.03,0],[0,1.36,0],.011,n)),t.add(p([[e*.85,0],[e*.55,.36]],M(`#f6ecd9`,`#ffdca0`,.45),0,1.22,0,48),g(.035,.035,.035,M(`#fff`,`#ffe2b0`,1.2),0,1.36,0,12)),t.add(_(e*.85,.004,n,0,1.22,0),_(e*.55,.004,n,0,1.58,0));break}case`island`:{let e=i(v,{roughness:.45}),n=i(`#dcd7cf`,{roughness:.2}),a=o-.3,s=Math.max(1,Math.round((r-.1)/.6)),c=new Di,l=a/2-.03;c.add(u(r-.12,.1,a-.08,`#4a4641`,0,0,-.04),u(r-.1,.74,a-.03,e,0,.1,-.015)),F(c,-r/2+.05,.64,r-.1,.2,l,s,1,e,`bar`),F(c,-r/2+.05,.1,r-.1,.54,l,s,1,e,`bar`,.56),c.rotation.y=Math.PI,c.position.z=T+a/2,t.add(c),t.add(d(r,.05,o,n,0,.84,0,.006)),[-1,1].forEach(e=>t.add(u(.04,.84,o,n,e*(r/2-.02),0,0))),t.add(p([[0,0],[.06,0],[.14,.06],[.15,.07]],i(`#6b543f`,{roughness:.5,side:2}),r*.22,.89,0,32));for(let e=0;e<4;e++)t.add(g(.04,.04,.04,[`#d98c4a`,`#9fbf5a`,`#b5463a`,`#e6c14f`][e],r*.22+Math.cos(e*1.6)*.05,.935+(e===3?.04:0),Math.sin(e*1.6)*.05,14));ee(t,-r*.25,.89,-.05,.05,.22,`#e9e2d6`,P);break}case`barstool`:{let e=Math.min(r,o)/2,n=E(),a=.7;[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([r,i])=>t.add(m([r*e*.72,0,i*e*.72],[r*e*.4,a,i*e*.4],.011,n))),t.add(_(Math.SQRT2*e*.592,.008,n,0,.28,0),f(e*.55,e*.55,.02,n,0,.69,0,32)),t.add(p([[0,0],[e*.85,0],[e*.95,.02],[e*.97,.045],[e*.9,.07],[0,.075]],i(v,{roughness:.6}),0,a,0,40));break}case`waterheater`:{let e=Math.min(o/2,.23),n=r-.06,a=1.95,s=T+e+.02,l=i(v,{roughness:.35}),p=i(`#cfd4d8`,{roughness:.4}),h=c(new Go(e,e,n,40),l);h.rotation.z=Math.PI/2,h.position.set(0,a,s),t.add(h),[-1,1].forEach(r=>t.add(g(.035,e*.99,e*.99,p,r*n/2,a,s,32),u(.05,e*1.1,.02,`#9a9ea3`,r*n*.3,a-e*.55,T+.01))),t.add(d(.2,.09,.02,`#e7eaec`,n*.18,1.9,s+e*.93,.008),u(.07,.03,.002,j(`#2f8f7a`),n*.18-.04,1.93,s+e*.93+.011)),[[-n*.3,`#3b7bbf`],[-n*.18,`#c0463a`]].forEach(([n,r])=>t.add(m([n,a-e*.8,s],[n,1.3,s],.012,C()),f(.02,.02,.03,r,n,1.5,s,12)));break}case`tv`:{let e=r*.5625,n=1.2-e/2,a=T+.03;t.add(d(r*.6,e*.6,.03,`#222`,0,n+e*.2,T+.015,.01)),t.add(d(r,e,.025,i(`#18181a`,{roughness:.4,metalness:.3}),0,n,a+.01,.004),u(r-.016,e-.022,.002,j(`#1f2b3a`),0,n+.014,a+.0235),u(.04,.006,.002,`#8a8a8e`,0,n+.004,a+.0235));break}case`aircon`:{let e=i(v,{roughness:.3}),n=o/2-.005;t.add(d(r,.06,o,`#cfd3d6`,0,0,0,.015),d(r-.01,1.74,o-.01,e,0,.06,0,.06)),t.add(d(r-.06,1,.01,i(x(v,.4),{roughness:.12}),0,.22,n,.005),u(r-.1,.42,.01,`#3d4145`,0,1.28,n));for(let e=0;e<8;e++)t.add(l(u(r-.11,.012,.03,`#e4e7ea`,0,1.3+e*.05,n+.008),-.35));t.add(u(.1,.035,.003,i(`#101214`,{emissive:`#4fb3a5`,emissiveIntensity:.7}),0,1.12,n+.006));for(let e=0;e<8;e++)t.add(u(r-.12,.005,.004,`#b9bfc4`,0,.09+e*.015,n+.002));break}case`acwall`:{let e=.3,n=i(v,{roughness:.3}),a=new Cs;a.moveTo(0,.02),a.lineTo(0,e),a.lineTo(o*.75,e),a.quadraticCurveTo(o,e,o,e*.55),a.quadraticCurveTo(o,0,o*.55,0),a.lineTo(.02,0),a.lineTo(0,.02);let s=new sc(a,{depth:r-.02,bevelEnabled:!0,bevelThickness:.01,bevelSize:.006,bevelSegments:3,curveSegments:16});s.rotateY(-Math.PI/2),s.translate((r-.02)/2,2.2,T),t.add(c(s,n)),t.add(u(r-.12,.004,.07,`#3a3d40`,0,2.19,T+o*.55),l(u(r-.12,.008,.06,n,0,2.18,T+o*.72),.35)),t.add(u(.06,.018,.002,i(`#101214`,{emissive:`#4fb3a5`,emissiveIntensity:.7}),r*.3,2.35,T+o+.007));for(let e=0;e<6;e++)t.add(u(r-.12,.003,.008,`#d5d9dc`,0,2.506,T+.03+e*.022));break}case`dishwasher`:{let e=i(v,{metalness:.55,roughness:.28}),n=o/2-.02;t.add(u(r-.01,.08,o-.07,`#3a3834`,0,0,-.035),u(r-.005,.76,o-.03,`#8b9095`,0,.08,-.015)),t.add(d(r-.006,.7,.02,e,0,.085,n,.004),u(r-.006,.055,.02,`#26282a`,0,.785,n));for(let e=0;e<4;e++)t.add(u(.012,.006,.002,i(`#101214`,{emissive:e?`#6fd0ff`:`#7fe08a`,emissiveIntensity:.8}),r*.1+e*.03,.81,n+.011));N(t,r*.6,!1,0,.74,n+.01);break}case`ovencol`:{let e=i(v,{roughness:.5}),n=o/2-.02,a=i(`#1c1d1f`,{roughness:.3,metalness:.5}),s=i(`#0b0c0d`,{roughness:.03,metalness:.6});t.add(u(r-.02,.08,o-.06,`#4a4641`,0,0,-.03),u(r,2.02,o-.02,e,0,.08,-.01)),F(t,-r/2,.08,r,.6,n,1,2,e,`bar`),F(t,-r/2,1.78,r,.30000000000000004,n,1,1,e,`bar`,1.84),[[.7,.58],[1.3,.46]].forEach(([e,o])=>{t.add(u(r-.02,o-.01,.02,a,0,e,n+.01),u(r-.1,o*.52,.003,s,0,e+o*.1,n+.021),u(r-.04,.06,.003,`#2a2c2e`,0,e+o-.075,n+.021)),t.add(u(.08,.022,.002,i(`#101214`,{emissive:`#ff9a3c`,emissiveIntensity:.7}),0,e+o-.056,n+.023)),N(t,r*.7,!1,0,e+o*.72,n+.02)});break}case`purifier`:{let e=i(v,{roughness:.45});t.add(d(r,.72,o,e,0,0,0,Math.min(r,o)*.2),d(r-.05,.006,o-.05,`#8d959b`,0,.718,0,.02));for(let e=0;e<7;e++)t.add(u(r-.07,.004,.006,`#6f777d`,0,.722,-o/2+.05+e*(o-.1)/6));t.add(d(r-.06,.42,.006,k(`#c8ccd0`),0,.06,o/2-.001,.01));let n=new Y(new mc(.03,.004,8,32),i(`#101214`,{emissive:`#4fb3a5`,emissiveIntensity:.8}));n.position.set(0,.6,o/2+.002),t.add(n);break}case`officechair`:{let e=Math.min(r,o)*.46,n=b(v,.75),a=i(`#2b2b2d`,{roughness:.45}),s=w();for(let n=0;n<5;n++){let r=n*Math.PI*2/5,i=Math.sin(r)*e*.95,o=Math.cos(r)*e*.95;t.add(m([0,.1,0],[i,.07,o],.022,a,.014,10),f(.008,.008,.03,a,i,.04,o,8),l(f(.026,.026,.03,`#111`,i,.011,o,16),0,r,Math.PI/2))}t.add(f(.05,.06,.05,a,0,.08,0,20),f(.025,.025,.22,s,0,.12,0,16),f(.036,.036,.12,a,0,.12,0,16),d(.22,.05,.22,a,0,.34,.02,.01)),t.add(d(r*.78,.03,o*.72,a,0,.38,.04,.01),d(r*.8,.08,o*.74,k(v),0,.4,.05,.035)),t.add(h([[0,.36,0],[0,.38,T+.12],[0,.6,T+.07]],.02,a));let c=y(r*.72,.6,.03,.025,.08,a);c.rotation.x=Math.PI/2-.12,c.position.set(0,.88,T+.06),t.add(c),t.add(l(u(r*.68,.56,.006,i(n,{roughness:.85,transparent:!0,opacity:.88,side:2}),0,.6,T+.085),-.12),l(d(r*.5,.08,.03,k(v),0,.66,T+.11,.015),-.12)),t.add(m([-.05,1.14,T+.025],[-.05,1.22,T+.015],.008,a),m([.05,1.14,T+.025],[.05,1.22,T+.015],.008,a),d(r*.45,.12,.05,k(n),0,1.2,T+.02,.025)),[-1,1].forEach(e=>t.add(u(.035,.22,.035,a,e*r*.4,.42,.04),d(.07,.03,o*.4,a,e*r*.4,.63,.04,.012)));break}case`piano`:{let e=i(v,{roughness:.12,metalness:.1}),n=o*.5,a=T+n,s=1.25,c=o*.22-.03,p=i(`#faf8f3`,{roughness:.3}),m=i(`#111`,{roughness:.25}),h=(r-.12)/52;t.add(u(r,s,n,e,0,0,T+n/2),d(r+.02,.03,n+.03,e,0,s,T+n/2+.01,.008)),[-1,1].forEach(i=>t.add(d(.06,.13,c+.06,e,i*(r/2-.03),.6,a+(c+.06)/2,.01),u(.05,.6,.05,e,i*(r/2-.08),0,a+c+.01),u(.06,.04,o-n,e,i*(r/2-.08),0,a+(o-n)/2))),t.add(u(r-.12,.08,c+.05,e,0,.6,a+(c+.05)/2),u(r-.12,.1,.03,e,0,.68,a+.015));for(let e=0;e<52;e++){let n=-r/2+.06+h*(e+.5);t.add(u(h-.0015,.022,c,p,n,.68,a+.03+c/2)),e<51&&`ACDFG`.includes(`ABCDEFG`[e%7])&&t.add(u(h*.58,.02,c*.62,m,n+h/2,.7,a+.03+c*.31))}t.add(l(u(r*.42,.18,.012,e,0,.84,a+.012),-.25)),[-.06,0,.06].forEach(e=>t.add(u(.025,.012,.07,i(`#c9a35a`,{metalness:.9,roughness:.3}),e,.05,a+.03)));let g=f(0,.05,.2,A(`#5a3e2b`),r*.3,1.28,T+n/2,4);g.rotation.y=Math.PI/4,t.add(g),t.add(l(u(.14,.18,.015,A(`#c9a27a`),-r*.3,1.28,T+.06),-.15),l(u(.11,.14,.002,`#9fb3c2`,-r*.3,1.3,T+.07),-.15));break}case`treadmill`:{let e=i(v,{roughness:.55}),n=i(`#2a2a2c`,{roughness:.5}),a=i(`#9a9ea3`,{metalness:.6,roughness:.4});t.add(d(r,.14,o-.25,e,0,.03,.125,.03),u(r-.16,.006,o-.5,`#141414`,0,.17,.15)),[-1,1].forEach(e=>t.add(u(.07,.008,o-.45,a,e*(r/2-.05),.17,.15))),[T+.06,o/2-.06].forEach(e=>[-1,1].forEach(i=>t.add(u(.06,.03,.06,n,i*(r/2-.06),0,e)))),t.add(d(r,.22,.32,e,0,0,T+.16,.05)),[-1,1].forEach(e=>t.add(m([e*(r/2-.06),.15,T+.2],[e*(r/2-.06),1.15,T+.3],.025,n,.022),h([[e*(r/2-.06),1,T+.28],[e*(r/2-.06),1,T+.5],[e*(r/2-.07),.97,T+.62]],.018,n)));let s=new Di;s.position.set(0,1.2,T+.31),s.rotation.x=-.5,s.add(d(r*.8,.2,.08,n,0,-.1,0,.02),u(r*.4,.11,.004,j(`#2a5d8f`),0,-.055,.041)),t.add(s);break}default:t.add(u(r,.8,o,v))}return t}return ie(e)}var Np=[[-3.5,-3],[-3.5,3.5],[3.5,3.5],[3.5,-3.5],[-1.5,-3.5],[-1.5,1.5],[1.5,1.5],[1.5,-1],[.5,-1],[.5,.5],[-.5,.5],[-.5,-2.5],[2.5,-2.5],[2.5,2.5],[-2.5,2.5],[-2.5,-3]];function Pp(e,t){if(!Number.isFinite(e)||!Number.isFinite(t)||e<=0||t<=0)return[];let n=Math.max(2,Math.floor(e/(t*2.5))*2),r=e/n,i=Math.min(t,r*.82);return Array.from({length:n},(t,n)=>{let a=-e/2+(n+.5)*r,o=n%2==0?1:-1,s=Np.map(([e,t])=>[a+o*e*i/7,t*i/7]);return o<0?s.reverse():s})}function Fp(e,t,n,r,i,a,o,s=12){let c=Pp(i,a);if(!c.length)return;let l=c.map(e=>new Cs(e.map(e=>new W(...e)))),u=Math.min(.8,a/200,s/5),d=new Y(new sc(l,{depth:s,steps:1,bevelEnabled:!0,bevelSize:u,bevelThickness:u,bevelSegments:2}),o);return d.name=`正反单回纹完整纹带`,d.position.set(t,n,r),d.castShadow=d.receiveShadow=!0,e.add(d),d}var Ip=e=>[`fp-hunan-shrine`,`fp-offering-table`,`fp-tea-table`].includes(e.kind);function Lp(e){let t=new Di,n=new Oc({color:e.kind===`fp-tea-table`?`#916346`:`#71352d`,roughness:.58}),r=new Oc({color:`#3c241c`,roughness:.65}),i=new Oc({color:`#c7a15e`,metalness:.65,roughness:.38}),a=new Oc({color:`#932e28`,roughness:.7}),o=new Oc({color:`#e8e2d4`,roughness:.28}),s=new Oc({color:`#73533c`,metalness:.65,roughness:.4}),c=new Oc({color:`#97612b`,roughness:.25}),l=(e,n,r,i,a,o)=>{let s=new Y(e,n);return s.name=r,s.position.set(i,a,o),s.castShadow=s.receiveShadow=!0,t.add(s),s},u=(e,t,r,i,a,o,s,c=n)=>l(new Uo(a,o,s),c,e,t,r+o/2,i),d=(e,t,n,r,a,o,s,c=i)=>l(new Go(a,o,s,24),c,e,t,n+s/2,r),f=(e,t,n,r=i)=>{let a=new ns(t.map(e=>new G(...e)));return l(new hc(a,24,n,8,!1),r,e,0,0,0)},p=(e,t,n,r,i,a=o)=>l(new dc(i.map(([e,t])=>new W(e,t)),24),a,e,t,n,r),m=(e,t,n,r,i,a,o=!1)=>{if(typeof document>`u`)return;let s=document.createElement(`canvas`);s.width=o?160:768,s.height=o?1024:160;let c=s.getContext(`2d`);if(!c)return;c.fillStyle=`#932e28`,c.fillRect(0,0,s.width,s.height),c.fillStyle=`#ebcc7e`,c.textAlign=`center`,c.textBaseline=`middle`,c.font=`bold ${o?110:100}px "Songti SC", "SimSun", serif`,o?[...e].forEach((t,n)=>c.fillText(t,s.width/2,(n+.5)*s.height/e.length)):c.fillText(e,s.width/2,s.height/2);let u=new zo(s);u.colorSpace=Bn;let d=new ao({map:u}),f=l(new fc(i,a),d,e,t,n,r);f.rotation.y=Math.PI},h=(e,t)=>{p(`香炉`,0,e,t,[[0,0],[52,0],[74,25],[86,78],[88,88],[74,88],[65,32],[0,25]],s);for(let n of[-32,0,32])d(`香支`,n,e+60,t,2,2,160,r)};if(e.kind===`fp-hunan-shrine`){t.name=`湖南壁挂神龛`,u(`神龛背板`,0,90,135,980,1080,30),u(`红底神榜`,0,225,112,750,850,16,a),u(`供台`,0,100,0,1080,55,300),u(`供台描金线`,0,142,-149,1080,8,2,i),u(`顶檐`,0,1150,0,1080,60,300),u(`顶檐描金线`,0,1186,-149,1080,10,2,i),l(new pc(12,16,12),i,`冠顶宝珠`,0,1268,-40);for(let e of[-1,1]){u(`边柱`,e*470,155,-35,65,995,100),u(`描金边框`,e*370,235,101,10,820,4,i),u(`供台托臂`,e*410,0,95,60,100,100),f(`卷草冠饰`,[[e*510,1215,-40],[e*350,1260,-40],[e*160,1230,-40],[0,1268,-40]],12);for(let n of[400,640,880])Fp(t,e*470,n,-93,50,50,i,10)}m(`祖德流芳`,0,1105,99,640,85),m(`天地君亲师位`,0,650,101,130,700,!0),h(155,-30);for(let e of[-1,1])d(`烛台底座`,e*315,155,-35,45,55,18),d(`烛台`,e*315,173,-35,13,20,100),d(`红烛`,e*315,273,-35,15,15,110,a);t.scale.set(e.w/1080,1,e.d/300),t.position.y=e.mountHeight??1400}else if(e.kind===`fp-offering-table`){t.name=`落地供桌`,u(`供桌台面`,0,900,0,1600,60,500),u(`台面描金线`,0,937,-249,1600,8,2,i);for(let e of[-1,1])for(let t of[-1,1])u(`供桌腿`,e*690,0,t*160,80,900,80),u(`马蹄足`,e*700,0,t*170,100,75,100);u(`前牙板`,0,685,-170,1380,215,45),u(`后拉枨`,0,300,160,1380,65,50);for(let e of[-1,1]){u(`侧拉枨`,e*690,300,0,50,65,320),u(`抽屉面`,e*355,770,-196,625,110,12,a);let t=l(new mc(20,4,8,24),i,`铜环拉手`,e*355,820,-210);t.rotation.y=Math.PI}h(960,35);for(let e of[-1,1])d(`供盘底座`,e*430,960,-20,40,55,25),p(`供盘`,e*430,985,-20,[[0,0],[45,0],[90,25],[110,30],[104,35],[40,8],[0,8]],i);t.scale.set(e.w/1600,1,e.d/500)}else{t.name=`功夫茶桌`,u(`实木茶桌台面`,0,690,0,1600,60,800);for(let e of[-1,1])u(`茶桌侧足`,e*620,0,0,90,690,620),u(`侧足收边`,e*620,0,0,160,55,680,r);u(`茶桌横枨`,0,180,0,1240,65,70,r),u(`嵌入式茶盘`,-210,750,0,650,18,370,r);for(let e=0;e<11;e++)u(`茶盘排水槽`,-485+e*55,768,0,6,2,310,s);u(`电茶炉`,470,750,20,300,18,340,r),d(`烧水壶底座`,470,768,20,95,95,12,s),p(`烧水壶`,470,780,20,[[0,0],[70,0],[90,35],[84,110],[60,135],[0,135]],s),d(`烧水壶盖`,470,915,20,64,64,8,r),f(`烧水壶提梁`,[[395,855,20],[390,970,20],[550,970,20],[545,855,20]],9,r),f(`烧水壶嘴`,[[530,845,20],[565,880,20],[590,890,20]],12,s),p(`紫砂茶壶`,-290,770,50,[[0,0],[45,0],[62,30],[50,65],[40,70],[0,70]],s),d(`茶壶盖`,-290,840,50,43,43,7,s),d(`茶壶钮`,-290,847,50,10,13,15,s),f(`茶壶嘴`,[[-240,805,50],[-205,825,50],[-195,840,50]],9,s),f(`茶壶把`,[[-335,790,50],[-380,810,50],[-335,835,50]],7,s),p(`公道杯`,-80,770,50,[[0,0],[30,0],[45,75],[40,75],[25,8],[0,8]]);for(let e of[-440,-300,-160,-20])d(`杯托`,e,770,-105,40,40,5,r),p(`品茗杯`,e,775,-105,[[0,0],[20,0],[32,35],[28,35],[16,5],[0,5]]),d(`茶汤`,e,795,-105,26,26,1,c);t.scale.set(e.w/1600,1,e.d/800)}return t}function Rp(e,t=``){let n=e.kind===`fp-hunan-shrine`,r=e.kind===`fp-offering-table`,i=n?1080:1600,a=n?300:r?500:800,o=(e,t,n,r,i,a=``)=>`<rect x="${e}" y="${t}" width="${n}" height="${r}" fill="${i}" ${a}/>`,s=(e,t,n,r)=>`<circle cx="${e}" cy="${t}" r="${n}" fill="${r}"/>`,c=o(-i/2,-a/2,i,a,n||r?`#a46d5b`:`#c29b70`,n?`stroke-dasharray="5 3"`:`rx="20"`);if(n||r){if(c+=o(-i/2+35,a/2-40,i-70,40,`#71352d`)+s(0,0,70,`#b79655`),n)for(let e of[-390,390])c+=o(e-25,-90,50,180,`#71352d`);else for(let e of[-430,430])c+=s(e,-20,90,`#d6b776`)}else{c+=o(-535,-185,650,370,`#635045`,`rx="12"`);for(let e=0;e<10;e++)c+=o(-495+e*60,-150,6,300,`#ac9177`);c+=o(320,-150,300,340,`#403b35`,`rx="10"`)+s(470,20,95,`#b4aaa0`)+s(-290,50,65,`#a47750`)+s(-80,50,45,`#e8e2d4`);for(let e of[-440,-300,-160,-20])c+=s(e,-105,32,`#f6f0e5`)}return c=c.replace(/<(rect|circle)\b/g,`<$1 class="floorplan-furniture-shape"${t} stroke="#5d554a" stroke-width="1" vector-effect="non-scaling-stroke"`),`<g class="furniture ${e.kind}"><g transform="scale(${e.w/i} ${e.d/a})">${c}</g></g>`}var zp={bed:`bed`,tv:`tv`,sofa:`sofa`,coffeeTable:`coffeetable`,table:`table`,roundTable:`roundtable`,chair:`chair`,dressingTable:`dresser`,cabinet:`cabinet`,wardrobe:`wardrobe`,basin:`vanity`,toilet:`toilet`,shower:`shower`,counter:`counter`,hob:`stove`,sink:`ksink`};function Bp(e){return te(e.kind)??F.find(t=>t.type===zp[e.kind])}function Vp(e){let t=Bp(e);if(!t)return;if(e.kind!==`bed`)return[{model:t,w:e.w,d:e.d,x:0,z:0}];let n=ce(e),r=[{model:t,w:n.mattressW,d:e.d,x:0,z:0}];if(n.showNightstands){let t=F.find(e=>e.type===`nightstand`);for(let i of[-1,1])r.push({model:t,w:n.nsW,d:n.nsD,x:i*(e.w/2-n.nsW/2),z:e.d/2-n.nsD/2})}return r}function Hp(e,t=``){if(_p(e))return bp(e,t);if(Ip(e))return Rp(e,t);let n=Vp(e);if(!n)return;let r=n.map(n=>{let r=jp(n.model.type,n.model.w,n.model.d,n.model.color,e.showerDoorSide).replace(/<(rect|ellipse|circle|path|line|polygon|polyline)\b/g,`<$1 class="floorplan-furniture-shape"${t}`);return`<g transform="translate(${n.x} ${n.z}) rotate(180) scale(${n.w/n.model.w} ${n.d/n.model.d})">${r}</g>`}).join(``);return`<g class="furniture ${e.kind}">${r}</g>`}function Up(e,t,n){let r=new Xi().setFromObject(e,!0),i=r.getSize(new G),a=r.getCenter(new G),o=new Di;return e.position.x-=a.x,e.position.z-=a.z,o.scale.set(t/i.x,1,n/i.z),o.add(e),o}function Wp(e,t){if(_p(e))return yp(e,t);if(Ip(e))return Lp(e);let n=Vp(e);if(!n)return;let r=new Di;for(let i of n){let n=Mp({type:i.model.type,color:i.model.color,w:i.model.w,d:i.model.d,cx:e.x+i.x,cy:e.z+i.z,showerDoorSide:e.showerDoorSide},t),a=new Di;a.add(Up(n,i.w/1e3,i.d/1e3)),a.scale.setScalar(1e3),a.rotation.y=Math.PI,a.position.set(i.x,0,i.z),r.add(a)}return r}function Gp(){let e=new Uint8Array(262144);for(let t=0;t<512;t++)for(let n=0;n<128;n++){let r=2.8*Math.sin(t/83)+1.2*Math.sin(t/31+n/44),i=Math.sin((n+r)*.48)*.035+Math.sin((n+r)*2.3)*.018,a=Math.sin(n*.09+Math.sin(t/137)*.6)*.055,o=Math.sin(n*12.9898+t*78.233)*43758.5453,s=1+i+a+(o-Math.floor(o)-.5)*.025,c=(t*128+n)*4;[167,133,98].forEach((t,n)=>e[c+n]=Math.round(t*s)),e[c+3]=255}let t=new bo(e,128,512);return t.name=`室内门浅胡桃木竖向木纹`,t.colorSpace=Bn,t.wrapS=t.wrapT=_t,t.repeat.set(1/900,1/2400),t.anisotropy=8,t.magFilter=Ct,t.minFilter=Tt,t.generateMipmaps=!0,t.needsUpdate=!0,{doorBathFrame:new Oc({name:`浴室门深灰铝框`,color:4278087,roughness:.4,metalness:.65}),doorBathGlass:new Oc({name:`浴室门隐私雾面玻璃`,color:14476767,roughness:.92,metalness:0,transparent:!1}),doorTimber:new Oc({name:`浅胡桃木门及门套`,color:16777215,map:t,roughness:.48}),doorInset:new Oc({name:`木门凹入门芯`,color:15656924,map:t,roughness:.57}),doorHardware:new Oc({name:`拉丝镍门五金`,color:9606799,roughness:.29,metalness:.78}),doorSeal:new Oc({name:`门框密封条与阴缝`,color:2631460,roughness:.95}),doorBronze:new Oc({name:`咖色铸铝门边框`,color:8874836,roughness:.4,metalness:.48}),doorBronzeInset:new Oc({name:`咖色铸铝门凹板`,color:7362627,roughness:.48,metalness:.36}),doorBronzeHardware:new Oc({name:`缎面古铜门五金`,color:11374704,roughness:.3,metalness:.7})}}function Kp(e,t,n,r={}){let i=new Di;e.add(i);let a=r.style??(t.kind===`bathroomDoor`?`bathroom`:t.kind===`slidingDoor`?`glazed`:`timber`);i.name=a===`bathroom`?`窄铝框雾面玻璃浴室门`:a===`bronze`?`铸铝咖色大门`:a===`glazed`?`双轨玻璃推拉门`:`实木造型室内门`,i.position.set(t.at,t.sill,r.z??0),i.userData.doorDimensions={width:t.w,height:t.h,kind:t.kind??`door`,style:a};let o=(r.bottom??-1/0)-t.sill,s=(r.top??1/0)-t.sill;if(t.kind===`passage`||s<=0||o>=t.h||t.w<=0||t.h<=0)return i;let c=n.doorTimber??n.wood,l=n.doorSeal??n.dark,u=a===`bronze`?n.doorBronzeHardware??n.bronze??n.dark:n.doorHardware??n.dark,d=a===`bathroom`?n.doorBathFrame??n.dark:a===`bronze`?n.doorBronze??n.bronze??n.dark:c,f=a===`bronze`?n.doorBronzeInset??n.bronzeDark??d:n.doorInset??c,p=r.thickness??200,m=r.outward??-1,h=(e,t,r,i)=>{if(t.computeBoundingBox(),t.boundingBox.max.y<=o||t.boundingBox.min.y>=s){t.dispose();return}if(t.boundingBox.min.y<o||t.boundingBox.max.y>s){let e=t.index?t.toNonIndexed():t,n=e.getAttribute(`position`),r=e.getAttribute(`normal`),i=e.getAttribute(`uv`),a=[],c=[],l=[],u=(e,t,n)=>e.flatMap((r,i)=>{let a=e[(i+1)%e.length],o=(r.p.y-t)*n,s=(a.p.y-t)*n,c=o>=0?[r]:[];if(o<0&&s>0||o>0&&s<0){let e=o/(o-s);c.push({p:r.p.clone().lerp(a.p,e),n:r.n.clone().lerp(a.n,e).normalize(),uv:r.uv.clone().lerp(a.uv,e)})}return c});for(let e=0;e<n.count;e+=3){let t=[0,1,2].map(t=>({p:new G().fromBufferAttribute(n,e+t),n:new G().fromBufferAttribute(r,e+t),uv:new W(i.getX(e+t),i.getY(e+t))}));Number.isFinite(o)&&(t=u(t,o,1)),Number.isFinite(s)&&(t=u(t,s,-1));for(let e=1;e<t.length-1;e++)for(let n of[t[0],t[e],t[e+1]])a.push(...n.p.toArray()),c.push(...n.n.toArray()),l.push(...n.uv.toArray())}if(e!==t&&e.dispose(),t.dispose(),!a.length)return;t=new Oa,t.setAttribute(`position`,new J(a,3)),t.setAttribute(`normal`,new J(c,3)),t.setAttribute(`uv`,new J(l,2))}let a=new Y(t,r);return a.name=i,a.castShadow=a.receiveShadow=r!==n.glass,e.add(a),a},g=(e,t,n,r,i,a,c,l,u,d=0)=>{let f=Math.max(o,n-a/2),p=Math.min(s,n+a/2);if(i<=0||a<=0||c<=0||p<=f)return;let m,g=Math.min(d,i/4,a/4,c/4);if(g>0&&f===n-a/2&&p===n+a/2){let e=new Cs;e.moveTo(-i/2+g,-a/2+g),e.lineTo(i/2-g,-a/2+g),e.lineTo(i/2-g,a/2-g),e.lineTo(-i/2+g,a/2-g),e.closePath(),m=new sc(e,{depth:c-2*g,bevelEnabled:!0,bevelThickness:g,bevelSize:g,bevelSegments:2,steps:1,curveSegments:1}),m.translate(t,n,r-c/2+g)}else m=new Uo(i,p-f,c).translate(t,(f+p)/2,r);if(l.map){let e=m.getAttribute(`position`),t=m.getAttribute(`normal`),n=m.getAttribute(`uv`);for(let r=0;r<n.count;r++)n.setXY(r,Math.abs(t.getX(r))>.5?e.getZ(r):e.getX(r),Math.abs(t.getY(r))>.5?e.getZ(r):e.getY(r))}return h(e,m,l,u)},_=(e,t,n,r,i,a)=>{let o=new G(...t),s=new G(...n),c=s.clone().sub(o),l=new Go(r,r,c.length(),12);return l.applyQuaternion(new Ar().setFromUnitVectors(new G(0,1,0),c.normalize())),l.translate(...o.add(s).multiplyScalar(.5).toArray()),h(e,l,i,a)},v=(e,t,n,r,i,a,o,s,c,l)=>{for(let u of[-1,1])g(e,t+u*(i-o)/2,n,r,o,a,s,c,l,1.5),g(e,t,n+u*(a-o)/2,r,i-o*2,o,s,c,l,1.5)},y=(e,t,n,r,i,o)=>{let s=a===`bronze`?44:32,c=Math.min(s,i/3),l=r+o*s,d=new G(t,n-i/2,r),f=new G(t,n-i/2+c,l),p=new G(t,n+i/2-c,l),m=new G(t,n+i/2,r),g=new xs;g.add(new vs(d,new G(t,d.y,l),f)),g.add(new gs(f,p)),g.add(new vs(p,new G(t,m.y,l),m)),h(e,new hc(g,20,a===`bronze`?12:8,10,!1),u,`弯管门拉手`);for(let a of[-1,1])_(e,[t,n+a*i/2,r-o*3],[t,n+a*i/2,r+o*5],19,u,`拉手安装座`)},b=r.frame!==!1,x=a===`glazed`,S=b?Math.min(x?38:30,t.w/12):0,C=b?x?65:35:0,w=x?20:10,T=-t.w/2+S,E=t.w/2-S;if(b){let e=x?n.dark:d;for(let n of[-1,1]){if(g(i,n*(t.w-S)/2,(t.h-C)/2,0,S,t.h-C,x?120:p,e,`门框侧梃`,1.5),!x)for(let r of[-1,1])g(i,n*(t.w/2+8),t.h/2,r*(p/2+8),66,t.h,16,e,`双面门套线`,2);g(i,n*(t.w/2-S-5),(t.h-C)/2,0,10,t.h-C,18,l,`门框密封条`)}if(g(i,0,t.h-C/2,0,t.w,C,x?120:p,e,`门框上梃`,1.5),!x)for(let n of[-1,1])g(i,0,t.h+8,n*(p/2+8),t.w+82,66,16,e,`双面门套上横线`,2);a===`bronze`&&g(i,0,7,0,t.w-2*S,14,p-10,u,`外门低门槛`)}if(x){for(let e of[-29,29])g(i,0,7,e,t.w,14,8,u,`推拉门下轨`),g(i,0,t.h-28,e,t.w-2*S,12,10,l,`推拉门上导轨`);let e=Math.min(65,t.w*.04),r=(E-T+e)/2,a=t.h-C-w,o=Math.min(46,r/6);for(let e=0;e<2;e++){let s=new Di;s.name=`错层推拉门扇`,i.add(s);let c=e?E-r/2:T+r/2,d=(e?29:-29)*m;for(let e of[-1,1])g(s,c+e*(r-o)/2,w+a/2,d,o,a,42,n.dark,`推拉门扇竖框`,1.5);g(s,c,w+a-26,d,r-2*o,52,42,n.dark,`推拉门扇上横框`,1.5),g(s,c,w+36,d,r-2*o,72,42,n.dark,`推拉门扇下横框`,1.5);let f=r-2*o,p=a-52-72,h=w+72+p/2;g(s,c,h,d,f,p,18,n.glass,`推拉门独立玻璃`);for(let i of[-1,1]){v(s,c,h,d+i*11,f+6,p+6,5,4,l,`推拉门玻璃密封条`),v(s,c,h,d+i*16,f+20,p+20,10,8,n.dark,`推拉门玻璃压条`);let a=c+(e?-1:1)*(r/2-o/2);i===Math.sign(d)?y(s,a,Math.min(1050,t.h/2),d+i*23,Math.min(240,t.h/5),i):g(s,a,Math.min(1050,t.h/2),d+i*22,23,150,3,u,`推拉门内嵌扣手`,1)}g(s,c+(e?-1:1)*(r/2-3),w+a/2,d,6,a,48,l,`推拉门交接毛条`)}return i}let D=t.kind===`doubleDoor`,O=D?2:1,k=(E-T-6-(D?3:0))/O,A=t.h-C-w-3,j=a===`bronze`?70:42,M=r.open??(a===`timber`||a===`bathroom`),N=t.side===`in`?-1:1;D&&!M&&g(i,0,w+A/2,-m*(j/2-3),8,A,6,l,`双扇中缝密封条`);for(let e=0;e<O;e++){let r=D?e===1:t.hinge===`end`,o=r?-1:1,s=new Di;i.add(s),s.name=`平开门扇`,s.position.set(r?E-3:T+3,0,M?N*(p/2-j/2):0),s.rotation.y=M?-o*N*Math.PI/2:0,s.userData.doorHinge=r?`end`:`start`;let c=o*k/2,m=w+A/2;if(a===`bathroom`){let e=Math.min(38,k/6);for(let t of[-1,1])g(s,c+t*(k-e)/2,m,0,e,A,j,d,`浴室门窄边竖框`,2);g(s,c,w+A-45/2,0,k-2*e,45,j,d,`浴室门上横框`,2),g(s,c,w+45,0,k-2*e,90,j,d,`浴室门防潮下横框`,2);let t=k-2*e,r=A-45-90,i=w+90+r/2;g(s,c,i,0,t,r,8,n.doorBathGlass??n.glass,`浴室门整片雾面玻璃`);for(let e of[-1,1])v(s,c,i,e*7,t+6,r+6,6,6,l,`浴室门玻璃密封压条`)}else{let e=Math.min(a===`bronze`?95:85,k/5),n=a===`bronze`?170:140;g(s,c,m,0,k,A,j-10,d,`门扇基板`,2);for(let t of[-1,1])g(s,c+t*(k-e)/2,m,0,e,A,j,d,`门扇边梃`,2);g(s,c,t.h-C-3-50,0,k-2*e,100,j,d,`门扇上横档`,2),g(s,c,w+n/2,0,k-2*e,n,j,d,`门扇下横档`,2);let r=w+A*.29,i=a===`bronze`?80:75;g(s,c,r,0,k-2*e,i,j,d,`门扇中横档`,2);for(let[o,l]of[[w+n,r-i/2],[r+i/2,t.h-C-3-100]]){let t=k-2*e-5,n=l-o-5,r=(o+l)/2;if(!(t<=16||n<=16))for(let e of[-1,1])g(s,c,r,e*(j/2-7),t,n,8,f,`凹入门芯`,1.5),v(s,c,r,e*(j/2+1),t+4,n+4,12,8,d,`门芯倒角压线`),a===`bronze`&&v(s,c,r,e*(j/2-1),t-26,n-26,5,4,d,`咖色门芯内线`)}}for(let e of[.16,.5,.84]){let t=w+A*e,n=o*3;_(s,[n,t-40,0],[n,t+40,0],8,u,`门扇三节铰链`);for(let e of[-22,22])_(s,[n,t+e-1.5,0],[n,t+e+1.5,0],9,l,`铰链分节缝`)}let h=o*(k-Math.min(65,k/5)),b=Math.min(1050,t.h*.48);for(let e of[-1,1]){let n=e*(j/2+4);if(a===`bronze`)y(s,h,Math.min(t.h*.49,1250),n,Math.min(650,A*.27),e);else{_(s,[h,b,n-e*2],[h,b,n+e*6],24,u,`门执手圆底座`),_(s,[h,b,n+e*6],[h,b,n+e*42],8,u,`门执手支颈`),_(s,[h,b,n+e*42],[h-o*105,b,n+e*42],8,u,`门执手横柄`);for(let t of[-16,16])_(s,[h+t,b,n+e*6],[h+t,b,n+e*7],2.5,l,`执手固定螺钉`)}a===`bathroom`?(_(s,[h,b-90,n],[h,b-90,n+e*8],20,u,`浴室门隐私锁底座`),g(s,h,b-90,n+e*12,e===-1?28:3,8,8,u,e===-1?`浴室门内侧旋钮`:`浴室门外侧应急槽`,1)):(_(s,[h,b-140,n],[h,b-140,n+e*5],17,u,`门锁锁孔盖`),_(s,[h,b-138,n+e*5],[h,b-138,n+e*6],4,l,`门锁钥匙孔`),g(s,h,b-144,n+e*6,3,9,1,l,`门锁钥匙槽`))}g(s,o*(k+1),b,0,2,150,j-12,u,`门扇侧面锁舌面板`)}return i}var qp={outer:60,mullion:80,sash:37,joint:3,bead:12,frameDepth:77,sashDepth:87,glassDepth:24};function Jp(e,t,n=`standard`,r=qp.outer){let i={width:e,height:t,mode:n,panes:[],frames:[],windows:[]};if(!Number.isFinite(e)||!Number.isFinite(t)||e<=0||t<=0)return i;let a=Math.min(r,e/8,t/8),o=e-2*a,s=t-2*a,c=Math.min(qp.mullion,o/8,s/8),l=Math.min(qp.joint,o/30,s/30),u=(e,t)=>{e.w>0&&e.h>0&&i.frames.push({...e,role:t})},d=(e,t,n)=>{u({x:e.x,y:e.y,w:t,h:e.h},n),u({x:e.x+e.w-t,y:e.y,w:t,h:e.h},n),u({x:e.x+t,y:e.y,w:e.w-2*t,h:t},n),u({x:e.x+t,y:e.y+e.h-t,w:e.w-2*t,h:t},n)};a&&d({x:0,y:0,w:e,h:t},a,`边框`);let f;if(n===`fixed`){let e=Math.max(1,Math.ceil((o+c)/(1500+c)));f=Array(e).fill((o-(e-1)*c)/e)}else if(n===`continuous`&&o>=1980&&o<=3100){let e=(o-2*c)/3.5;f=[e,e*1.5,e]}else if(e<=1e3)f=[o];else if(o<1980){let e=o-c;f=e/2<=780?[e/2,e/2]:[e-650,650]}else{let e=o-1300-2*c,t=Math.max(1,Math.ceil((e+c)/(1500+c)));f=[650,...Array(t).fill((e-(t-1)*c)/t),650]}let p=f.map((e,t)=>({x:a+f.slice(0,t).reduce((e,t)=>e+t,0)+t*c,w:e}));return p.slice(0,-1).forEach(e=>u({x:e.x+e.w,y:a,w:c,h:s},`竖梃`)),p.forEach((e,t)=>{let r=t===0||t===p.length-1,o=n!==`fixed`&&e.w>=360&&e.w<=(p.length===1?900:850)&&(r||p.length<=2)&&s>=300,f=n===`standard`&&p.length>=3&&!r,m,h=0;if(n===`continuous`&&s>1600){let e=Math.min(1300,s-c-350),t=Math.max(1,Math.ceil((s-e)/(2400+c)));m=[e,...Array(t).fill((s-e-t*c)/t)]}else if(o&&s>2350){let e=1400,t=Math.max(1,Math.ceil((s-500-e-c)/(2400+c)));m=[500,e,...Array(t).fill((s-500-e-(t+1)*c)/t)],h=1}else if(!f&&n===`standard`&&s>1500&&s<=2350){let e=Math.min(1400,s-c-350);m=[e,s-e-c]}else{let e=Math.max(1,Math.ceil((s+c)/((f?2700:2400)+c)));m=Array(e).fill((s-(e-1)*c)/e)}let g=a;m.forEach((n,r)=>{r&&u({x:e.x,y:g-c,w:e.w,h:c},`横梃`);let a=o&&r===h&&n<=1500,s={x:e.x+l,y:g+l,w:e.w-2*l,h:n-2*l},f=a?Math.min(qp.sash,s.w/6,s.h/6):0;a&&(d({x:e.x,y:g,w:e.w,h:n},l,`密封胶条`),d(s,f,`开启扇框`),i.windows.push({...s,hinge:n<600?`top`:t===p.length-1&&p.length>1?`right`:`left`}));let m=f+(a?l:0);i.panes.push({x:s.x+m,y:s.y+m,w:s.w-2*m,h:s.h-2*m,row:r,column:t,operable:a}),g+=n+c})}),i}function Yp(e,t,n){let r=e=>({...e,x:e.x+t,y:e.y+n});return{...e,panes:e.panes.map(r),frames:e.frames.map(r),windows:e.windows.map(r)}}var Xp=new Uo(1,1,1);function Zp(e,t,n,r={}){let i=new Di;e.add(i),i.name=`尺寸自适应窗`,i.userData.windowDimensions={width:t.width,height:t.height,mode:t.mode};let{intoRoom:a=1,bottom:o=-1/0,top:s=1/0,paneName:c=`窗分格玻璃`,framePrefix:l=`窗`}=r,u=(e,t,r,a,c)=>{let l=Math.max(o,e.y),u=Math.min(s,e.y+e.h);if(u<=l||e.w<=0)return;let d=new Y(Xp,r);return d.position.set(e.x+e.w/2,(l+u)/2,c),d.scale.set(e.w,u-l,a),d.name=t,d.castShadow=r!==n.glass,d.receiveShadow=r!==n.glass,i.add(d),d},d=(e,t,r,i,a)=>{let o=Math.min(t,e.w/6,e.h/6);u({x:e.x-o,y:e.y-o,w:o,h:e.h+2*o},r,n.dark,i,a),u({x:e.x+e.w,y:e.y-o,w:o,h:e.h+2*o},r,n.dark,i,a),u({x:e.x,y:e.y-o,w:e.w,h:o},r,n.dark,i,a),u({x:e.x,y:e.y+e.h,w:e.w,h:o},r,n.dark,i,a)};return t.frames.forEach(e=>u(e,`${l}${e.role}`,n.dark,e.role===`密封胶条`?16:e.role===`开启扇框`?qp.sashDepth:qp.frameDepth,e.role===`开启扇框`?-a*5:0)),t.panes.forEach(e=>{let t=u(e,c,n.glass,qp.glassDepth,a*8);t&&(t.userData.glazingCell={row:e.row,column:e.column,operable:e.operable});for(let t of[-1,1])d(e,qp.bead,`玻璃压条`,10,t*43)}),t.windows.forEach(e=>{let t=e.y+Math.min(500,e.h/2),r=e.hinge===`left`?e.x+e.w-20:e.x+20;if(e.hinge===`top`)u({x:e.x+e.w/2-55,y:e.y+10,w:110,h:16},`上悬窗执手`,n.dark,28,a*58);else{u({x:r-11,y:t-24,w:22,h:48},`窗执手底座`,n.dark,12,a*48),u({x:r-8,y:t-95,w:16,h:110},`可开启窗执手`,n.dark,28,a*62);for(let t of[.2,.8])u({x:e.hinge===`left`?e.x+4:e.x+e.w-20,y:e.y+e.h*t-32,w:16,h:64},`可开启窗铰链`,n.dark,20,a*46)}}),i}function Qp(e,t,n){let r=[0],i=e.slice(1).map((t,n)=>{let i=t.clone().sub(e[n]),a=i.length();return r.push(r.at(-1)+a),i.divideScalar(a)}),a=r.at(-1),o=e[0].distanceTo(e.at(-1))<.1,s=[];for(let t=+!o;t<e.length-1;t++){let e=i[t].clone().sub(i[(t+i.length-1)%i.length]);if(e.lengthSq()<1e-10)continue;let c=Math.min(n*1.7,o?a/4:Math.min(r[t],a-r[t]));c>.1&&s.push({station:r[t],radius:c,delta:e})}if(o)for(let e of[...s])e.station-e.radius<0&&s.push({...e,station:e.station+a}),e.station+e.radius>a&&s.push({...e,station:e.station-a});let c=t=>{let n=o&&Math.abs(t-a)<.001?0:t,c=0;for(;c<i.length-1&&r[c+1]<=n;)c++;let l=e[c].clone().addScaledVector(i[c],n-r[c]),u=i[c].clone();for(let e of s){let t=n-e.station,r=e.radius;if(Math.abs(t)>=r)continue;let i=(t+r)/(2*r),a=2*r*(i**3-i**4/2);l.addScaledVector(e.delta,a-Math.max(0,t)),u.addScaledVector(e.delta,i*i*(3-2*i)-(t>=0))}return{point:l,tangent:u.normalize()}};return t.map(({from:e,to:t})=>{let n=r[e],i=r[t],a=[...new Set([n,i,...s.flatMap(e=>[e.station-e.radius,e.station,e.station+e.radius]).filter(e=>e>n+.001&&e<i-.001)])].sort((e,t)=>e-t),o=[c(n)];for(let e=1;e<a.length;e++){let t=a[e-1],n=a[e],r=(t+n)/2,i=s.some(e=>Math.abs(r-e.station)<e.radius)?Math.max(2,Math.ceil((n-t)/10)):1;for(let e=1;e<=i;e++)o.push(c(t+(n-t)*e/i))}return o})}function $p(e,t,n,r,i=0,a=!0,o=!0){let s=[],c=t/2,l=Math.min(r,c,n/2),u=[[c-l,i-n+l,-90],[c-l,i-l,0],[-c+l,i-l,90],[-c+l,i-n+l,180]];for(let[e,t,n]of u)for(let r=0;r<=5;r++){let i=kr.degToRad(n+90*r/5),a=Math.cos(i),o=Math.sin(i);s.push({x:e+a*l,y:t+o*l,nx:a,ny:o})}let d=[],f=[],p=[],m=[],h=e.map(({point:e,tangent:t})=>{let n=new G(-t.z,0,t.x).normalize();return{point:e,tangent:t,side:n,up:n.clone().cross(t).normalize()}});for(let{point:e,side:t,up:n}of h)for(let r of s)d.push(...e.clone().addScaledVector(t,r.x).addScaledVector(n,r.y).toArray()),f.push(...t.clone().multiplyScalar(r.nx).addScaledVector(n,r.ny).normalize().toArray()),p.push(e.x/700,(e.y+r.y+r.x)/700);let g=s.length;for(let t=0;t<e.length-1;t++)for(let e=0;e<g;e++){let n=t*g+e,r=n+g,i=t*g+(e+1)%g;m.push(n,r,i,r,i+g,i)}let _=ic.triangulateShape(s.map(e=>new W(e.x,e.y)),[]);for(let[e,t,n]of[[h[0],a,!0],[h.at(-1),o,!1]]){if(!t)continue;let r=d.length/3;for(let t of s)d.push(...e.point.clone().addScaledVector(e.side,t.x).addScaledVector(e.up,t.y).toArray()),f.push(...e.tangent.clone().multiplyScalar(n?-1:1).toArray()),p.push(t.x/700,t.y/700);for(let[e,t,i]of _)m.push(r+e,r+(n?t:i),r+(n?i:t))}let v=new Oa;return v.setAttribute(`position`,new J(d,3)),v.setAttribute(`normal`,new J(f,3)),v.setAttribute(`uv`,new J(p,2)),v.setIndex(m),v.userData.handrailRings=e.length,v.userData.handrailRingSize=g,v}function em(e,[t,n]){let r=!1;for(let i=0,a=e.length-1;i<e.length;a=i++){let o=e[a],s=e[i],c=(t-o[0])*(s[1]-o[1])-(n-o[1])*(s[0]-o[0]);if(Math.abs(c)<1e-7&&t>=Math.min(o[0],s[0])&&t<=Math.max(o[0],s[0])&&n>=Math.min(o[1],s[1])&&n<=Math.max(o[1],s[1]))return!0;o[1]>n!=s[1]>n&&t<(s[0]-o[0])*(n-o[1])/(s[1]-o[1])+o[0]&&(r=!r)}return r}function tm(e,t,n,r=0,i=!1,a=`evenodd`){let o=[...new Set([...e,...t].flatMap(e=>e.map(e=>e[0])))].sort((e,t)=>e-t),s=[...new Set([...e,...t].flatMap(e=>e.map(e=>e[1])))].sort((e,t)=>e-t),c=[],l=new Set,u=n=>{let r=e.filter(e=>em(e,n)).length;return(a===`union`?r>0:r%2==1)&&!t.some(e=>em(e,n))},d=(...e)=>c.push(...e.flat());for(let e=0;e<o.length-1;e++)for(let t=0;t<s.length-1;t++){let r=o[e],i=o[e+1],a=s[t],c=s[t+1];u([(r+i)/2,(a+c)/2])&&(l.add(`${e}:${t}`),d([r,n,a],[r,n,c],[i,n,c],[r,n,a],[i,n,c],[i,n,a]))}if(i&&r)for(let e of l){let[t,i]=e.split(`:`).map(Number),a=o[t],c=o[t+1],l=s[i],u=s[i+1],f=n-r;d([a,f,l],[c,f,u],[a,f,u],[a,f,l],[c,f,l],[c,f,u])}if(r)for(let e of l){let[t,i]=e.split(`:`).map(Number),a=o[t],c=o[t+1],u=s[i],f=s[i+1],p=[[t-1,i,[a,u],[a,f]],[t+1,i,[c,f],[c,u]],[t,i-1,[c,u],[a,u]],[t,i+1,[a,f],[c,f]]];for(let[e,t,i,a]of p)l.has(`${e}:${t}`)||d([i[0],n,i[1]],[i[0],n-r,i[1]],[a[0],n-r,a[1]],[i[0],n,i[1]],[a[0],n-r,a[1]],[a[0],n,a[1]])}let f=new Oa;f.setAttribute(`position`,new J(c,3));let p=[];for(let e=0;e<c.length;e+=3)p.push(c[e],-c[e+2]);return f.setAttribute(`uv`,new J(p,2)),f.computeVertexNormals(),f}function nm(){let e=new Uint8Array(16384);for(let t=0;t<64;t++)for(let n=0;n<64;n++){let r=246-Math.exp(-Math.abs(Math.sin(n*.13+t*.07+Math.sin(t*.16)*.7))*22)*32-(Math.sin(n*1.7+t*2.3)+1)*2,i=(t*64+n)*4;e[i]=r,e[i+1]=r-2,e[i+2]=r-6,e[i+3]=255}let t=new bo(e,64,64);return t.colorSpace=Bn,t.wrapS=t.wrapT=_t,t.magFilter=Ct,t.needsUpdate=!0,t}function rm(e,t,n,r,i=1100,a,o={},s=i,c=i,l){r=Se(r);let u=Math.hypot(n.x-t.x,n.z-t.z);if(u<1)return new Di;let d=new Di;d.name=`室内栏杆 · ${xe[r]}`,d.userData.railingStyle=r,d.userData.railingEndpoints=[t.toArray(),n.toArray()],d.userData.railingJoins=o,d.position.copy(t),d.rotation.y=-Math.atan2(n.z-t.z,n.x-t.x),e.add(d);let f=n.y-t.y,p=new Oc({color:r===`glass`?`#65716f`:`#303837`,metalness:.72,roughness:.3}),m=new Oc({color:`#865632`,roughness:.66}),h=new Oc({color:r===`marble`?`#f4f0e8`:`#d8cdb8`,roughness:r===`marble`?.35:.75,map:r===`marble`?nm():null}),g=new Oc({color:`#b1d4d3`,transparent:!0,opacity:.28,depthWrite:!1,roughness:.13,metalness:.08,side:2}),_=r===`wood`?m:p,v=(o.start?.top??t.y+s)-t.y-i,y=(o.end?.top??n.y+c)-t.y-i,b=e=>v+(y-v)*e/u,x=new G((n.x-t.x)/u,0,(n.z-t.z)/u),S=new G(-x.z,0,x.x),C=(e,n)=>{let r=n?e.clone().sub(t):e;return new G(r.dot(x),r.y,r.dot(S))},w=l?.map(e=>({point:C(e.point,!0),tangent:C(e.tangent,!1)}))??[0,u].map(e=>({point:new G(e,b(e)+i,0),tangent:new G(u,y-v,0).normalize()})),T=e=>a?.filter(t=>t.t<=e/u+1e-8).at(-1)?.y??t.y+f*e/u,E=e=>T(e)-t.y,D=a?220:100,O=(e,t,n)=>{let r=new Y(e,t);return r.name=n,r.castShadow=t!==g,r.receiveShadow=!0,d.add(r),r},k=(e,t,n,r,i,a,o)=>{let s=O(new Uo(n,r,i),a,o);return s.position.set(e,t,0),s},A=(e,t,n,r,i,a)=>O($p(w,e,t,n,r,!o.start,!o.end),i,a),j=(e,r,i,a,s)=>{let c=new Cs;i.forEach(([e,t],n)=>n===0?c.moveTo(-e,t):c.lineTo(-e,t)),c.closePath();let l=new sc(c,{depth:r-e,bevelEnabled:!1,steps:1});l.rotateY(Math.PI/2),l.translate(e,0,0);let d=e=>e?new G(((n.x-t.x)*e.miter.x+(n.z-t.z)*e.miter.z)/u,e.miter.y,(-(n.z-t.z)*e.miter.x+(n.x-t.x)*e.miter.z)/u):new G(0,0,1),f=d(Math.abs(e)<.01?o.start:void 0),p=d(Math.abs(r-u)<.01?o.end:void 0),m=l.getAttribute(`position`);for(let t=0;t<m.count;t++){let n=m.getX(t),i=m.getY(t),a=m.getZ(t),o=(n-e)/(r-e),s=f.clone().lerp(p,o);m.setXYZ(t,n+s.x*a,i+b(n)+s.y*a,s.z*a)}return l.computeVertexNormals(),O(l,a,s)},M=(e,t,n,r,i,a,o)=>{if(!(t-e<1||r-n<1))return j(e,t,[[-i/2,n],[i/2,n],[i/2,r],[-i/2,r]],a,o)},N=(e,t,n,r,i,o,s)=>{let c=[e,...(a??[]).map(e=>e.t*u).filter(n=>n>e&&n<t),t],l=[],d=[];for(let e=1;e<c.length;e++){let t=c[e-1],i=c[e];if(i-t<.001)continue;let a=E((t+i)/2);l.push(new W(t,a+n),new W(i,a+n)),d.push(new W(t,r(t,a)),new W(i,r(i,a)))}if(!l.length)return;let f=new Cs([...l,...d.reverse()]);f.closePath();let p=new sc(f,{depth:i,bevelEnabled:!1,steps:1});return p.translate(0,0,-i/2),O(p,o,s)},P=(e,t,n)=>{let r=[0,...(a??[]).map(e=>e.t*u).filter(e=>e>0&&e<u),u],i=[],o=(e,t,n,r)=>[[e,t],[n,t],[n,r],[e,r]],s;for(let e=1;e<r.length;e++){let t=r[e-1],n=r[e];if(n-t<.001)continue;let a=E((t+n)/2);i.push(o(t,a+50,n,a+85)),s!==void 0&&Math.abs(a-s)>.001&&i.push(o(t-17.5,Math.min(a,s)+50,t+17.5,Math.max(a,s)+85)),s=a}let c=tm(i,[],e/2,e,!0,`union`);return c.rotateX(-Math.PI/2),O(c,t,n)};if(r===`marble`){let e=(e,t,n,r,i,a,o)=>{let s=e-t/2,c=e+t/2,l=new Cs;l.moveTo(s,n),l.lineTo(c,n),l.lineTo(c,b(c)+r),l.lineTo(s,b(s)+r),l.closePath();let u=new sc(l,{depth:i,bevelEnabled:!1,steps:1});return u.translate(0,0,-i/2),O(u,a,o)},n=o.start&&o.end?150:Math.min(150,u/2),r=n*11/15,s=[o.start?0:n/2,o.end?u:u-n/2];for(let[a,c]of s.entries()){let s=a===0?o.start:o.end;if(s&&!s.post)continue;let l=s?s.base-t.y:E(c);k(c,l+25,n-10,50,n-10,h,`主柱柱脚`),e(c,r,l+50,i-95,r,h,`大理石主柱`),s?k(c,b(c)+i-81.5,n,27,n,h,`主柱柱头`):M(c-n/2,c+n/2,i-95,i-68,n,h,`主柱柱头`)}let c=new ys([[0,.6],[.03,.78],[.07,.78],[.11,.5],[.18,.63],[.28,.91],[.37,1],[.46,.93],[.59,.68],[.73,.43],[.81,.41],[.86,.61],[.9,.68],[.94,.53],[1,.6]].map(([e,t])=>new W(t,e))).getPoints(64);for(let t=1;t<s.length;t++){let n=s[t-1]+(o.start&&!o.start.hasPost?0:r/2),a=s[t]-(o.end&&!o.end.hasPost?0:r/2)-n,l=a<180?0:Math.ceil((a-80)/170),d=(a-l*84)/(l+1);for(let t=0;t<l;t++){let r=n+d+42+t*(84+d),a=E(r),o=b(r)+i-86-Math.abs(f/u)*38,s=o-a-50;k(r,a+25,100,50,100,h,`栏杆柱底座`),O(new dc(c.map(e=>new W(Math.min(1,e.x)*42,e.y*s)),24),h,`花瓶栏杆柱`).position.set(r,a+50,0),e(r,76,o-8,i-68,76,h,`栏杆柱柱头`)}}return A(110,18,4,-50,h,`扶手下沿线`),A(140,50,8,0,h,`连续石材扶手`),a?P(110,h,`石质下横梁`):Math.abs(f)<1&&M(0,u,0,45,110,h,`石质下横梁`),d}let F=r===`wood`?80:45,I=Math.max(1,Math.ceil(u/(r===`wood`?1500:1200))),ee=e=>e===0&&o.start?0:e===I&&o.end?u:F/2+(u-F)*e/I;for(let e=0;e<=I;e++){let n=e===0?o.start:e===I?o.end:void 0;if(n&&!n.post)continue;let a=ee(e),s=n?n.base-t.y:E(a),c=b(a)+i-55;k(a,(s+c)/2,F,c-s,F,_,`主立柱`),k(a,s+8,F+20,16,F+20,_,`柱脚`),r===`wood`&&k(a,b(a)+i-90,96,35,96,m,`木柱柱头`)}if(A(r===`wood`?90:55,55,r===`wood`?8:10,0,_,`连续扶手`),r===`glass`)for(let e=0;e<I;e++){let t=F+(u-F)*e/I+12,n=(u-F)*(e+1)/I-12;a?N(t,n,50,e=>b(e)+i-90,16,g,`独立玻璃片`):M(t,n,D,i-90,16,g,`独立玻璃片`);for(let e of[t,n])for(let t of[220,i-220])k(e,b(e)+t,24,36,30,p,`玻璃夹件`)}else{a?P(r===`wood`?60:28,_,`下横档`):M(0,u,D-35,D,r===`wood`?60:28,_,`下横档`);let e=r===`wood`?34:18,t=Math.max(1,Math.ceil(u/(r===`wood`?115:105)));for(let n=1;n<t;n++){let r=u*n/t;if(Array.from({length:I+1},(e,t)=>ee(t)).some(t=>Math.abs(r-t)<(F+e)/2+5))continue;let o=a?E(r)+85:b(r)+D,s=b(r)+i-55;k(r,(o+s)/2,e,s-o,e,_,`竖向栏条`)}}return d}function im(e){let t=[],n=e.map((n,r)=>[!0,!1].map(i=>{let a=i?n.a:n.b,o={index:r,start:i,point:a,top:a.y+((i?n.startHeight:n.endHeight)??n.height)},s=t.find(t=>{let r=e[t[0].index];return Se(r.style)===Se(n.style)&&r.connectionGroup===n.connectionGroup&&t[0].point.distanceTo(a)<.1});return s?s.push(o):t.push([o]),o}));for(let e of t){let t=Math.max(...e.map(e=>e.top));e.forEach(e=>e.top=t)}let r=e.map(()=>({}));for(let i of t){if(i.length<2)continue;let t=e=>{let t=n[e.index][+!!e.start],r=t.point.clone().sub(e.point);return r.y=0,{vector:r.normalize(),slope:(t.top-e.top)/Math.max(1,Math.hypot(t.point.x-e.point.x,t.point.z-e.point.z))}},a=t(i[0]).vector,o=t(i[1]).vector,s=i.length!==2||a.dot(o)>-.9999,c=i.reduce((t,n)=>(e[n.index].postPriority??0)>(e[t.index].postPriority??0)?n:t);for(let e of i){let{vector:n,slope:a}=t(e),o=t(i.find(t=>t!==e)),l=n.clone().negate(),u=o.vector,d=e=>new G(-e.z,0,e.x),f=1+l.dot(u),p=f>.01?d(l).add(d(u)).divideScalar(f):d(l);e.start&&p.negate(),p.y=(a*p.dot(n)+o.slope*p.dot(u))/2,r[e.index][e.start?`start`:`end`]={miter:p,base:e.point.y,top:e.top,post:s&&e===c,hasPost:s}}}let i=e.map(()=>[]),a=new Set,o=r=>{let o=[],s=[r.point.clone().setY(r.top)],c=r;for(;!a.has(c.index);){a.add(c.index);let e=n[c.index][+!!c.start];o.push({index:c.index,reversed:!c.start,from:s.length-1,to:s.length}),s.push(e.point.clone().setY(e.top));let r=t.find(t=>t.includes(e));if(r.length!==2)break;c=r.find(t=>t!==e)}let l=Se(e[r.index].style),u=Qp(s,o,l===`marble`?140:l===`wood`?90:55);o.forEach((e,t)=>i[e.index]=e.reversed?u[t].reverse().map(e=>({point:e.point,tangent:e.tangent.clone().negate()})):u[t])};for(let e of t.filter(e=>e.length!==2))for(let t of e)a.has(t.index)||o(t);for(let e of n)a.has(e[0].index)||o(e[0]);return{sections:e,joints:r,handrails:i,signature:t=>JSON.stringify(t.map(t=>[e[t],r[t],i[t]])),render(t,n=e.map((e,t)=>t)){return n.map(n=>{let a=e[n];return rm(t,a.a,a.b,a.style,a.height,a.footing,r[n],a.startHeight,a.endHeight,i[n])})}}}var am=(e,t=.86)=>new Oc({color:e,roughness:t}),om=am(14539987),sm=am(15789281),cm=am(11183772),lm=am(14999248),um=am(13682356),dm=am(5592656),fm=new Oc({color:3554368,roughness:.84,side:2}),pm=am(4475984),mm=am(2633776),hm=am(7442325,.31),gm=new Oc({color:8105909,transparent:!0,opacity:.48,depthWrite:!1}),_m=am(6968390),vm=am(3748913),ym=am(4737088);function bm(e,t,n,r,i,a,o,s){if(n<=0||r<=0||i<=0)return;let c=new Y(new Uo(n,r,i),t);return c.position.set(a,o,s),c.castShadow=!t.transparent,c.receiveShadow=!0,e.add(c),c}function xm(e,t,n){let r=t===0?e.dimensions.bays[2]/2:0;return[n===`right`?r:-e.width/2,n===`left`?-r:e.width/2]}function Sm(e,t,n,r,i){let[a,o]=xm(t,r,i),s=[...n.stairVoids.map(e=>e.rect),...n.rooms.filter(e=>e.kind===`void`).map(e=>e.rect)].filter(e=>e.x0<o&&e.x1>a).map(e=>({...e,x0:Math.max(a,e.x0),x1:Math.min(o,e.x1)})),c=[a,o,...s.flatMap(e=>[e.x0,e.x1])].sort((e,t)=>e-t),l=[0,t.dimensions.depth,...new Set(s.flatMap(e=>[e.z0,e.z1]))].sort((e,t)=>e-t);for(let t=1;t<c.length;t++)for(let r=1;r<l.length;r++){let i=(c[t-1]+c[t])/2,a=(l[r-1]+l[r])/2;if(!s.some(e=>i>e.x0&&i<e.x1&&a>e.z0&&a<e.z1)){let o=bm(e,um,c[t]-c[t-1],150,l[r]-l[r-1],i,n.base-75,a);o&&(o.userData.walkSurface=!0)}}}function Cm(e,t,n,r){let i=t.width,a=t.height,o=t.at,s=t.bottom;if(t.kind!==`window`&&t.kind!==`entry`&&!r){bm(e,_m,36,a-25,i-44,o-i/2+26,s+a/2,(i-44)/2);return}let c=t.kind===`window`||t.kind===`terrace-door`,l=c?mm:t.label===`堂屋正门`?vm:ym,u=(n/2+6)*r,d=-r;bm(e,c?hm:l,i-105,a-82,64,o,s+a/2,u+d*36);for(let t of[-1,1])bm(e,l,82,a,108,o+t*(i-82)/2,s+a/2,u+d*34),bm(e,l,i-82,82,108,o,s+a/2+t*(a-82)/2,u+d*34);if(bm(e,l,56,a-60,111,o,s+a/2,u+d*30),c)bm(e,mm,i,57,112,o,s+a*.73,u+d*29),r&&s&&bm(e,sm,i+195,77,230,o,s-36,u-d*30);else for(let t of[-1,1])bm(e,wm,38,155,35,o+t*103,1100,u-d*29)}var wm=am(11176786,.4),Tm={wood:_m,dark:mm,glass:hm,...Gp()};function Em(e,t,n,r,i,a,o,s){if(n.role===`virtual`)return;let c=xm(t,a,i),{a:l,b:u}=n,d=at(l,u),f=(u.x-l.x)/d,p=0,m=d;if(f){let[e,t]=c.map(e=>(e-l.x)/f).sort((e,t)=>e-t);p=Math.max(p,e),m=Math.min(m,t)}else if(l.x<c[0]||l.x>c[1])return;let h=ut(n),g=new Di;if(g.name=n.id,g.userData.editId=`wall:${n.id}`,g.position.set(l.x,r.base,l.z),g.rotation.y=-Math.atan2(u.z-l.z,u.x-l.x),n.exterior?l.x===u.x?(g.position.x-=Math.sign(l.x)*h/2,p=Math.max(p,h),u.z===t.dimensions.depth&&(m=Math.min(m,d-h))):g.position.z+=l.z===t.dimensions.depth?-h/2:h/2:(p-=8,m+=8),m<=p)return;e.add(g);let _=o?1200:r.height-150,v=n.exterior?om:lm,y=n.exterior?l.z===u.z?Math.sign(u.x-l.x)*(l.z===t.dimensions.depth?1:-1):-Math.sign(u.z-l.z)*Math.sign(l.x):0,b=(e,t,n,r)=>{let i=bm(g,v,t-e,r-n,h,(e+t)/2,(n+r)/2,0);i&&(i.userData.walkObstacle=!0)},x=p;for(let e of n.openings){let t=Math.max(p,e.at-e.width/2),n=Math.min(m,e.at+e.width/2);if(!(n<=t)){if(b(x,t,0,_),e.bottom>0&&b(t,n,0,Math.min(e.bottom,_)),e.bottom+e.height<_&&b(t,n,e.bottom+e.height,_),t===e.at-e.width/2&&n===e.at+e.width/2&&(!o||s)){let t=new Di;t.userData.editId=`opening:${e.id}`,t.name=e.label,g.add(t);let{at:n,bottom:r,width:i,height:a,kind:c,hinge:l,side:u}=e;if(c===`window`?Zp(t,Yp(Jp(i,a),n,r),{glass:hm,dark:mm},{intoRoom:y?-y:1,top:o?_:1/0}).traverse(e=>{e instanceof Y&&(e.userData.walkObstacle=!0)}):c===`entry`&&!s?Cm(t,e,h,y):Kp(t,{at:n,sill:r,w:i,h:a,kind:c===`terrace-door`?`slidingDoor`:c===`entry`?`doubleDoor`:c===`hall-door`||c===`stair-door`||c===`room-door`?`door`:c,hinge:l,side:u},Tm,{...c===`entry`?{style:`bronze`}:{},thickness:h,outward:y||-1,open:!y||s}),s&&!t.children.some(e=>e.children.length>0)){let e=new Y(new Uo(i,40,h+40),Dm);e.position.set(n,Math.min(_,r),0),t.add(e)}}x=n}}b(x,m,0,_)}var Dm=new ao({visible:!1}),Om=[am(14009510),am(12700606),am(14862491)],km=(e,t,n,r,i,a,o)=>{let s=bm(e,um,t,n,r,i,a-n/2,o);s&&(s.userData.walkSurface=!0)};function Am(e,t,n,r,i=!1){let a=new Di;a.name=`stair-${n.unit}`,a.userData.editId=`stair:${n.unit}`,i&&(a.userData.nonEditable=!0),e.add(a);let{rect:o,steps:s,rise:c}=n,l=n.model===`triple`,u=o.z1-o.z0-1130,d=l?4:0,f=(s-d)/2,p=c/s,m=u/(f-1),h=(o.x0+o.x1)/2,g=n.unit===`left`?-1:1,_=(o.x1-o.x0-165)/2,v=h-g*(_/2+80),y=h+g*(_/2+80);for(let e=0;e<f-1;e++){let n=o.z0+(e+.5)*m;km(a,_,p+180,m-2,v,t.base+(e+1)*p,n),km(a,_,p+180,m-2,y,t.base+c-(e+1)*p,n)}let b=t.base+f*p,x=t.base+(f+d)*p,S=o.z1-565;if(l){let e=_*.55;km(a,e,170,1130,v-g*(_-e)/2,b,S),km(a,e,170,1130,y+g*(_-e)/2,x,S);let t=(o.x1-o.x0-2*e)/d;for(let n=0;n<d;n++){let r=h+g*(-((o.x1-o.x0)/2)+e+(n+.5)*t);km(a,t-2,p+170,1130,r,b+(n+1)*p,S)}}else km(a,o.x1-o.x0,170,1130,h,b,S);if(r){let e=(e,t,n)=>new G(e,t,n),r=h-g*57,i=h+g*57,s=B(n.railing,`stair`),l=[[e(r,t.base+p,o.z0+80),e(r,b-p,o.z1-1130)],[e(i,x-p,o.z1-1130),e(i,t.base+c-p,o.z0+80)]],u=new Di;im(l.map(([e,t])=>({a:e,b:t,style:s,height:950}))).render(u),u.traverse(e=>{e instanceof Y&&(e.userData.walkObstacle=!0)}),a.add(u)}}function jm(e,t,n,r,i){let a=new Di;a.position.x=i,a.rotation.y=-Math.PI/2,Mm(a,t,n,r,0),e.add(a)}function Mm(e,t,n,r,i){let a=Math.ceil((n-t)/1220),o=(n-t)/a;for(let n=0;n<a;n++){let a=t+o*n;bm(e,gm,o-85,805,32,a+o/2,r+523,i),bm(e,mm,52,1040,62,a,r+520,i)}bm(e,mm,52,1040,62,n,r+520,i),bm(e,mm,n-t+15,63,64,(t+n)/2,r+1037,i)}function Nm(e){let t=tt(e.dimensions),{eave:n,crownRise:r,depth:i}=e.dimensions,a=e.floors[2],o=a.base+a.height,s=t[4],c=e.width/2-s,l=i*Oe/11800;return[...[-1,1].map(e=>({id:e<0?`left`:`right`,x:e*(s+c/2),z:(i+l)/2,y:o+160,width:c+2*n,depth:i-l+2*n,rise:1250})),{id:`main`,x:0,z:(i+750)/2,y:o+510,width:2*s+2*n,depth:i-750+2*n,rise:1420},{id:`crown`,x:0,z:625,y:o+510+r,width:e.dimensions.bays[2]+2*n+530,depth:3650+n,rise:1050}]}function Pm(e,{id:t,x:n,z:r,y:i,width:a,depth:o,rise:s}){let c=new Di;c.name=`roof-${t}`,e.add(c);let l=a/2,u=o/2,d=Math.min(l*.42,u*.54),f=new Oa;f.setAttribute(`position`,new J([-l,0,-u,l,0,-u,l,0,u,-l,0,u,-l+d,s,0,l-d,s,0],3)),f.setIndex([0,4,1,1,4,5,1,5,2,2,5,3,3,5,4,3,4,0]),f.computeVertexNormals();let p=new Y(f,fm);p.name=`roof-surface`,p.castShadow=p.receiveShadow=!0,p.position.set(n,i,r),c.add(p);for(let e of[-1,1]){bm(c,dm,a+34,164,158,n,i-78,r+e*u),bm(c,dm,158,164,o-142,n+e*l,i-78,r),bm(c,sm,a-220,174,170,n,i-242,r+e*(u-120));let t=Math.hypot(u,s);for(let a=-l+d+160;a<l-d-100;a+=420){let o=new Y(new Uo(73,37,t-80),pm);o.name=`roof-tile-run`,o.position.set(n+a,i+s/2+24,r+e*u/2),o.rotation.x=e*Math.atan2(s,u),c.add(o)}}bm(c,pm,a-d*2+170,112,154,n,i+s+43,r).name=`roof-ridge`}function Fm(e,t,n){let r=tt(t.dimensions),{eave:i,crownRise:a,depth:o}=t.dimensions,s=t.floors[0].base,c=t.floors[1].base,l=t.floors[2].base,u=l+t.floors[2].height;for(let[t,n]of r.entries()){let i=t===0||t===r.length-1,o=i?l+20:u+(t===2||t===3?a-210:40),c=i?Math.sign(n)*(Math.abs(n)-170):n;bm(e,sm,345,o-s-430,208,c,(s+o)/2-20,-106),bm(e,om,426,219,291,c,s+109,-122),bm(e,sm,468,181,308,c,o-130,-158),bm(e,dm,126,o-s-1040,65,c+(c<0?70:-70),(s+o)/2-65,-232)}let d=r[4]-r[1];for(let t of[c,l]){bm(e,dm,d+900,147,1160,0,t+22,-486),bm(e,sm,d+697,194,900,0,t-160,-418);for(let n of[-1,1]){let i=n===-1?r[1]+90:r[3]+90,a=n===-1?r[2]-105:r[4]-105;t===c&&Mm(e,i,a,t+95,-992)}}let f=t.width/2,p=o*Oe/11800;for(let t of[-1,1]){let n=t===-1?-f+110:r[4]+93,i=t===-1?r[1]-93:f-110;bm(e,sm,i-n+210,155,485,(n+i)/2,l+32,-162),Mm(e,n,i,l+107,-367),jm(e,-280,p-90,l+31,t*(f-112))}if(s>0){let t=Math.max(1,Math.ceil(s/165));for(let n=0;n<t;n++){let r=s/t;bm(e,cm,d+550-70*n,r,430*(t-n),0,r*(n+.5),-215*(t-n)-39)}}if(!n)return;let m=r[4],h=m*2,g=f-m;bm(e,sm,h+86,155,o+86,0,u-68,o/2).name=`roof-slab-main`;for(let t of[-1,1])bm(e,sm,g-23,169,o-p+75,t*(m+g/2+31),u-58,(o+p)/2).name=t<0?`roof-slab-left`:`roof-slab-right`;let _=Nm(t);for(let t of _)Pm(e,t);let v=_.at(-1);bm(e,sm,v.width-110,460,400,0,u+460+a-233,625-v.depth/2+220)}function Im(e,t,n,r,i,a=!1){if(typeof document>`u`)return;let o=document.createElement(`canvas`);o.width=512,o.height=96;let s=o.getContext(`2d`);if(!s)return;s.font=`600 40px "PingFang SC", sans-serif`;let c=Math.min(500,Math.ceil(s.measureText(t).width)+38),l=(512-c)/2;s.fillStyle=a?`#fff0c7`:`#fffaf0ed`,s.beginPath(),s.roundRect(l,18,c,60,10),s.fill(),s.fillStyle=`#494235`,s.textAlign=`center`,s.textBaseline=`middle`,s.fillText(t,256,51,c-24);let u=new zo(o);u.colorSpace=Bn;let d=new Qa(new Ra({map:u,depthWrite:!1,depthTest:!a,sizeAttenuation:!a}));d.userData.sceneLabel=!0,d.position.set(n,r,i);let f=a?32:675;d.scale.set(f*o.width/o.height,f,1),e.add(d)}function Lm(e,t,n,r,i){let a=t.floors[n],{cut:o=!1,editor:s=!1,furniture:c=!0,walk:l=!1}=i,u=new Di;u.name=`floor-slab`,e.add(u),Sm(u,t,a,n,r);for(let i of a.walls)Em(e,t,i,a,r,n,o,s||l);for(let t of a.stairs)(r===`all`||t.unit===r)&&Am(e,a,t,s||l||!o);if(s&&!l&&!i.explode&&n>0)for(let i of t.floors[n-1].stairs)(r===`all`||i.unit===r)&&Am(e,t.floors[n-1],i,!0,!0);let[d,f]=xm(t,n,r);if(c)for(let t of a.furniture){if(t.x<d||t.x>f||i.hideRoundTables&&ft(t))continue;let n=Wp(t,gm);if(!n)continue;n.name=t.label??t.kind,n.userData.editId=`furniture:${t.id}`;let r=t.kind===`fp-hunan-shrine`?0:t.mountHeight??0;n.position.set(t.x,a.base+r,t.z),n.rotation.y=t.rotation??0,e.add(n)}for(let t of a.rooms){if(r!==`all`&&t.unit!==r)continue;let n=t.rect,o=(n.x0+n.x1)/2,c=(n.z0+n.z1)/2;if(t.kind===`void`){let r=[[n.x0,n.z0],[n.x1,n.z0],[n.x1,n.z1],[n.x0,n.z1]].map(([e,t])=>new G(e,a.base,t)),i=B(t.railing,`living`),o=new Di;im(r.map((e,t)=>({a:e,b:r[(t+1)%r.length],style:i,height:1100}))).render(o),o.userData.editId=`room:${t.id}`,o.traverse(e=>{e instanceof Y&&(e.userData.walkObstacle=!0)}),e.add(o)}else{if(s&&!l&&!t.terrace){let r=Om[t.unit===`left`?0:t.unit===`right`?1:2],i=bm(e,r,n.x1-n.x0,6,n.z1-n.z0,o,a.base+6,c);i&&(i.userData.editId=`room:${t.id}`)}if(i.labels&&!l&&Im(e,t.label,o,a.base+420,c),s||l){let n=new Ei;n.position.set(o,a.base+Math.min(2420,a.height-300),c),n.userData.floorLight=!t.terrace,e.add(n)}}}if(n===2)for(let{unit:t,rect:n}of a.stairVoids){if(r!==`all`&&r!==t)continue;let i=t===`left`?n.x1:n.x0;jm(e,n.z0+90,n.z1-80,a.base,i),Mm(e,n.x0+90,n.x1-90,a.base,n.z1)}}function Rm(e,t=!0,n=!1){let r=new Di;r.name=`新宅主体`;let i=e.dimensions.entryRise;i>140&&bm(r,cm,e.width-26,i-136,e.dimensions.depth-24,0,(i-136)/2-10,e.dimensions.depth/2);for(let t of[0,1,2]){let i=new Di;i.name=`floor-${t}`,Lm(i,e,t,`all`,{furniture:n}),r.add(i)}return Fm(r,e,t),r}function zm(e,t,n,r={cut:!0}){let i=new Di;i.scale.x=-1;let a=r.explode||r.walk?[0,1,2]:[n];for(let o of a){let a=new Di;a.name=`floor-${o}`,Lm(a,e,o,t,r),a.position.y=r.walk?0:r.explode?(o-n)*1200-e.floors[0].base:-e.floors[n].base,i.add(a)}return i}var Bm=new Xi,Vm=new G,Hm=class extends gl{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type=`LineSegmentsGeometry`,this.setIndex([0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5]),this.setAttribute(`position`,new J([-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],3)),this.setAttribute(`uv`,new J([-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],2))}applyMatrix4(e){let t=this.attributes.instanceStart,n=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),n.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new Nl(t,6,1);return this.setAttribute(`instanceStart`,new ja(n,3,0)),this.setAttribute(`instanceEnd`,new ja(n,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));let n=new Nl(t,6,1);return this.setAttribute(`instanceColorStart`,new ja(n,3,0)),this.setAttribute(`instanceColorEnd`,new ja(n,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new gc(e.geometry)),this}fromLineSegments(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xi);let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),Bm.setFromBufferAttribute(t),this.boundingBox.union(Bm))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ba),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){let n=this.boundingSphere.center;this.boundingBox.getCenter(n);let r=0;for(let i=0,a=e.count;i<a;i++)Vm.fromBufferAttribute(e,i),r=Math.max(r,n.distanceToSquared(Vm)),Vm.fromBufferAttribute(t,i),r=Math.max(r,n.distanceToSquared(Vm));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.`,this)}}toJSON(){}};X.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new W},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}},eu.line={uniforms:Cc.merge([X.common,X.fog,X.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var Um=class extends Ec{constructor(e){super({type:`LineMaterial`,uniforms:Cc.clone(eu.line.uniforms),vertexShader:eu.line.vertexShader,fragmentShader:eu.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return`WORLD_UNITS`in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS=``:delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return`USE_DASH`in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH=``:delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return`USE_ALPHA_TO_COVERAGE`in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE=``:delete this.defines.USE_ALPHA_TO_COVERAGE)}},Wm=new Jr,Gm=new G,Km=new G,qm=new Jr,Jm=new Jr,Ym=new Jr,Xm=new G,Zm=new $r,Qm=new Kl,$m=new G,eh=new Xi,th=new ba,nh=new Jr,rh,ih;function ah(e,t,n){return nh.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),nh.multiplyScalar(1/nh.w),nh.x=ih/n.width,nh.y=ih/n.height,nh.applyMatrix4(e.projectionMatrixInverse),nh.multiplyScalar(1/nh.w),Math.abs(Math.max(nh.x,nh.y))}function oh(e,t){let n=e.matrixWorld,r=e.geometry,i=r.attributes.instanceStart,a=r.attributes.instanceEnd,o=Math.min(r.instanceCount,i.count);for(let r=0,s=o;r<s;r++){Qm.start.fromBufferAttribute(i,r),Qm.end.fromBufferAttribute(a,r),Qm.applyMatrix4(n);let o=new G,s=new G;rh.distanceSqToSegment(Qm.start,Qm.end,s,o),s.distanceTo(o)<ih*.5&&t.push({point:s,pointOnLine:o,distance:rh.origin.distanceTo(s),object:e,face:null,faceIndex:r,uv:null,uv1:null})}}function sh(e,t,n){let r=t.projectionMatrix,i=e.material.resolution,a=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,c=o.attributes.instanceEnd,l=Math.min(o.instanceCount,s.count),u=-t.near;rh.at(1,Ym),Ym.w=1,Ym.applyMatrix4(t.matrixWorldInverse),Ym.applyMatrix4(r),Ym.multiplyScalar(1/Ym.w),Ym.x*=i.x/2,Ym.y*=i.y/2,Ym.z=0,Xm.copy(Ym),Zm.multiplyMatrices(t.matrixWorldInverse,a);for(let t=0,o=l;t<o;t++){if(qm.fromBufferAttribute(s,t),Jm.fromBufferAttribute(c,t),qm.w=1,Jm.w=1,qm.applyMatrix4(Zm),Jm.applyMatrix4(Zm),qm.z>u&&Jm.z>u)continue;if(qm.z>u){let e=qm.z-Jm.z,t=(qm.z-u)/e;qm.lerp(Jm,t)}else if(Jm.z>u){let e=Jm.z-qm.z,t=(Jm.z-u)/e;Jm.lerp(qm,t)}qm.applyMatrix4(r),Jm.applyMatrix4(r),qm.multiplyScalar(1/qm.w),Jm.multiplyScalar(1/Jm.w),qm.x*=i.x/2,qm.y*=i.y/2,Jm.x*=i.x/2,Jm.y*=i.y/2,Qm.start.copy(qm),Qm.start.z=0,Qm.end.copy(Jm),Qm.end.z=0;let o=Qm.closestPointToPointParameter(Xm,!0);Qm.at(o,$m);let l=kr.lerp(qm.z,Jm.z,o),d=l>=-1&&l<=1,f=Xm.distanceTo($m)<ih*.5;if(d&&f){Qm.start.fromBufferAttribute(s,t),Qm.end.fromBufferAttribute(c,t),Qm.start.applyMatrix4(a),Qm.end.applyMatrix4(a);let r=new G,i=new G;rh.distanceSqToSegment(Qm.start,Qm.end,i,r),n.push({point:i,pointOnLine:r,distance:rh.origin.distanceTo(i),object:e,face:null,faceIndex:t,uv:null,uv1:null})}}}var ch=class extends Y{constructor(e=new Hm,t=new Um({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type=`LineSegments2`}computeLineDistances(){let e=this.geometry,t=e.attributes.instanceStart,n=e.attributes.instanceEnd,r=new Float32Array(2*t.count);for(let e=0,i=0,a=t.count;e<a;e++,i+=2)Gm.fromBufferAttribute(t,e),Km.fromBufferAttribute(n,e),r[i]=i===0?0:r[i-1],r[i+1]=r[i]+Gm.distanceTo(Km);let i=new Nl(r,2,1);return e.setAttribute(`instanceDistanceStart`,new ja(i,1,0)),e.setAttribute(`instanceDistanceEnd`,new ja(i,1,1)),this}raycast(e,t){let n=this.material.worldUnits,r=e.camera;if(r===null&&!n&&console.error(`LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.`),n===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2===void 0?0:e.params.Line2.threshold||0;rh=e.ray;let a=this.matrixWorld,o=this.geometry,s=this.material;ih=s.linewidth+i,o.boundingSphere===null&&o.computeBoundingSphere(),th.copy(o.boundingSphere).applyMatrix4(a);let c;if(c=n?ih*.5:ah(r,Math.max(r.near,th.distanceToPoint(rh.origin)),s.resolution),th.radius+=c,rh.intersectsSphere(th)===!1)return;o.boundingBox===null&&o.computeBoundingBox(),eh.copy(o.boundingBox).applyMatrix4(a);let l;l=n?ih*.5:ah(r,Math.max(r.near,eh.distanceToPoint(rh.origin)),s.resolution),eh.expandByScalar(l),rh.intersectsBox(eh)!==!1&&(n?oh(this,t):sh(this,r,t))}onBeforeRender(e){let t=this.material.uniforms;t&&t.resolution&&(e.getViewport(Wm),this.material.uniforms.resolution.value.set(Wm.z,Wm.w))}},lh=class extends Hm{constructor(){super(),this.isLineGeometry=!0,this.type=`LineGeometry`}setPositions(e){let t=e.length-3,n=new Float32Array(2*t);for(let r=0;r<t;r+=3)n[2*r]=e[r],n[2*r+1]=e[r+1],n[2*r+2]=e[r+2],n[2*r+3]=e[r+3],n[2*r+4]=e[r+4],n[2*r+5]=e[r+5];return super.setPositions(n),this}setColors(e){let t=e.length-3,n=new Float32Array(2*t);for(let r=0;r<t;r+=3)n[2*r]=e[r],n[2*r+1]=e[r+1],n[2*r+2]=e[r+2],n[2*r+3]=e[r+3],n[2*r+4]=e[r+4],n[2*r+5]=e[r+5];return super.setColors(n),this}setFromPoints(e){let t=e.length-1,n=new Float32Array(6*t);for(let r=0;r<t;r++)n[6*r]=e[r].x,n[6*r+1]=e[r].y,n[6*r+2]=e[r].z||0,n[6*r+3]=e[r+1].x,n[6*r+4]=e[r+1].y,n[6*r+5]=e[r+1].z||0;return super.setPositions(n),this}fromLine(e){let t=e.geometry;return this.setPositions(t.attributes.position.array),this}},uh=class extends ch{constructor(e=new lh,t=new Um({color:Math.random()*16777215})){super(e,t),this.isLine2=!0,this.type=`Line2`}},dh=e=>new Oc({color:e,roughness:.9,side:2}),fh=dh(8690029),ph=dh(8162915),mh=new Oc({vertexColors:!0,roughness:.94,side:2}),hh=dh(6454104),gh=dh(10197372),_h=dh(11908524),vh=new Oc({color:5405558,roughness:.53,side:2}),yh=dh(12827300);yh.polygonOffset=!0,yh.polygonOffsetFactor=-2,yh.polygonOffsetUnits=-3;var bh=dh(13551805),xh=dh(9603964),Sh=new Um({color:13072409,linewidth:3,side:2,toneMapped:!1}),Ch=dh(14458955);Ch.polygonOffset=!0,Ch.polygonOffsetFactor=-1,Ch.polygonOffsetUnits=-2;var wh=Ch.clone();wh.color.setHex(15647620),wh.polygonOffsetFactor=-3,wh.polygonOffsetUnits=-4;var Th=dh(12631472),Eh=Th.clone();Eh.polygonOffset=!0,Eh.polygonOffsetFactor=-1,Eh.polygonOffsetUnits=-3;var Dh=dh(13616815),Oh=dh(6380883),kh=dh(10441292),Ah=dh(7307646),jh=dh(4746371),Mh=dh(3427186),Nh=[dh(6388798),dh(7836491),dh(4942149),dh(9018957)],Ph=2530,Fh=-80,Ih=650,Lh=60,Rh=950,zh=1420,Bh=2e3,Vh=Array.from({length:103},(e,t)=>-74e3+t*1500),Hh=e=>[...new Set(e)].sort((e,t)=>e-t);function Uh({houseWidth:e,houseDepth:t,plotWidth:n,courtWest:r,courtEast:i,courtStraight:a}){let o=-e/2,s=o+n,c=-t/2;return[D(x,o,c-r),D(x,s-a,c-i),D(x,s,c-i)]}var Wh=[{x:-47200,z:-9050},{x:-34e3,z:-6250},{x:-26e3,z:-5200},{x:-18900,z:-4100},{x:-11600,z:-3560},{x:-6200,z:-3590},{x:-1200,z:-3610},{x:3500,z:-3670},{x:9300,z:-4880},{x:12450,z:-6600},{x:15850,z:-9080},{x:19100,z:-11050},{x:21700,z:-12500}],[Gh,Kh]=Uh(M);function qh(e){let[t,n]=Uh(e),r=[{x:-74e3,z:-13500},...Wh.map(e=>{let r=kr.clamp((e.x-Gh.x)/(Kh.x-Gh.x),0,1);return{x:e.x+kr.lerp(t.x-Gh.x,n.x-Kh.x,r),z:e.z+kr.lerp(t.z-Gh.z,n.z-Kh.z,r)-Ph}}),{x:32e3,z:-21e3},{x:52e3,z:-24e3},{x:79e3,z:-27100},...[t,n].map(({x:e,z:t})=>({x:e,z:t-Ih-Ph}))],i=[...new Map(r.map(e=>[e.x,e])).values()].sort((e,t)=>e.x-t.x),a=i.slice(1).map((e,t)=>(e.z-i[t].z)/(e.x-i[t].x)),o=i.map((e,t)=>{let n=a[t-1]??a[t],r=a[t]??n;return n*r>0?2*n*r/(n+r):0}),s=i.slice(1).flatMap((e,t)=>{let n=i[t],r=e.x-n.x,a=Math.ceil(r/250);return Array.from({length:a},(i,s)=>{let c=s/a,l=1-c,u=n.z+(e.z-n.z)*c*c*(3-2*c)+r*c*l*(o[t]*l-o[t+1]*c);return{x:n.x+r*c,z:u}})});return s.push(i.at(-1)),{depth:e=>{if(e<=s[0].x)return s[0].z;if(e>=s.at(-1).x)return s.at(-1).z;let t=0,n=s.length-1;for(;t+1<n;){let r=t+n>>1;s[r].x<=e?t=r:n=r}let r=s[t],i=s[n];return kr.lerp(r.z,i.z,(e-r.x)/(i.x-r.x))},samples:s.map(e=>e.x)}}function Jh(e,t){if(t(e))return e;let n=0,r=e;for(let e=0;e<24;e++){let e=(n+r)/2;t(e)?n=e:r=e}return n}function Yh(e,t){let{houseDepth:n,rearDepth:r}=e,i=D(x,0,n/2+r),[,a,o]=gg(t),s={x:o.x-a.x,z:o.z-a.z},c={x:Math.sin(x.yaw),z:Math.cos(x.yaw)},l=bg(c,{x:i.x-a.x,z:i.z-a.z})/bg(c,s),u={x:a.x+l*s.x,z:a.z+l*s.z,yaw:Math.atan2(s.x,s.z)},d=M.plotWestDepth;return{...D(u,0,d-Jh(d,e=>_g(D(u,0,-e),t)>=Ih)),yaw:u.yaw}}function Xh(e,t=qh(e)){let{plotRearWidth:n,plotWestDepth:r,plotEastDepth:i}=e,a=Yh(e,t),o=D(a,0,-Jh(r,e=>_g(D(a,0,-e),t)>=Lh)),s=e=>D(a,n,-e);return[o,s(Jh(i,e=>vg(o,s(e),t)>=Lh)),s(0),D(a,0,0)]}function Zh(e){let[t,n,r,i]=Xh(e);return{frontWidth:at(t,n),westDepth:at(t,i),eastDepth:at(n,r),area:(xg(t,n,r)+xg(t,r,i))/2e6}}function Qh(e,t){let{plotRearWidth:n}=e;if(!Number.isSafeInteger(t)||t<n)throw Error(`临路斜边须为整数，且不小于宅基地后边宽。`);let{westDepth:r,eastDepth:i}=Zh(e);return Math.round(r+(i<r?-1:1)*Math.sqrt(t**2-n**2))}function $h(e,t){let n=!1;for(let[r,i]of t.entries()){let a=t[(r+1)%t.length];i.z>e.z!=a.z>e.z&&e.x<i.x+(a.x-i.x)*(e.z-i.z)/(a.z-i.z)&&(n=!n)}return n}function eg(e,t,n,r=Vh){let i=n.flatMap(e=>r.flatMap(t=>{let[n,r]=e(t);return[t,n,r]})),a=[];for(let e=0;e<n.length-1;e++)for(let t=0;t<r.length-1;t++){let n=e*r.length+t,i=n+r.length;a.push(n,i,n+1,n+1,i,i+1)}let o=new Oa;o.setAttribute(`position`,new J(i,3)),o.setIndex(a),o.computeVertexNormals();let s=new Y(o,t);return s.receiveShadow=!0,e.add(s),s}function tg(e,t,n,r,i,a,o,s){let c=new Y(new Uo(n,r,i),t);return c.position.set(a,o,s),c.castShadow=c.receiveShadow=!0,e.add(c),c}function ng(e,t,n,r,i,a,o,s=0,c=0,l=!1,u=2){let d=new Di;d.position.set(t,c,n),d.rotation.y=s,e.add(d),tg(d,Dh,r,a,i,0,a/2,0);for(let e=0;e<u;e++)for(let t of[-1,0,1])tg(d,Ah,Math.min(r*.18,2100),a/u*.53,95,t*r/3,(e+.56)*a/u,-i/2-45);if(l)return tg(d,o,r+230,230,i+220,0,a+125,0),d;let f=Math.min(1600,i*.22);for(let e of[-1,1]){let t=new Y(new Uo(r+600,145,Math.hypot(i/2+270,f)),o);t.position.set(0,a+f/2,e*(i/4+130)),t.rotation.x=e*Math.atan2(f,i/2+270),t.castShadow=t.receiveShadow=!0,d.add(t)}return d}function rg(e,t,n,r){let i=new Uo(t,1,Bh),a=i.getAttribute(`position`),o=r===1?28:-50-e.position.y,s=r===1?160:1700;for(let e=0;e<a.count;e++){let t=a.getZ(e)<0?o:46;a.setY(e,a.getY(e)>0?t:t-s)}i.computeVertexNormals();let c=new Y(i,bh);c.position.z=8-(n+Bh)/2,c.receiveShadow=!0,c.name=`临路水泥院坪`,e.add(c)}function ig(e,t,n,r,i){let a=i.depth,o=t=>(a(e+t)-a(e-t))/(2*t),s=o(n/2),c=o(n/(2*Math.hypot(1,s))),l=Math.atan(c),u=Math.cos(l)*n/2,d=[e-u,...i.samples.filter(t=>Math.abs(t-e)<u),e+u],f=Math.max(...d.map(n=>t*(a(n)-a(e)-c*(n-e)))),p=a(e)+t*(2630+f),m=Bh+r/2;return{x:e-t*Math.sin(l)*m,z:p+t*Math.cos(l)*m,yaw:-l+(t===-1?Math.PI:0)}}function ag(e,t,n,r,i,a,o,s,c=0,l=!1,u=2){let d=ig(n,r,i,a,t),f=ng(e,d.x,d.z,i,a,o,s,d.yaw,r===1?zh:c,l,u);return rg(f,i,a,r),f}var og={station:-21800,width:14300,depth:8700},sg=[{...og,name:`西侧邻房`,height:5150,roof:Oh,floors:2},{station:23700,width:11250,depth:9e3,name:`东侧红顶邻房`,height:6400,roof:kh,floors:2},{station:38400,width:10500,depth:7800,name:`东侧蓝顶邻房`,height:8550,roof:jh,floors:3}],cg={x:-15600,width:24400,depth:6800,height:3100,roof:kh,floors:1},lg=[{x:-19400,z:9300,width:15700,depth:10200,height:11300,roof:jh,yaw:0,floors:4},{x:-4e3,z:9800,width:12200,depth:8e3,height:9500,roof:kh,yaw:.06,floors:3}],ug=2500,dg=88*Math.PI/180,fg=9500;function pg(e,t,n,r){return[D(e,-t,n),D(e,t,n),D(e,t,r),D(e,-t,r)]}function mg(e,t){return pg(t,e.width/2,0,e.dimensions.depth)}function hg(e,t){return pg(e,e.width/2+t,-e.depth/2-t,e.depth/2+t)}function gg(e){let{station:t,width:n,depth:r}=og;return pg(ig(t,1,n,r,e),n/2,-r/2,r/2)}function _g(e,t){return e.z-t.depth(e.x)-Ph}function vg(e,t,n){let r=[e,t,...n.samples.filter(n=>n>Math.min(e.x,t.x)&&n<Math.max(e.x,t.x)).map(n=>({x:n,z:kr.lerp(e.z,t.z,(n-e.x)/(t.x-e.x))}))];return Math.min(...r.map(e=>_g(e,n)))}function yg(e,t){return Math.min(...e.map((n,r)=>vg(n,e[(r+1)%e.length],t)))}var bg=(e,t)=>e.x*t.x+e.z*t.z,xg=(e,t,n)=>(t.x-e.x)*(n.z-e.z)-(t.z-e.z)*(n.x-e.x);function Sg(e,t){let n=Rm(e,!0,!0);n.rotation.y=t,n.updateMatrixWorld(!0);let r=new G,i=[];n.traverse(e=>{if(!(e instanceof Y))return;let t=e.geometry.getAttribute(`position`);for(let n=0;n<t.count;n++)r.fromBufferAttribute(t,n).applyMatrix4(e.matrixWorld),i.push({x:r.x,z:r.z})}),i.sort((e,t)=>e.x-t.x||e.z-t.z);let a=e=>{let t=[];for(let n of e){for(;t.length>=2&&xg(t[t.length-2],t[t.length-1],n)<=0;)t.pop();t.push(n)}return t.slice(0,-1)};return[...a(i),...a(i.reverse())]}function Cg(e){return e.map((t,n)=>{let r=e[(n+1)%e.length],i=Math.hypot(r.x-t.x,r.z-t.z),a={x:(t.z-r.z)/i,z:(r.x-t.x)/i};return{inward:a,minimum:bg(a,t)}})}function wg(e,t){return Cg(e).map(({inward:e,minimum:n})=>({inward:e,minimum:n+.1-Math.min(...t.map(t=>bg(e,t)))}))}var Tg=(e,t,n)=>({x:kr.lerp(e.x,t.x,n),z:kr.lerp(e.z,t.z,n)});function Eg(e,t,n,r){return e.flatMap((i,a)=>{let o=e[(a+1)%e.length],s=bg(t,i)-n,c=bg(t,o)-n,l=s>=0?[i]:[];if(s>=0!=c>=0){let e=s/(s-c);l.push(r(i,o,e))}return l})}function Dg(e,t){let n=-1/0,r=1/0;for(let{inward:i,minimum:a}of e){let e=a-bg(i,w)*t,o=bg(i,T);if(Math.abs(o)<1e-9){if(e>0)return null}else o>0?n=Math.max(n,e/o):r=Math.min(r,e/o)}return n<=r?{min:n,max:r}:null}var Og=new WeakMap;function kg(e){let t=Og.get(e);if(t)return t;let n=Ag(e);return Og.set(e,n),n}function Ag(e){let t=e.dimensions.site,n=qh(t),r=Xh(e.dimensions.site,n),i=C(v(t.houseBearingOffset)),a=mg(e,{x:0,z:0,yaw:i}),o=Math.min(...a.map(E)),s=Math.max(...gg(n).map(E)),c=s+t.westGap-o,l=(e,t)=>({x:w.x*e+T.x*t,z:w.z*e+T.z*t,yaw:i}),u=r.reduce((e,t)=>e+bg(t,T)/r.length,0),d=n=>({pose:l(c,u-e.dimensions.depth/2),issue:n,rearGap:0,westGap:t.westGap}),f=Yh(t,n).yaw,p=i-f,h=e.width*Math.abs(Math.cos(p))+e.dimensions.depth*Math.abs(Math.sin(p)),g={x:Math.cos(f),z:-Math.sin(f)},_=r.map(e=>bg(e,g)),y=Math.max(..._)-Math.min(..._);if(h>y)return d(`按当前朝向，外墙横跨 ${m(h)} mm，超过地块沿后边方向的总宽 ${m(y)} mm。`);let b=Sg(e,i),x=wg(r,b),S=x.reduce((e,{inward:t,minimum:n})=>Eg(e,t,n,Tg),Eg(r,w,c,Tg));if(!S.length)return d(`按当前朝向和西邻净距，整栋外轮廓无法完全置于宅基地内。`);let{toe:D}=Vg(e,n),O=e=>{let r=Dg(x,e);if(!r)return null;let i=(t,n)=>{let{x:r,z:i}=l(e,n);return t.map(e=>({x:e.x+r,z:e.z+i}))},c=e=>jg(i(a,e),D),u=e=>c(e)>=t.houseRearGap&&jg(i(b,e),D)>=35;if(!u(r.min))return null;let{min:d,max:f}=r;if(!u(f)){for(let e=0;e<24;e++){let e=(d+f)/2;u(e)?d=e:f=e}f=d}return yg(i(a,f),n)<Rh||yg(i(b,f),n)<35?null:{pose:l(e,f),issue:null,rearGap:c(f),westGap:e+o-s}},k=Math.max(c,Math.min(...S.map(E))),A=Math.max(...S.map(E)),j=Hh([k,Math.min(k+.01,A),...S.map(E).filter(e=>e>k),...Array.from({length:Math.floor((A-k)/200)},(e,t)=>k+(t+1)*200)]),M=k;for(let e of j){let t=O(e);if(t){let n=M,r=e;for(;r-n>1;){let e=(n+r)/2,i=O(e);i?(r=e,t=i):n=e}return t}M=e}return d(`宅基地内无法同时避开道路并留足屋后岩坎净距。`)}function jg(e,t){let n=1/0;for(let[r,i]of e.entries()){let a=e[(r+1)%e.length],o=Math.ceil(Math.hypot(i.x-a.x,i.z-a.z)/250);for(let e=0;e<o;e++){let r=kr.lerp(i.x,a.x,e/o),s=kr.lerp(i.z,a.z,e/o),c=(t(r+125)-t(r-125))/250;n=Math.min(n,(t(r)-s)/Math.hypot(1,c))}}return n}function Mg(e){let{houseWidth:t,houseDepth:n,plotWidth:r}=e.dimensions.site,i=-t/2,a=i+r,o=-n/2,s=n/2;return[...Uh(e.dimensions.site),D(x,a,s),D(x,-i,s),D(x,-i,o+10),D(x,i,o+10)]}function Ng(e,t){let n=t.map(({x:e,z:t})=>new W(e,t)),r=new Oa;r.setAttribute(`position`,new J(n.flatMap(({x:e,y:t})=>[e,0,t]),3)),r.setIndex(ic.triangulateShape(n,[]).flat()),r.computeVertexNormals();let i=new Y(r,yh);i.receiveShadow=!0,e.add(i)}function Pg(e,t){let n=new lh;n.setPositions([...t,t[0]].flatMap(({x:e,z:t})=>[e,1595,t]));let r=new uh(n,Sh);r.name=`宅基地示意轮廓`,e.add(r);for(let[n,r]of t.entries()){let i=t[(n+1)%t.length],a=(r.x+i.x)/2,o=(r.z+i.z)/2;Im(e,`${m(at(r,i))} mm`,a,2470,o,!0)}}function Fg(e,t,n){let r=Cg(e),i=[],a=(e,t,n)=>e.clone().lerp(t,n);for(let{geometry:e}of t){let t=e.getAttribute(`position`),n=e.getIndex();for(let e=0;e<n.count;e+=3){let o=[e,e+1,e+2].map(e=>new G().fromBufferAttribute(t,n.getX(e)));for(let{inward:e,minimum:t}of r)if(o=Eg(o,e,t,a),o.length<3)break;for(let e=2;e<o.length;e++)for(let t of[o[0],o[e-1],o[e]])i.push(t.x,t.y,t.z)}}let o=new Oa;o.setAttribute(`position`,new J(i,3)),o.computeVertexNormals();let s=new Y(o,n);return s.receiveShadow=!0,s}function Ig(e,t){let n=-1/0;for(let r of e)for(let[e,i]of r.entries()){let a=r[(e+1)%r.length];n=Math.max(n,i.z-1.75*Math.abs(i.x-t)),t>Math.min(i.x,a.x)&&t<Math.max(i.x,a.x)&&(n=Math.max(n,kr.lerp(i.z,a.z,(t-i.x)/(a.x-i.x))))}return n}function Lg(e,t,n,r){let i=e.width/2,a=Math.ceil(2*i/250),o=e=>r.depth(e.x)+Ph+230,{toe:s}=Vg(e,r),c={x:Math.sin(t.yaw),z:Math.cos(t.yaw)},l=Math.max(0,...n.map(e=>(t.x-e.x)*c.x+(t.z-e.z)*c.z))+35,u=e=>({x:e.x,z:Math.max(e.z,o(e))});return Array.from({length:a+1},(e,r)=>{let c=-i+r*2*i/a,d=D(t,c,35),f=0,p=l;for(let e=0;e<14;e++){let e=(f+p)/2,r=D(t,c,35-e);r.z>=o(r)&&r.z<s(r.x)&&$h(r,n)?f=e:p=e}let m=D(t,c,35-f);return{near:u(d),far:u(m),wall:D(t,c,0)}})}function Rg(e,t,n,r){let i=Lg(e,t,n,r),a=i.flatMap(({near:e,far:t})=>[e.x,0,e.z,t.x,0,t.z]),o=[];for(let e=1;e<i.length;e++){let t=e*2-2;o.push(t,t+1,t+2,t+1,t+3,t+2)}let s=new Oa;s.setAttribute(`position`,new J(a,3)),s.setIndex(o),s.computeVertexNormals();let c=new Y(s,yh);return c.receiveShadow=!0,c}function zg(e){let t=qh(e.dimensions.site),{pose:n,issue:r,rearGap:i,westGap:a}=kg(e),o=Xh(e.dimensions.site,t),s=r?[]:mg(e,n),c=r?[]:Lg(e,n,o,t),{station:l,width:u,depth:d}=og,f=ig(l,1,u,d,t),p=gg(t),m=pg(f,u/2,8-d/2-Bh,8-d/2),h=[...o,...s,...p,...m].map(e=>e.x),g=Math.min(...h)-1800,_=Math.max(...h)+1800,v=[g,...t.samples.filter(e=>e>g&&e<_),_],y=e=>v.map(n=>({x:n,z:t.depth(n)+e}));return{pose:n,plot:o,house:s,court:c,neighborWalls:p,neighborCourt:m,roadOutline:[...y(-2530),...y(Ph).reverse()],westGap:a,rearGap:i,issue:r}}function Bg(e,t,n,r){let i=e.geometry.getAttribute(`position`),a=new q(t),o=new q(n),s=new q,c=[];for(let e=0;e<i.count;e++)s.copy(a).lerp(o,r(i.getX(e))),c.push(s.r,s.g,s.b);e.geometry.setAttribute(`color`,new J(c,3))}function Vg(e,t){let n=e.dimensions.site,{rearGap:r}=n,i=Yh(n,t),a=e=>D(i,n.plotRearWidth,-e),o=Jh(O.plotEastDepth.max,e=>_g(a(e),t)>=Lh),s=Math.max(a(0).x,a(o).x)+250,c=e=>880*kr.smoothstep(e,s,s+4e3)*(1-kr.smoothstep(e,19e3,22500)),l=e=>zh+c(e),u=-Math.tan(i.yaw),d=({x:e,z:t})=>t-u*e,f=Math.hypot(1,u),p=e=>e*f/Math.tan(dg),m=d(i),h=-34e3,g=15800,_=[-41e3,h,g,22500],v=e=>kr.smoothstep(e,_[0],h)*(1-kr.smoothstep(e,g,_[3])),y=sg.slice(1).map(e=>hg({...e,...ig(e.station,1,e.width,e.depth,t)},350+r));return{toe:e=>{let n=v(e),r=m+u*e+p(l(e)-zh);if(n===1)return r;let i=Math.max(t.depth(e)+13400,Ig(y,e)+100);return kr.lerp(i,r,n)},toeHeight:l,eastRise:c,gradeWest:s,bankCoverage:v,bankBreaks:_,easternOutline:y,bankSlope:u,bankDepth:d,depthToBank:f,faceRun:p,yaw:i.yaw}}function Hg(e,t,n,r){let{rearRise:i,rearRun:a,rearWallHeight:o,rearWallThickness:s}=t.dimensions.site,{toe:c,toeHeight:l,eastRise:u,gradeWest:d,bankCoverage:f,bankBreaks:p,easternOutline:m,bankSlope:h,bankDepth:g,depthToBank:_,faceRun:v,yaw:y}=Vg(t,n),b=zh+i,x=e=>{let t=b-o*f(e)-l(e);return c(e)+kr.lerp(12500,v(t),f(e))},S=Hh([...n.samples,...m.flat().map(e=>e.x),...p,d,d+4e3,19e3,22500,...Array.from({length:613},(e,t)=>-74e3+t*250)]),C=S.filter(e=>e>=p[0]&&e<=p[3]),w=e=>s*f(e),T=e=>x(e)+v(o*f(e)),E=e=>T(e)+w(e),O=g({x:cg.x,z:fg})+a+ug*_,k=cg.width/2+2400,A=S.filter(e=>Math.abs(e-cg.x)<k).map(e=>g({x:e,z:E(e)})),j=Math.max(O,Math.max(...A)+1450*_),M={...cg,yaw:y,z:j+h*cg.x+cg.depth/2*_},N=[M,...lg.map(e=>({...e,...D(M,e.x,e.z),yaw:M.yaw+e.yaw}))],P=Math.max(0,...N.flatMap(e=>hg(e,400).map(e=>E(e.x)+150-e.z)));for(let e of N)e.z+=P;let F=N.map(e=>hg(e,1400)),I=F.flat().map(e=>e.x),ee=Math.min(...I),te=Math.max(...I),ne=e=>{let t=E(e),n=Math.max(t+1700*f(e),Ig(F,e)),r=kr.smoothstep(e,ee-4700,ee)*(1-kr.smoothstep(e,te,te+4700));return kr.lerp(t,n,r)},re=e=>[zh,r(e)[1]+Lh];eg(e,xh,[r,re],n.samples).name=`靠山侧路肩高差`;let L=e=>[l(e),c(e)],ie=Mg(t),ae=e=>{let t=re(e)[1],n=c(e),r=Ig([ie],e)+80;return Math.min(n-10,Math.max(kr.lerp(t,n,.55),r))},oe=[0,.34,.67].map(e=>t=>[zh+u(t)*e**2,kr.lerp(ae(t),c(t),e)]),se=e=>[b-o*f(e),x(e)],ce=[L,...[.28,.57].map(e=>t=>{let[n,r]=L(t),[i,a]=se(t),o=kr.lerp(e*e*(2-e),e,f(t));return[kr.lerp(n,i,o),kr.lerp(r,a,e)]}),se],le=e=>[b,T(e)],ue=e=>[b,E(e)],de=e=>[b,ne(e)],fe=[4600,10200,18200,28300,39e3,51e3].map(e=>t=>{let r=.32+.14*Math.sin((t+1300)/17e3),a=9500*(1-Math.exp(-e/9500)),o=e*r+a*(i/12500-r)*(1-f(t)),s=ne(t),c=n.depth(t)+30500-s,l=1-Math.exp(-e/Math.max(13500,Math.abs(c)+1600));return[b+o,s+e+c*l]}),pe=eg(e,fh,[re,...oe,L],S);pe.name=`东侧平地与房后地面`;let me=eg(e,mh,ce,S);me.name=`屋后坡地`,Bg(me,ph.color.getHex(),11315357,f),eg(e,xh,[se,le],C).name=`屋后挡墙`,eg(e,Th,[le,ue],C).name=`挡墙薄压顶`,eg(e,fh,[ue,de],S).name=`屋后平台`;let he=M.width/2+650,ge=D(M,0,M.depth/2+1e3),_e=D(M,-he,0).x,ve=D(M,he,0).x,ye=eg(e,Eh,[e=>[b+16,E(e)+50],e=>[b+16,Math.min(ne(e),ge.z+(e-ge.x)*h)]],[_e,...S.filter(e=>e>_e&&e<ve),ve]);ye.name=`高处水泥院坪`,ye.receiveShadow=!0,eg(e,hh,[de,...fe],S).name=`后山`;let R=new Di;R.name=`屋后房屋`,e.add(R);for(let e of N)ng(R,e.x,e.z,e.width,e.depth,e.height,e.roof,e.yaw,b,!1,e.floors);let be=[re,...oe,...ce,le,ue,de,...fe];return{groundLevel:(e,t)=>{let[n,r]=be[0](e);if(t<=r)return n;for(let i of be.slice(1)){let[a,o]=i(e);if(t<=o)return kr.lerp(n,a,(t-r)/(o-r));[n,r]=[a,o]}return n},lowerGround:pe}}function Ug(e,t,n){let r=new uc(1,1),i=9931,a=()=>(i=i*1664525+1013904223>>>0,i/4294967296);for(let i=0;i<260;i++){let i=-66e3+a()*142e3,o=14600+a()*50300,s=2200+a()*4700,c=880+a()*1200,l=Nh[Math.floor(a()*Nh.length)],u=a()*Math.PI;if(o-c<36e3&&i>-41e3&&i<13300||o-c<21200&&i-c<20300&&i+c>2400||[{x:i,z:o},{x:i-c,z:o},{x:i+c,z:o},{x:i,z:o-c},{x:i,z:o+c}].some(e=>$h(e,t)))continue;let d=n(i,o),f=new Y(r,l);f.scale.set(c,s*.46,c*.92),f.position.set(i,d+s*.68,o),f.rotation.y=u,f.receiveShadow=!0,e.add(f)}}function Wg(e,t,n=!0){let r=new Di;r.name=`航拍场地关系示意`;let i=qh(e.dimensions.site),a=i.samples,o=(e,t)=>n=>[e,i.depth(n)+t];eg(r,gh,[o(-5200,-47500),o(-4650,-33300),o(-3930,-30300)],a),eg(r,vh,[o(-3930,-30300),o(-3930,-1e4)],a),eg(r,gh,[o(-3930,-1e4),o(-2800,-7100),o(-1800,-5100),o(Fh,-2530)],a),eg(r,_h,[o(Fh,-2530),o(-10,0),o(Fh,Ph)],a).name=`临河公路`;let s=Xh(e.dimensions.site,i),{groundLevel:c,lowerGround:l}=Hg(r,e,i,o(Fh,Ph));if(n){let e=Fg(s,[l],Ch);e.name=`自家宅基地着色`,r.add(e)}let u=new Di;if(u.name=`自家前坪`,u.position.y=zh,r.add(u),t===`existing`)Ng(u,Mg(e));else{let{pose:t,issue:n}=kg(e);n||u.add(Rg(e,t,s,i))}let d=u.children.filter(e=>e instanceof Y);if(n&&d.length){let e=Fg(s,d,wh);e.name=`自家前坪着色`,u.add(e)}n&&Pg(r,s);let f=new Di;f.name=`临路邻房`,r.add(f);for(let e of sg)ag(f,i,e.station,1,e.width,e.depth,e.height,e.roof,0,!1,e.floors).name=e.name;let p=f.children[0];tg(p,kh,5500,230,9250,-4625,6320,0);let m=ag(f,i,-23300,-1,11400,5900,6450,jh,-300,!0);tg(m,xh,11340,3200,5840,0,-1590,0);for(let e=-4560;e<=4560;e+=1140)for(let t of[-1900,-650,650,1900])tg(m,Mh,1080,60,1160,e,6745,t);if(t===`existing`){let{houseWidth:t,houseDepth:n,houseHeight:i}=e.dimensions.site,a=ng(r,x.x,x.z,t,n,i,Oh,x.yaw,zh,!0);a.name=`现状老宅`,tg(a,jh,t*.16,220,n*.13,t*.18,i+345,-n*.36)}return Ug(r,s,c),r}function Gg(e,t,n,r,i=!0){let a=new Di;a.scale.x=-1,a.rotation.y=S;let{pose:o,issue:s}=kg(e);if((r||t===`existing`||s)&&a.add(Wg(e,t,i)),t===`existing`||s)return a;let c=Rm(e,n,!0);return c.position.set(o.x,zh,o.z),c.rotation.y=o.yaw,a.add(c),a}var Kg=({x:e,z:t})=>`${e} ${-t}`,qg=(e,t)=>`M ${Kg(e)} L ${Kg(t)}`,Jg=(e,t)=>`<rect class="${t}" x="${e.x0}" y="${-e.z1}" width="${e.x1-e.x0}" height="${e.z1-e.z0}"/>`,Yg=(e,t)=>`<circle class="edit-handle" cx="${e.x}" cy="${-e.z}" r="135" data-handle="${t}"/>`,Xg=(e,t)=>e.outline?`<polygon class="${t}" points="${e.outline.map(Kg).join(` `)}"/>`:Jg(e.rect,t),Zg=(e,t)=>e===t?` is-selected`:``;function Qg(e){if(!e.outline)return p(e.rect.x1-e.rect.x0,e.rect.z1-e.rect.z0);let t=e.outline;return Math.abs(t.reduce((e,n,r)=>{let i=t[(r+1)%t.length];return e+n.x*i.z-i.x*n.z},0))/2e6}function $g(e,t,n){let r=`opening:${t.id}`,i=t.kind===`entry`?`doubleDoor`:t.kind===`terrace-door`?`slidingDoor`:t.kind===`room-door`||t.kind===`hall-door`||t.kind===`stair-door`?`door`:t.kind,a=t.at-t.width/2,o=ot(e,a),s=ot(e,a+t.width),c=Math.atan2(e.b.z-e.a.z,e.b.x-e.a.x)*180/Math.PI,l=ot(e,t.at),u=[`entry`,`hall-door`,`stair-door`].includes(t.kind)?t.label:``;return`<g data-edit="${r}" class="duplex-opening${Zg(r,n)}"><title>${h(t.label)}</title>
    <g transform="translate(${Kg(e.a)}) rotate(${-c}) scale(1 -1)">${be({offset:a,width:t.width,kind:i,hinge:t.hinge,side:t.side},ut(e))}</g>
    <path class="duplex-wall-hit" d="${qg(o,s)}"/>
    ${u?`<text class="duplex-door-label room-label" x="${l.x}" y="${-l.z+410}">${h(u)}</text>`:``}
    ${r===n?Yg(o,`start`)+Yg(s,`end`):``}</g>`}function e_(e,t,n){let r=`wall:${e.id}`,i=t(r),a=``,o=0;for(let t of e.openings)a+=`${qg(ot(e,o),ot(e,t.at-t.width/2))} `,o=t.at+t.width/2;a+=qg(ot(e,o),e.b);let s=ot(e,at(e.a,e.b)/2),c=ut(e);return`<g data-edit="${r}" class="duplex-wall-group${Zg(r,i)}">
    <path d="${a}" class="duplex-wall ${e.exterior||e.role===`bearing`?`outside-wall`:`partition`}${c?``:` virtual`}" stroke-width="${c||32}"/>
    <path d="${a}" class="duplex-wall-hit"/>
    ${n&&c?`<text class="wall-thick-label duplex-dim-label" x="${s.x}" y="${-s.z-240}">${c}</text>`:``}
    ${r===i&&e.editable?Yg(e.a,`a`)+Yg(e.b,`b`):``}
  </g>${e.openings.map(n=>$g(e,n,t(`opening:${n.id}`))).join(``)}`}function t_(e,t,n){return`<path d="M ${e} ${n} H ${t} M ${e} ${n-100} v 200 M ${t} ${n-100} v 200"/>
    <text x="${(e+t)/2}" y="${n-115}" class="duplex-dim-label">${m(t-e)}</text>`}function n_(e,t,n,r){let{selected:i,start:a}=r,o=e=>i===e||r.multiSelection?.has(e)?e:null,s=e.floors[t],c=e.dimensions.depth,[l,u]=xm(e,t,n),d=tt(e.dimensions),f=d.filter(e=>e>=l&&e<=u);f[0]>l&&f.unshift(l),f.at(-1)<u&&f.push(u);let p=f.slice(1).map((e,t)=>t_(f[t],e,-c-630)).join(``),m=s.rooms.filter(e=>n===`all`||e.unit===n),g=[...s.stairs,...s.stairVoids.filter(e=>!s.stairs.some(t=>t.unit===e.unit))].filter(e=>n===`all`||e.unit===n),_=`${n===`all`?`整层`:De[n]} · ${Te[t]}`,v=c*Oe/11800,y=g.map(e=>{let t=e.rect,n=`stair:${e.unit}`,i=(t.x0+t.x1)/2,a=`model`in e&&e.model===`triple`,s=`steps`in e?(Number(e.steps)-(a?4:0))/2:0,c=t.z1-1130,l=Array.from({length:s},(e,n)=>{let r=t.z0+(c-t.z0)*n/s;return`M ${t.x0} ${-r} H ${t.x1}`}).join(` `),u=a?Array.from({length:5},(e,n)=>`M ${t.x0+(t.x1-t.x0)*n/4} ${-c} V ${-t.z1}`).join(` `):``;return`<g data-edit="${n}" class="duplex-stair-group${Zg(n,o(n))}">
      ${Jg(t,`duplex-stair`)}<path class="duplex-stair-lines" d="${l} ${u} M ${i} ${-t.z0} V ${-c}"/>
      ${r.labels?`<text class="duplex-room-label" x="${i}" y="${-t.z1+710}">${s?a?`三跑楼梯`:`双跑楼梯`:`楼梯洞口`}</text>`:``}</g>`}).join(``),x=r.furniture?s.furniture.filter(e=>e.x>=l&&e.x<=u&&(!r.hideRoundTables||!ft(e))).map(e=>{let t=`furniture:${e.id}`,n=o(t)!==null,i=ft(e)&&r.chairClearance?`<circle class="duplex-clearance" r="${e.w/2+550}"/>`:r.useClearance&&oe(e.kind)?`<rect class="duplex-clearance" x="${-e.w/2}" y="${e.d/2}" width="${e.w}" height="650"/>`:``,a=n?[[-1,-1],[1,-1],[-1,1],[1,1]].map(([t,n])=>Yg({x:t*e.w/2,z:n*e.d/2},`corner:${t}:${n}`)).join(``)+Yg({x:0,z:e.d/2+370},`rotate`):``;return`<g class="furniture-root${Zg(t,o(t))}" data-edit="${t}" transform="translate(${Kg(e)}) rotate(${-pe(e.rotation??0)})">
      <title>${h(ue(e))}</title>${i}
      <g transform="scale(1 -1)">${Hp(e)??Jg({x0:-e.w/2,x1:e.w/2,z0:-e.d/2,z1:e.d/2},`duplex-furniture-fallback`)}</g>
      ${n?Jg({x0:-e.w/2,x1:e.w/2,z0:-e.d/2,z1:e.d/2},`edit-selection`):``}${a}</g>`}).join(``):``;return`<svg class="floor-svg editor-floor-svg${r.editing?` editing`:``}" role="img" aria-label="${_}平面图"
    viewBox="${l-1400} ${-c-1900} ${u-l+2800} ${c+2920}" xmlns="http://www.w3.org/2000/svg">
    <defs><clipPath id="duplex-plan-clip"><rect x="${l-140}" y="${-c-280}" width="${u-l+280}" height="${c+900}"/></clipPath>
      <pattern id="duplex-grid" width="500" height="500" patternUnits="userSpaceOnUse"><circle cx="250" cy="250" r="21" fill="#dad1bf"/></pattern></defs>
    <g class="plan-world">
      ${r.grid?`<rect x="-100000" y="-100000" width="200000" height="200000" fill="url(#duplex-grid)" pointer-events="none"/>`:``}
      ${Jg({x0:l,x1:u,z0:0,z1:c},`duplex-floor-fill`)}
      <g clip-path="url(#duplex-plan-clip)">
        ${t===2?`${Jg({x0:-e.width/2,x1:d[1],z0:0,z1:v},`duplex-terrace`)}
          ${Jg({x0:d[4],x1:e.width/2,z0:0,z1:v},`duplex-terrace`)}`:``}
        ${m.filter(e=>!e.terrace).map(e=>`<g data-edit="room:${e.id}" class="duplex-room-group${Zg(`room:${e.id}`,o(`room:${e.id}`))}">
          ${Xg(e,`duplex-room ${e.unit}${e.bedroom?` bedroom`:``}${e.kind===`void`?` duplex-void`:``}`)}
          ${i===`room:${e.id}`&&!e.outline?Yg({x:e.rect.x1,z:e.rect.z1},`room-resize`):``}</g>`).join(``)}
        ${y}
        ${s.walls.map(e=>e_(e,o,r.wallWidths)).join(``)}
        ${d.filter((e,n)=>e>=l&&e<=u&&(t<2||n!==0&&n!==5)).map(e=>Jg({x0:e-170,x1:e+170,z0:-210,z1:5},`duplex-column`)).join(``)}
        ${x}
        ${r.labels?m.map(e=>{let{rect:t}=e,n=(t.x0+t.x1)/2,r=-(t.z0+t.z1)/2;return`<g class="room-label duplex-room-caption"><text class="duplex-room-label" x="${n}" y="${r}">${h(e.label)}</text>
            ${e.kind===`void`?``:`<text class="duplex-room-area" x="${n}" y="${r+270}">${Qg(e).toFixed(2)} ㎡</text>`}</g>`}).join(``):``}
        ${a?`<circle cx="${a.x}" cy="${-a.z}" r="110" fill="#b5653a"/>`:``}
      </g>
      ${r.dims?`<g class="duplex-dimensions">${p}${t_(l,u,-c-1350)}
        <g transform="translate(${u+740},${-c}) rotate(90)">${t_(0,c,0)}</g></g>`:``}
      <text x="${(l+u)/2}" y="680" class="duplex-plan-label">正立面 · 较老宅 ${b(e.dimensions.site.houseBearingOffset)} ↓</text>
    </g>
  </svg>`}var r_={select:`<path d="m5 3 12 9-6 1-3 6Z"/>`,wall:`<rect x="4" y="3" width="12" height="14" rx="1"/><path d="M8 3v14m4-14v14"/>`,room:`<rect x="3" y="3" width="14" height="14" rx="1"/><path d="M7 3v5h10M7 12v5"/>`,door:`<path d="M4 17V3h12v14M8 17V5l8-2M11 10h1"/>`,furniture:`<rect x="3" y="8" width="14" height="8" rx="2"/><path d="M5 8V4h10v4M3 12h14M5 16v2m10-2v2"/>`,undo:`<path d="m7 3-4 4 4 4M3 7h8a6 6 0 0 1 0 12"/>`,redo:`<path d="m13 3 4 4-4 4m4-4H9a6 6 0 0 0 0 12"/>`,save:`<path d="M4 3h10l3 3v11H3V3Z"/><path d="M6 3v5h7V3M6 17v-6h8v6"/>`,search:`<circle cx="8" cy="8" r="5"/><path d="m12 12 5 5"/>`,expand:`<path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4"/>`,chevron:`<path d="m6 8 4 4 4-4"/>`,pan:`<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v5-2a1.5 1.5 0 0 1 3 0v5c0 4-2 6-6 6-2 0-3-1-4-2l-4-5a1.5 1.5 0 0 1 2-2l2 2"/>`,measure:`<path d="m3 13 10-10 5 5L8 18Zm3-3 2 2m1-5 2 2m1-5 2 2"/>`,target:`<circle cx="10" cy="10" r="5"/><path d="M10 2v4m0 8v4M2 10h4m8 0h4"/>`,orbit:`<circle cx="10" cy="10" r="3"/><path d="M10 3a7 7 0 0 1 7 7M10 17a7 7 0 0 1-7-7"/><path d="m15.5 4.5 1.5 3 3-1.5M4.5 15.5l-1.5-3-3 1.5"/>`,topview:`<rect x="4" y="5" width="12" height="10" rx="1"/><path d="M10 2v3m0 10v3M7 17l3 2 3-2"/>`,walk:`<circle cx="10" cy="4.5" r="2"/><path d="m10 7.5-2.5 3.5 2 1.5L8 17m2-9.5 2.5 3.5-1.5 2L14 17"/>`,night:`<path d="M13 3.5A7 7 0 1 0 16.5 13 5.5 5.5 0 0 1 13 3.5Z"/>`,"walk-exit":`<path d="M4 4h7v12H4Zm7 6h6m-2.5-2.5L17 10l-2.5 2.5"/>`,"cut-wall":`<path d="M4 4h4v12H4Zm8 0h4v12h-4"/><path d="M10 5v2m0 3v2m0 3v2"/>`,"full-wall":`<rect x="5" y="3" width="10" height="14" rx="1"/><path d="M5 8h10M5 13h10"/>`,explode:`<rect x="4" y="3" width="12" height="4" rx="1"/><rect x="4" y="8" width="12" height="4" rx="1"/><rect x="4" y="13" width="12" height="4" rx="1"/>`,image:`<rect x="3" y="5" width="14" height="11" rx="1.5"/><circle cx="7.5" cy="9" r="1.5"/><path d="m9 14 2.5-3 2 2.5L16 10"/>`};function i_(e){return`<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${r_[e]??r_.room}</svg>`}function a_(e){let t=(e,t)=>`<button type="button" data-edit-tool="${e}" ${e===`select`?`class="active"`:`id="tool-${e}" aria-expanded="false"`}>${i_(e)}${t}</button>`;return`<div id="plan-panel" class="plan-panel designer-grid" hidden>
    <div class="plan-toolbar">
      <h1>户型设计</h1>
      <div class="designer-view-switch" role="group" aria-label="户型显示方式"><button type="button" data-plan-mode="2d" class="active" aria-pressed="true">2D 平面</button><button type="button" data-plan-mode="3d" aria-pressed="false">3D 场景</button></div>
      <div class="floor-pills"><button data-floor="-1" type="button">院坪</button>${e.map((e,t)=>`<button data-floor="${t}" type="button" class="${t===0?`active`:``}">${h(e)}</button>`).join(``)}<button data-roof-plan type="button">屋顶</button><button data-elevation-plan type="button">立面图</button></div>
      <div class="plan-toolbar-actions">
        <label class="layout-version-label"><span>选择户型</span><select id="layout-version-select" aria-label="选择已保存的户型版本（两户三层一体）"><option value="">（当前草稿）</option></select></label>
        <details class="designer-file-menu"><summary>文件 ${i_(`chevron`)}</summary><div class="designer-menu-pop">
          <button type="button" id="layout-new-version">新增户型</button><button type="button" id="layout-copy-version" title="复制当前三层户型，包含未保存的编辑">复制户型</button><button type="button" id="layout-rename-version">重命名</button><button type="button" id="layout-set-default" title="在当前浏览器中，刷新后自动载入此版本已保存的三层户型；未保存的编辑请先保存">设为默认户型</button><button type="button" id="layout-delete-version" class="designer-danger">删除版本</button>
          <hr/><button type="button" id="layout-export">导出定稿 JSON</button><label class="layout-file-button">导入 JSON<input type="file" id="layout-import" accept="application/json,.json"/></label><button type="button" id="layout-reset">恢复正式数据</button>
        </div></details>
        <button type="button" id="toggle-layout-edit" aria-pressed="false">编辑布局</button>
      </div>
    </div>
    <div id="layout-edit-bar" class="layout-edit-bar" hidden>
      <div class="layout-tools" role="toolbar" aria-label="布局编辑类别">${t(`select`,`选择`)}${t(`wall`,`隔墙`)}${t(`room`,`房间`)}${t(`door`,`门窗`)}${t(`furniture`,`家具`)}</div>
        <div class="designer-history"><button type="button" id="layout-magnet-snap" class="active" aria-pressed="true" title="墙体拖近同向墙线时对齐；墙端接外墙外皮或内墙中心线；Shift拖动暂时关闭">吸附对齐</button><button type="button" id="layout-undo">${i_(`undo`)}撤销</button><button type="button" id="layout-redo">${i_(`redo`)}重做</button><button type="button" id="layout-save" class="layout-save-btn">${i_(`save`)}保存</button></div>
      <div class="designer-layers" role="group" aria-label="图纸显示图层">${[[`dims`,`尺寸`],[`labels`,`房间名`],[`furniture`,`家具`],[`grid`,`网格`]].map(([e,t])=>`<button type="button" data-designer-layer="${e}" aria-pressed="true">${t}</button>`).join(``)}<button type="button" id="toggle-wall-width" aria-pressed="false" title="显示墙厚毫米标注">墙厚</button></div>
    </div>
    ${s({id:`plan-loading`,text:`正在载入户型…`,className:`plan-loading`})}
    <div class="plan-canvas-wrap">
      <button type="button" id="designer-palette-edge" class="designer-palette-edge" aria-label="显示模型素材库" title="移到左侧显示模型素材库"><span aria-hidden="true"></span></button>
      <aside id="layout-palette" class="layout-palette" aria-label="模型素材库">
        <div class="layout-palette-head"><strong id="layout-palette-label">家具库</strong><span id="designer-library-count"></span></div>
        <label class="designer-search">${i_(`search`)}<input id="designer-library-search" type="search" placeholder="搜索模型" aria-label="搜索模型" autocomplete="off"/></label>
        <div class="designer-library-filters" id="designer-library-filters" role="group" aria-label="家具分类">${[`全部`,...I].map((e,t)=>`<button type="button" data-library-group="${e}" class="${t===0?`active`:``}" aria-pressed="${t===0}">${e}</button>`).join(``)}</div>
        <p id="layout-palette-hint" class="layout-palette-hint">选择模型后，拖到图纸放置</p>
        <div class="layout-palette-chips" id="layout-palette-chips" role="listbox" aria-label="可用模型"></div>
        <p id="designer-library-empty" class="designer-empty" hidden>没有匹配的模型</p>
      </aside>
      <div class="designer-canvas">
        <div class="plan-scroll" id="plan-drawing"></div>
        <div id="editor-plan-tools" class="editor-canvas-tools">
          <div class="editor-tool-group" role="toolbar" aria-label="画布操作">
            <button type="button" data-canvas-tool="select" aria-pressed="true" class="active" title="选择对象（V）">${i_(`select`)}选择</button>
            <button type="button" data-canvas-tool="pan" aria-pressed="false" title="平移画布（H），也可按住空格或鼠标中键拖动">${i_(`pan`)}平移</button>
            <button type="button" data-canvas-tool="measure" aria-pressed="false" title="临时测距（M）">${i_(`measure`)}测距</button>
            <details class="editor-room-menu"><summary>自动成房 ${i_(`chevron`)}</summary><div><button type="button" data-auto-rooms="left">生成／更新左户房间</button><button type="button" data-auto-rooms="right" id="editor-auto-annex">生成／更新右户房间</button></div></details>
          </div>
        </div>
        <p id="editor-mode-hint" class="editor-mode-hint" hidden></p>
        <div id="editor-plan-scale" class="editor-plan-scale"><span class="editor-north">入口 ↓</span><span id="editor-scale-value">1000 mm</span><i id="editor-scale-line"></i></div>
        <div id="designer-scene" class="designer-scene" hidden>
          <div id="designer-scene-host" class="designer-scene-host"></div>
          <div class="designer-scene-top">
            <div class="designer-scene-tools" role="group" aria-label="三维视图设置">
              <div class="designer-scene-tools-start">
                <div class="editor-tool-group"><button type="button" data-designer-camera="orbit" class="active" aria-pressed="true">${i_(`orbit`)}环绕视角</button><button type="button" data-designer-camera="top" aria-pressed="false">${i_(`topview`)}俯视</button><button type="button" id="designer-walk" aria-pressed="false">${i_(`walk`)}漫游</button><button type="button" id="designer-night" aria-pressed="false">${i_(`night`)}夜景</button></div>
                <div id="designer-walk-exit-wrap" class="editor-tool-group designer-walk-exit-wrap" hidden><button type="button" id="designer-walk-exit">${i_(`walk-exit`)}退出漫游</button></div>
              </div>
              <div class="editor-tool-group"><button type="button" data-editor-wall-height="1200" class="active" aria-pressed="true">${i_(`cut-wall`)}剖切墙</button><button type="button" data-editor-wall-height="full" aria-pressed="false">${i_(`full-wall`)}全高墙</button><span class="editor-tool-separator"></span><button type="button" id="designer-explode" aria-pressed="false">${i_(`explode`)}楼层分离</button><button type="button" id="designer-scene-export">${i_(`image`)}保存图片</button></div>
            </div>
            <p id="designer-walk-hint" class="designer-walk-hint" hidden>WASD / 方向键 移动 · 拖动鼠标转向 · Shift 快走 · 首层堂屋侧门可通两户 · Esc 退出</p>
          </div>
          <p class="designer-scene-hint">拖动空白处旋转 · 右键平移 · 滚轮缩放 · 点选家具后可拖动摆放</p>
          <div id="designer-walk-intro" class="designer-walk-intro" hidden>
            <section class="designer-walk-card" role="dialog" aria-labelledby="designer-walk-title" aria-describedby="designer-walk-description">
              <h2 id="designer-walk-title">漫游模式</h2>
              <p id="designer-walk-description">从选定户的入口内侧进入，可沿楼梯上下楼层</p>
              <p><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> 或方向键移动 · 拖动鼠标转向</p>
              <p><kbd>Shift</kbd> 快走 · <kbd>Esc</kbd> 退出</p>
              <div class="designer-walk-actions"><button type="button" id="designer-walk-cancel">取消</button><button type="button" id="designer-walk-start">开始漫游</button></div>
            </section>
          </div>
        </div>
        <div id="editor-selection-bar" class="editor-selection-bar" role="toolbar" aria-label="选中对象快捷操作" hidden>
          <strong id="editor-selection-title"></strong><span class="editor-tool-separator"></span>
          <button type="button" data-editor-action="focus" title="定位选中对象">${i_(`target`)}定位</button>
          <button type="button" data-editor-action="rotate-left">左转90°</button><button type="button" data-editor-action="rotate-right">右转90°</button>
          <button type="button" data-editor-action="duplicate">复制</button><button type="button" data-editor-action="delete" class="editor-action-danger">删除</button><button type="button" data-editor-action="done" class="editor-action-done">完成</button>
        </div>
        <div class="plan-zoom-controls" role="group" aria-label="平面图缩放"><button type="button" id="plan-zoom-out" aria-label="缩小">−</button><button type="button" id="plan-zoom-reset" title="适应窗口" aria-label="适应窗口">100%</button><button type="button" id="plan-zoom-in" aria-label="放大">+</button><button type="button" id="plan-focus-toggle" title="撑满编辑区域" aria-label="撑满编辑区域" aria-pressed="false">${i_(`expand`)}</button></div>
      </div>
      <aside id="designer-properties" class="designer-properties" aria-label="属性与房间面积">
        <section class="designer-property-section"><div class="designer-section-heading"><h2>属性</h2><button type="button" id="designer-inspector-float" aria-pressed="false" title="将属性切换为可拖动浮窗">浮动</button></div><div id="designer-inspector-empty" class="designer-empty-selection">${i_(`select`)}<span>选择画布中的对象以编辑属性</span></div><div id="layout-inspector" class="layout-inspector" hidden></div></section>
        <section class="designer-column-legend"><h2>柱位图例</h2><p><i class="column-swatch"></i>前立面／官帽柱 <i class="column-swatch short"></i>栏杆短柱</p><p class="designer-note">包角色块为饰件。柱位沿用模型示意，待结构设计确认；室内结构柱尚未布置。</p></section>
        <section><div class="designer-section-heading"><h2>房间面积</h2><span>净空 · ㎡</span></div><div id="designer-room-list"></div><p class="designer-note">按当前房间轮廓与模型墙厚计算，未扣柱梁、装修与设备；非建筑面积认定。</p></section>
        <section><h2>方案统计</h2><div id="designer-plan-stats" class="designer-plan-stats"></div><p id="designer-building-area" class="designer-note"></p></section>
        <section class="designer-display-options"><h2>显示设置</h2><button type="button" data-designer-display="chair-clearance" aria-pressed="true" title="圆桌桌缘外550 mm的拉椅讨论留位；随桌子位置和直径变化">餐厅拉椅范围</button><button type="button" data-designer-display="room-clearance" aria-pressed="false">家具使用讨论留位</button><label>查看范围<select id="designer-scope" aria-label="查看范围"><option value="all">整层</option><option value="left">左户</option><option value="right">右户</option></select></label><label>圆桌情景<select id="designer-dining-mode" aria-label="圆桌情景"><option value="full">显示圆桌</option><option value="daily">圆桌收起</option></select></label><button type="button" id="designer-room-notes">记录房间深化意见 ↗</button></section>
      </aside>
    </div>
    <div class="designer-status"><span id="plan-orient-hint">入口 ↓</span><span>单位 mm</span><span>两户三层户型联动</span><span id="layout-save-status" class="layout-save-status" aria-live="polite"></span><span id="designer-status-hint" class="designer-status-hint">选择模型后拖入图纸 · Ctrl/⌘ + 滚轮缩放</span><span>概念方案 · 待实测与设计</span></div>
  </div>`}function o_(e,t){return t.map(t=>{let n=e===`furniture`?de(t.value,0,0):null,r=(n?te(n.kind):void 0)?.category??`全部`,i=n?Math.max(n.w,n.d)*.15:0,a=n?`<svg class="designer-furniture-preview" viewBox="${-n.w/2-i} ${-n.d/2-i} ${n.w+2*i} ${n.d+2*i}" aria-hidden="true"><g transform="scale(1 -1)">${Hp(n)??``}</g></svg>`:e===`room`&&t.value.startsWith(`stair`)?`<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">${t.value===`stair-triple`?`<path d="M5 43V5h54v38H45V19H19v24Z M5 28h14M5 34h14M5 39h14M45 28h14M45 34h14M45 39h14M24 5v14M30 5v14M36 5v14M42 5v14"/>`:`<path d="M13 43V5h38v38H37V19H27v24Z M13 25h14M13 31h14M13 37h14M37 25h14M37 31h14M37 37h14"/>`}</svg>`:e===`door`&&t.value===`passage`?`<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 44V4h56v40H46V16H18v28Z"/></svg>`:i_(e),o=n?`${m(n.w)}×${m(n.d)}`:t.value===`stair-triple`?`U形 · 三跑`:t.value===`stair`?`双跑折返`:e===`room`&&t.value===`void`?`二楼放置 · 自动生成栏杆`:e===`wall`?t.value===`virtual`?`无厚度 · 虚线分界`:`两点绘制或拖入`:e===`door`?t.value===`passage`?`留空通行 · 无门扇`:`拖到墙上放置`:`拖入后调整尺寸`;return`<button type="button" role="option" class="layout-chip${t.active?` active`:``}" draggable="true" data-palette-category="${e}" data-palette-kind="${t.value}" data-library-group-name="${r}" data-library-search="${h(t.text)}" aria-selected="${t.active}" title="${h(t.text)}：选择后点击画布或拖入放置">${a}<strong>${h(t.text)}</strong><small>${o}</small></button>`}).join(``)}var s_={model:`场地模型`,floor:`分层户型`,originals:`原始资料`},c_={back:`<path d="m14 5-7 7 7 7"/>`,house:`<path d="M3 10 12 3l9 7M5 9v12h14V9M10 21v-7h4v7"/>`,aerial:`<path d="m3 9 9-5 9 5-9 5-9-5Zm0 6 9 5 9-5M3 12l9 5 9-5"/>`,front:`<path d="M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 8h1m6 0h1M8 11h1m6 0h1"/>`,overview:`<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/>`,reset:`<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>`,fullscreen:`<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>`},l_=e=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${c_[e]}</svg>`,u_=(e,t)=>`<label class="toggle-row"><span>${t}</span><input type="checkbox" id="${e}" checked/><span class="switch" aria-hidden="true"></span></label>`,d_=e=>{let{label:t,min:n,max:r}=O[e];return`<label>${t}<input type="number" id="site-param-${e}" min="${n}" max="${r}" step="1" required></label>`},f_=[`houseBearingOffset`,`westGap`,`houseRearGap`],p_=new Set([...A,...j,...f_]),m_={building:`建筑主体`,plot:`宅基地边界`,placement:`新宅落位`,survey:`现状与梯坎`};function h_(){return`<header class="app-header">
    <div class="header-brand">
      <a class="back-link" href="../docs/" aria-label="返回建房指南" title="返回建房指南">${l_(`back`)}</a>
      <a href="../docs/" class="brand">${l_(`house`)}<strong>双排别墅</strong><span>五开间住宅方案</span></a>
    </div>
    <nav class="main-tabs" aria-label="查看模式">${Object.entries(s_).map(([e,t])=>`<button type="button" data-tab="${e}" class="${e===`model`?`active`:``}" aria-pressed="${e===`model`}">${t}</button>`).join(``)}</nav>
    <div class="header-actions"><button class="header-action duplex-settings-button" type="button" id="dimensions-toggle" aria-expanded="false" aria-controls="dimensions-panel">尺寸设置</button></div>
  </header>
  <section class="duplex-settings" id="dimensions-panel" aria-label="尺寸设置" hidden>
    <div class="duplex-settings-heading"><div><h2>尺寸设置</h2><p class="micro">长度单位 mm，角度单位 °</p></div><button type="button" id="dimensions-close" aria-label="关闭尺寸设置">×</button></div>
    <div class="duplex-settings-tabs" role="tablist" aria-label="尺寸分组">${Object.entries(m_).map(([e,t],n)=>`<button type="button" role="tab" id="size-tab-${e}" aria-controls="size-pane-${e}" aria-selected="${n===0}" tabindex="${n===0?0:-1}" data-size-tab="${e}">${t}</button>`).join(``)}</div>
    <form id="dimensions-form" class="duplex-settings-body">
      <section id="size-pane-building" role="tabpanel" aria-labelledby="size-tab-building" data-size-pane="building">
      <fieldset><legend>外墙开间（从左到右）</legend><div class="duplex-bay-fields">
        ${[1,2,3,4,5].map(e=>`<label>第${e}开间<input type="number" id="bay-${e}" min="3300" max="6800" step="1" required></label>`).join(``)}
      </div><p class="micro">两翼对应开间随输入同步，长度单位 mm。</p></fieldset>
      <div class="duplex-dimension-fields">
        ${[[`depth`,`进深`,1e4,17e3],[`rise`,`首层抬高`,0,1200],[`height-1`,`一层层高`,2800,4200],[`height-2`,`二层层高`,2800,4200],[`height-3`,`三层层高`,2800,4200],[`eave`,`出檐`,250,1200],[`crown`,`官帽抬高`,350,1500]].map(([e,t,n,r])=>`<label>${t}<input type="number" id="${e}" min="${n}" max="${r}" step="1" required></label>`).join(``)}
      </div>
      </section>
      <section id="size-pane-plot" role="tabpanel" aria-labelledby="size-tab-plot" data-size-pane="plot" hidden>
        <p class="micro">西北角固定。后界沿梯坎向东延伸，西界贴西邻东墙向南延伸。东、西两侧均与后界垂直。</p>
        <div class="duplex-dimension-fields">${A.map(d_).join(``)}
          <label>临路斜边<input type="number" id="plot-front-width" min="6000" step="1" required></label>
        </div>
        <p class="micro">改临路斜边会联动东侧进深。道路限制以实际边长为准。</p>
        <p class="duplex-plot-summary" id="plot-runs" aria-live="polite"></p>
      </section>
      <section id="size-pane-placement" role="tabpanel" aria-labelledby="size-tab-placement" data-size-pane="placement" hidden>
        <div class="duplex-dimension-fields">${f_.map(d_).join(``)}</div>
        <p class="micro">以老宅正门${g}（罗盘 165°）为 0°。相对老宅往西偏填正数，往东偏填负数。</p>
        <p class="micro">西侧间距按东西向外墙投影校核，屋后净距取外墙到岩坎坡脚的最短水平距离。</p>
      </section>
      <section id="size-pane-survey" role="tabpanel" aria-labelledby="size-tab-survey" data-size-pane="survey" hidden>
        <fieldset><legend>老宅测绘</legend>
          <div class="duplex-dimension-fields">${k.filter(e=>!p_.has(e)).map(d_).join(``)}</div>
          <p class="micro" id="survey-runs"></p>
          <a class="micro" href="./duplex-materials/files/尺寸图/古楼别墅-平面尺寸.pdf" target="_blank" rel="noopener">查看原测绘图</a>
        </fieldset>
        <fieldset><legend>屋后梯坎</legend>
          <div class="duplex-dimension-fields">${j.map(d_).join(``)}</div>
          <p class="micro">现状与新建共用岩坎。主岩面断面与水平面夹角约 88°，高差及东侧延伸待实测。</p>
        </fieldset>
      </section>
    </form>
    <footer class="duplex-version-controls">
      <label>尺寸版本 <select id="dimensions-version"></select></label>
      <div class="duplex-version-save"><input id="dimensions-name" type="text" maxlength="60" placeholder="尺寸版本名称" aria-label="尺寸版本名称"><button type="button" id="dimensions-save">保存版本</button></div>
      <div class="duplex-file-actions"><button type="button" id="dimensions-export">下载 JSON</button><label class="layout-file-button">导入 JSON<input type="file" id="dimensions-import" accept="application/json,.json"/></label></div>
      <button type="submit" form="dimensions-form" class="layout-save-btn">应用尺寸</button>
      <p id="dimensions-status" class="duplex-message" role="status"></p>
    </footer>
  </section>
  <main class="workspace">
    <section class="stage" aria-label="方案查看区">
      <div id="model-stage">
        <div id="viewport"></div>
        ${s({id:`site-loading`,text:`正在构建双排别墅场景…`})}
        <div class="scene-tools">
          <button type="button" class="icon-button" id="reset-camera" aria-label="恢复当前视角" title="恢复视角">${l_(`reset`)}</button>
          <button type="button" class="icon-button" id="fullscreen" aria-label="全屏查看" title="全屏查看">${l_(`fullscreen`)}</button>
        </div>
        <div class="camera-bar" aria-label="预设视角">${[[`aerial`,`鸟瞰`],[`front`,`正立面`],[`overview`,`上帝视角`]].map(([e,t])=>`<button type="button" data-camera="${e}" class="${e===`aerial`?`active`:``}" aria-pressed="${e===`aerial`}">${l_(e)}<span>${t}</span></button>`).join(``)}</div>
        <div class="compass"><span aria-hidden="true">N</span><svg viewBox="0 0 52 52" role="img" aria-label="指北针"><circle cx="26" cy="26" r="23"/><g id="compass-arrow"><path d="m26 7 9 34-9-7-9 7Z"/></g></svg></div>
      </div>
      ${a_([...Te])}
    </section>
    <aside class="inspector" id="site-inspector" aria-label="模型设置">
      <div class="scene-heading"><h1>双排别墅</h1><p>五开间 · 三层 · 兄弟联建住宅</p></div>
      <section><h2>场地阶段</h2><div class="floor-pills" role="group" aria-label="场地阶段">
        <button type="button" data-site-mode="existing" aria-pressed="false">现状</button>
        <button type="button" data-site-mode="proposed" class="active" aria-pressed="true">新建</button>
      </div><dl class="metric-list">
        <div><dt>正立面朝向</dt><dd id="site-bearing"></dd></div>
        <div><dt id="site-reference-label"></dt><dd id="site-reference"></dd></div>
        <div><dt>宅基地面积</dt><dd id="site-plot-area"></dd></div>
      </dl>
      <p class="micro" id="site-description" role="status"></p></section>
      <section><h2>新宅主体尺寸</h2><div id="site-area" class="area-number"></div>
        <p class="area-caption">首层主体投影</p><dl class="metric-list">
        <div><dt>外墙面宽</dt><dd id="site-width"></dd></div>
        <div><dt>外墙进深</dt><dd id="site-depth"></dd></div>
        <div><dt>首层高出院坪</dt><dd id="site-rise"></dd></div>
      </dl></section>
      <section><h2>模型显示</h2>${u_(`roof`,`屋顶`)}${u_(`site-context`,`周边环境`)}${u_(`site-plot`,`宅基地范围与边长`)}</section>
    </aside>
    <section id="originals-panel" class="real-scene-panel" aria-label="原始资料" hidden><iframe id="originals-frame" title="双排别墅原始资料"></iframe></section>
  </main>
  <footer class="app-footer"><span>双排别墅 · 概念方案</span><span>拖动旋转 · 滚轮缩放 · 右键平移</span><span>地块模型按输入尺寸 · 现场边线与高差待复核</span></footer>`}var g_={type:`change`},__={type:`start`},v_={type:`end`},y_=new io,b_=new Fa,x_=Math.cos(70*kr.DEG2RAD),S_=new G,C_=2*Math.PI,w_={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},T_=1e-6,E_=class extends Jl{constructor(e,t=null){super(e,t),this.state=w_.NONE,this.target=new G,this.cursor=new G,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:ht.ROTATE,MIDDLE:ht.DOLLY,RIGHT:ht.PAN},this.touches={ONE:gt.ROTATE,TWO:gt.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle=`auto`,this._domElementKeyEvents=null,this._lastPosition=new G,this._lastQuaternion=new Ar,this._lastTargetPosition=new G,this._quat=new Ar().setFromUnitVectors(e.up,new G(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Rl,this._sphericalDelta=new Rl,this._scale=1,this._panOffset=new G,this._rotateStart=new W,this._rotateEnd=new W,this._rotateDelta=new W,this._panStart=new W,this._panEnd=new W,this._panDelta=new W,this._dollyStart=new W,this._dollyEnd=new W,this._dollyDelta=new W,this._dollyDirection=new G,this._mouse=new W,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=O_.bind(this),this._onPointerDown=D_.bind(this),this._onPointerUp=k_.bind(this),this._onContextMenu=I_.bind(this),this._onMouseWheel=M_.bind(this),this._onKeyDown=N_.bind(this),this._onTouchStart=P_.bind(this),this._onTouchMove=F_.bind(this),this._onMouseDown=A_.bind(this),this._onMouseMove=j_.bind(this),this._interceptControlDown=L_.bind(this),this._interceptControlUp=R_.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e===`grab`?this.domElement.style.cursor=`grab`:this.domElement.style.cursor=`auto`}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener(`pointerdown`,this._onPointerDown),this.domElement.addEventListener(`pointercancel`,this._onPointerUp),this.domElement.addEventListener(`contextmenu`,this._onContextMenu),this.domElement.addEventListener(`wheel`,this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener(`keydown`,this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction=`none`}disconnect(){this.state=w_.NONE,this.domElement.removeEventListener(`pointerdown`,this._onPointerDown),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.domElement.removeEventListener(`pointercancel`,this._onPointerUp),this.domElement.removeEventListener(`wheel`,this._onMouseWheel),this.domElement.removeEventListener(`contextmenu`,this._onContextMenu),this.stopListenToKeyEvents();let e=this.domElement.getRootNode();e.removeEventListener(`keydown`,this._interceptControlDown,{capture:!0}),e.removeEventListener(`keyup`,this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction=``,this.domElement.style.cursor=`auto`}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(g_),this.update(),this.state=w_.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;S_.copy(t).sub(this.target),S_.applyQuaternion(this._quat),this._spherical.setFromVector3(S_),this.autoRotate&&this.state===w_.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(n)&&isFinite(r)&&(n<-Math.PI?n+=C_:n>Math.PI&&(n-=C_),r<-Math.PI?r+=C_:r>Math.PI&&(r-=C_),n<=r?this._spherical.theta=Math.max(n,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+r)/2?Math.max(n,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let e=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=e!=this._spherical.radius}if(S_.setFromSpherical(this._spherical),S_.applyQuaternion(this._quatInverse),t.copy(this.target).add(S_),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let e=null;if(this.object.isPerspectiveCamera){let t=S_.length();e=this._clampDistance(t*this._scale);let n=t-e;this.object.position.addScaledVector(this._dollyDirection,n),this.object.updateMatrixWorld(),i=!!n}else if(this.object.isOrthographicCamera){let t=new G(this._mouse.x,this._mouse.y,0);t.unproject(this.object);let n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=n!==this.object.zoom;let r=new G(this._mouse.x,this._mouse.y,0);r.unproject(this.object),this.object.position.sub(r).add(t),this.object.updateMatrixWorld(),e=S_.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),this.zoomToCursor=!1;e!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(e).add(this.object.position):(y_.origin.copy(this.object.position),y_.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(y_.direction))<x_?this.object.lookAt(this.target):(b_.setFromNormalAndCoplanarPoint(this.object.up,this.target),y_.intersectPlane(b_,this.target))))}else if(this.object.isOrthographicCamera){let e=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),e!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>T_||8*(1-this._lastQuaternion.dot(this.object.quaternion))>T_||this._lastTargetPosition.distanceToSquared(this.target)>T_?(this.dispatchEvent(g_),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e===null?C_/60/60*this.autoRotateSpeed:C_/60*this.autoRotateSpeed*e}_getZoomScale(e){let t=Math.abs(e*.01);return .95**(this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){S_.setFromMatrixColumn(t,0),S_.multiplyScalar(-e),this._panOffset.add(S_)}_panUp(e,t){this.screenSpacePanning===!0?S_.setFromMatrixColumn(t,1):(S_.setFromMatrixColumn(t,0),S_.crossVectors(this.object.up,S_)),S_.multiplyScalar(e),this._panOffset.add(S_)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;S_.copy(r).sub(this.target);let i=S_.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*t*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(i/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(C_*this._rotateDelta.x/t.clientHeight),this._rotateUp(C_*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(C_*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-C_*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(C_*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-C_*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(C_*this._rotateDelta.x/t.clientHeight),this._rotateUp(C_*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,(this._dollyEnd.y/this._dollyStart.y)**+this.zoomSpeed),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new W,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function D_(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.addEventListener(`pointerup`,this._onPointerUp)),this._isTrackingPointer(e)||(this._addPointer(e),e.pointerType===`touch`?this._onTouchStart(e):this._onMouseDown(e),this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grabbing`)))}function O_(e){this.enabled!==!1&&(e.pointerType===`touch`?this._onTouchMove(e):this._onMouseMove(e))}function k_(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.dispatchEvent(v_),this.state=w_.NONE,this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grab`);break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y})}}function A_(e){let t;switch(e.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case ht.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(e),this.state=w_.DOLLY;break;case ht.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=w_.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=w_.ROTATE}break;case ht.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=w_.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=w_.PAN}break;default:this.state=w_.NONE}this.state!==w_.NONE&&this.dispatchEvent(__)}function j_(e){switch(this.state){case w_.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case w_.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case w_.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e)}}function M_(e){this.enabled!==!1&&this.enableZoom!==!1&&this.state===w_.NONE&&(e.preventDefault(),this.dispatchEvent(__),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(v_))}function N_(e){this.enabled!==!1&&this._handleKeyDown(e)}function P_(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case gt.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(e),this.state=w_.TOUCH_ROTATE;break;case gt.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(e),this.state=w_.TOUCH_PAN;break;default:this.state=w_.NONE}break;case 2:switch(this.touches.TWO){case gt.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=w_.TOUCH_DOLLY_PAN;break;case gt.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=w_.TOUCH_DOLLY_ROTATE;break;default:this.state=w_.NONE}break;default:this.state=w_.NONE}this.state!==w_.NONE&&this.dispatchEvent(__)}function F_(e){switch(this._trackPointer(e),this.state){case w_.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case w_.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case w_.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case w_.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=w_.NONE}}function I_(e){this.enabled!==!1&&e.preventDefault()}function L_(e){e.key===`Control`&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function R_(e){e.key===`Control`&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}var z_=1.6,B_=.22,V_=.32,H_=.008,U_=new G(0,-1,0),W_=new Set([`KeyW`,`KeyA`,`KeyS`,`KeyD`,`ArrowUp`,`ArrowLeft`,`ArrowDown`,`ArrowRight`,`ShiftLeft`,`ShiftRight`]);function G_(e,t){let n=e.getWorldDirection(new G);n.y=0,n.normalize();let r=new G(-n.z,0,n.x),i=new G;return(t.has(`KeyW`)||t.has(`ArrowUp`))&&i.add(n),(t.has(`KeyS`)||t.has(`ArrowDown`))&&i.sub(n),(t.has(`KeyD`)||t.has(`ArrowRight`))&&i.add(r),(t.has(`KeyA`)||t.has(`ArrowLeft`))&&i.sub(r),i.normalize()}var K_=class{ray=new Fl;surfaces=[];obstacles=[];constructor(e){e.updateWorldMatrix(!0,!0),e.traverseVisible(e=>{e instanceof Y&&(e.userData.walkSurface===!0&&this.surfaces.push(e),e.userData.walkObstacle===!0&&this.obstacles.push(e))})}supportHeight(e){let t=e.clone();return t.y+=V_,this.ray.set(t,U_),this.ray.far=V_*2,this.ray.intersectObjects(this.surfaces,!1).find(e=>e.face&&e.face.normal.clone().transformDirection(e.object.matrixWorld).y>.7)?.point.y}advance(e,t){let n=Math.ceil(Math.hypot(t.x,t.z)/.09);for(let r=0;r<n;r++)this.advanceAxis(e,`x`,t.x/n),this.advanceAxis(e,`z`,t.z/n)}advanceAxis(e,t,n){if(Math.abs(n)<1e-7)return;let r=e.clone().addScaledVector(U_,z_),i=Math.sign(n),a=this.availableTravel(r,t,i,Math.abs(n));if(a<1e-7)return;let o=r.clone();o[t]+=i*a;let s=this.supportHeight(o);if(s===void 0){let e=o.clone();e[t]-=i*H_,s=this.supportHeight(e)}s!==void 0&&(e[t]=o[t],e.y=s+z_)}availableTravel(e,t,n,r){let i=t===`x`?`z`:`x`,a=new G;a[t]=n;for(let t of[-.15,0,.15]){let n=Math.sqrt(B_**2-t**2),o=e.clone();o[i]+=t;for(let t of[.36,.88,z_]){o.y=e.y+t,this.ray.set(o,a),this.ray.far=r+n;let i=this.ray.intersectObjects(this.obstacles,!1)[0];i&&(r=Math.min(r,Math.max(0,i.distance-n)))}}return r}},q_=new G(0,1,0),J_={aerial:[10,15,-18],front:[0,.2,-34],overview:[0,37,-.03]};function Y_(e){let t=new Set;e.traverse(e=>{(e instanceof Y||e instanceof No)&&t.add(e.geometry),e instanceof Qa&&e.userData.sceneLabel&&(e.material.map?.dispose(),e.material.dispose())}),t.forEach(e=>e.dispose())}var X_=class{host;cutaway;onCompass;renderer=new hp({antialias:!0});scene=new Fi;camera=new ul(38,1,.05,280);controls=new E_(this.camera,this.renderer.domElement);mmRoot=new Di;model=null;sun=new hl(16773079,3);ambient=new Qc(16251903,10194291,2.1);lamps=new Di;lampPositions=[];night=!1;view=`aerial`;focus=new G;floorPlane=new Fa(q_);editor=null;ray=new Fl;selection=null;selectionBox=new ql(new Xi,12214328);gesture=null;walk=null;walkLook=null;walkPressed=new Set;walkFrame=0;walkTime=0;siteMode=`proposed`;siteFront=new G(0,7,3.5);siteFrontBearing=0;screenNorth=new G;constructor(e,t=!1,n){this.host=e,this.cutaway=t,this.onCompass=n,this.scene.background=new q(t?15789284:14476767),this.mmRoot.scale.setScalar(.001),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=1,this.renderer.shadowMap.autoUpdate=!t,this.renderer.toneMapping=4,this.renderer.toneMappingExposure=1.1,this.renderer.domElement.setAttribute(`role`,`img`),this.renderer.domElement.setAttribute(`aria-label`,t?`三维户型剖看`:`双排别墅场地三维模型`),this.controls.minDistance=t?3:8,this.controls.maxDistance=185,this.controls.maxPolarAngle=Math.PI/2;let r=this.sun;r.position.set(-17,33,-24),t||r.position.applyAxisAngle(q_,S),r.castShadow=!0,r.shadow.camera.left=-31,r.shadow.camera.right=31,r.shadow.camera.top=32,r.shadow.camera.bottom=-32,r.shadow.camera.far=95,r.shadow.mapSize.set(2048,2048),r.shadow.normalBias=.026,this.scene.add(this.ambient,r,this.mmRoot),e.append(this.renderer.domElement),t&&this.bindFloorControls(),this.controls.addEventListener(`change`,()=>this.render()),new ResizeObserver(()=>this.resize()).observe(e),this.resize(),this.setCamera(`aerial`)}setModel(e){this.model!==e&&(this.cancelEdit(),this.model&&(this.mmRoot.remove(this.model),Y_(this.model)),this.model=e,this.walk&&(e.visible=!1),this.mmRoot.add(e),this.renderer.shadowMap.needsUpdate=!0,this.updateSelection(),!this.walk&&this.night&&this.updateLamps(),this.render())}frameFloor(e,t,n=0){this.focus.set(-e*.001,n*.001,t*5e-4),this.floorPlane.constant=-this.focus.y,this.walk||this.setCamera()}setFloorCamera(e){this.stopWalk(),this.setCamera(e===`top`?`overview`:`aerial`)}setNight(e){this.cutaway&&this.night!==e&&(this.night=e,this.scene.background=new q(e?1712948:15789284),this.sun.intensity=e?.12:3,this.ambient.intensity=e?.45:2.1,this.ambient.color.setHex(e?9150404:16251903),this.ambient.groundColor.setHex(e?2630449:10194291),this.updateLamps(),this.render())}saveImage(e=`双排别墅-三维户型.png`){return new Promise(t=>{!this.host.clientWidth||!this.host.clientHeight?t(!1):(this.render(),this.renderer.domElement.toBlob(n=>{if(!n){t(!1);return}let r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=e,document.body.append(i),i.click(),i.remove(),window.setTimeout(()=>URL.revokeObjectURL(r),1e3),t(!0)},`image/png`))})}setFloorEditor(e){this.cancelEdit(),this.editor=e,this.render()}setSelection(e){this.selection=e,this.updateSelection(),this.render()}floorPoint(e,t){let n=this.getRay({clientX:e,clientY:t})?.ray.intersectPlane(this.floorPlane,new G);return n?{x:Math.round(-n.x*1e3),z:Math.round(n.z*1e3)}:null}focusSelection(){let e=this.selectionBox.box;if(e.isEmpty())return;let t=e.getCenter(new G),n=Math.max(3,e.getSize(new G).length()*2),r=this.camera.position.clone().sub(this.controls.target).normalize();this.controls.target.copy(t),this.camera.position.copy(t).addScaledVector(r,n),this.controls.update(),this.render()}isWalking(){return this.walk!==null}startWalk(e,t,n){this.stopWalk(),this.mmRoot.add(e);let r=new K_(e),i=e.localToWorld(new G(t.x,t.y,t.z)),a=r.supportHeight(i);if(a===void 0)return this.mmRoot.remove(e),Y_(e),!1;this.cancelEdit(),this.model&&(this.model.visible=!1),this.walk={model:e,terrain:r,onExit:n,position:this.camera.position.clone(),target:this.controls.target.clone(),fov:this.camera.fov},this.renderer.shadowMap.needsUpdate=!0,this.controls.enabled=!1,this.camera.fov=65,this.camera.updateProjectionMatrix(),this.camera.position.set(i.x,a+z_,i.z);let o=new G(t.directionX??0,0,t.directionZ??1);o.lengthSq()||(o.z=1),o.transformDirection(e.matrixWorld),this.camera.lookAt(this.camera.position.clone().add(o));let s=this.renderer.domElement;return s.focus({preventScroll:!0}),s.style.cursor=`grab`,this.updateSelection(),this.updateLamps(),this.render(),!0}stopWalk(){let e=this.walk;e&&(this.walk=null,this.stopLook(),this.walkPressed.clear(),cancelAnimationFrame(this.walkFrame),this.walkFrame=0,this.mmRoot.remove(e.model),Y_(e.model),this.model&&(this.model.visible=!0),this.renderer.shadowMap.needsUpdate=!0,this.controls.enabled=!0,this.camera.fov=e.fov,this.camera.updateProjectionMatrix(),this.camera.position.copy(e.position),this.controls.target.copy(e.target),this.controls.update(),this.updateSelection(),this.updateLamps(),this.render(),e.onExit?.())}frameSite(e,t,n,r){let i=e===`existing`,a=i?D(x,0,3500-n/2):D(t,0,3500),o=new G(-a.x/1e3,i?1.82+r/2e3:7,a.z/1e3),s=(i?x.yaw:t.yaw)-S;e===this.siteMode&&this.siteFront.equals(o)&&this.siteFrontBearing===s||(this.siteMode=e,this.siteFront.copy(o),this.siteFrontBearing=s,this.view===`front`&&this.setCamera())}setCamera(e=this.view){this.view=e;let t=this.controls.target,n=this.camera.position,r=Math.max(1,1.35/this.camera.aspect),i=!this.cutaway&&e===`front`;if(this.camera.fov=i?kr.radToDeg(2*Math.atan(Math.tan(kr.degToRad(29))*r)):38,this.camera.updateProjectionMatrix(),this.cutaway)t.copy(this.focus),n.set(...J_[e]).multiplyScalar(r),this.fitCutaway(n,t);else if(i){let e=this.siteFrontBearing;t.copy(this.siteFront).applyAxisAngle(q_,S),n.set(20*Math.sin(e),this.siteMode===`existing`?2.4:8,-20*Math.cos(e))}else t.set(0,3,e===`overview`?9:3.5).applyAxisAngle(q_,S),e===`overview`?n.set(0,137,.04):n.set(29,33,-46).applyAxisAngle(q_,S);n.multiplyScalar(i||this.cutaway?1:r).add(t),this.controls.update(),this.render()}fitCutaway(e,t){if(!this.model)return;let n=new Xi().setFromObject(this.model);if(n.isEmpty())return;t.y=(n.min.y+n.max.y)/2;let r=e.clone().normalize(),i=new G().crossVectors(q_,r).normalize(),a=new G().crossVectors(r,i),o=.83*Math.tan(kr.degToRad(this.camera.fov/2)),s=o*this.camera.aspect,c=new G,l=0;for(let e of[n.min.x,n.max.x])for(let u of[n.min.y,n.max.y])for(let d of[n.min.z,n.max.z]){c.set(e,u,d).sub(t);let n=Math.max(Math.abs(c.dot(i))/s,Math.abs(c.dot(a))/o);l=Math.max(l,c.dot(r)+n)}e.copy(r).multiplyScalar(l+.35)}bindFloorControls(){let e=this.renderer.domElement;e.tabIndex=0,this.lamps.visible=this.selectionBox.visible=!1,this.selectionBox.material.depthTest=!1,this.selectionBox.renderOrder=10,this.scene.add(this.lamps,this.selectionBox),e.addEventListener(`pointerdown`,e=>this.pointerDown(e),{capture:!0}),e.addEventListener(`pointermove`,e=>this.pointerMove(e)),e.addEventListener(`pointerup`,e=>this.pointerUp(e),{capture:!0});for(let t of[`pointercancel`,`lostpointercapture`])e.addEventListener(t,e=>{this.walkLook?.pointerId===e.pointerId&&this.stopLook(),this.gesture?.pointerId===e.pointerId&&(this.cancelEdit(),this.render())});window.addEventListener(`keydown`,e=>this.handleWalkKey(e),{capture:!0}),window.addEventListener(`keyup`,e=>this.walkPressed.delete(e.code)),window.addEventListener(`blur`,()=>{this.walkPressed.clear(),this.stopLook(),this.cancelEdit(),this.render()})}getRay(e){let t=this.renderer.domElement.getBoundingClientRect();if(!t.width||!t.height)return null;let n=(e.clientX-t.left)/t.width*2-1,r=1-(e.clientY-t.top)/t.height*2;return this.camera.updateMatrixWorld(),this.ray.setFromCamera(new W(n,r),this.camera),this.ray}editIdAt(e){if(!this.model)return null;this.model.updateWorldMatrix(!0,!0);let t=[];this.model.traverseVisible(e=>{e instanceof Y&&t.push(e)});for(let{object:n}of e.intersectObjects(t,!1)){let e=n;for(;e&&e.userData.nonEditable!==!0;){let t=e.userData.editId;if(typeof t==`string`)return t;e=e.parent}}return null}selectionObjects(e){let t=[],n=r=>{r.visible&&r.userData.nonEditable!==!0&&(r.userData.editId===e?t.push(r):r.children.forEach(n))};return this.model&&n(this.model),t}updateSelection(e=this.selection){let t=this.selectionBox.box.makeEmpty();if(!this.walk&&e)for(let n of this.selectionObjects(e))t.expandByObject(n);this.selectionBox.visible=!t.isEmpty()}pointerDown(e){if(e.button!==0||!e.isPrimary)return;let t={pointerId:e.pointerId,x:e.clientX,y:e.clientY},n=this.renderer.domElement;if(this.walk){this.walkLook=t,n.setPointerCapture(e.pointerId),n.style.cursor=`grabbing`;return}if(!this.editor)return;let r=this.getRay(e);if(!r)return;let i=this.editor.place?null:this.editIdAt(r),a={...t,id:i,editor:this.editor,place:this.editor.place};if(i&&this.editor.move&&this.editor.draggable?.(i)){let e=r.ray.intersectPlane(this.floorPlane,new G);e&&(a.start=e,a.objects=this.selectionObjects(i).map(e=>({object:e,position:e.position.clone()})))}this.gesture=a,(a.place||a.objects)&&(e.stopImmediatePropagation(),n.setPointerCapture(e.pointerId))}pointerMove(e){if(this.walkLook?.pointerId===e.pointerId){let{x:t,y:n}=this.walkLook,r=new li().setFromQuaternion(this.camera.quaternion,`YXZ`);r.y-=(e.clientX-t)*.003,r.x=kr.clamp(r.x-(e.clientY-n)*.003,-1.5,1.5),this.camera.quaternion.setFromEuler(r),this.walkLook.x=e.clientX,this.walkLook.y=e.clientY,this.render();return}let t=this.gesture;if(t?.pointerId!==e.pointerId||!t.start||!t.objects||!t.offset&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<4)return;let n=this.getRay(e)?.ray.intersectPlane(this.floorPlane,new G);if(n){t.offset=n.clone().sub(t.start);for(let{object:e,position:r}of t.objects){if(!e.parent)continue;let i=e.parent.worldToLocal(n.clone()).sub(e.parent.worldToLocal(t.start.clone()));e.position.copy(r).add(i)}this.renderer.domElement.style.cursor=`grabbing`,this.renderer.shadowMap.needsUpdate=!0,this.updateSelection(t.id),this.render()}}pointerUp(e){if(this.walkLook?.pointerId===e.pointerId){this.stopLook();return}let t=this.gesture;if(t?.pointerId!==e.pointerId)return;let n=Math.hypot(e.clientX-t.x,e.clientY-t.y);if(t.objects&&n>=4&&this.pointerMove(e),this.cancelEdit(),t.offset&&t.id&&this.model){let n=this.model.worldToLocal(t.offset.clone()).sub(this.model.worldToLocal(new G)),r={x:Math.round(n.x),z:Math.round(n.z)};(r.x||r.z)&&t.editor.move?.(t.id,r,e.shiftKey)}else if(n<4){if(t.place&&this.model){let n=this.getRay(e)?.ray.intersectPlane(this.floorPlane,new G);n&&(this.model.worldToLocal(n),t.place({x:Math.round(n.x),z:Math.round(n.z)}))}else t.editor.select(t.id)}this.render()}releasePointer(e){let t=this.renderer.domElement;t.hasPointerCapture(e)&&t.releasePointerCapture(e)}cancelEdit(){let e=this.gesture;if(e){this.gesture=null;for(let{object:t,position:n}of e.objects??[])t.position.copy(n);e.offset&&(this.renderer.shadowMap.needsUpdate=!0),(e.place||e.objects)&&this.releasePointer(e.pointerId),this.renderer.domElement.style.cursor=``,this.updateSelection()}}stopLook(){let e=this.walkLook;this.walkLook=null,e&&this.releasePointer(e.pointerId),this.renderer.domElement.style.cursor=this.walk?`grab`:``}handleWalkKey(e){if(!this.walk||!this.host.clientHeight)return;if(e.code===`Escape`){e.preventDefault(),e.stopPropagation(),this.stopWalk();return}let t=e.target;t instanceof HTMLElement&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))||e.altKey||e.ctrlKey||e.metaKey||!W_.has(e.code)||(e.preventDefault(),e.stopPropagation(),this.walkPressed.add(e.code),this.walkFrame||=(this.walkTime=performance.now(),requestAnimationFrame(e=>this.advanceWalk(e))))}advanceWalk(e){if(this.walkFrame=0,!this.walk||!this.walkPressed.size||document.hidden||!this.host.clientHeight){this.walkPressed.clear();return}let t=kr.clamp((e-this.walkTime)/1e3,0,.05);this.walkTime=e;let n=G_(this.camera,this.walkPressed);if(n.lengthSq()){let e=this.walkPressed.has(`ShiftLeft`)||this.walkPressed.has(`ShiftRight`);this.walk.terrain.advance(this.camera.position,n.multiplyScalar(t*(e?2.65:1.45))),this.render()}this.walkFrame=requestAnimationFrame(e=>this.advanceWalk(e))}updateLamps(){this.lamps.clear(),this.lampPositions=[],this.lamps.visible=this.night;let e=this.walk?.model??this.model;if(!this.night||!e)return;e.traverseVisible(e=>{if(e.userData.floorLight!==!0)return;let t=e.getWorldPosition(new G);this.lampPositions.every(e=>e.distanceToSquared(t)>.36)&&this.lampPositions.push(t)});let t=Math.min(this.lampPositions.length,this.walk?10:24);for(let e=0;e<t;e++){let n=new fl(16766113,this.walk?17:24,5.8,2);n.position.copy(this.lampPositions[Math.floor(e*this.lampPositions.length/t)]),this.lamps.add(n)}}resize(){let{clientWidth:e,clientHeight:t}=this.host;e&&t&&(this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),requestAnimationFrame(()=>this.render()))}render(){if(this.host.clientHeight){if(this.walk&&this.night&&this.lamps.children.length){let e=this.camera.position;this.lampPositions.sort((t,n)=>t.distanceToSquared(e)-n.distanceToSquared(e)),this.lamps.children.forEach((e,t)=>e.position.copy(this.lampPositions[t]))}if(this.renderer.render(this.scene,this.camera),this.onCompass){let e=this.screenNorth.set(0,0,-1).transformDirection(this.camera.matrixWorldInverse);this.onCompass(kr.radToDeg(Math.atan2(e.x,e.y)))}}}},Z_=[`尺寸`,`户型`],Q_=`default`,$_=e=>typeof e==`string`&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(e);function ev(e){if(typeof e!=`string`||!e.trim()||e.trim().length>60)throw Error(`请输入 1–60 字的版本名称。`);return e.trim()}function tv(e){if(!e||typeof e!=`object`)throw Error(`版本信息无效。`);let{id:t,title:n,savedAt:r}=e;if(!$_(t)||t===`index`||typeof r!=`string`||!Number.isFinite(Date.parse(r)))throw Error(`版本标识或保存时间无效。`);return{id:t,title:ev(n),savedAt:r}}function nv(e,t){return Number(e.id==="default")-Number(t.id==="default")||Date.parse(t.savedAt)-Date.parse(e.savedAt)||e.id.localeCompare(t.id)}function rv(e,t,n,r,i){return{project:`duplex-villa`,schema:1,kind:e,...tv({id:n,title:r,savedAt:i}),value:e===`尺寸`?Ie(t):$e(t)}}function iv(e,t){if(!e||typeof e!=`object`)throw Error(`无法读取版本文件。`);let{project:n,schema:r,kind:i,value:a,id:o,title:s,savedAt:c}=e;if(n===`duplex-villa`&&r===1&&i===void 0&&t===`户型`&&$e(e),n!==`duplex-villa`||r!==1||i!==t||!o||!c)throw Error(`请选择双排别墅的${t}版本文件。`);return rv(t,a,o,s,c)}function av(e,t,n){return e&&typeof e==`object`&&`kind`in e?iv(e,`户型`):rv(`户型`,e,t,`导入户型`,n)}var ov=`<dialog id="layout-version-dialog" class="layout-version-dialog" aria-labelledby="layout-version-dialog-title">
  <form id="layout-version-form">
    <h2 id="layout-version-dialog-title">新增户型</h2>
    <p id="layout-version-dialog-note"></p>
    <label for="layout-version-name">户型名称</label>
    <input id="layout-version-name" name="title" required maxlength="60" autocomplete="off" />
    <p id="layout-version-error" class="layout-version-error" role="alert"></p>
    <div class="layout-version-dialog-actions"><button type="button" id="layout-version-cancel" class="secondary-button">取消</button><button type="submit" id="layout-version-submit" class="secondary-button">确定</button></div>
  </form>
</dialog>`,sv=e=>document.getElementById(e),cv={尺寸:`dimensions`,户型:`layout`},lv=`duplex-villa/version/尺寸`,uv=`duplex-villa/default-layout`,dv=`duplex-villa/browser-layout/`,fv=(e,t)=>`./data/${encodeURIComponent(e)}/${encodeURIComponent(t)}.json`,pv=new Intl.DateTimeFormat(`zh-CN`,{timeZone:`Asia/Shanghai`,dateStyle:`short`,timeStyle:`medium`});function mv(e){try{return localStorage.getItem(e)??``}catch{return``}}function hv(e){let t=new Blob([JSON.stringify(e,null,2)+`
`],{type:`application/json`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=`双排别墅-${e.kind}-${e.title.replace(/[\\/:*?"<>|]/g,`-`)}.json`,r.click(),setTimeout(()=>URL.revokeObjectURL(n),1e3)}async function gv(e,t,n){let r=await fetch(`./api/versions`,{method:e,headers:{"Content-Type":`application/json`},body:JSON.stringify({kind:t,...n})}),i=await r.json().catch(()=>null);if(!r.ok)throw Error(i?.error??`服务器未能完成版本操作。`);return i}function _v(e){let t={尺寸:[],户型:[]},n=new Map,r=new Map,i={尺寸:``,户型:``},a={尺寸:!1,户型:!1},o=!0,s=``,c=mv(uv),l=`new`,u=sv(`layout-version-dialog`),d=e=>e===`尺寸`?n:r,f=e=>e===`尺寸`?t.尺寸:[...r.values(),...t.户型].sort(nv),p=()=>f(`户型`).find(e=>e.id===i.户型),m=e=>e&&e!=="default"&&(r.has(e)||a.户型&&t.户型.some(t=>t.id===e));function h(e,t,n=!1){let r=sv(e===`尺寸`?`dimensions-status`:`layout-save-status`);r.textContent=t,r.dataset.error=String(n)}function g(e,t){h(e,t instanceof Error?t.message:`版本操作失败。`,!0)}function _(){for(let t of Z_){let n=cv[t];for(let r of[`save`,`import`,`export`]){let i=t===`户型`&&r===`save`&&e.canSaveLayout?.()===!1;sv(`${n}-${r}`).toggleAttribute(`disabled`,o||i)}sv(t===`尺寸`?`dimensions-version`:`layout-version-select`).toggleAttribute(`disabled`,o)}for(let e of[`layout-new-version`,`layout-copy-version`,`layout-reset`,`layout-version-cancel`,`layout-version-submit`])sv(e).toggleAttribute(`disabled`,o);let n=i.户型,r=n!==``&&n===(c||`default`),a=sv(`layout-set-default`);a.textContent=r?`已设为默认户型`:`设为默认户型`,a.toggleAttribute(`disabled`,o||!n||r),sv(`layout-rename-version`).toggleAttribute(`disabled`,o||!m(n)),sv(`layout-delete-version`).toggleAttribute(`disabled`,o||!m(n)),document.getElementById(`scene-layout-select`)?.toggleAttribute(`disabled`,o||!t.户型.length)}function v(e,t,r=!0){if(i[e]=t,e===`尺寸`&&r&&t&&!n.has(t))try{localStorage.setItem(lv,t)}catch{}let a=f(e);e===`户型`&&c&&!a.some(e=>e.id===c)&&(c=``);let o=e===`尺寸`?[sv(`dimensions-version`)]:[sv(`layout-version-select`),document.querySelector(`#scene-layout-select`)];for(let n of o){if(!n)continue;let r=new Option(`（当前草稿）`,``);r.disabled=!0,n.replaceChildren(r,...a.map(t=>new Option(e===`尺寸`?t.title:`${t.title}${t.id===(c||`default`)?`（默认）`:``} · ${pv.format(new Date(t.savedAt))}`,t.id))),n.value=t}_()}async function y(e){let n=await fetch(fv(e,`index`),{cache:`no-store`});if(!n.ok)throw Error(`无法读取${e}版本列表。`);a[e]=n.headers.get(`X-Duplex-Version-Write`)===`1`,e===`户型`&&!a.户型&&b();let r=await n.json();if(!Array.isArray(r))throw Error(`${e}版本列表格式无效。`);t[e]=r.map(tv)}function b(){try{for(let e=0;e<localStorage.length;e++){let t=localStorage.key(e);if(t?.startsWith(dv))try{let e=iv(JSON.parse(localStorage.getItem(t)),`户型`);e.id!=="default"&&t===dv+e.id&&r.set(e.id,e)}catch{}}}catch{}}async function x(e,t){let n=d(e).get(t);if(n)return iv(n,e);let r=await fetch(fv(e,t),{cache:`no-store`});if(!r.ok)throw Error(`无法载入${e}版本。`);let i=iv(await r.json(),e);if(i.id!==t)throw Error(`${e}版本标识与文件名不一致。`);return i}function S(t,n=!0){t.kind===`尺寸`?e.apply(t.value,e.getDraft(),{resetHistory:!1,fillDimensions:!0}):(e.apply(e.getDimensions(),t.value,{resetHistory:!0,fillDimensions:!1}),s=``),v(t.kind,t.id,n)}function C(e){let n=t[e.kind].filter(t=>t.id!==e.id);t[e.kind]=[e,...n]}function w(e){try{localStorage.setItem(dv+e.id,JSON.stringify(e))}catch{throw Error(`无法写入浏览器存储，当前户型仍可导出 JSON。`)}r.set(e.id,e)}async function T(){let t=sv(`dimensions-name`),r=ev(t.value),i=e.readDimensions(),o=e.getDraft();if(lt(i,o),a.尺寸){let e=iv(await gv(`POST`,`尺寸`,{title:r,value:i,dimensions:i,layout:o}),`尺寸`);C(e),S(e),h(`尺寸`,`已保存「${e.title}」。`)}else{let e=rv(`尺寸`,i,crypto.randomUUID(),r,new Date().toISOString());n.set(e.id,e),C(e),S(e,!1),hv(e),h(`尺寸`,`已下载「${e.title}」。可重新导入此文件。`)}t.value=``}async function E(t,n,r){let i=e.getDimensions();if(lt(i,t),a.户型){let e=iv(await gv(r?`PUT`:`POST`,`户型`,{id:r?.id,title:n,value:t,dimensions:i}),`户型`);return C(e),e}let o=rv(`户型`,t,r?.id??crypto.randomUUID(),n,new Date().toISOString());return w(o),o}function D(e){let t=f(`户型`),n=e.slice(0,54),r=n;for(let e=2;t.some(e=>e.title===r);e++)r=`${n}（${e}）`;return r}async function O(){let t=p(),n=t&&m(t.id)?t:void 0,r=n?.title??D(s||`户型 ${pv.format(new Date)}`),i=await E(e.getDraft(),r,n);s=``,v(`户型`,i.id),h(`户型`,`已保存「${i.title}」${a.户型?`。`:`到当前浏览器。`}`)}async function k(e,t,n=t=>g(e,t)){if(!o){o=!0,_();try{await t()}catch(t){v(e,i[e],!1),n(t)}finally{o=!1,_()}}}function A(e){if(o)return;let t=p();if(e===`rename`&&(!t||!m(t.id)))return;l=e;let[n,r,i]=e===`new`?[`新增户型`,`保留建筑外轮廓和固定核心，清空两户三层的可编辑室内布置。`,D(`新户型`)]:e===`copy`?[`复制户型`,`复制当前两户三层的完整户型，包含尚未保存的编辑。`,D(`${t?.title??`当前户型`} - 副本`)]:[`重命名户型`,`版本编号、保存时间和图纸内容保持原样。`,t.title];sv(`layout-version-dialog-title`).textContent=n,sv(`layout-version-dialog-note`).textContent=r,sv(`layout-version-error`).textContent=``;let a=sv(`layout-version-name`);a.value=i,u.showModal(),a.focus(),a.select()}async function j(){let t=ev(sv(`layout-version-name`).value);if(l===`rename`){let e=p();if(!e||!m(e.id))throw Error(`请先选择可重命名的版本。`);a.户型?C(iv(await gv(`PATCH`,`户型`,{id:e.id,title:t}),`户型`)):w({...await x(`户型`,e.id),title:t}),v(`户型`,e.id),h(`户型`,`已重命名为「${t}」。`)}else S(await E(l===`new`?Ne():e.getDraft(),t)),e.onLayoutCreated?.(),h(`户型`,`已${l===`new`?`新增`:`复制`}户型「${t}」${a.户型?`。`:`到当前浏览器。`}`);u.close()}function M(){let e=p();if(!e)throw Error(`请先保存并选择一个户型版本。`);try{localStorage.setItem(uv,e.id)}catch{throw Error(`无法使用浏览器存储，请允许本地存储后重试。`)}c=e.id,v(`户型`,e.id),h(`户型`,`已将「${e.title}」设为默认户型，刷新后载入已保存的版本。`)}async function N(){let e=p();if(!e||!m(e.id)||!window.confirm(`确定删除户型版本「${e.title}」？两户三层一体删除，不可撤销。`))return;a.户型?(await gv(`DELETE`,`户型`,{id:e.id}),t.户型=t.户型.filter(t=>t.id!==e.id)):(localStorage.removeItem(dv+e.id),r.delete(e.id));let n=c!==e.id&&c||`default`;if(c===e.id){try{localStorage.removeItem(uv)}catch{}c=``}v(`户型`,``);try{S(await x(`户型`,n)),h(`户型`,`已删除「${e.title}」。`)}catch{h(`户型`,`已删除「${e.title}」。备用版本载入失败，当前画面保留为草稿。`,!0)}}let P=e=>e.closest(`details`)?.removeAttribute(`open`),F=(e,t)=>{let n=sv(`layout-`+e);n.addEventListener(`click`,()=>{P(n),k(`户型`,t)})};for(let t of Z_){let r=cv[t],a=e=>{let n=e.currentTarget.value;n&&n!==i[t]&&k(t,async()=>{let e=await x(t,n);S(e),h(t,`已载入「${e.title}」。`)})};sv(t===`尺寸`?`dimensions-version`:`layout-version-select`).addEventListener(`change`,a),t===`户型`&&document.getElementById(`scene-layout-select`)?.addEventListener(`change`,a),sv(r+`-save`).addEventListener(`click`,()=>void k(t,t===`尺寸`?T:O)),sv(r+`-export`).addEventListener(`click`,n=>{P(n.currentTarget),k(t,()=>{let n=t===`尺寸`?e.readDimensions():e.getDimensions(),r=e.getDraft();lt(n,r);let a=f(t).find(e=>e.id===i[t])?.title||t===`户型`&&s||`当前草稿`;hv(rv(t,t===`尺寸`?n:r,crypto.randomUUID(),a,new Date().toISOString())),h(t,`JSON 已下载。`)})}),sv(r+`-import`).addEventListener(`change`,r=>{let i=r.currentTarget,a=i.files?.[0];i.value=``,P(i),a&&k(t,async()=>{let r=JSON.parse(await a.text());if(t===`户型`){let t=av(r,crypto.randomUUID(),new Date().toISOString());e.apply(e.getDimensions(),t.value,{resetHistory:!0,fillDimensions:!1}),s=t.title,v(`户型`,``),h(`户型`,`已导入「${t.title}」，可保存为户型版本。`)}else{let t={...iv(r,`尺寸`),id:crypto.randomUUID()};lt(t.value,e.getDraft()),n.set(t.id,t),C(t),S(t,!1),h(`尺寸`,`已导入「${t.title}」。`)}})})}for(let[e,t]of[[`new-version`,`new`],[`copy-version`,`copy`],[`rename-version`,`rename`]]){let n=sv(`layout-`+e);n.addEventListener(`click`,()=>{P(n),A(t)})}F(`set-default`,M),F(`delete-version`,N),F(`reset`,async()=>{window.confirm(`确定恢复正式户型数据？当前未保存的编辑将被替换。`)&&(S(await x(`户型`,Q_)),h(`户型`,`已恢复正式户型数据。`))}),sv(`layout-version-cancel`).addEventListener(`click`,()=>u.close()),u.addEventListener(`cancel`,e=>{o&&e.preventDefault()}),sv(`layout-version-form`).addEventListener(`submit`,e=>{e.preventDefault(),sv(`layout-version-error`).textContent=``,k(`户型`,j,e=>{sv(`layout-version-error`).textContent=e instanceof Error?e.message:`户型版本操作失败。`})});async function I(e,t){if(await y(e),t&&t!=="default"&&f(e).some(e=>e.id===t))try{return await x(e,t)}catch{}return x(e,Q_)}async function ee(){_();let[n,r]=await Promise.allSettled([I(`尺寸`,mv(lv)),I(`户型`,c)]);try{e.apply(n.status===`fulfilled`?n.value.value:we,r.status===`fulfilled`?r.value.value:Me(),{resetHistory:!0,fillDimensions:!0}),v(`尺寸`,n.status===`fulfilled`?n.value.id:``,!1),v(`户型`,r.status===`fulfilled`?r.value.id:``,!1)}catch(n){e.apply(we,Me(),{resetHistory:!0,fillDimensions:!0});for(let e of Z_)v(e,t[e].some(e=>e.id==="default")?Q_:``,!1),g(e,n)}finally{n.status===`rejected`&&g(`尺寸`,n.reason),r.status===`rejected`&&g(`户型`,r.reason),o=!1,_()}}return{initialize:ee,markSelected:v,tell:h,tellError:g,get busy(){return o}}}var vv={courtyard:`整体院坪平面`,roof:`屋顶设计图`,elevation:`建筑立面图`},yv={roof:`瓦屋顶平面`,slab:`屋顶层平面`},bv={front:`正立面`,rear:`背立面`,left:`左侧立面`,right:`右侧立面`},xv={front:0,rear:180,left:-90,right:90},Sv=[`北`,`东北`,`东`,`东南`,`南`,`西南`,`西`,`西北`];function Cv(e,t){let n=(e+xv[t]+360)%360;return`朝${Sv[Math.round(n/45)%8]} · 约 ${n}°`}var Q=(e,t)=>({x:e,y:t}),wv=m,Tv=({x:e,y:t})=>`${wv(e)},${wv(t)}`,Ev=e=>e.map(Tv).join(` `),Dv=(e,t,n=``)=>`<polygon class="${t}" points="${Ev(e)}"${n}/>`,Ov=(e,t,n)=>`<path class="${n}" d="M${Tv(e)} L${Tv(t)}"/>`;function kv(e,t,n,r=`drawing-label`,i=`middle`){return`<text class="${r}" x="${wv(e)}" y="${wv(t)}" text-anchor="${i}">${h(n)}</text>`}function Av(e){return{left:Math.min(...e.map(e=>e.x)),right:Math.max(...e.map(e=>e.x)),top:Math.min(...e.map(e=>e.y)),bottom:Math.max(...e.map(e=>e.y))}}var jv=(e,t)=>Q((e.x+t.x)/2,(e.y+t.y)/2),Mv=e=>Math.round(e)===0?`±0`:`+${wv(e)}`;function Nv(e,t,n,r,i=1,a=!1){let o=Math.hypot(t.x-e.x,t.y-e.y);if(o<1)return``;let s=Math.atan2(t.y-e.y,t.x-e.x),[c,l]=[-Math.sin(s),Math.cos(s)],u=(e,t)=>Q(e.x+c*t,e.y+l*t),[d,f]=[u(e,n),u(t,n)],p=110*i,m=120*i*(Math.sign(n)||1),h=jv(d,f),g=(s*180/Math.PI+270)%180-90;return`<g class="drawing-dimension">${n?Ov(e,u(d,m),`dim-guide`)+Ov(t,u(f,m),`dim-guide`):``}
    ${Ov(d,f,`dim-span`)}${Ov(u(d,-p),u(d,p),`dim-span`)}${Ov(u(f,-p),u(f,p),`dim-span`)}
    ${a?Ov(d,f,`courtyard-dim-handle`):``}
    <g transform="translate(${Tv(h).replace(`,`,` `)}) rotate(${g.toFixed(2)})">${kv(0,-205*i,r??wv(o),`dim-label`)}</g>
  </g>`}var Pv=`
.duplex-drawing-svg{font-family:system-ui,sans-serif;color:#2f4038}
.duplex-drawing-svg text{fill:#34463e;dominant-baseline:middle}
.duplex-drawing-svg path,.duplex-drawing-svg polygon{stroke-linejoin:round;stroke-linecap:round}
.duplex-drawing-svg .drawing-title{font-size:1.45em;font-weight:680}
.duplex-drawing-svg .drawing-meta{fill:#55685e;font-size:.86em}
.duplex-drawing-svg .drawing-label{font-size:1em;font-weight:600;paint-order:stroke;stroke:#fbfaf6;stroke-width:56}
.duplex-drawing-svg .dim-label{fill:#694f30;font-size:.87em;paint-order:stroke;stroke:#fbfaf6;stroke-width:54}
.duplex-drawing-svg .dim-span,.duplex-drawing-svg .dim-guide{fill:none;stroke:#8a765c;stroke-width:26}
.duplex-drawing-svg .dim-guide{stroke-opacity:.55;stroke-dasharray:110 80}
.duplex-drawing-svg .courtyard-dim-handle{fill:none;stroke:transparent;stroke-width:490}
.duplex-drawing-svg .courtyard-dim-anchor{fill:#bf8c49;opacity:.75}
.duplex-drawing-svg .paper{fill:#fbfaf6}
.duplex-drawing-svg .panel-rule{fill:none;stroke:#a6afa3;stroke-width:25}
.duplex-drawing-svg .site-plot{fill:#ffe0a1}
.duplex-drawing-svg .site-plot-border{fill:none;stroke:#b86613;stroke-width:128}
.duplex-drawing-svg .site-private-yard{fill:#edc283;stroke:#a5723b;stroke-width:46}
.duplex-drawing-svg .site-yard{fill:#d8cbb4;stroke:#917c5a;stroke-width:46}
.duplex-drawing-svg .site-road{fill:#d6dcda;stroke:#aab4b0;stroke-width:46}
.duplex-drawing-svg .site-house{fill:#f5f0e7;stroke:#545e52;stroke-width:75}
.duplex-drawing-svg .site-neighbor{fill:#e8ded1;stroke:#8a7d68;stroke-width:55}
.duplex-drawing-svg .site-rear-angle{fill:none;stroke:#52694e;stroke-width:64}
.duplex-drawing-svg .site-north{fill:none;stroke:#425e50;stroke-width:55}
.duplex-drawing-svg .roof-plaster{fill:#e6eadd;stroke:#65765d;stroke-width:50}
.duplex-drawing-svg .roof-face{fill:#c9d8d6;stroke:#4c655d;stroke-width:38}
.duplex-drawing-svg .crown-face{fill:#ded8c6;stroke:#6d6650;stroke-width:38}
.duplex-drawing-svg .roof-ridge{fill:#55746a;stroke:#4c655d;stroke-width:18}
.duplex-drawing-svg .roof-terrace{fill:#eee4d3;stroke:#a8987e;stroke-width:38}
.duplex-drawing-svg .roof-wall-line{fill:none;stroke:#7c867b;stroke-width:28;stroke-dasharray:140 90}
.duplex-drawing-svg .elevation-wall{fill:#eeeae0;stroke:#eeeae0;stroke-width:13}
.duplex-drawing-svg .elevation-trim{fill:#f6f2e8;stroke:#8b8577;stroke-width:18}
.duplex-drawing-svg .elevation-base{fill:#d2cdc0;stroke:#8b8577;stroke-width:20}
.duplex-drawing-svg .elevation-frame{fill:#5f6a63;stroke:#5f6a63;stroke-width:13}
.duplex-drawing-svg .elevation-glass{fill:#d3e3e3;stroke:#7a9290;stroke-width:13}
.duplex-drawing-svg .elevation-door{fill:#93847a;stroke:#696055;stroke-width:15}
.duplex-drawing-svg .elevation-metal{fill:#969891;stroke:#6b716a;stroke-width:17}
.duplex-drawing-svg .elevation-fascia{fill:#7d8984;stroke:#53655d;stroke-width:18}
.duplex-drawing-svg .ground-line{fill:none;stroke:#456154;stroke-width:52}
.duplex-drawing-svg .level-line{fill:none;stroke:#899387;stroke-width:22;stroke-dasharray:105 74}
`;function Fv(e,t,n,r,i,a,o=``){let s=a*2.5,c=r.left-s,l=r.right+s,u=r.top-a*4.1,d=r.bottom+s,f=l-c,p=d-u,m=u+a*1.75,g=u+a*3;return`<svg class="duplex-drawing-svg" data-special-drawing="${t}" xmlns="http://www.w3.org/2000/svg"
    viewBox="${wv(c)} ${wv(u)} ${wv(f)} ${wv(p)}" style="font-size:${a}px" role="img" aria-label="${h(e)}">
    <title>${h(e)}</title><desc>${h(n)}。长度和相对标高单位为毫米。方案示意。</desc>
    <defs><style>${Pv}</style>${o}</defs>
    <rect class="paper" x="${wv(c)}" y="${wv(u)}" width="${wv(f)}" height="${wv(p)}"/>
    ${kv(r.left,m,e,`drawing-title`,`start`)}
    ${kv(r.right,m,`单位 mm · 方案示意`,`drawing-meta`,`end`)}
    ${Ov(Q(r.left,g),Q(r.right,g),`panel-rule`)}
    ${i}
  </svg>`}var Iv=({x:e,z:t})=>Q(e*w.x+t*w.z,-(e*T.x+t*T.z)),Lv=`duplex-villa:plan:yard-dimensions:v1`,Rv=4500,zv={};function Bv(){try{let e=localStorage.getItem(Lv),t=e&&JSON.parse(e);return t&&typeof t==`object`&&!Array.isArray(t)?t:zv}catch{return zv}}function Vv(e,t,n,r){let i=Math.atan2(n.y-t.y,n.x-t.x),a=Math.round(e+r.y*Math.cos(i)-r.x*Math.sin(i));return Math.max(-4500,Math.min(Rv,a))}function Hv(e,t,n,r,i,a,o,s){let c=Number.isFinite(a[r])?Vv(a[r],e,t,Q(0,0)):0,l=[e,t].map(e=>`<circle class="courtyard-dim-anchor" cx="${wv(e.x)}" cy="${wv(e.y)}" r="88"/>`).join(``),u=s?`tabindex="0" role="slider" aria-label="${i}" aria-valuemin="-${Rv}"
    aria-valuemax="${Rv}" aria-valuenow="${c}"`:``;return`<g data-courtyard-dim="${r}" data-offset="${n}" data-shift="${c}" data-a="${Tv(e)}" data-b="${Tv(t)}"
    data-value="${o}" ${u}>
    <title>${i}</title>${l}${Nv(e,t,n+c,o,1.45,s)}
  </g>`}function Uv(e,t=()=>!0){let n=null,r=e=>e.target?.closest(`[data-courtyard-dim]`),i=e=>{let t=e=>{let[t,n]=e.split(`,`).map(Number);return Q(t,n)};return[t(e.dataset.a),t(e.dataset.b)]},a=(e,t)=>{let n=e.getScreenCTM();return n?new DOMPoint(t.clientX,t.clientY).matrixTransform(n.inverse()):null},o=(e,t)=>{let[n,r]=i(e);e.dataset.shift=String(t),e.setAttribute(`aria-valuenow`,String(t)),e.querySelector(`.drawing-dimension`)?.remove(),e.insertAdjacentHTML(`beforeend`,Nv(n,r,Number(e.dataset.offset)+t,e.dataset.value,1.45,!0))},s=e=>{zv={...Bv(),[e.dataset.courtyardDim]:Number(e.dataset.shift)};try{localStorage.setItem(Lv,JSON.stringify(zv))}catch{}};e.addEventListener(`pointerdown`,i=>{let o=r(i);if(!o||!t()||i.button!==0||n)return;let s=a(o,i);s&&(i.preventDefault(),i.stopImmediatePropagation(),n={pointer:i.pointerId,origin:s,start:Number(o.dataset.shift),target:o},e.setPointerCapture(i.pointerId),o.classList.add(`dragging`))},!0),e.addEventListener(`pointermove`,t=>{if(!n||n.pointer!==t.pointerId||!e.contains(n.target))return;let r=a(n.target,t);if(!r)return;let[s,c]=i(n.target),l=Q(r.x-n.origin.x,r.y-n.origin.y);o(n.target,Vv(n.start,s,c,l))});let c=t=>{n&&n.pointer===t.pointerId&&(n.target.classList.remove(`dragging`),e.contains(n.target)&&s(n.target),n=null)};e.addEventListener(`pointerup`,c),e.addEventListener(`pointercancel`,c),e.addEventListener(`lostpointercapture`,c),e.addEventListener(`keydown`,e=>{let n=r(e);if(!n||!t())return;let a={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,Home:0};if(!Object.hasOwn(a,e.key))return;e.preventDefault();let c=e.key===`Home`?0:Number(n.dataset.shift)+a[e.key]*(e.shiftKey?500:100),[l,u]=i(n);o(n,Vv(c,l,u,Q(0,0))),s(n)})}function Wv(e,t){let{house:n,plot:r,court:i,neighborWalls:a,neighborCourt:o,roadOutline:s,westGap:c,rearGap:l,issue:u}=zg(e),d=n.map(Iv),f=a.map(Iv),p=[...i.map(e=>e.near),...i.map(e=>e.far).reverse()],m=Av([...r,...s,...a,...n].map(Iv)),h=r.map(Iv),[g,,_,y]=h,b=Math.atan2(g.y-y.y,g.x-y.x),x=Math.atan2(_.y-y.y,_.x-y.x),S=Q(y.x+870*Math.cos(x),y.y+870*Math.sin(x)),C=Q(y.x+870*Math.cos(b),y.y+870*Math.sin(b)),w=(b-x+2*Math.PI)%(2*Math.PI),T=Q(y.x+1510*Math.cos(x+w/2),y.y+1510*Math.sin(x+w/2)),E=jv(f[0],f[2]),D=Q(m.left+2600,m.top+1600),O=Bv(),k=(u?[]:[.18,.5,.82].map(e=>i[Math.round((i.length-1)*e)])).map(({far:e,wall:n},r)=>{let i=Iv(e),a=Iv(n),o=at(e,n);return o<1?kv(i.x,i.y+480,wv(o),`dim-label`):Hv(a,i,0,`front-${r}`,`${[`左侧`,`中央`,`右侧`][r]}前坪进深尺寸线`,O,wv(o),t)}).join(``),A=jv(Iv(s[1]),Iv(s.at(-2))),j=h.map((e,n)=>{let i=(n+1)%r.length,a=[`宅基地临路斜边`,`宅基地东侧进深`,`宅基地后边宽`,`宅基地西侧沿墙长度`][n];return Hv(e,h[i],820,`plot-${n}`,a,O,wv(at(r[n],r[i])),t)}),M=u?[]:[Dv(p.map(Iv),`site-private-yard`,` data-site-shape="courtyard"`),Dv(d,`site-house`,` data-site-shape="house"`),kv(jv(d[0],d[2]).x,jv(d[0],d[2]).y,`双户联建新宅`),Hv(d[3],d[2],-850,`width`,`新宅面宽尺寸线`,O,wv(e.width),t),Hv(d[1],d[2],790,`depth`,`新宅进深尺寸线`,O,wv(e.dimensions.depth),t),k],N=[Dv(s.map(Iv),`site-road`),Dv(h,`site-plot`,` data-site-shape="plot"`),Dv(o.map(Iv),`site-yard`),Dv(f,`site-neighbor`),...M,Dv(h,`site-plot-border`),...j,`<path class="site-rear-angle" d="M${Tv(S)} A870 870 0 0 1 ${Tv(C)}"/>`,kv(T.x,T.y,`${(w*180/Math.PI).toFixed(1)}°`,`dim-label`,`start`),kv(E.x,E.y,`西侧邻房`),kv(A.x,A.y,`临河公路`),`<path class="site-north" d="M${Tv(D)}v1450 m-260-1100 260-350 260 350"/>`,kv(D.x,D.y-470,`北 N`),kv(m.left,m.bottom+1250,u?`新宅未落位 · ${u}`:`西邻东西向净距 ${wv(c)}　｜　外墙至后坡最小间距 ${wv(l)}`,`drawing-meta`,`start`),kv(m.right,m.bottom+2200,Cv(v(e.dimensions.site.houseBearingOffset),`front`),`drawing-meta`,`end`)].join(``);return Fv(vv.courtyard,`courtyard`,`北向上、东向右。地块四边形、前坪及落位结果与场地模型一致`,{...m,top:m.top-900,bottom:m.bottom+2300},N,650)}var Gv=(e,t,n)=>({x:e,y:t,depth:n}),Kv=({x:e,y:t,z:n})=>Gv(e,-n,-t),qv={front:({x:e,y:t,z:n})=>Gv(e,-t,n),rear:({x:e,y:t,z:n})=>Gv(-e,-t,-n),left:({x:e,y:t,z:n})=>Gv(-n,-t,e),right:({x:e,y:t,z:n})=>Gv(n,-t,-e)},Jv=[[0,4,5,1],[1,5,2],[2,5,4,3],[3,4,0]];function Yv(e,t,n){let{geometry:r}=e,i=r.getAttribute(`position`),a=n=>t(new G().fromBufferAttribute(i,n).applyMatrix4(e.matrixWorld));return e.name===`roof-surface`?Jv.map(e=>({vertices:e.map(a),cls:n})):r.type===`BoxGeometry`?r.groups.map(({start:e})=>({vertices:[e,e+1,e+4,e+2].map(e=>a(r.index.getX(e))),cls:n})):[]}function Xv([e,t,n]){let r=t.x-e.x,i=t.y-e.y,a=n.x-e.x,o=n.y-e.y,s=r*o-i*a;if(s<=.001)return null;let c=t.depth-e.depth,l=n.depth-e.depth,u=(c*o-l*i)/s,d=(r*l-a*c)/s;return t=>e.depth+u*(t.x-e.x)+d*(t.y-e.y)}function Zv(e,t){let n=[];for(let r=0;r<e.length;r++){let i=e[r],a=e[(r+1)%e.length],o=t(i),s=t(a);if(o>=0&&n.push(i),o>=0!=s>=0){let e=o/(o-s);n.push(Q(i.x+(a.x-i.x)*e,i.y+(a.y-i.y)*e))}}return n}function Qv(e,t){return e.left<t.right&&e.right>t.left&&e.top<t.bottom&&e.bottom>t.top}function $v(e,t,n,r){return t.left<n.box.left||t.right>n.box.right||t.top<n.box.top||t.bottom>n.box.bottom?!1:e.every(e=>e.depth-n.depth(e)>r&&n.vertices.every((t,r)=>{let i=n.vertices[(r+1)%n.vertices.length];return(i.x-t.x)*(e.y-t.y)-(i.y-t.y)*(e.x-t.x)>=-.001}))}function ey(e,t){let n=e.flatMap(e=>{let t=Xv(e.vertices),n=e.vertices.reduce((e,t)=>e+t.depth,0)/e.vertices.length;return t?[{...e,depth:t,mean:n,box:Av(e.vertices)}]:[]}).sort((e,t)=>t.mean-e.mean),r=[];return{body:n.map(({vertices:e,cls:i,box:a,depth:o},s)=>{let c=[];for(let t=n.length-1;t>=0;t--){let r=n[t];if(t===s||!Qv(a,r.box))continue;let i=t>s?-.3:.3;if($v(e,a,r,i))return``;if(t>s)continue;let l=Zv(r.vertices,e=>o(e)-r.depth(e)-i);l.length>2&&c.push(`<polygon points="${Ev(l)}" fill="#000"/>`)}if(!c.length)return Dv(e,i);let l=`${t}-face-${s}`,u=`x="${wv(a.left-100)}" y="${wv(a.top-100)}" width="${wv(a.right-a.left+200)}" height="${wv(a.bottom-a.top+200)}"`;return r.push(`<mask id="${l}" maskUnits="userSpaceOnUse" ${u}><rect ${u} fill="#fff"/>${c.join(``)}</mask>`),Dv(e,i,` mask="url(#${l})"`)}).join(``),defs:r.join(``)}}function ty(e){let t=[];return e.traverse(e=>{e instanceof Y&&t.push(e)}),t}var ny=e=>new Xi().setFromObject(e),ry=({min:e,max:t})=>[Q(e.x,-t.z),Q(t.x,-t.z),Q(t.x,-e.z),Q(e.x,-e.z)];function iy(e,t){let n=Rm(e);try{n.updateMatrixWorld(!0);let r=ty(n),i=r.filter(e=>e.name.startsWith(`roof-slab`)),a=r.filter(e=>e.name===`roof-surface`),o=r.filter(e=>e.name===`roof-ridge`),s=a.find(e=>e.parent?.name===`roof-crown`),c=a.find(e=>e.parent?.name===`roof-main`),l=r.filter(e=>e.parent?.name.startsWith(`roof-`)&&e.name===``),u=e.floors[2].walls.filter(e=>e.exterior).map(({a:e,b:t})=>Ov(Q(e.x,-e.z),Q(t.x,-t.z),`roof-wall-line`)).join(``),d=Av((t===`roof`?a.concat(o,l):i).flatMap(e=>ry(ny(e))).concat([Q(-e.width/2,-e.dimensions.depth),Q(e.width/2,0)])),f=e.floors[2].walls.filter(e=>e.id===`left-terrace`||e.id===`right-terrace`).map(({a:e,b:t})=>Dv([Q(e.x,-e.z),Q(t.x,-t.z),Q(t.x,0),Q(e.x,0)],`roof-terrace`)+kv((e.x+t.x)/2,-e.z/2,`独立露台`)).join(``),p=t===`slab`?{body:f+i.map(e=>{let t=ny(e);return Dv(ry(t),`roof-plaster`)+kv((t.min.x+t.max.x)/2,-(t.min.z+t.max.z)/2,`板顶 ${Mv(t.max.y)}`)}).join(``)+u,defs:``}:ey([...l.flatMap(e=>Yv(e,Kv,`elevation-fascia`)),...a.flatMap(e=>Yv(e,Kv,e===s?`crown-face`:`roof-face`)),...o.flatMap(e=>Yv(e,Kv,`roof-ridge`))],`roof`),[m,,,,,h]=tt(e.dimensions),g=t===`roof`?[d.left,d.right]:[m,h],_=d.bottom+1500,v=yv[t],y=ny(c),b=e=>ny(o.find(t=>t.parent===e.parent)).max.y,x=t===`slab`?`实线为顶板及露台，虚线为三层外墙投影。`:`坡面、脊线及官帽按当前三维模型投影。屋面排水与防水做法待设计。`,S=[t===`roof`?u:``,p.body,t===`roof`?[kv(c.position.x,-c.position.z-950,`主屋脊 ${Mv(b(c))}`),kv(s.position.x,-s.position.z+775,`官帽脊 ${Mv(b(s))}`),...a.filter(e=>e!==s&&e!==c).map(e=>kv(e.position.x,-e.position.z-420,`侧翼坡屋面`)),Nv(Q(y.min.x,-y.max.z),Q(y.min.x,-y.min.z),620)].join(``):``,Nv(Q(g[0],d.bottom),Q(g[1],d.bottom),760),Nv(Q(d.right,t===`roof`?d.top:-e.dimensions.depth),Q(d.right,t===`roof`?d.bottom:0),-920),kv(0,_,`正门方向 ↓`,`drawing-meta`)].join(``);return Fv(v,`roof-${t}`,x,{...d,right:d.right+950,bottom:_},S,360,p.defs)}finally{sy(n)}}var ay={14539987:`elevation-wall`,15789281:`elevation-trim`,11183772:`elevation-base`,13682356:`elevation-base`,5592656:`elevation-fascia`,4475984:`elevation-fascia`,2633776:`elevation-frame`,7442325:`elevation-glass`,8105909:`elevation-glass`,3748913:`elevation-door`,4737088:`elevation-door`};function oy(e,t){let n=Rm(e);try{n.updateMatrixWorld(!0);let r=qv[t],i=n.children.flatMap(t=>{if(!t.name.startsWith(`floor-`))return ty(t);let n=e.floors[Number(t.name.slice(6))],r=new Set(n.walls.filter(e=>e.exterior).map(e=>e.id));return t.children.filter(e=>e.name===`floor-slab`||r.has(e.name)).flatMap(ty)}).filter(e=>e.name!==`roof-tile-run`).flatMap(e=>{let t=e.material.color?.getHex(),n=e.name===`roof-surface`?`roof-face`:ay[t]??`elevation-metal`;return Yv(e,r,n)}),a=new Xi().setFromObject(n),o=Av(i.flatMap(e=>e.vertices)),s=ey(i,`elevation-${t}`),c=[{name:`室外模型基准`,y:0},...e.floors.map((e,t)=>({name:`${Te[t]}楼面`,y:e.base})),{name:`三层层高线`,y:e.floors[2].base+e.floors[2].height},{name:`全屋最高点`,y:a.max.y}],l=o.right+1050+250,u=c.filter(({y:e,name:t})=>e!==0||t===`室外模型基准`).map(({name:t,y:n})=>{let r=t===`室外模型基准`&&e.floors[0].base>0?200:-n;return Ov(Q(o.right+210,-n),Q(l,-n),`level-line`)+kv(l+135,r,`${Mv(n)}  ${t}`,`drawing-meta`,`start`)}).join(``),d=t===`front`||t===`rear`,f=(d?tt(e.dimensions):[0,e.dimensions.depth]).map(e=>r(new G(d?e:0,0,d?0:e)).x).sort((e,t)=>e-t),p=f.slice(1).map((e,t)=>Nv(Q(f[t],0),Q(e,0),750)).join(``),m=c.slice(1).map(({y:e},t)=>{let n=c[t].y;return e-n<400?``:Nv(Q(o.left-650,-e),Q(o.left-650,-n),0,String(Math.round(e)-Math.round(n)))}).join(``),h=Q(f[0],0),g=Q(f.at(-1),0),_=d?Nv(h,g,1500):``,y=s.body+Ov(Q(o.left-400,0),Q(o.right+420,0),`ground-line`)+p+_+m+u+kv(.5*(o.left+o.right),2020,Cv(v(e.dimensions.site.houseBearingOffset),t),`drawing-meta`);return{svg:Fv(bv[t],`elevation-${t}`,`沿建筑轴线进行正投影。楼层与外部门窗同源，瓦垄及细小装饰简化`,{...o,left:o.left-1150,right:o.right+5050,bottom:Math.max(o.bottom,2070)},y,365,s.defs),levels:c}}finally{sy(n)}}function sy(e){for(let t of ty(e))t.geometry.dispose()}function cy(e,t,n=`roof`,r=`front`){let i=t===`roof`?yv[n]:t===`elevation`?bv[r]:vv.courtyard;return{svg:t===`roof`?iy(e,n):t===`elevation`?oy(e,r).svg:Wv(e,!1),filename:`双户联建别墅-${i}.svg`}}function ly(e,t,n,r){return`<div class="duplex-drawing-tabs" role="group" aria-label="${r}">
    ${Object.keys(e).map(r=>`<button type="button" class="secondary-button" ${n}="${r}" aria-pressed="${t===r}">${e[r]}</button>`).join(``)}
  </div>`}function uy(e,t,n=`roof`,r=`front`){let i=t===`roof`?ly(yv,n,`data-roof-drawing-view`,`选择屋顶图纸`):t===`elevation`?ly(bv,r,`data-elevation-view`,`选择立面方向`):``,a=t===`elevation`?oy(e,r):null,o=a?.svg??(t===`courtyard`?Wv(e,!0):iy(e,n)),s=a?`<table class="duplex-drawing-levels">
    <caption>高度明细 · mm</caption>
    <thead><tr><th scope="col">控制位置</th><th scope="col">相对标高</th><th scope="col">与上行高差</th></tr></thead>
    <tbody>${a.levels.map(({name:e,y:t},n)=>`<tr><th scope="row">${e}</th><td>${Mv(t)}</td>
      <td>${n===0?`—`:Math.round(t)-Math.round(a.levels[n-1].y)}</td></tr>`).join(``)}</tbody>
  </table>`:``,c=t===`courtyard`?`北向上、东向右。前坪进深量至临路铺地边。拖动尺寸线可避让遮挡，位置保存在本浏览器。`:t===`roof`?`屋面及顶板按当前方案投影，正门朝图面下方。虚线为三层外墙。`:`沿建筑轴线正投影。标高以模型室外基准起算，瓦垄及细小装饰简化。`;return`<section class="duplex-drawing-sheet"><header class="duplex-drawing-head">
    <h3>${vv[t]}</h3>${i}
    <button type="button" class="secondary-button" data-download-special-drawing="${t}">下载 SVG</button>
  </header><div class="duplex-drawing-paper">${o}</div>${s}<p class="duplex-drawing-note">${c}</p></section>`}var dy=(e,t,n)=>Math.max(t,Math.min(n,e)),fy=e=>({x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2});function py(e,t,n){let r=Math.round(e.x-t/2),i=Math.round(e.z-n/2);return{x0:r,x1:r+t,z0:i,z1:i+n}}function my(e,t){let n=rt({x:e.rect.x0,z:e.rect.z0},t),r=rt({x:e.rect.x1,z:e.rect.z1},t);return{...e,rect:{x0:n.x,x1:r.x,z0:n.z,z1:r.z},...e.outline?{outline:e.outline.map(e=>rt(e,t))}:{}}}function hy(e){let t=at(e.a,e.b);return e.openings.map(({at:e,...n})=>({...n,fraction:e/t}))}function gy(e,t,n=500){let r;for(let i of e){if(i.role===`virtual`||i.id===`party`)continue;let e=i.b.x-i.a.x,a=i.b.z-i.a.z,o=at(i.a,i.b),s=dy(((t.x-i.a.x)*e+(t.z-i.a.z)*a)/o,0,o),c=at(t,ot(i,s));c<=n&&(!r||c<r.distance)&&(r={wall:i,at:s,distance:c})}return r}function _y(e,t,n){if(!n)return{x:Math.round(e.x),z:Math.round(e.z)};let r=e=>Math.round(e/50)*50,i=[e.x,...t.flatMap(e=>[e.a.x,e.b.x])],a=[e.z,...t.flatMap(e=>[e.a.z,e.b.z])];function o(e,t){let n=t.slice(1).reduce((t,n)=>Math.abs(n-e)<Math.abs(t-e)?n:t,e+240);return Math.abs(n-e)<240?n:r(e)}return{x:o(e.x,i),z:o(e.z,a)}}function vy(e,t){let n=Math.min(e.x1-e.x0,t.x1-t.x0),r=Math.min(e.z1-e.z0,t.z1-t.z0),i=dy(e.x0,t.x0,t.x1-n),a=dy(e.z0,t.z0,t.z1-r);return{x0:i,x1:i+n,z0:a,z1:a+r}}function yy(e,t){let n=e.walls.filter(e=>dt(t,{x0:Math.min(e.a.x,e.b.x)-1,x1:Math.max(e.a.x,e.b.x)+1,z0:Math.min(e.a.z,e.b.z)-1,z1:Math.max(e.a.z,e.b.z)+1})),r=[...e.stairs,...e.stairVoids],i=[...n.filter(e=>ut(e)).map(e=>{let t=ut(e)/2;return{x0:Math.min(e.a.x,e.b.x)-t,x1:Math.max(e.a.x,e.b.x)+t,z0:Math.min(e.a.z,e.b.z)-t,z1:Math.max(e.a.z,e.b.z)+t}}),...r.map(e=>e.rect)],a=(e,t,r)=>[...new Set([t,r,...n.filter(e=>!ut(e)).flatMap(t=>[t.a[e],t.b[e]]),...i.flatMap(t=>e===`x`?[t.x0,t.x1]:[t.z0,t.z1])].filter(e=>e>=t&&e<=r))].sort((e,t)=>e-t),o=a(`x`,t.x0,t.x1),s=a(`z`,t.z0,t.z1),c=o.length-1,l=s.length-1,u=new Set;for(let e=0;e<c;e++)for(let t=0;t<l;t++){let n={x0:o[e],x1:o[e+1],z0:s[t],z1:s[t+1]};i.some(e=>dt(n,e))||u.add(e*l+t)}let d=new Map,f=new Map;for(let e of n.filter(e=>e.role===`virtual`)){let t=e.a.x===e.b.x,n=t?d:f,r=t?e.a.x:e.a.z,[i,a]=t?[e.a.z,e.b.z]:[e.a.x,e.b.x];n.set(r,[...n.get(r)??[],[Math.min(i,a),Math.max(i,a)]])}let p=[];for(let e of u){let t=[e],n=new Map;u.delete(e);let r=0;for(let e=0;e<t.length;e++){let i=t[e],a=Math.floor(i/l),p=i%l,m={x:o[a],z:s[p]},h={x:o[a+1],z:s[p]},g={x:o[a+1],z:s[p+1]},_={x:o[a],z:s[p+1]};r+=(h.x-m.x)*(_.z-m.z);for(let[e,r,o,s]of[[m,h,i-1,p>0],[h,g,i+l,a+1<c],[g,_,i+1,p+1<l],[_,m,i-l,a>0]]){let i=e.x===r.x,a=i?e.z:e.x,c=i?r.z:r.x;s&&!(i?d:f).get(i?e.x:e.z)?.some(([e,t])=>Math.min(a,c)>=e&&Math.max(a,c)<=t)&&u.delete(o)&&t.push(o);let l=`${e.x},${e.z}:${r.x},${r.z}`,p=`${r.x},${r.z}:${e.x},${e.z}`;n.delete(p)||n.set(l,[e,r])}}if(r<1e6||!n.size)continue;let i=new Map([...n.values()].map(([e,t])=>[`${e.x},${e.z}`,t])),a=[...n.values()].map(([e])=>e).sort((e,t)=>e.x-t.x||e.z-t.z)[0],m=[a],h=i.get(`${a.x},${a.z}`);for(;h&&h!==a&&(h.x!==a.x||h.z!==a.z)&&m.length<=n.size;)m.push(h),h=i.get(`${h.x},${h.z}`);if(m.length<4||!h)continue;let g=m.filter((e,t)=>{let n=m[(t+m.length-1)%m.length],r=m[(t+1)%m.length];return(e.x!==n.x||e.x!==r.x)&&(e.z!==n.z||e.z!==r.z)});if(g.length<4||g.length>240)continue;let _=g.map(e=>e.x),v=g.map(e=>e.z);p.push({rect:{x0:Math.min(..._),x1:Math.max(..._),z0:Math.min(...v),z1:Math.max(...v)},outline:g})}return p}var by=[[`living`,`客厅`],[`bedroom`,`卧室`],[`elder`,`老人房`],[`study`,`书房`],[`dining`,`餐厅`],[`kitchen`,`厨房`],[`bath`,`卫生间`],[`entry`,`门厅`],[`hall`,`堂屋`],[`hallway`,`过道`],[`storage`,`储藏间`],[`balcony`,`阳台`],[`terrace`,`露台`],[`void`,`客厅挑空`],[`stair`,`双跑楼梯`],[`stair-triple`,`三跑楼梯`]];function xy(e,t,n){if(!n)return;let[r,i]=n.split(`:`),a=e.floors[t];if(r===`opening`)for(let e of a.walls){let t=e.openings.find(e=>e.id===i);if(t)return{type:r,item:t,wall:e}}if(r===`wall`){let e=a.walls.find(e=>e.id===i);if(e)return{type:r,item:e}}if(r===`room`){let e=a.rooms.find(e=>e.id===i);if(e)return{type:r,item:e}}if(r===`furniture`){let e=a.furniture.find(e=>e.id===i);if(e)return{type:r,item:e}}if(r===`stair`){let n=(a.stairs.length?a.stairs:e.floors[t-1]?.stairs)?.find(e=>e.unit===i);if(n)return{type:r,item:n}}}function Sy(e){return e.type===`furniture`?ue(e.item):e.type===`wall`?e.item.exterior?`外墙`:e.item.id===`party`?`分户墙`:e.item.role===`virtual`?`虚拟墙`:e.item.role===`bearing`?`承重墙`:`隔墙`:e.type===`stair`?`${e.item.unit===`left`?`左户`:`右户`}${e.item.model===`triple`?`三跑`:`双跑`}楼梯`:e.item.label}var Cy=e=>e+`-`+crypto.randomUUID(),wy=e=>Math.round(e),Ty=class{draft;edits;floor;dimensions;envelope;villa;level;scope;constructor(e,t,n,r){this.villa=t,this.level=n,this.scope=r,this.draft=structuredClone(e),this.edits=this.draft.floors[n],this.floor=t.floors[n],this.dimensions=t.dimensions;let[i,a]=xm(t,n,r);this.envelope={x0:i,x1:a,z0:0,z1:this.dimensions.depth}}wallOpenings(e,t){this.edits.openings=(this.edits.openings??[]).filter(t=>t.wallId!==e.id),this.edits.openings.push({wallId:e.id,items:t})}writeWall(e,t){let n=this.edits.partitions.findIndex((t,n)=>(t.id??`added-${n}`)===e.id),r={...t,id:e.id,a:rt(t.a,this.dimensions),b:rt(t.b,this.dimensions)};n>=0?this.edits.partitions[n]=r:(this.edits.removedWalls.push(e.id),this.edits.partitions.push(r),e.openings.length&&this.wallOpenings(e,hy(e)))}addWall(e,t,n,r){let i=Cy(`wall`),a=_y(e,this.floor.walls,r),o=_y(t,this.floor.walls,r);return Math.abs(o.x-a.x)>=Math.abs(o.z-a.z)?o.z=a.z:o.x=a.x,this.edits.partitions.push({id:i,a:rt(a,this.dimensions),b:rt(o,this.dimensions),role:n}),`wall:${i}`}addOpening(e,t){let n=gy(this.floor.walls,e);if(!n)throw Error(`请把门窗放到墙线上。`);let{wall:r,at:i}=n,a=at(r.a,r.b),o=R(t,0),s=o.width,c=t===`window`?850:0,l=dy(i,s/2+80,a-s/2-80),u=Cy(`opening`);return this.wallOpenings(r,[...hy(r),{id:u,fraction:l/a,kind:t,width:s,bottom:c,height:t===`window`?1500:2200,label:_e[t],hinge:o.hinge,side:o.side}]),`opening:${u}`}addRoom(e,t,n){if(t===`stair`||t===`stair-triple`){let n=this.floor.stairs.length?this.floor.stairs:this.villa.floors[this.level-1].stairs,r=this.scope===`all`?e.x<0?`left`:`right`:this.scope,i=n.find(e=>e.unit===r);if(!i)throw Error(`请在对应户的楼梯井内放置楼梯模型。`);return this.stair(i,{model:t===`stair-triple`?`triple`:`double`}),`stair:${r}`}let r=this.scope===`all`&&this.level===0&&Math.abs(e.x)<this.dimensions.bays[2]/2?`shared`:this.scope===`all`?e.x<0?`left`:`right`:this.scope,i=Cy(`room`),a={id:i,kind:t,unit:r,label:by.find(([e])=>e===t)?.[1]??`房间`,rect:vy(n?{x0:Math.min(e.x,n.x),x1:Math.max(e.x,n.x),z0:Math.min(e.z,n.z),z1:Math.max(e.z,n.z)}:py(e,2200,2e3),this.envelope),bedroom:t===`bedroom`||t===`elder`,terrace:t===`terrace`};return this.edits.rooms=[...this.storedRooms(),my(a,this.dimensions)],`room:${i}`}autoRooms(e){let[t,n]=xm(this.villa,this.level,e),r={x0:t,x1:n,z0:0,z1:this.dimensions.depth},i=this.floor.rooms.filter(t=>t.unit===e&&!t.terrace&&t.kind!==`void`),a=yy(this.floor,r);if(!a.length)throw Error(`没有找到可生成的房间，请先绘制闭合墙线。`);let o=a.map((t,n)=>{let r=i.find(e=>dt(e.rect,t.rect)&&Math.abs(fy(e.rect).x-fy(t.rect).x)<1200&&Math.abs(fy(e.rect).z-fy(t.rect).z)<1400);return{...r,...t,id:Cy(`room`),unit:e,label:r?.label??`房间 ${n+1}`}});this.edits.rooms=[...this.floor.rooms.filter(t=>t.unit!==e||t.terrace||t.kind===`void`),...o].map(e=>my(e,this.dimensions))}storedRooms(){return this.edits.rooms??this.floor.rooms.map(e=>my(e,this.dimensions))}addFurniture(e,t,n){let r={...de(t,e.x,e.z),id:Cy(`furniture`)};return this.writeFurniture(r,n),`furniture:${r.id}`}writeFurniture(e,t=!1){let n=e.rotation??0,r=Math.abs(Math.cos(n)),i=Math.abs(Math.sin(n)),a=wy(r*e.w+i*e.d),o=wy(i*e.w+r*e.d),s=(t,n,r)=>{let i=this.floor.walls.filter(e=>e.a.x===e.b.x===r&&ut(e)),a=r?e.z:e.x;return i.filter(e=>r?a>=Math.min(e.a.z,e.b.z)&&a<=Math.max(e.a.z,e.b.z):a>=Math.min(e.a.x,e.b.x)&&a<=Math.max(e.a.x,e.b.x)).map(e=>{let i=r?e.a.x:e.a.z;return i+Math.sign(t-i||1)*(ut(e)/2+n+10)}).filter(e=>Math.abs(e-t)<240).sort((e,n)=>Math.abs(e-t)-Math.abs(n-t))[0]??Math.round(t/50)*50},c=t?{x:s(e.x,a/2,!0),z:s(e.z,o/2,!1)}:e,l={...this.envelope,x0:this.envelope.x0+130,x1:this.envelope.x1-130,z0:130,z1:this.envelope.z1-130},u=fy(vy(py(c,a,o),l)),d={...e,...rt(u,this.dimensions)};this.edits.furniture=[...(this.edits.furniture??[]).filter(t=>t.id!==e.id),d]}update(e,t){let n=(e,n)=>t[e]===void 0||t[e]===``?n:wy(Number(t[e]));if(e.type===`opening`){let{item:r,wall:i}=e,a=at(i.a,i.b),o={...r,width:n(`width`,r.width),height:n(`height`,r.height),bottom:n(`bottom`,r.bottom),label:t.label?.trim()||r.label,hinge:t.hinge||r.hinge,side:t.side||r.side,fraction:n(`at`,r.at)/a};this.wallOpenings(i,hy(i).map(e=>e.id===r.id?o:e))}else if(e.type===`wall`&&e.item.editable){let r=e.item,i=at(r.a,r.b),a=n(`length`,i),o={x:n(`x`,r.a.x),z:n(`z`,r.a.z)},s={x:wy(o.x+(r.b.x-r.a.x)*a/i),z:wy(o.z+(r.b.z-r.a.z)*a/i)},c=t.role??r.role??`partition`;if(c===`virtual`&&r.openings.length)throw Error(`请先移除墙上的门窗。`);this.writeWall(r,{a:o,b:s,role:c,thickness:n(`thickness`,ut(r)||120)})}else if(e.type===`furniture`){let r=e.item;this.writeFurniture({...r,label:t.label?.trim()||r.label,x:n(`x`,r.x),z:n(`z`,r.z),w:n(`width`,r.w),d:n(`depth`,r.d),mountHeight:n(`mount`,r.mountHeight??0),rotation:t.angle===void 0?r.rotation:fe(Number(t.angle)*Math.PI/180),showerShape:t.showerShape||r.showerShape,showerDoorSide:t.showerDoorSide||r.showerDoorSide,showerOpening:t.showerOpening===void 0?r.showerOpening:n(`showerOpening`,700)})}else if(e.type===`room`){let r=e.item,i=r.rect,a=[`x`,`z`,`width`,`depth`].some(e=>e in t),o=a?py({x:n(`x`,fy(i).x),z:n(`z`,fy(i).z)},n(`width`,i.x1-i.x0),n(`depth`,i.z1-i.z0)):i,s=t.roomKind||r.kind;this.writeRoom({...r,rect:o,...a?{outline:void 0}:{},label:t.label?.trim()||r.label,kind:s,bedroom:s?s===`bedroom`||s===`elder`:r.bedroom,railing:t.railing||r.railing})}else e.type===`stair`&&this.stair(e.item,{model:t.model===`triple`?`triple`:t.model===`double`?`double`:e.item.model,railing:t.railing||e.item.railing})}writeRoom(e){this.edits.rooms=this.storedRooms().map(t=>t.id===e.id?my(e,this.dimensions):t)}stair(e,t){let n=this.level===2?1:this.level,r=this.draft.floors[n];r.stairs={...r.stairs,[e.unit]:t}}remove(e){let t=e.item;if(e.type===`furniture`&&(this.edits.furniture=this.edits.furniture?.filter(t=>t.id!==e.item.id)),e.type===`room`&&e.item.id!==`shared-hall`&&!e.item.terrace&&(this.edits.rooms=this.storedRooms().filter(t=>t.id!==e.item.id)),e.type===`opening`&&![`hall-door`,`stair-door`].includes(e.item.kind)){let t=this.edits.openings?.find(t=>t.wallId===e.wall.id)?.items??hy(e.wall);this.wallOpenings(e.wall,t.filter(t=>t.id!==e.item.id))}if(e.type===`wall`&&e.item.editable&&`id`in t){let e=this.edits.partitions.findIndex((e,n)=>(e.id??`added-${n}`)===t.id);e>=0?(this.edits.partitions=this.edits.partitions.map((e,t)=>({...e,id:e.id??`added-${t}`})),this.edits.partitions.splice(e,1)):this.edits.removedWalls.push(t.id),this.edits.openings=this.edits.openings?.filter(e=>e.wallId!==t.id)}}duplicate(e){if(e.type===`wall`&&e.item.editable){let t=e.item,n=Cy(`wall`),r=t.a.x===t.b.x?450:0,i=r?0:450,a=e=>rt({x:e.x+r,z:e.z+i},this.dimensions);return this.edits.partitions.push({id:n,a:a(t.a),b:a(t.b),role:t.role,thickness:t.thickness}),t.openings.length&&this.wallOpenings({...t,id:n},hy(t).map(e=>({...e,id:Cy(`opening`)}))),`wall:${n}`}if(e.type===`opening`&&![`hall-door`,`stair-door`].includes(e.item.kind)){let{item:t,wall:n}=e,r=at(n.a,n.b),i=t.at+t.width+180,a=t.at-t.width-180,o=i+t.width/2+80<=r?i:a,s=Cy(`opening`);return this.wallOpenings(n,[...hy(n),{...t,id:s,fraction:o/r}]),`opening:${s}`}if(e.type!==`furniture`&&e.type!==`room`)return null;let t=Cy(e.type);if(e.type===`furniture`)this.writeFurniture({...e.item,id:t,x:e.item.x+600,z:e.item.z+600});else{let n=e.item,r=fy(n.rect),i=vy(py({x:r.x+600,z:r.z+600},n.rect.x1-n.rect.x0,n.rect.z1-n.rect.z0),this.envelope);this.edits.rooms=[...this.storedRooms(),my({...n,id:t,rect:i,outline:void 0,label:n.label+` 副本`},this.dimensions)]}return`${e.type}:${t}`}roomNote(e){this.edits.notes=[...this.edits.notes??[],{id:Cy(`note`),text:e}]}alignWall(e,t){if(!e.editable)return;let n=e.a.x===e.b.x,r=n?`x`:`z`,i=n?`z`:`x`,a=this.floor.walls.filter(t=>t.id!==e.id&&t.a[r]===t.b[r]&&ut(t)).sort((t,n)=>Math.abs(t.a[r]-e.a[r])-Math.abs(n.a[r]-e.a[r])).find(t=>Math.abs(t.a[r]-e.a[r])<1600&&(Math.max(t.a[i],t.b[i])<=Math.min(e.a[i],e.b[i])+260||Math.min(t.a[i],t.b[i])>=Math.max(e.a[i],e.b[i])-260));if(!a)throw Error(`附近没有可对齐的同向墙端。`);let o=(ut(a)-ut(e))/2,s=a.a[r]+(t===`near`?-o:t===`far`?o:0);this.writeWall(e,{...e,a:{...e.a,[r]:s},b:{...e.b,[r]:s}})}move(e,t,n,r=``,i){let a=e=>({x:wy(e.x+t.x),z:wy(e.z+t.z)});if(e.type===`furniture`){let t=e.item;if(r===`rotate`&&i){let e=Math.atan2(i.x-t.x,i.z-t.z);this.writeFurniture({...t,rotation:n?Math.round(e/(Math.PI/12))*Math.PI/12:e})}else if(r.startsWith(`corner:`)&&i){let e=t.rotation??0,n=i.x-t.x,r=i.z-t.z;this.writeFurniture({...t,w:Math.max(120,2*wy(Math.abs(n*Math.cos(e)-r*Math.sin(e)))),d:Math.max(120,2*wy(Math.abs(n*Math.sin(e)+r*Math.cos(e))))})}else this.writeFurniture({...t,...a(t)},n)}if(e.type===`opening`){let{item:n,wall:i}=e,a=at(i.a,i.b),o=(t.x*(i.b.x-i.a.x)+t.z*(i.b.z-i.a.z))/a,s=n.at-n.width/2,c=n.at+n.width/2,l=r===`end`?s:s+o,u=r===`start`?c:c+o,d=wy(u-l),f=dy((l+u)/2,d/2+80,a-d/2-80);this.wallOpenings(i,hy(i).map(e=>e.id===n.id?{...e,width:d,fraction:f/a}:e))}if(e.type===`wall`&&e.item.editable){let t=e.item,i=this.floor.walls.filter(e=>e.id!==t.id),o=r===`b`?t.a:_y(a(t.a),i,n),s=r===`a`?t.b:_y(a(t.b),i,n);t.a.x===t.b.x?r===`a`?o={...o,x:s.x}:s={...s,x:o.x}:r===`a`?o={...o,z:s.z}:s={...s,z:o.z},this.writeWall(t,{a:o,b:s,role:t.role,thickness:t.thickness})}if(e.type===`room`&&!e.item.terrace&&e.item.id!==`shared-hall`){let n=e.item,i=n.rect,a=vy(r===`room-resize`?{...i,x1:i.x1+t.x,z1:i.z1+t.z}:{x0:i.x0+t.x,x1:i.x1+t.x,z0:i.z0+t.z,z1:i.z1+t.z},this.envelope),o={x:a.x0-i.x0,z:a.z0-i.z0};this.writeRoom({...n,rect:a,outline:n.outline?.map(e=>({x:e.x+o.x,z:e.z+o.z}))})}}},Ey=(e,t,n,r,i)=>`<label class="select-label">${t}<input name="${e}" ${typeof n==`number`?`type="number" step="1" ${r===void 0?``:`min="${r}"`} ${i===void 0?``:`max="${i}"`}`:`type="text" maxlength="80"`} value="${h(typeof n==`number`?m(n):n)}"/></label>`,Dy=(e,t,n,r)=>`<label class="select-label">${t}<select name="${e}">${r.map(([e,t])=>`<option value="${h(e)}"${n===e?` selected`:``}>${h(t)}</option>`).join(``)}</select></label>`;function Oy(e){return e.type===`wall`?!!e.item.editable:e.type===`room`?e.item.id!==`shared-hall`&&!e.item.terrace:e.type===`opening`?![`hall-door`,`stair-door`].includes(e.item.kind):e.type===`furniture`}function ky(e,t){let n,r=!t;switch(e.type){case`wall`:{let t=e.item;r||=!t.editable,n=Ey(`length`,`长度`,at(t.a,t.b),150)+Ey(`thickness`,`墙厚`,ut(t),0,600)+Ey(`x`,`起点 X`,t.a.x)+Ey(`z`,`起点 Z`,t.a.z)+Dy(`role`,`墙型`,t.role??(t.exterior?`bearing`:`partition`),[[`partition`,`隔墙`],[`bearing`,`承重墙`],[`virtual`,`虚拟墙`]]),t.editable&&(n+=`<div class="layout-rotate-row"><button type="button" data-wall-align="near">对齐一侧</button>
        <button type="button" data-wall-align="center">中心线</button><button type="button" data-wall-align="far">对齐另一侧</button></div>`);break}case`opening`:{let t=e.item;n=Ey(`label`,`名称`,t.label)+Ey(`at`,`距墙起点`,t.at,0)+Ey(`width`,`洞口宽`,t.width,200,6800)+Ey(`height`,`洞口高`,t.height,150,4200)+Ey(`bottom`,`窗台／门槛`,t.bottom,0,3400),[`window`,`passage`,`slidingDoor`,`terrace-door`].includes(t.kind)||(n+=Dy(`hinge`,`铰链端`,t.hinge??`start`,[[`start`,`墙起点侧`],[`end`,`墙终点侧`]])+Dy(`side`,`开启侧`,t.side??`out`,[[`out`,`沿墙线左侧`],[`in`,`沿墙线右侧`]])),n+=`<button class="secondary-button" type="button" data-center="opening">洞口居中</button>`;break}case`room`:{let t=e.item,i=t.rect,a=fy(i);r||=t.id===`shared-hall`||!!t.terrace,n=Ey(`label`,`房间名`,t.label),t.kind===`void`?n+=Dy(`railing`,`栏杆造型`,B(t.railing,`living`),Object.entries(xe)):n+=Dy(`roomKind`,`用途`,t.kind??``,[[``,`沿用当前用途`],...by.filter(([e])=>![`stair`,`stair-triple`,`void`,`terrace`].includes(e))]),t.outline||(n+=Ey(`x`,`中心 X`,a.x)+Ey(`z`,`中心 Z`,a.z)+Ey(`width`,`房间宽`,i.x1-i.x0,100)+Ey(`depth`,`房间深`,i.z1-i.z0,100));break}case`stair`:{let t=e.item;n=Dy(`model`,`梯段`,t.model,[[`double`,`双跑折返`],[`triple`,`U 形三跑`]])+Dy(`railing`,`栏杆造型`,B(t.railing,`stair`),Object.entries(xe))+`<p class="designer-note">${t.steps} 级 · 层高 ${t.rise} · 梯井 ${t.rect.x1-t.rect.x0} × ${t.rect.z1-t.rect.z0}</p>`;break}case`furniture`:{let t=e.item;n=Ey(`label`,`名称`,t.label??Sy(e))+Ey(`x`,`中心 X`,t.x)+Ey(`z`,`中心 Z`,t.z)+Ey(`width`,`宽`,t.w,80,1e4)+Ey(`depth`,`深`,t.d,60,1e4)+Ey(`angle`,`转角 °`,pe(t.rotation??0))+Ey(`mount`,`离地`,t.mountHeight??(t.kind===`fp-hunan-shrine`?1400:0),0,4e3),_p(t)&&(n+=Dy(`showerShape`,`淋浴房造型`,t.showerShape??`inline`,Object.entries(gp))+Dy(`showerDoorSide`,`开门面`,t.showerDoorSide??`front`,[[`front`,`正面`],[`left`,`左侧`],[`right`,`右侧`]])+Ey(`showerOpening`,`门洞宽`,t.showerOpening??700,100,2e3)),n+=`<button class="secondary-button" type="button" data-center="furniture">在房间居中</button>`;break}}return`<form id="duplex-object-form"><fieldset${r?` disabled`:``}><legend>${h(Sy(e))}</legend>${n}</fieldset></form>`}function Ay(e,t,n){return(t===`all`?[`left`,`shared`,`right`]:[t]).map(t=>{let r=e.rooms.filter(e=>e.unit===t&&e.kind!==`void`);return r.length?`<div class="designer-room-group">${t===`shared`?`共用部分`:De[t]}</div>${r.map(e=>`<button type="button" class="designer-room-row${n===`room:${e.id}`?` active`:``}" data-designer-room="${e.id}">
        <i class="duplex-room-chip ${e.unit}"></i><span>${h(e.label)}</span><b>${Qg(e).toFixed(2)}</b></button>`).join(``)}`:``}).join(``)||`<p class="designer-note">暂无房间，可绘制或自动成房。</p>`}var $=e=>document.getElementById(e);$(`app`).innerHTML=h_()+ov+`<dialog id="room-notes-dialog" class="layout-version-dialog" aria-labelledby="room-notes-title">
  <form id="room-notes-form">
    <h2 id="room-notes-title">房间深化意见</h2>
    <ul id="room-notes-list"></ul>
    <label class="select-label">新增本层意见<textarea id="room-note-text" maxlength="1000" rows="4" required></textarea></label>
    <div class="layout-version-dialog-actions"><button type="button" class="secondary-button" id="room-notes-close">关闭</button>
      <button type="submit" class="secondary-button">添加到户型草稿</button></div>
  </form>
</dialog>`;var jy=`model`,My=`proposed`,Ny=`all`,Py=0,Fy=`2d`,Iy=!1,Ly=`select`,Ry=`furniture`,zy=`partition`,By=``,Vy=`全部`,Hy=!0,Uy=null,Wy=`roof`,Gy=`front`,Ky=1,qy=!0,Jy=!1,Yy=!1,Xy=`orbit`,Zy={dims:!0,labels:!0,furniture:!0,hideRoundTables:!1,grid:!0,wallWidths:!1,chairClearance:!0,useClearance:!1},Qy=null,$y=new Set,eb,tb=null,nb=we,rb=Me(),ib=lt(nb,rb),ab=[],ob=[],sb,cb,lb=0,ub=0,db=$(`plan-drawing`);Uv(db);var fb=()=>jy===`floor`&&Fy===`2d`,pb=new r(db,{active:()=>fb()&&!Uy,selecting:()=>!Iy||Ly===`select`,clearSelection:()=>vb(null),viewChanged:e=>{$(`plan-zoom-reset`).textContent=`${e}%`;let t=db.querySelector(`svg`),n=t&&t.viewBox.baseVal.width/(t.clientWidth||1);if(!n)return;let r=n*75,i=[100,250,500,1e3,2e3,5e3,1e4].find(e=>e>=r)??2e4;$(`editor-scale-value`).textContent=`${i} mm`,$(`editor-scale-line`).style.width=`${i/n}px`}});function mb(e,t){for(let n of document.querySelectorAll(`[data-${e}]`)){let r=n.getAttribute(`data-${e}`)===t;n.classList.toggle(`active`,r),n.setAttribute(`aria-pressed`,String(r))}}function hb(){if(Uy)i(db,uy(ib,Uy,Wy,Gy)),ex();else{let e={...Zy,selected:Qy,multiSelection:$y,start:tb,editing:Iy};i(db,n_(ib,Py,Ny,e));let t=db.querySelector(`svg`);t&&pb.sync(t,[`all`,`left`,`right`].indexOf(Ny)*Te.length+Py)}gb()}function gb(){let e=Uy?void 0:xy(ib,Py,Qy),t=$(`layout-inspector`);if(t.hidden=!e,$(`designer-inspector-empty`).hidden=!!e,e){let n=ky(e,Iy);t.dataset.rendered!==n&&(t.innerHTML=n,t.dataset.rendered=n)}let n=$(`editor-selection-bar`);if(n.hidden=!e||!Iy,e){$(`editor-selection-title`).textContent=$y.size>1?`已选 ${$y.size} 项`:Sy(e),n.querySelector(`[data-editor-action="delete"]`).hidden=!Oy(e),n.querySelector(`[data-editor-action="duplicate"]`).hidden=e.type===`stair`||!Oy(e);for(let t of n.querySelectorAll(`[data-editor-action^="rotate"]`))t.hidden=e.type!==`furniture`}let r=ib.floors[Py],i=r.rooms.filter(e=>Ny===`all`||e.unit===Ny);$(`designer-room-list`).innerHTML=Ay(r,Ny,Qy),$(`designer-plan-stats`).innerHTML=`<div><small>本层家具</small><b>${r.furniture.length}</b></div>
    <div><small>卧室</small><b>${i.filter(e=>e.bedroom).length}</b></div>`,$(`designer-building-area`).textContent=`层高 ${r.height} mm · 首层主体投影 ${p(ib.width,nb.depth).toFixed(1)} ㎡`,$(`layout-undo`).toggleAttribute(`disabled`,!Iy||ab.length===0),$(`layout-redo`).toggleAttribute(`disabled`,!Iy||ob.length===0),$(`layout-save`).toggleAttribute(`disabled`,!Iy||Vb.busy)}function _b(){let e=Ry,t={wall:`墙体库`,room:`房间库`,door:`门窗库`,furniture:`家具库`}[e];$(`layout-palette-label`).textContent=t,$(`designer-library-filters`).hidden=e!==`furniture`;let n=(e===`wall`?[[`partition`,`隔墙`],[`bearing`,`承重墙`],[`virtual`,`虚拟墙`]]:e===`room`?by:e===`door`?ge.map(e=>[e,_e[e]]):F.filter(e=>Vy===`全部`||e.category===Vy).map(e=>[e.id,e.name])).filter(([,e])=>!By||e.toLowerCase().includes(By)).map(([t,n])=>({value:t,text:n,active:Ly===e&&zy===t}));$(`layout-palette-chips`).innerHTML=o_(e,n),$(`designer-library-count`).textContent=String(n.length),$(`designer-library-empty`).hidden=n.length!==0,$(`layout-palette-hint`).textContent=e===`wall`?`点两端绘制，或从素材库拖入`:e===`door`?`点击墙线或拖入门窗`:`选择模型后点击画布或拖入放置`,mb(`edit-tool`,Ly);for(let e of document.querySelectorAll(`[data-edit-tool][aria-expanded]`))e.setAttribute(`aria-expanded`,String(e.dataset.editTool===Ly))}async function vb(e,t=!1){t&&e||$y.clear(),e&&t&&(Qy&&$y.add(Qy),$y.has(e)&&e!==Qy?$y.delete(e):$y.add(e)),Qy=e,Fy===`3d`?(gb(),(await cb)?.setSelection(Qy)):fb()&&!Uy&&hb()}async function yb(e,t,n){let r=$(t),i=n?null:document.getElementById(`compass-arrow`);try{return await d(r,r.querySelector(`[data-loading-text]`).textContent,()=>new X_($(e),n,i?e=>i.setAttribute(`transform`,`rotate(${e} 26 26)`):void 0))}catch(e){console.error(e),r.querySelector(`[data-loading-text]`).textContent=`当前浏览器无法显示三维模型。`,r.classList.add(`is-error`),r.hidden=!1}}async function bb(){let e=++lb,t=e=>$(e).checked,n=My===`existing`,{pose:r,issue:i,rearGap:a,westGap:o}=kg(ib),s=t(`site-context`),c=t(`site-plot`)&&(s||n||!!i);$(`roof`).toggleAttribute(`disabled`,n||!!i),$(`site-context`).toggleAttribute(`disabled`,n||!!i),$(`site-plot`).toggleAttribute(`disabled`,!s&&!n&&!i);let{site:l}=nb,u=l.houseBearingOffset;$(`site-bearing`).textContent=n?`${g} 165°`:`${v(u)}°（较老宅 ${b(u)}）`,$(`site-reference-label`).textContent=n?`老宅主体`:i?`西侧邻房最小间距`:`西侧邻房实际间距`,$(`site-reference`).textContent=n?`${m(l.houseWidth)} × ${m(l.houseDepth)} mm`:`${m(o)} mm`,$(`site-plot-area`).textContent=`${Zh(l).area.toFixed(2)} ㎡`;let d=c?`金黄色区域为自家宅基地。`:``;$(`site-description`).textContent=d+(n?``:i?`新宅未落位。${i}可在尺寸设置中调整建筑参数。`:`新宅外墙至岩坎最近约 ${m(Math.round(a/10)*10)} mm。`),$(`site-width`).textContent=`${m(ib.width)} mm`,$(`site-depth`).textContent=`${m(nb.depth)} mm`,$(`site-rise`).textContent=`${m(nb.entryRise)} mm`,$(`site-area`).innerHTML=`${p(ib.width,nb.depth).toFixed(1)}<span>m²</span>`,sb??=yb(`viewport`,`site-loading`,!1);let f=await sb;f&&e===lb&&jy===`model`&&(f.frameSite(My,r,l.houseDepth,l.houseHeight),f.setModel(Gg(ib,My,t(`roof`),s,c)))}async function xb(e=!1){let t=++ub;if(Fy===`2d`){hb();return}gb(),cb??=yb(`designer-scene-host`,`plan-loading`,!0);let n=await cb;if(n&&jy===`floor`&&Fy===`3d`&&t===ub&&!n.isWalking()){let[t,r]=xm(ib,Py,Ny);n.setModel(zm(ib,Ny,Py,{cut:qy,editor:!0,explode:Jy,furniture:Zy.furniture,labels:Zy.labels,hideRoundTables:Zy.hideRoundTables})),e&&n.frameFloor((t+r)/2,nb.depth,Jy?ib.floors[Py].base-ib.floors[0].base:0),n.setSelection(Qy),Sb(n)}}function Sb(e){e.setFloorEditor(Iy?{select:vb,draggable:e=>xy(ib,Py,e)?.type===`furniture`&&!Jy,move:(e,t,n)=>{let r=xy(ib,Py,e);r&&Bb(i=>(i.move(r,t,Hy&&!n),e))},...Ly===`select`||Jy?{}:{place:e=>qb(e)}}:{select:vb})}function Cb(e){e!==`floor`&&sx(),jy=e;let t=new URL(location.href);if(e===`model`?t.searchParams.delete(`tab`):t.searchParams.set(`tab`,e),history.replaceState(null,``,t),mb(`tab`,e),$(`model-stage`).hidden=e!==`model`,$(`site-inspector`).hidden=e!==`model`,$(`plan-panel`).hidden=e!==`floor`,$(`originals-panel`).hidden=e!==`originals`,document.querySelector(`.stage`).hidden=e===`originals`,document.body.classList.toggle(`plan-designer`,e===`floor`),e===`model`&&bb(),e===`floor`&&xb(!0),e===`originals`){let e=$(`originals-frame`);e.hasAttribute(`src`)||(e.src=`./duplex-materials/index.html`)}}function wb(){let e=Fy===`3d`,t=$(`plan-panel`);t.classList.toggle(`is-special-drawing`,!!Uy),t.classList.toggle(`is-editing`,Iy),$(`toggle-layout-edit`).hidden=!!Uy,$(`toggle-layout-edit`).classList.toggle(`active`,Iy),$(`toggle-layout-edit`).setAttribute(`aria-pressed`,String(Iy)),$(`toggle-layout-edit`).textContent=Iy?`结束编辑`:`编辑布局`,$(`layout-edit-bar`).hidden=!!Uy,$(`layout-palette`).hidden=!!Uy,$(`editor-plan-tools`).hidden=e||!!Uy,$(`editor-plan-scale`).hidden=e||!!Uy,$(`designer-scene`).hidden=!e,$(`plan-drawing`).hidden=e,document.querySelector(`.plan-zoom-controls`).hidden=e,$(`plan-orient-hint`).textContent=Uy===`courtyard`?`北 ↑`:Uy===`elevation`?`正投影`:`入口 ↓`,mb(`plan-mode`,Fy),mb(`floor`,Uy===`courtyard`?`-1`:Uy?``:String(Py));for(let[e,t]of[[`roof-plan`,Uy===`roof`],[`elevation-plan`,Uy===`elevation`]]){let n=document.querySelector(`[data-${e}]`);n.classList.toggle(`active`,t),n.setAttribute(`aria-pressed`,String(t))}}function Tb(e){sx(),Fy=e,e===`3d`&&(Uy=null),tb=null,pb.setMode(`select`),wb(),xb(!0)}function Eb(e){e&&Uy&&(Uy=null),Iy=e,Ly=`select`,tb=null,e||(Qy=null,$y.clear()),wb(),_b(),xb()}function Db(e){sx(),Uy!==e&&(Ky=1),Uy=e,e&&(Fy=`2d`,Iy=!1,Ly=`select`),tb=null,Qy=null,$y.clear(),pb.setMode(`select`),wb(),xb(!0)}var Ob=e=>e.map(e=>$(e)),kb=Ob([`bay-1`,`bay-2`,`bay-3`,`bay-4`,`bay-5`]),Ab=Ob([`height-1`,`height-2`,`height-3`]),jb=Ob([`depth`,`rise`,`eave`,`crown`]),Mb=Ob(k.map(e=>`site-param-${e}`)),Nb=$(`plot-front-width`),Pb=!1;function Fb(){let e=N(Object.fromEntries(k.map((e,t)=>[e,Mb[t].valueAsNumber])));return Pb?N({...e,plotEastDepth:Qh(e,Nb.valueAsNumber)}):e}function Ib(){try{let e=Fb(),{east:t,diagonal:n}=P(e),{frontWidth:r,westDepth:i,eastDepth:a,area:o}=Zh(e);Pb||(Nb.value=String(Math.round(r)));let s=e.plotWestDepth-i>=.5||e.plotEastDepth-a>=.5;$(`plot-runs`).textContent=`实际边长（mm） 后界 ${m(e.plotRearWidth)} · 西侧 ${m(i)} · 东侧 ${m(a)} · 临路斜边 ${m(r)}。面积 ${o.toFixed(2)} ㎡。${s?`进深已按路肩收限。`:``}`,$(`survey-runs`).textContent=`图纸联动尺寸：东侧至老宅后墙 ${m(t)}，临路斜边约 ${m(n)} mm。`}catch(e){$(`survey-runs`).textContent=`填入有效的场地尺寸后显示联动读数。`,$(`plot-runs`).textContent=e instanceof Error?e.message:`请检查宅基地边长。`}}function Lb(){Pb=!1;let e=[...nb.bays,...nb.heights,nb.depth,nb.entryRise,nb.eave,nb.crownRise];[...kb,...Ab,...jb].forEach((t,n)=>{t.value=String(e[n])}),Mb.forEach((e,t)=>{e.value=String(nb.site[k[t]])}),Ib()}function Rb(){let[e,t,n,r]=jb.map(e=>e.valueAsNumber);return Ie({bays:kb.map(e=>e.valueAsNumber),heights:Ab.map(e=>e.valueAsNumber),depth:e,entryRise:t,eave:n,crownRise:r,site:Fb()})}function zb(e,t,n=!1){let r=lt(e,t),i=e!==nb;nb=e,rb=t,ib=r,tb=null,n||(Qy=null,$y.clear()),jy===`floor`&&(xb(i),i&&fb()&&!Uy&&pb.fit()),jy===`model`&&bb()}function Bb(e){if(!(Vb.busy||!Iy||Uy))try{let t=new Ty(rb,ib,Py,Ny),n=e(t);if(JSON.stringify(t.draft)===JSON.stringify(rb))return;let r=rb;zb(nb,t.draft,!0),ab.push(r),ab.length>60&&ab.shift(),ob.length=0,Qy=n===void 0?Qy:n,xb(),Vb.tell(`户型`,`户型已修改，可保存版本。`)}catch(e){tb=null,Vb.tellError(`户型`,e),delete $(`layout-inspector`).dataset.rendered,fb()?hb():gb()}}var Vb=_v({getDimensions:()=>nb,getDraft:()=>rb,readDimensions:Rb,apply:(e,t,{resetHistory:n,fillDimensions:r})=>{zb(e,t),n&&(ab.length=ob.length=0,gb()),r&&Lb()},onLayoutCreated:()=>Eb(!0),canSaveLayout:()=>Iy}),Hb=$(`dimensions-form`);Hb.addEventListener(`submit`,e=>{if(e.preventDefault(),!Vb.busy)try{zb(Rb(),rb),Lb(),Vb.markSelected(`尺寸`,``),Vb.tell(`尺寸`,`已应用建筑与场地尺寸，可保存版本。`)}catch(e){Vb.tellError(`尺寸`,e)}});for(let[e,t]of kb.entries())t.addEventListener(`input`,()=>{kb[4-e].value=t.value});for(let[e,t]of Mb.entries())t.addEventListener(`input`,()=>{A.some(t=>t===k[e])&&(Pb=!1),Ib()});Nb.addEventListener(`input`,()=>{Pb=!0,Ib()}),Nb.addEventListener(`change`,()=>{try{$(`site-param-plotEastDepth`).value=String(Fb().plotEastDepth),Pb=!1,Ib()}catch{}});var Ub=Array.from($(`dimensions-panel`).querySelectorAll(`[data-size-tab]`));function Wb(e){for(let t of Ub){let n=t===e;t.setAttribute(`aria-selected`,String(n)),t.tabIndex=n?0:-1,$(t.getAttribute(`aria-controls`)).hidden=!n}}for(let[e,t]of Ub.entries())t.addEventListener(`click`,()=>Wb(t)),t.addEventListener(`keydown`,t=>{let n=Ub.length,r={ArrowLeft:(e+n-1)%n,ArrowRight:(e+1)%n,Home:0,End:n-1};if(!Object.hasOwn(r,t.key))return;t.preventDefault();let i=Ub[r[t.key]];Wb(i),i.focus()});Hb.addEventListener(`invalid`,()=>{let e=Hb.querySelector(`input:invalid`)?.closest(`[data-size-pane]`);e&&Wb($(e.getAttribute(`aria-labelledby`)))},!0);function Gb(e){$(`dimensions-panel`).hidden=!e,$(`dimensions-toggle`).setAttribute(`aria-expanded`,String(e)),e?(Lb(),Ub.find(e=>e.tabIndex===0)?.focus()):$(`dimensions-toggle`).focus()}$(`dimensions-toggle`).addEventListener(`click`,()=>Gb($(`dimensions-panel`).hasAttribute(`hidden`))),$(`dimensions-close`).addEventListener(`click`,()=>Gb(!1)),$(`dimensions-panel`).addEventListener(`keydown`,e=>{e.key===`Escape`&&(e.stopPropagation(),Gb(!1))});function Kb(e){let t=db.querySelector(`.plan-world`)?.getScreenCTM();if(!t)return null;let n=new DOMPoint(e.clientX,e.clientY).matrixTransform(t.inverse());return{x:Math.round(n.x),z:Math.round(-n.y)}}function qb(e,t,n=!1){let[r,i]=xm(ib,Py,Ny);if(e.x<r||e.x>i||e.z<0||e.z>nb.depth)return;let a=Hy&&!n;if(Ly===`wall`){if(!tb&&!t){tb=e,$(`editor-mode-hint`).textContent=`选择墙的另一端`,$(`editor-mode-hint`).hidden=!1,fb()&&hb();return}let n=tb??e,r=t??e;tb=null,$(`editor-mode-hint`).hidden=!0,Bb(e=>e.addWall(n,r,zy,a))}else Ly===`furniture`?Bb(t=>t.addFurniture(e,zy,a)):Ly===`door`?Bb(t=>t.addOpening(e,zy)):Ly===`room`&&Bb(n=>n.addRoom(e,zy,t))}var Jb=null,Yb=!1;db.addEventListener(`pointerdown`,e=>{if(!Iy||Uy||pb.mode!==`select`||e.button!==0||!e.isPrimary)return;let t=Kb(e);if(!t)return;let n=e.target,r=n.closest(`[data-edit]`)?.dataset.edit??null;Jb={id:e.pointerId,point:t,clientX:e.clientX,clientY:e.clientY,key:r,grip:n.closest(`[data-handle]`)?.dataset.handle??``}}),db.addEventListener(`pointerup`,e=>{if(!Jb||Jb.id!==e.pointerId)return;let t=Jb;Jb=null;let n=Kb(e);if(!n||Math.hypot(e.clientX-t.clientX,e.clientY-t.clientY)<5)return;Yb=!0,setTimeout(()=>{Yb=!1},0);let r=xy(ib,Py,t.key);Ly===`select`&&r?Bb(i=>(i.move(r,{x:n.x-t.point.x,z:n.z-t.point.z},Hy&&!e.shiftKey,t.grip,n),t.key)):(Ly===`room`||Ly===`wall`)&&qb(t.point,n,e.shiftKey)}),db.addEventListener(`pointercancel`,()=>{Jb=null}),db.addEventListener(`click`,e=>{let t=e.target.closest(`button,[data-edit]`);if(Uy){if(t?.dataset.roofDrawingView&&(Wy=t.dataset.roofDrawingView,hb()),t?.dataset.elevationView&&(Gy=t.dataset.elevationView,hb()),t?.hasAttribute(`data-download-special-drawing`)){let{svg:e,filename:t}=cy(ib,Uy,Wy,Gy);Xb(new Blob([e],{type:`image/svg+xml`}),t)}return}if(Yb||!fb()||pb.mode!==`select`)return;if(Ly===`select`||!Iy){t?.dataset.edit&&vb(t.dataset.edit,e.shiftKey||e.metaKey||e.ctrlKey);return}let n=Kb(e);n&&qb(n,void 0,e.shiftKey)});function Xb(e,t){let n=document.createElement(`a`);n.href=URL.createObjectURL(e),n.download=t,n.click(),setTimeout(()=>URL.revokeObjectURL(n.href),1e3)}var Zb=`application/x-duplex-model`;$(`layout-palette`).addEventListener(`dragstart`,e=>{let t=e.target.closest(`[data-palette-kind]`);t&&e.dataTransfer&&(e.dataTransfer.setData(Zb,`${t.dataset.paletteCategory}:${t.dataset.paletteKind}`),e.dataTransfer.effectAllowed=`copy`,$(`plan-panel`).classList.add(`focus-palette-dragging`))}),$(`layout-palette`).addEventListener(`dragend`,()=>$(`plan-panel`).classList.remove(`focus-palette-dragging`));for(let e of[db,$(`designer-scene-host`)])e.addEventListener(`dragover`,e=>{e.dataTransfer?.types.includes(Zb)&&e.preventDefault()}),e.addEventListener(`drop`,async t=>{let n=t.dataTransfer?.getData(Zb);if(!n)return;t.preventDefault();let[r,i]=n.split(`:`);if(Qb(r,i),e===db){let e=Kb(t);e&&qb(e,Ly===`wall`?{x:e.x+1400,z:e.z}:void 0,t.shiftKey)}else{let e=(await cb)?.floorPoint(t.clientX,t.clientY);e&&qb(e,Ly===`wall`?{x:e.x+1400,z:e.z}:void 0,t.shiftKey)}});function Qb(e,t){Uy||(Iy||Eb(!0),Ly=e,tb=null,e!==`select`&&(Ry=e,zy=t??{wall:`partition`,room:`living`,door:`door`,furniture:F[0].id}[e],Jy&&(Jy=!1,$(`designer-explode`).setAttribute(`aria-pressed`,`false`))),pb.setMode(`select`),_b(),xb())}function $b(e,t){for(let n of document.querySelectorAll(`[data-${e}]`))n.addEventListener(`click`,()=>t(n.getAttribute(`data-${e}`)))}$b(`tab`,e=>Cb(e)),$b(`site-mode`,e=>{My=e,mb(`site-mode`,e),bb()}),$b(`camera`,async e=>{mb(`camera`,e),(await sb)?.setCamera(e)}),$b(`plan-mode`,e=>Tb(e)),$b(`floor`,e=>{e===`-1`?Db(`courtyard`):(Py=Number(e),Db(null))}),$(`designer-scope`).addEventListener(`change`,e=>{Ny=e.target.value,Db(null)}),document.querySelector(`[data-roof-plan]`).addEventListener(`click`,()=>Db(`roof`)),document.querySelector(`[data-elevation-plan]`).addEventListener(`click`,()=>Db(`elevation`)),$b(`canvas-tool`,e=>pb.setMode(e)),$b(`edit-tool`,e=>Qb(e)),$b(`auto-rooms`,e=>{Iy||Eb(!0),Bb(t=>(t.autoRooms(e),null)),$(`editor-plan-tools`).querySelector(`details`)?.removeAttribute(`open`)}),$b(`library-group`,e=>{Vy=e,mb(`library-group`,e),_b()}),$(`designer-library-search`).addEventListener(`input`,e=>{By=e.target.value.trim().toLowerCase(),_b()}),$(`layout-palette-chips`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-palette-kind]`);t&&Qb(t.dataset.paletteCategory,t.dataset.paletteKind)}),$(`designer-room-list`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-designer-room]`);t&&vb(`room:${t.dataset.designerRoom}`,e.shiftKey)});for(let e of[`roof`,`site-context`,`site-plot`])$(e).addEventListener(`change`,()=>void bb());$(`reset-camera`).addEventListener(`click`,async()=>(await sb)?.setCamera()),$(`fullscreen`).addEventListener(`click`,()=>{document.fullscreenElement?document.exitFullscreen():document.querySelector(`.stage`)?.requestFullscreen()});function ex(){let e=db.querySelector(`.duplex-drawing-paper`);e&&(e.style.width=`${Math.round(Ky*100)}%`),$(`plan-zoom-reset`).textContent=`${Math.round(Ky*100)}%`}for(let[e,t]of[[`plan-zoom-reset`,0],[`plan-zoom-in`,1.25],[`plan-zoom-out`,.8]])$(e).addEventListener(`click`,()=>{Uy?(Ky=t?Math.max(.5,Math.min(4,Ky*t)):1,ex()):t?pb.zoom(1/t):pb.fit()});$(`plan-focus-toggle`).addEventListener(`click`,()=>{let e=document.body.classList.toggle(`plan-editor-focus`);$(`plan-focus-toggle`).setAttribute(`aria-pressed`,String(e)),e||$(`plan-panel`).classList.remove(`focus-show-palette`,`focus-show-properties`)}),$(`designer-palette-edge`).addEventListener(`click`,()=>$(`plan-panel`).classList.toggle(`focus-show-palette`)),$(`toggle-layout-edit`).addEventListener(`click`,()=>Eb(!Iy)),$(`layout-magnet-snap`).addEventListener(`click`,()=>{Hy=!Hy,$(`layout-magnet-snap`).setAttribute(`aria-pressed`,String(Hy)),$(`layout-magnet-snap`).classList.toggle(`active`,Hy)}),$b(`designer-layer`,e=>{let t=e;Zy[t]=!Zy[t],document.querySelector(`[data-designer-layer="${e}"]`).setAttribute(`aria-pressed`,String(Zy[t])),$(`plan-panel`).classList.toggle(`designer-hide-grid`,!Zy.grid),xb()}),$b(`designer-display`,e=>{let t=e===`chair-clearance`?`chairClearance`:`useClearance`;Zy[t]=!Zy[t],document.querySelector(`[data-designer-display="${e}"]`).setAttribute(`aria-pressed`,String(Zy[t])),xb()}),$(`toggle-wall-width`).addEventListener(`click`,()=>{Zy.wallWidths=!Zy.wallWidths,$(`toggle-wall-width`).setAttribute(`aria-pressed`,String(Zy.wallWidths)),xb()});function tx(e,t){if(Vb.busy||!Iy||!e.length)return;let n=e.at(-1);try{let r=rb;zb(nb,n),e.pop(),t.push(r),Vb.tell(`户型`,`户型已修改，可保存版本。`),gb()}catch(e){Vb.tellError(`户型`,e)}}$(`layout-undo`).addEventListener(`click`,()=>tx(ab,ob)),$(`layout-redo`).addEventListener(`click`,()=>tx(ob,ab));function nx(e){let t=xy(ib,Py,Qy);t&&Bb(n=>e(n,t))}$(`layout-inspector`).addEventListener(`change`,e=>{let t=e.target;t.name&&t.validity.valid&&nx((e,n)=>(e.update(n,{[t.name]:t.value}),Qy))}),$(`layout-inspector`).addEventListener(`submit`,e=>e.preventDefault()),$(`layout-inspector`).addEventListener(`click`,e=>{let t=e.target.closest(`[data-wall-align]`)?.dataset.wallAlign;t?nx((e,n)=>(n.type===`wall`&&e.alignWall(n.item,t),Qy)):e.target.closest(`[data-center]`)?.dataset.center&&nx((e,t)=>{if(t.type===`opening`&&e.update(t,{at:String(at(t.wall.a,t.wall.b)/2)}),t.type===`furniture`){let{x:n,z:r}=t.item,i=ib.floors[Py].rooms.find(e=>e.kind!==`void`&&n>=e.rect.x0&&n<=e.rect.x1&&r>=e.rect.z0&&r<=e.rect.z1);if(!i)throw Error(`家具当前未落在可识别的房间内。`);let a=fy(i.rect);e.move(t,{x:a.x-n,z:a.z-r},!1)}return Qy})});var rx=$(`room-notes-dialog`);function ix(){$(`room-notes-title`).textContent=`${Te[Py]} · 房间深化意见`,$(`room-notes-list`).innerHTML=(rb.floors[Py].notes??[]).map(e=>`<li>${h(e.text)}</li>`).join(``)}$(`designer-dining-mode`).addEventListener(`change`,e=>{Zy.hideRoundTables=e.target.value===`daily`,xb()}),$(`designer-room-notes`).addEventListener(`click`,()=>{ix(),rx.showModal()}),$(`room-notes-close`).addEventListener(`click`,()=>rx.close()),$(`room-notes-form`).addEventListener(`submit`,e=>{e.preventDefault();let t=$(`room-note-text`),n=t.value.trim();n&&(Iy||Eb(!0),Bb(e=>{e.roomNote(n)}),t.value=``,ix())});var ax=$(`layout-inspector`);$(`designer-inspector-float`).addEventListener(`click`,()=>{let e=ax.classList.toggle(`layout-inspector-float`);$(`plan-panel`).classList.toggle(`focus-show-floating-inspector`,e),$(`designer-inspector-float`).setAttribute(`aria-pressed`,String(e)),ax.style.removeProperty(`left`),ax.style.removeProperty(`top`)}),ax.addEventListener(`pointerdown`,e=>{if(!ax.classList.contains(`layout-inspector-float`)||!e.target.closest(`legend`))return;let t=ax.getBoundingClientRect(),n=e.clientX,r=e.clientY;ax.setPointerCapture(e.pointerId);let i=e=>{ax.style.left=`${Math.max(0,Math.min(innerWidth-t.width,t.left+e.clientX-n))}px`,ax.style.top=`${Math.max(0,Math.min(innerHeight-60,t.top+e.clientY-r))}px`};ax.addEventListener(`pointermove`,i),ax.addEventListener(`lostpointercapture`,()=>ax.removeEventListener(`pointermove`,i),{once:!0})});function ox(){let e=[...new Set([...$y,Qy])].map(e=>xy(ib,Py,e)).filter(e=>!!(e&&Oy(e)));e.length&&Bb(t=>{let n=new Set(e.filter(e=>e.type===`wall`).map(e=>e.item.id));for(let r of e)r.type===`opening`&&n.has(r.wall.id)||t.remove(r);return $y.clear(),null})}$b(`editor-action`,e=>{if(e===`delete`)ox();else{if(e===`done`)return void vb(null);if(e===`focus`){let e=[...db.querySelectorAll(`[data-edit]`)].find(e=>e.dataset.edit===Qy);e&&fb()?pb.focus(e.getBoundingClientRect()):Fy===`3d`&&cb?.then(e=>e?.focusSelection())}else nx((t,n)=>e===`duplicate`?t.duplicate(n)??Qy:(n.type===`furniture`&&t.update(n,{angle:String((n.item.rotation??0)*180/Math.PI+(e===`rotate-left`?-90:90))}),Qy))}}),$b(`designer-camera`,async e=>{await sx(),Xy=e,mb(`designer-camera`,Xy),(await cb)?.setFloorCamera(Xy)}),$b(`editor-wall-height`,e=>{qy=e!==`full`,mb(`editor-wall-height`,e),xb()}),$(`designer-explode`).addEventListener(`click`,async()=>{await sx(),Jy=!Jy,Jy&&(Ly=`select`),_b(),$(`designer-explode`).setAttribute(`aria-pressed`,String(Jy)),xb(!0)}),$(`designer-night`).addEventListener(`click`,async()=>{Yy=!Yy,$(`designer-night`).setAttribute(`aria-pressed`,String(Yy)),(await cb)?.setNight(Yy)}),$(`designer-scene-export`).addEventListener(`click`,async()=>{await(await cb)?.saveImage(`双排别墅-${Te[Py]}-三维.png`)});async function sx(){$(`designer-walk-intro`).hidden=!0,(await cb)?.stopWalk()}function cx(e){$(`designer-walk-exit-wrap`).hidden=!e,$(`designer-walk-hint`).hidden=!e,$(`designer-walk`).setAttribute(`aria-pressed`,String(e))}$(`designer-walk`).addEventListener(`click`,async()=>{(await cb)?.isWalking()?sx():$(`designer-walk-intro`).hidden=!1}),$(`designer-walk-cancel`).addEventListener(`click`,()=>{$(`designer-walk-intro`).hidden=!0}),$(`designer-walk-exit`).addEventListener(`click`,()=>void sx()),$(`designer-walk-start`).addEventListener(`click`,async()=>{let e=await cb;if(!e)return;$(`designer-walk-intro`).hidden=!0;let t=ib.floors[Py],n=xy(ib,Py,Qy),r=Py>0&&Ny===`all`?`right`:Ny,i=t.walls.find(e=>e.id===`front`),a=i?.openings.find(e=>e.label===(r===`left`?`左户正门`:r===`right`?`右户正门`:`堂屋正门`)),o=n?.type===`room`&&n.item.kind!==`void`?fy(n.item.rect):a&&i?{x:ot(i,a.at).x,z:900}:{x:r===`left`?-ib.width/4:r===`right`?ib.width/4:0,z:2800},s=e.startWalk(zm(ib,`all`,Py,{walk:!0}),{...o,y:t.base,directionZ:1},()=>{cx(!1),xb()});cx(s),s||Vb.tell(`户型`,`当前位置没有可漫游的地面，请选择房间后重试。`,!0)}),document.addEventListener(`keydown`,e=>{if(jy!==`floor`||e.target.closest(`input,select,textarea,[contenteditable]`))return;if(e.key===`Escape`){if(!$(`designer-walk-intro`).hidden){$(`designer-walk-intro`).hidden=!0;return}tb?(tb=null,hb()):Qy&&vb(null);return}if(Uy)return;if((e.key===`Delete`||e.key===`Backspace`)&&ox(),(e.ctrlKey||e.metaKey)&&Iy&&e.key.toLowerCase()===`c`){let t=xy(ib,Py,Qy);t&&t.type!==`stair`&&Oy(t)&&(e.preventDefault(),eb=structuredClone(t))}if((e.ctrlKey||e.metaKey)&&Iy&&e.key.toLowerCase()===`v`&&eb){e.preventDefault();let t=eb,n=t.type===`opening`?xy(ib,Py,`opening:${t.item.id}`):t;n&&Bb(e=>e.duplicate(n))}(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`&&Iy&&(e.preventDefault(),e.shiftKey?tx(ob,ab):tx(ab,ob)),(e.ctrlKey||e.metaKey)&&[`s`,`y`].includes(e.key.toLowerCase())&&Iy&&(e.preventDefault(),e.key.toLowerCase()===`s`?$(`layout-save`).click():tx(ob,ab)),!e.ctrlKey&&!e.metaKey&&fb()&&[`v`,`h`,`m`].includes(e.key.toLowerCase())&&pb.setMode({v:`select`,h:`pan`,m:`measure`}[e.key.toLowerCase()]);let t={ArrowLeft:{x:-1,z:0},ArrowRight:{x:1,z:0},ArrowUp:{x:0,z:1},ArrowDown:{x:0,z:-1}}[e.key];if(t&&Qy&&Iy&&fb()){e.preventDefault();let n=e.shiftKey?100:10;nx((e,r)=>(e.move(r,{x:t.x*n,z:t.z*n},!1),Qy))}});async function lx(){await Vb.initialize(),Lb(),_b(),wb();let e=new URLSearchParams(location.search).get(`tab`);Cb(e&&Object.hasOwn(s_,e)?e:`model`)}lx();