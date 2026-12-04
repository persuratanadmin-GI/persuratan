"use strict";
/* Lembur Driver - halaman 2: "Daftar Hadir Lembur Tenaga Alih Daya Driver" (tampilan Excel) di panel surat, cetak, dan PDF.
   Isinya otomatis dari surat-surat pada daftar (satu halaman per driver per bulan, baris diurutkan menurut tanggal, total jam dan terbilang),
   sama dengan sheet yang ditulis oleh "Simpan ke Excel" (memakai dxKelompok, dxMerge, xlTotal, dst. dari drv-excel.js/excel.js).
   Hanya penandatangan (jabatan, nama) dan tanggal pengesahan yang dapat diubah manual; nilai awalnya dari Pengaturan (xlLbl1-4, xlNama1-4).
   Memakai DVDB, dvSet0, dvNames, sigLookup, spWrap. Tidak mengubah berkas Excel maupun logika surat. */
const DVXLK="driver.xl.v1";
let DVXL=(()=>{try{const d=JSON.parse(localStorage.getItem(DVXLK));if(d&&typeof d==="object")return{on:d.on!==false,ttd:Array.isArray(d.ttd)?d.ttd:null,tgl:d.tgl||""}}catch(e){}return{on:true,ttd:null,tgl:""}})();
function dvXlSave(){try{localStorage.setItem(DVXLK,JSON.stringify(DVXL))}catch(e){}}
const DVXL_PROP=[18.7,54,86,58,52,52,202.6];  /* lebar kolom mengikuti sheet Excel (DX.LEBAR): NO, HARI, TANGGAL, MASUK, PULANG, LEMBUR, KETERANGAN */
const DVXL_L=36,DVXL_W=523.28,DVXL_SLOT=[[0,2],[2,4],[4,6],[6,7]];  /* blok pengesahan: Manager | TL Protek | TL GI | TL HAR JAR (indeks batas kolom) */
const DVXL_HARI=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
/* penandatangan efektif: isian manual bila ada, selain itu Pengaturan */
function dvXlTtd(){const S=dvSet0(),o=DVXL.ttd;return[1,2,3,4].map(i=>{const m=o&&o[i-1]||{};return{label:(m.label!=null?m.label:S["xlLbl"+i])||"",nama:(m.nama!=null?m.nama:S["xlNama"+i])||""}})}
/* baris dari surat: sama dengan dxEntri() di drv.js (surat harus punya driver, tanggal, jam mulai dan selesai) */
function dvXlEntri(list){const S=dvSet0(),peta=S.excelMap||{},out=[];
 (list||[]).forEach(c=>{if(!(c&&c.tanggal&&c.mulai&&c.selesai))return;dvNames(c.driver).forEach(n=>{const k=String(n||"").trim().toLowerCase();
  out.push({nama:xlRapi(peta[k]||n).toUpperCase(),iso:c.tanggal,masuk:c.mulai,pulang:c.selesai,ket:xlRapi(c.tujuan)})})});return out}
const dvXlP2=n=>String(n).padStart(2,"0");
function dvXlWaktu(t){const m=/^(\d{1,2}):(\d{2})/.exec(String(t||""));return m?(+m[1])+":"+m[2]:String(t||"")}
function dvXlTglBaris(iso){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||"");if(!m)return["",""];const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));
 const bulan=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][+m[2]-1];return[DVXL_HARI[d.getUTCDay()],m[3]+" "+bulan+" "+m[1]]}
