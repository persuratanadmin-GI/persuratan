"use strict";
/* Lembur Driver - stempel Manager ULTG: unggah foto stempel di Pengaturan, latar kertas dihapus otomatis (jadi transparan),
   lalu dipasang di blok "Mengetahui" (menimpa tanda tangan/nama Manager). Posisi dan ukuran dapat digeser per surat di pratinjau,
   persis seperti tanda tangan dan paraf (kunci "ST" pada sigPos). Pengaturan disimpan di DVDB.settings:
   stempel (PNG transparan), stempelAr (lebar/tinggi), stempelOrig (foto asli yang sudah dikecilkan, untuk menyetel ulang),
   stempelS (kekuatan hapus latar 0-100), stempelW (lebar awal pt), stempelXl (pasang juga di halaman 2 Excel). */
const DVST_MAX=640;
/* foto -> PNG transparan: alpha dari selisih terang dan warna terhadap warna kertas, warna tinta dipulihkan, lalu dipotong rapat */
function dvStProses(im,s){const W0=im.naturalWidth||im.width,H0=im.naturalHeight||im.height;if(!W0||!H0)return null;
 const k=Math.min(1,DVST_MAX/Math.max(W0,H0)),W=Math.max(1,Math.round(W0*k)),H=Math.max(1,Math.round(H0*k)),cv=document.createElement("canvas");cv.width=W;cv.height=H;
 const cx=cv.getContext("2d",{willReadFrequently:true});cx.fillStyle="#fff";cx.fillRect(0,0,W,H);cx.drawImage(im,0,0,W,H);
 const id=cx.getImageData(0,0,W,H),p=id.data,N=W*H,Y=new Float32Array(N);
 for(let i=0;i<N;i++){const o=i*4;Y[i]=.299*p[o]+.587*p[o+1]+.114*p[o+2]}
 /* terang kertas = persentil ke-92 dari sampel luminans (tahan terhadap bayangan dan noise) */
 const smp=[];const step=Math.max(1,Math.floor(N/20000));for(let i=0;i<N;i+=step)smp.push(Y[i]);smp.sort((a,b)=>a-b);
 const paper=Math.max(120,smp[Math.floor(smp.length*.92)]||240);
 const kuat=Math.min(100,Math.max(0,+s||0)),t0=paper-8-.45*kuat,t1=t0-60;
 let x0=W,y0=H,x1=-1,y1=-1;
 for(let i=0;i<N;i++){const o=i*4,r=p[o],g=p[o+1],b=p[o+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),chroma=mx-mn;
  const aL=Math.min(1,Math.max(0,(t0-Y[i])/(t0-t1))),aC=Math.min(1,Math.max(0,(chroma-28)/60)),a=Math.max(aL,aC*(Y[i]<paper-6?1:0));
  if(a<=.02){p[o+3]=0;continue}
  /* pulihkan warna tinta murni: piksel = tinta*a + kertas*(1-a) */
  p[o]=Math.min(255,Math.max(0,(r-paper*(1-a))/a));p[o+1]=Math.min(255,Math.max(0,(g-paper*(1-a))/a));p[o+2]=Math.min(255,Math.max(0,(b-paper*(1-a))/a));p[o+3]=Math.round(a*255);
  if(a>.25){const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<0)return{src:cv.toDataURL("image/png"),ar:W/H,kosong:true};
 cx.putImageData(id,0,0);const pad=2;x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(W-1,x1+pad);y1=Math.min(H-1,y1+pad);
 const w=x1-x0+1,h=y1-y0+1,o2=document.createElement("canvas");o2.width=w;o2.height=h;o2.getContext("2d").drawImage(cv,x0,y0,w,h,0,0,w,h);
 return{src:o2.toDataURL("image/png"),ar:w/h}}
/* berkas -> gambar asli yang dikecilkan (JPEG) agar bisa disetel ulang tanpa mengunggah lagi */
function dvStBaca(f){return new Promise((res,rej)=>{if(!f)return rej(new Error("Tidak ada berkas."));if(!/^image\//.test(f.type)){return rej(new Error("File harus gambar (JPG, PNG, atau WEBP)."))}if(f.size>12*1048576)return rej(new Error("Ukuran maksimum 12 MB."));
 const u=URL.createObjectURL(f),im=new Image;im.onload=()=>{const k=Math.min(1,DVST_MAX*1.25/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
  const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",.9))};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("Gambar tidak dapat dibaca."))};im.src=u})}
const dvStMuat=src=>new Promise(res=>{const im=new Image;im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src});
function dvStempelBlok(){return`<h4 class="sec">Stempel Manager (tampil di "Mengetahui", menimpa tanda tangan dan nama Manager)</h4><div class="fld fw" id="dv-stBox">
 <label>Foto atau gambar stempel (JPG/PNG/WEBP, maks 12 MB)</label><input type="file" id="dv-stFile" accept="image/*">
 <div class="stp-prev"><img id="dv-stImg" alt="Stempel" hidden></div>
 <div id="dv-stCtl" hidden>
  <label class="stp-r">Hapus latar kertas <input type="range" id="dv-stS" min="0" max="100" step="1"><b id="dv-stSv"></b></label>
  <label class="stp-r">Ukuran awal (lebar) <input type="range" id="dv-stW" min="40" max="150" step="2"><b id="dv-stWv"></b></label>
  <label class="stp-c"><input type="checkbox" id="dv-stXl"> Pasang juga di halaman 2 (Daftar Hadir Excel), di bawah Manajer</label>
  <div class="acts"><button type="button" class="d" id="dv-stDel">Hapus stempel</button></div>
 </div>
 <p class="hint">Foto stempel di atas kertas putih sudah cukup; latar putih otomatis dihapus. Geser kekuatan hapus latar bila masih ada bayangan (naikkan) atau tinta pudar ikut hilang (turunkan). Setelah itu posisi dan ukuran tiap surat diatur dengan mengklik stempel di pratinjau (seret, roda mouse, atau kotak biru di sudut).</p></div>`}
function dvStempelUi(){const S=DVDB.settings,im=$("dv-stImg"),ctl=$("dv-stCtl");if(!im)return;const ada=!!S.stempel;
 if(ada){im.src=S.stempel;im.hidden=false}else{im.removeAttribute("src");im.hidden=true}ctl.hidden=!ada;
 if(ada){$("dv-stS").value=S.stempelS!=null?S.stempelS:50;$("dv-stSv").textContent=$("dv-stS").value;$("dv-stW").value=S.stempelW||80;$("dv-stWv").textContent=$("dv-stW").value+" pt";$("dv-stXl").checked=!!S.stempelXl;$("dv-stS").disabled=!S.stempelOrig}}
function dvStReset(){[dvCur,...dvBatch].forEach(c=>{if(c&&c.sigPos)delete c.sigPos.ST})}
let dvStRaf=0;
function dvStTerapkan(simpan){const S=DVDB.settings;if(!S.stempelOrig)return;dvStMuat(S.stempelOrig).then(im=>{if(!im)return;const r=dvStProses(im,S.stempelS!=null?S.stempelS:50);if(!r)return;S.stempel=r.src;S.stempelAr=r.ar;
 const pv=$("dv-stImg");if(pv){pv.src=r.src;pv.hidden=false}if(simpan)dvSave();const ct=$("dv-stCtl");if(ct&&ct.hidden)dvStempelUi();dvUpdate();if(r.kosong)toast("Stempel tidak terdeteksi: turunkan 'Hapus latar kertas' atau pakai foto yang lebih jelas.")})}
$("dv-seForm").addEventListener("change",async e=>{const t=e.target;
 if(t.id==="dv-stFile"){const f=t.files[0];t.value="";try{const orig=await dvStBaca(f);DVDB.settings.stempelOrig=orig;if(DVDB.settings.stempelS==null)DVDB.settings.stempelS=50;if(!DVDB.settings.stempelW)DVDB.settings.stempelW=80;dvStReset();dvStTerapkan(true);dvStempelUi();toast("Stempel tersimpan.")}catch(x){toast(x.message||"Gagal membaca gambar.")}return}
 if(t.id==="dv-stS"){DVDB.settings.stempelS=+t.value;dvStTerapkan(true);return}
 if(t.id==="dv-stW"){DVDB.settings.stempelW=+t.value;dvSave();dvUpdate();return}
 if(t.id==="dv-stXl"){DVDB.settings.stempelXl=t.checked;dvSave();if(typeof dvXlRender==="function")dvXlRender();return}});
$("dv-seForm").addEventListener("input",e=>{const t=e.target;
 if(t.id==="dv-stS"){$("dv-stSv").textContent=t.value;DVDB.settings.stempelS=+t.value;cancelAnimationFrame(dvStRaf);dvStRaf=requestAnimationFrame(()=>dvStTerapkan(false));return}
 if(t.id==="dv-stW"){$("dv-stWv").textContent=t.value+" pt";DVDB.settings.stempelW=+t.value;dvUpdate()}});
$("dv-seForm").addEventListener("click",async e=>{if(e.target.id!=="dv-stDel")return;if(!await ask("Hapus stempel dari semua surat?"))return;
 ["stempel","stempelAr","stempelOrig","stempelS","stempelW","stempelXl"].forEach(k=>delete DVDB.settings[k]);dvStReset();dvSave();dvStempelUi();dvUpdate();if(typeof dvXlRender==="function")dvXlRender();toast("Stempel dihapus.")});
