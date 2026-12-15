(()=>{var i=(t,e,o=[])=>{let u=document.createElementNS("http://www.w3.org/2000/svg",t);return Object.keys(e).forEach(f=>{u.setAttribute(f,String(e[f]))}),o.length&&o.forEach(f=>{let c=i(...f);u.appendChild(c)}),u},d=([t,e,o])=>i(t,e,o);var l={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};var p=["svg",l,[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1"}]]];var m=["svg",l,[["polygon",{points:"6 3 20 12 6 21 6 3"}]]];var n=document.querySelector(".hero-film"),a=document.querySelector(".motion-toggle"),x=matchMedia("(prefers-reduced-motion: reduce)"),r=!1;function s(){r||x.matches||document.hidden?n.pause():n.play().catch(()=>{}),a.setAttribute("aria-pressed",String(r)),a.setAttribute("aria-label",r?"\u64AD\u653E\u80CC\u666F\u52A8\u6548":"\u6682\u505C\u80CC\u666F\u52A8\u6548"),a.title=a.getAttribute("aria-label");let e=d(r?m:p);e.setAttribute("width","15"),e.setAttribute("height","15"),a.firstElementChild.replaceChildren(e),a.disabled=x.matches}a.addEventListener("click",()=>{r=!r,s()});x.addEventListener("change",s);document.addEventListener("visibilitychange",s);s();})();
/*! Bundled license information:

lucide/dist/esm/createElement.js:
lucide/dist/esm/defaultAttributes.js:
lucide/dist/esm/icons/pause.js:
lucide/dist/esm/icons/play.js:
lucide/dist/esm/lucide.js:
  (**
   * @license lucide v0.468.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