/* ---- tata letak satu driver-bulan (dapat lebih dari satu halaman bila baris sangat banyak) ---- */
function dvXlLayout(model,S,tt){
 const W=DVXL_W,L=DVXL_L,tot=DVXL_PROP.reduce((a,b)=>a+b,0),cw=DVXL_PROP.map(p=>p/tot*W),xs=[L];cw.forEach(w=>xs.push(xs[xs.length-1]+w));
 const FS=9,LH=10.8,LIM=806,TAIL=172,HDR=36,TOTH=24,judul=(S.xlJudul||DX.JUDUL||"DAFTAR HADIR LEMBUR TENAGA ALIH DAYA DRIVER").toString();
 const ent=model.entries,nRow=Math.max(DX.MIN,ent.length),rowKet=i=>ent[i]?spWrap(ent[i].ket||"",cw[6]-8,FS,0,false):[""];
 const hNat=(i,b)=>Math.max(b,rowKet(i).length*LH+8);
 const rangeH=(a,z,b)=>{let h=0;for(let i=a;i<z;i++)h+=hNat(i,b);return h};
 const y0=128,yRows=y0+HDR;
 let base=22;for(const b of[26,22,19,16.5]){if(yRows+rangeH(0,nRow,b)+TOTH+TAIL<=LIM){base=b;break}}
 const pages=[];let i=0,pageNo=0;
 const kepala=(tl,first)=>{const{T,Ln}=tl;
  T(L+W/2,62,13.5,judul,{b:1,a:"c"});if(!first)T(L+W,78,8.5,"(lanjutan)",{a:"r"});
  T(L,96,10,"NAMA");T(xs[2],96,10,": "+model.nama);T(L,112,10,"BULAN");T(xs[2],112,10,": "+xlBulanLabel(model.bulan));
  Ln(xs[0],y0,xs[7],y0,.8);Ln(xs[0],y0+HDR,xs[7],y0+HDR,.8);Ln(xs[3],y0+HDR/2,xs[5],y0+HDR/2,.8);
  [0,1,2,3,5,6,7].forEach(k=>Ln(xs[k],y0,xs[k],y0+HDR,.8));Ln(xs[4],y0+HDR/2,xs[4],y0+HDR,.8);
  const h=(x,y,t)=>T(x,y+3.2,9.5,t,{b:1,a:"c"});const c=k=>(xs[k]+xs[k+1])/2,mid=y0+HDR/2;
  h(c(0),mid,"NO");h(c(1),mid,"HARI");h(c(2),mid,"TANGGAL");h(c(5),mid,"LEMBUR");h(c(6),mid,"KETERANGAN");h((xs[3]+xs[5])/2,y0+HDR/4,"JAM");h(c(3),y0+HDR*.75,"MASUK");h(c(4),y0+HDR*.75,"PULANG")};
 while(true){const tl=pgToolsXl(),{T,Ln}=tl;pageNo++;kepala(tl,pageNo===1);let y=yRows,mulai=i;
  /* isi baris selama masih muat; halaman terakhir menyisakan ruang untuk total dan pengesahan bila bisa */
  const semuaMuat=y+rangeH(i,nRow,base)+TOTH+TAIL<=LIM;
  while(i<nRow){const h=hNat(i,base);const batas=semuaMuat?LIM:LIM-TOTH;if(y+h>batas&&i>mulai)break;
   const e=ent[i],yy=y;Ln(xs[0],yy+h,xs[7],yy+h,.8);xs.forEach(x=>Ln(x,yy,x,yy+h,.8));
   const ty=yy+(h-FS)/2+.84*FS,c=k=>(xs[k]+xs[k+1])/2;T(c(0),ty,FS,String(i+1),{a:"c"});
   if(e){const[hr,tg]=dvXlTglBaris(e.iso);T(c(1),ty,FS,hr,{a:"c"});T(c(2),ty,FS,tg,{a:"c"});T(c(3),ty,FS,dvXlWaktu(e.masuk),{a:"c"});T(c(4),ty,FS,dvXlWaktu(e.pulang),{a:"c"});
    const m=xlMenit(e.masuk,e.pulang);T(c(5),ty,FS,Math.floor(m/60)+":"+dvXlP2(m%60),{a:"c"});
    const ls=rowKet(i),t0=yy+(h-ls.length*LH)/2+.84*FS;ls.forEach((t,k)=>T(xs[6]+4,t0+k*LH,FS,t))}
   y+=h;i++}
  if(i>=nRow){/* baris total */
   const yy=y,ty=yy+(TOTH-FS)/2+.84*FS,t=xlTotal(ent.reduce((s,e)=>s+xlMenit(e.masuk,e.pulang),0));
   Ln(xs[0],yy+TOTH,xs[7],yy+TOTH,.8);[0,5,6,7].forEach(k=>Ln(xs[k],yy,xs[k],yy+TOTH,.8));
   T((xs[0]+xs[5])/2,ty,FS+.5,"JUMLAH JAM LEMBUR",{b:1,a:"c"});T((xs[5]+xs[6])/2,ty,FS+.5,ent.length?t.nilai.toFixed(2):"0.00",{b:1,a:"c"});if(ent.length)T((xs[6]+xs[7])/2,ty,FS,t.teks,{b:1,a:"c"});
   y+=TOTH;
   if(y+TAIL<=LIM+6){dvXlTail(tl,xs,cw,y+10,S,tt,model);pages.push({nama:model.nama,mk:model.bulan,items:tl.it});break}
   pages.push({nama:model.nama,mk:model.bulan,items:tl.it});const t2=pgToolsXl();kepala(t2,false);dvXlTail(t2,xs,cw,y0+20,S,tt,model);pages.push({nama:model.nama,mk:model.bulan,items:t2.it});break}
  pages.push({nama:model.nama,mk:model.bulan,items:tl.it})}
 return pages}
