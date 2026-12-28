import{D as e,E as t,S as n,T as r,_ as i,b as a,c as o,f as s,g as c,l,m as u,r as d,x as f,y as p}from"./index-MMSPzYe8.js";var m=(()=>{let e=new l(new Uint8Array([172,218,255]),3,1,p);return e.minFilter=e.magFilter=c,e.generateMipmaps=!1,e.needsUpdate=!0,e})(),h=null;function g({sahne:c,kamera:l,renderer:p,isiklar:m,giris:g,sayfayaGit:_}){if(h)return h;let v=e=>document.getElementById(e),y=v(`nesne`),b=v(`nesne-alan`),x=v(`nesne-incele`);function S(e){let t=new f;t.add(e);for(let e of m)t.add(e.clone());return t}function C(){let e=new u(new i(1,1).rotateX(-Math.PI/2),new n({uniforms:{uRenk:{value:new o(d.golge)},uOpaklik:{value:0}},vertexShader:`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,fragmentShader:`
          uniform vec3 uRenk;
          uniform float uOpaklik;
          varying vec2 vUv;
          void main() {
            float uzak = length(vUv - 0.5) * 2.0;
            gl_FragColor = vec4(uRenk, uOpaklik * (1.0 - smoothstep(0.35, 1.0, uzak)));
            #include <colorspace_fragment>
          }`,transparent:!0,depthWrite:!1}));return e.visible=!1,e}let w=new e(4,4,{samples:4,generateMipmaps:!0,minFilter:s,colorSpace:a}),T=new e(4,4,{depthBuffer:!1,colorSpace:a}),E=`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }`,D=`
    vec3 bulanik(sampler2D t, vec2 uv, vec2 adim) {
      vec3 toplam = vec3(0.0);
      float agirlik = 0.0;
      for (int i = -6; i <= 6; i++) {
        float w = exp(-float(i * i) / 20.5);
        toplam += texture2D(t, uv + adim * float(i)).rgb * w;
        agirlik += w;
      }
      return toplam / agirlik;
    }`,O=new n({uniforms:{tA:{value:w.texture},uAdim:{value:new r}},vertexShader:E,fragmentShader:`
      uniform sampler2D tA;
      uniform vec2 uAdim;
      varying vec2 vUv;
      ${D}
      void main() {
        gl_FragColor = vec4(bulanik(tA, vUv, uAdim), 1.0);
        #include <colorspace_fragment>
      }`,depthTest:!1,depthWrite:!1}),k=new n({uniforms:{tA:{value:w.texture},tB:{value:T.texture},uAdim:{value:new r},uBulanik:{value:0},uRenk:{value:new o(d.golge)},uOpaklik:{value:0},uOran:{value:1},uMerkez:{value:new r(.5,.5)}},vertexShader:E,fragmentShader:`
      uniform sampler2D tA;
      uniform sampler2D tB;
      uniform vec2 uAdim;
      uniform float uBulanik;
      uniform vec3 uRenk;
      uniform float uOpaklik;
      uniform float uOran;
      uniform vec2 uMerkez;
      varying vec2 vUv;
      ${D}
      void main() {
        vec3 renk = mix(texture2D(tA, vUv).rgb, bulanik(tB, vUv, uAdim), uBulanik);
        float uzak = length((vUv - uMerkez) * vec2(uOran, 1.0) * 2.0);
        renk = mix(renk, uRenk, uOpaklik * mix(0.33, 1.0, smoothstep(0.2, 1.15, uzak)));
        gl_FragColor = vec4(renk, 1.0);
        #include <colorspace_fragment>
      }`,depthTest:!1,depthWrite:!1}),A=new u(new i(2,2),O);A.frustumCulled=!1;let j=new r,M=new t;function N(){p.getDrawingBufferSize(j);let e=j.x*j.y>26e5?.5:1,t=Math.max(4,Math.round(j.x*e)),n=Math.max(4,Math.round(j.y*e));(w.width!==t||w.height!==n)&&w.setSize(t,n);let r=Math.max(4,Math.round(innerWidth/3)),i=Math.max(4,Math.round(innerHeight/3));(T.width!==r||T.height!==i)&&T.setSize(r,i),O.uniforms.uAdim.value.set(1/r,0),k.uniforms.uAdim.value.set(0,1/i)}N();let P=e=>p.extensions.has(`KHR_parallel_shader_compile`)?p.compileAsync(e,l):p.compile(e,l),F=(async()=>{await P(A),A.material=k,await P(A)})();function I(){N(),p.setRenderTarget(w),p.render(c,l),p.setRenderTarget(null)}function L(e){N(),p.setRenderTarget(w),p.render(c,l),A.material=O,p.setRenderTarget(T),p.render(A,l),A.material=k,p.setRenderTarget(null),p.render(A,l);let t=p.autoClear;p.autoClear=!1,p.clearDepth(),p.render(e,l),p.autoClear=t}function R(e,t,n){M.copy(e).project(l);let r=k.uniforms;r.uMerkez.value.set(M.x*.5+.5,M.y*.5+.5),r.uOran.value=l.aspect,r.uOpaklik.value=n*t,r.uBulanik.value=t}function z({tur:e,baslik:t,ipucu:n,adres:r}){v(`nesne-baslik`).textContent=t,v(`nesne-ipucu`).textContent=n,x.href=r,y.dataset.tur=e,v(`katman-kart`).classList.add(`gizli`),v(`balon`).classList.add(`gizli`),v(`ipucu`).classList.add(`nesne-acik`),y.classList.remove(`gizli`),b.classList.remove(`gizli`),y.focus({preventScroll:!0})}function B(){b.classList.remove(`tutuluyor`),y.classList.add(`gizli`),b.classList.add(`gizli`)}function V({dugme:e,kart:t,odak:n}){v(`ipucu`).classList.remove(`nesne-acik`),g.asama===`acik`&&v(`katman-kart`).classList.remove(`gizli`),n&&e&&g.asama===`acik`&&(y.contains(document.activeElement)||document.activeElement===document.body)&&(e.focus({preventScroll:!0}),e.matches(`:focus-visible`)||(t.hedef=0,v(`balon`).classList.add(`gizli`)))}function H(e){document.body.classList.add(`nesne-gecis`),setTimeout(()=>{e(),document.body.classList.remove(`nesne-gecis`)},170)}return x.addEventListener(`click`,e=>{e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(e.preventDefault(),_(x.href,x))}),h={panel:y,alan:b,sahneKur:S,golgeKur:C,derle:P,hazir:F,arkayiCiz:I,kareyiCiz:L,perdeAyarla:R,panoyuAc:z,panoyuKapat:B,panoBitti:V,gecis:H,acik:null},h}export{m as n,g as t};