function pgToolsXl(){const it=[];return{it,T:(x,b,s,t,o)=>{o=o||{};it.push({k:"t",x,y:b-.905*s,s,t:String(t),b:!!o.b,a:o.a||"l"})},Ln:(x1,y1,x2,y2,w)=>it.push({k:"l",x1,y1,x2,y2,w:w||.7})}}
/* blok pengesahan seperti sheet Excel: tanggal, "Mengetahui :", jabatan, ruang tanda tangan (gambar), nama */
function dvXlTail(tl,xs,cw,y,S,tt,model){const{T}=tl,FSZ=9.5,LHT=11;
 const cx=(a,b)=>(xs[a]+xs[b])/2,wrap=(t,w,b)=>spWrap(String(t||""),w,FSZ,0,b);
 T(cx(6,7),y+10,FSZ,(S.xlKota||"Parepare")+", "+xlTglTtdTeks({tglTtd:DVXL.tgl,mk:model.bulan}),{a:"c"});
 T(cx(0,2),y+28,FSZ,"Mengetahui :",{a:"c"});
 const ly=y+46;let maxLab=1;
 tt.forEach((t,i)=>{const[a,b]=DVXL_SLOT[i],w=xs[b]-xs[a]-6,ls=wrap(t.label,w,false);maxLab=Math.max(maxLab,ls.length);ls.forEach((s,k)=>T(cx(a,b),ly+k*LHT,FSZ,s,{a:"c"}))});
 const gy=ly+maxLab*LHT+4,ny=gy+66;
 tt.forEach((t,i)=>{const[a,b]=DVXL_SLOT[i],w=xs[b]-xs[a]-6,ls=wrap(t.nama,w,true);ls.forEach((s,k)=>T(cx(a,b),ny+k*LHT,FSZ,s,{b:1,a:"c"}));
  const g=t.nama?sigLookup(t.nama):"";if(g)tl.it.push({k:"g",src:g,cx:cx(a,b),cy:gy+30,w:Math.min(92,w),h:60,key:"X"+(i+1)})});
 /* stempel Manager (js/drv-stempel.js) bila dipilih "pasang juga di halaman 2": di atas tanda tangan Manajer, menimpa sebagian nama */
 if(S.stempel&&S.stempelXl){const ar=+S.stempelAr>0?+S.stempelAr:1,sw=Math.min(66,+S.stempelW||66),[a0,b0]=DVXL_SLOT[0];tl.it.push({k:"g",src:S.stempel,cx:cx(a0,b0)+2,cy:gy+40,w:sw,h:sw/ar,key:"ST"})}}
/* ---- halaman untuk daftar surat ---- */
function dvXlPages(list){if(!DVXL.on)return[];const ent=dvXlEntri(list);if(!ent.length)return[];const S=dvSet0(),tt=dvXlTtd();let out=[];
 try{dxKelompok(ent).forEach(g=>{const model={nama:g.nama,bulan:g.mk,entries:[],blockStart:null};dxMerge(model,g.list);out=out.concat(dvXlLayout(model,S,tt))})}catch(e){console.error("dvXlPages",e);return[]}
 return out}
/* ---- tampilan ---- */
function dvXlItemsHtml(items){const o=[];
 for(const e of items){
  if(e.k==="t"){const al=e.a==="c"?"width:500pt;text-align:center;":e.a==="r"?"width:500pt;text-align:right;":"",x=e.a==="c"?e.x-250:e.a==="r"?e.x-500:e.x;
   o.push(`<div class="dv-t" style="left:${x.toFixed(2)}pt;top:${e.y.toFixed(2)}pt;font-size:${e.s.toFixed(2)}pt;line-height:${(e.s*1.117).toFixed(2)}pt;${al}${e.b?"font-weight:bold;":""}">${esc(e.t)}</div>`)}
  else if(e.k==="l"){const h=e.y1===e.y2;o.push(`<div class="dv-l" style="left:${(h?e.x1:e.x1-e.w/2).toFixed(2)}pt;top:${(h?e.y1-e.w/2:e.y1).toFixed(2)}pt;width:${h?(e.x2-e.x1).toFixed(2):e.w}pt;height:${h?e.w:(e.y2-e.y1).toFixed(2)}pt"></div>`)}
  else if(e.k==="g")o.push(`<img class="dv-i dv-xg" alt="ttd" src="${e.src}" style="left:${(e.cx-e.w/2).toFixed(2)}pt;top:${(e.cy-e.h/2).toFixed(2)}pt;width:${e.w.toFixed(2)}pt;height:${e.h.toFixed(2)}pt">`)}
 return`<div class="dv-pg">${o.join("")}</div>`}
const dvXlJudul=(p,n,t)=>"Halaman 2 · Daftar Hadir Lembur Driver (Excel) · "+p.nama+" · "+xlBulanLabel(p.mk)+(t>1?" · hal. "+(n+1)+"/"+t:"");
function dvXlSheets(){const ps=dvXlPages(dvBatch);return ps.map((p,n)=>`<div class="lw xl" data-xl="${n}"><div class="lbar"><span class="lt">${esc(dvXlJudul(p,n,ps.length))}</span></div><div class="shwrap"><div class="shbox"><div class="sheet">${dvXlItemsHtml(p.items)}</div></div></div></div>`).join("")}
/* perbarui halaman Excel di tempat (dipanggil setiap input berubah) */
function dvXlRender(){const box=$("dv-sheets");if(!box)return;const ps=dvXlPages(dvBatch),ada=box.querySelectorAll(".lw.xl");
 if(ada.length===ps.length){ps.forEach((p,n)=>{ada[n].querySelector(".sheet").innerHTML=dvXlItemsHtml(p.items);ada[n].querySelector(".lt").textContent=dvXlJudul(p,n,ps.length)});return}
 ada.forEach(e=>e.remove());box.insertAdjacentHTML("beforeend",dvXlSheets());if(typeof dvFit==="function")dvFit()}
/* ---- PDF ---- */
async function dvXlPdfPage(pdf,pg){pdf.setTextColor(0,0,0);pdf.setDrawColor(0,0,0);const gambar=[];
 for(const e of pg.items){
  if(e.k==="t"){pdf.setFont("helvetica",e.b?"bold":"normal");pdf.setFontSize(e.s);pdf.text(pdfTxt(e.t),e.x,e.y+.905*e.s,{align:e.a==="c"?"center":e.a==="r"?"right":"left"})}
  else if(e.k==="l"){pdf.setLineWidth(e.w);pdf.line(e.x1,e.y1,e.x2,e.y2)}
  else if(e.k==="g")gambar.push(e)}
 for(const g of gambar){const im=await loadImg(g.src);if(!im)continue;const k=Math.min(g.w/(im.naturalWidth*.75),g.h/(im.naturalHeight*.75),1),w=im.naturalWidth*.75*k,h=im.naturalHeight*.75*k;
  try{pdf.addImage(g.src,"PNG",g.cx-w/2,g.cy-h/2,w,h)}catch(x){}}}
/* ---- panel pengaturan di tab Input ---- */
function dvXlBuildUi(){const box=$("dv-xlbox");if(!box)return;const tt=dvXlTtd(),nm=DB.sigs.map(p=>`<option value="${esc(p.name)}">`).join("");
 box.innerHTML=`<h4 class="sec">Halaman 2 · Daftar Hadir (Excel)</h4>
 <label class="xl-on"><input type="checkbox" id="dv-xlOn"${DVXL.on?" checked":""}> Tampilkan sebagai halaman ke-2 (otomatis dari surat; ikut Cetak dan PDF)</label>
 <p class="hint">Baris tabel, nama driver, bulan, jam, dan total terisi otomatis dari surat. Yang bisa diubah di sini hanya penandatangan dan tanggal pengesahan.</p>
 <datalist id="dv-dlXl">${nm}</datalist>
 <table class="t xlt"><tr><th>Jabatan</th><th>Nama penanda tangan</th><th></th></tr>${tt.map((t,i)=>`<tr><td><input data-xl-l="${i}" value="${esc(t.label)}" aria-label="Jabatan ${i+1}"></td><td><input data-xl-n="${i}" list="dv-dlXl" value="${esc(t.nama)}" aria-label="Nama ${i+1}"></td><td id="dv-xlOk${i}" class="xlok">${t.nama&&sigLookup(t.nama)?"\u2714 ttd":""}</td></tr>`).join("")}</table>
 <div class="fld"><label>Tanggal pengesahan</label><input type="date" id="dv-xlTgl" value="${esc(DVXL.tgl)}"><span class="hint">kosong = akhir bulan</span></div>
 <div class="acts"><button type="button" class="g" id="dv-xlReset">Kembalikan penandatangan ke bawaan (Pengaturan)</button></div>`}
function dvXlInit(){const box=$("dv-xlbox");if(!box||box._xl)return;box._xl=1;dvXlBuildUi();
 box.addEventListener("input",e=>{const t=e.target,d=t.dataset||{};
  if(t.id==="dv-xlTgl"){DVXL.tgl=t.value;dvXlSave();dvXlRender();return}
  const i=d.xlN!==undefined?+d.xlN:d.xlL!==undefined?+d.xlL:-1;if(i<0)return;
  const cur=dvXlTtd();DVXL.ttd=cur.map(x=>({...x}));if(d.xlN!==undefined){DVXL.ttd[i].nama=t.value;const ok=$("dv-xlOk"+i);if(ok)ok.textContent=t.value&&sigLookup(t.value)?"\u2714 ttd":""}else DVXL.ttd[i].label=t.value;
  dvXlSave();dvXlRender()});
 box.addEventListener("change",e=>{if(e.target.id==="dv-xlOn"){DVXL.on=e.target.checked;dvXlSave();if(typeof dvBuildSheets==="function"){dvBuildSheets();if(typeof dvUpdate==="function")dvUpdate()}}});
 box.addEventListener("click",e=>{if(e.target.id!=="dv-xlReset")return;DVXL.ttd=null;DVXL.tgl="";dvXlSave();dvXlBuildUi();dvXlRender()})}
document.addEventListener("DOMContentLoaded",dvXlInit);if(document.readyState!=="loading")dvXlInit();
