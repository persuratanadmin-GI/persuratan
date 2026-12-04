# Aplikasi Admin Surat Lembur

Aplikasi web statis (HTML + CSS + JavaScript, tanpa backend) untuk membuat **SPK PLN** dan **SPK Lembur PLN Nusa Daya**
dalam satu lembar A4 per surat, mengikuti template pada `Bahan_Proyek.pdf`.

Aplikasi ini adalah alat bantu administrasi. Persetujuan dan kewenangan pemberi perintah tetap mengikuti prosedur resmi.

## Menjalankan

**Cara termudah:** klik dua kali `index.html` (Chrome atau Edge). Tidak perlu instalasi dan tidak perlu internet,
karena semua pustaka sudah ada di folder `vendor/`.

**Lewat server lokal** (disarankan jika ingin alamat tetap):

```
npm start          # atau: python3 -m http.server 8080
```

lalu buka `http://localhost:8080`.

> Data tersimpan di penyimpanan browser per alamat. `index.html` dibuka langsung dari folder dan
> `http://localhost:8080` dianggap dua tempat berbeda, jadi pilih satu cara dan pakai terus.

## Struktur folder

```
index.html            kerangka halaman
css/style.css         design system antarmuka (bagian 1-13), template surat A4 (bagian 14, tidak diubah), aturan cetak, responsif
js/logo.js            logo PLN dan PLN Nusa Daya (diambil dari Bahan_Proyek.pdf)
js/config.js          nilai bawaan organisasi (kop, jabatan, pola nomor) dan data contoh fiktif
js/storage.js         penyimpanan (localStorage), struktur data bawaan, pengaturan bawaan
js/logic.js           fungsi murni: tanggal, durasi, parser WhatsApp, nomor surat
js/state.js           state surat aktif, daftar kolom formulir, tanda tangan otomatis
js/preview.js         pratinjau surat A4 dan penggeseran/ubah ukuran tanda tangan
js/ui.js              tab, input WhatsApp, simpan, cetak
js/multi.js           banyak surat dari satu pesan, daftar surat
js/pdf.js             ekspor PDF vektor (jsPDF) dan hapus semua riwayat
js/excel.js           inti integrasi Excel (ExcelJS): baca/tulis daftar lembur bulanan, total jam, terbilang
js/excel-ui.js        dialog "Simpan ke Excel": pilih file, cocokkan nama, rencana, simpan
js/manage.js          personel, tanda tangan per nama, riwayat, pengaturan, cadangan
js/main.js            inisialisasi
vendor/               jsPDF 2.5.1 dan ExcelJS 4.4.0 (lisensi MIT, lihat LICENSE-*.txt)
tests/                uji otomatis dan uji visual terhadap dokumen referensi
```

File JavaScript dimuat berurutan (lihat bagian bawah `index.html`). Semuanya memakai lingkup global yang sama,
jadi urutannya penting.

## Cara pakai singkat

1. **Tanda Tangan:** daftarkan nama dan gambar tanda tangan (misalnya pemberi perintah dan koordinator).
   Latar putih gambar otomatis dihapus. Jika nama pada surat sama dengan nama terdaftar, tanda tangan terpasang sendiri.
2. **Input:** isi manual, atau tab **Dari WhatsApp**, tempel pesan, tekan **Proses Pesan**, periksa hasilnya, lalu buat surat.
3. Satu pesan boleh berisi banyak blok. Blok dipisah baris kosong, atau oleh label yang berulang.
   Setiap blok menjadi satu surat. Blok tanpa nama memakai nama dari ID/NIP yang sama.
4. Tanda tangan di pratinjau bisa digeser (seret) dan diubah ukurannya (kotak biru di sudut, atau roda mouse).
5. Semua aksi ada di bar tombol di bawah formulir. Jika ada beberapa surat, angkanya tampil di label (misalnya **Simpan draft (8)**)
   dan aksinya berlaku untuk semua surat dalam daftar: **Simpan draft**, **Tandai selesai**, **Simpan ke Excel**, **Unduh PDF**
   (satu halaman A4 per surat), dan **Cetak**. Nama berkas PDF otomatis: beberapa surat menjadi
   `DAFTAR FILE LEMBUR NAMA PERSONEL BULAN TAHUN.pdf` (misalnya `... BUDI SANTOSO OKTOBER 2026.pdf`; lintas bulan menjadi
   `OKTOBER-NOVEMBER 2026`, lintas tahun `DESEMBER 2026-JANUARI 2027`), satu surat menjadi `LEMBUR NAMA PERSONEL DD BULAN YYYY.pdf`. **Surat baru** memulai surat kosong.
6. Surat tersimpan ada di tab **Riwayat** (cari, filter tanggal, buka, duplikat, hapus, hapus semua). Di panel pratinjau,
   tombol nomor meloncat ke surat tertentu, **PDF surat ini** mengunduh PDF hanya untuk surat yang dibuka, dan **Hapus surat ini**
   mengeluarkannya dari daftar. Di tab Riwayat, tombol **PDF** pada tiap baris mengunduh PDF surat itu.

Contoh pesan:

```
Nama: Budi Santoso
ID Operator: 123456789XYZ
Uraian Pekerjaan: Pemantauan CUI Parepare
Unit Kerja: ULTG Pare-Pare
Tanggal Lembur: 07 Agustus 2026
Jam lembur: 16:30-21:00
TL: Rahmat Hidayat

ID Operator: 123456789XYZ
Uraian Pekerjaan: Pemantauan trafo GI Barru
Tanggal Lembur: 09 Agustus 2026
Jam lembur: 16:30-18:00
TL: Hasan
```

**Pembaca pesan memahami makna label, bukan hanya penulisan persis.** Kata pada label dinilai menurut artinya (`SEM_L` di `js/logic.js`;
untuk SPPD `SP_VOC` di `js/sppd-logic.js`), sehingga `Maksud Lembur`, `Keperluan`, `Kegiatan Lembur`, `Perihal`, atau `Topik Kerjaan` terbaca sebagai uraian;
`Nama Atasan`, `Disetujui oleh`, `Supervisor` sebagai pemberi perintah; `Hari/Tgl`, `Tanggal Pelaksanaan` sebagai tanggal; `Waktu Pelaksanaan` sebagai jam;
`Nomor Induk Pegawai`, `NIK`, `No. ID` sebagai ID/NIP, dan seterusnya. Kata pengisi seperti "lembur", "kerja", "yang" diabaikan. Juga terbaca:
emoji/simbol di awal baris, nilai di baris berikutnya (`Nama:` lalu `Budi` di baris bawahnya), tanggal+jam dalam satu baris
(`Rabu, 7 Oktober 2026 (16.30-21.00 WITA)`), `Jam Mulai: 16.30 - 21.00`, nama hari di depan tanggal, singkatan bulan (`Agu`, `Ags`), dan nama tanpa label di baris awal.
Bila label memuat satu kata asing atau salah ketik, hasilnya tetap dibaca tetapi ditandai kuning (periksa); label tanpa makna yang jelas (mis. `Catatan:`) tidak ditebak.
Tabel alias lama (`ALIAS` pada `js/logic.js`) tetap dipakai lebih dulu. Label yang dikenali ada di `ALIAS` pada `js/logic.js` (misalnya `TL`, `Team Leader`, `Pemberi Perintah` untuk pemberi perintah).
Urutan baris bebas dan tanda ":" tidak wajib: `Nama: Budi`, `Nama = Budi`, `Nama - Budi`, dan `Nama Budi` semuanya terbaca,
termasuk `Tgl 10 Oktober 2026` dan `Jam 16:30-21:30`. Salah ketik ringan dimaklumi, dan hasil tebakan selalu ditandai kuning agar diperiksa.

## Simpan ke Excel (daftar lembur bulanan)

Surat yang dibuat bisa dicatat ke file Excel daftar lembur, dengan format seperti contoh (per orang: tanggal, jam masuk,
jam pulang, lembur, keterangan, lalu **Jumlah Jam Lembur** dan terbilangnya).

1. Buat surat (satu atau banyak), lalu klik **Simpan ke Excel** (di bawah formulir, di bar daftar surat, atau di tab Riwayat
   untuk surat yang tampil).
2. **Pilih file Excel...** untuk menambahkan ke file yang sudah ada, atau lewati untuk membuat file baru.
3. Periksa kolom **Nama di Excel**. Nama surat dicocokkan otomatis dengan nama di file (misalnya `Budi Santoso` dengan
   `MUH. BUDI SANTOSO`); ubah jika perlu. Pilihan Anda diingat untuk lain kali.
4. Periksa **Rencana** (berapa baris ditambah, berapa sudah ada, total jam per orang), lalu **Simpan Excel**.

Aturan yang dipakai:

- Satu sheet per bulan. Sheet bulan yang sama (dikenali dari tulisan `BULAN JULI 2026`) diperbarui; bulan baru membuat sheet baru
  yang meniru sheet terdekat (judul, lebar kolom, blok pengesahan lengkap dengan gambar tanda tangannya).
- Baris yang sama (orang, tanggal, jam masuk, jam pulang) tidak dimasukkan dua kali, jadi aman menyimpan berulang.
- Baris diurutkan menurut tanggal dan dinomori ulang; orang baru ditambahkan di bagian bawah.
- Jam lembur dihitung dari jam masuk dan pulang (lewat tengah malam ditangani). Total ditulis dengan kebiasaan di contoh:
  jam.menit (4 jam 45 menit = `4.45`) beserta teks terbilang. Teks terbilang berupa tulisan biasa, bukan rumus.
- Sheet bulan yang diperbarui ditulis ulang dengan gaya yang sama; sheet bulan lain tidak diubah.
- Nama berkas unduhan Excel selalu memuat bulan dan tahun: berkas baru `daftar-lembur-oktober-2026.xlsx` (lintas bulan `daftar-lembur-oktober-november-2026.xlsx`);
  berkas yang diperbarui `NAMA-diperbarui-oktober-2026.xlsx` (tidak digandakan bila nama berkas asli sudah memuat bulan dan tahunnya).
- Semua kolom tanggal memakai satu kolom isian hh/bb/tttt + kalender cepat (`js/tanggal-id.js`), sehingga tidak bergantung pada bahasa browser. Ketik angka saja (`07082026` menjadi 07/08/2026; juga `7-8-2026`, `7 Agustus 2026`, atau `0708` untuk tahun ini), atau klik ikon kalender / tekan panah bawah: pilih hari, geser bulan/tahun dengan panah, klik judul bulan untuk melompat ke bulan lain, tombol Hari ini dan Hapus. Nilai tetap disimpan sebagai ISO di input aslinya, jadi formulir, riwayat, dan Excel tidak berubah.
  Input `type="date"` aslinya tetap ada (disembunyikan) sebagai penyimpan nilai `YYYY-MM-DD`; kode lain tetap membaca/menulis `.value`.
  Bila ada input tanggal baru, cukup tulis `<input type="date">` biasa: pemilih Indonesia dipasang otomatis.
- Penyimpanan: di Chrome atau Edge (lewat `http://localhost` atau GitHub Pages) file yang dipilih ditimpa langsung setelah
  Anda memberi izin. Jika tidak memungkinkan (misalnya file sedang terbuka di Excel, atau browser lain), salinan
  `...-diperbarui.xlsx` diunduh dan Anda tinggal menggantinya.
- **Tutup file di Excel sebelum menyimpan**, dan simpan cadangan file asli pada pemakaian pertama.

Blok pengesahan (Mengetahui, jabatan, gambar tanda tangan, nama) untuk sheet baru terisi otomatis dari Pengaturan dan dari
sheet bulan terdekat, dan bisa diubah di dialog Simpan ke Excel (jabatan, nama, tanggal pengesahan). Jika nama sebuah kolom
diganti, gambar tanda tangan lamanya dibuang dan diganti gambar terdaftar atas nama baru (tab Tanda Tangan) bila ada.
Sheet bulan yang sudah ada tetap memakai blok pengesahannya sendiri. Nama pengesah bawaan ada di `js/config.js`
(`xlNama1`-`xlNama4`); kosongkan di sana jika repositori publik.

Batasan: format yang dibaca adalah format contoh (baris `NO` di kolom A, nama orang pada baris sendiri, baris `Jumlah Jam Lembur`).
Jam yang tertulis sebagai teks (misalnya `12.00.`) dibaca sebagai 12:00 pada sheet yang diperbarui. Gambar, bagan, atau
objek lain di luar blok pengesahan pada sheet yang diperbarui tidak ikut dipertahankan.

## Nilai bawaan dan pengaturan

Tab **Pengaturan** memuat kop surat, kota, zona waktu, koordinator default (kosong di versi ini; isi sendiri), jabatan personel default (PEMELIHARAAN),
jabatan pemberi perintah default (TL HAR JAR), serta pola dan nomor urut surat. Semuanya bisa diubah.

Nomor urut pada nomor surat ditulis **`....`** (diisi tangan setelah dicetak), sedangkan bagian lain tetap otomatis, misalnya
`..../ULTGPAREPARE/X/2026` dan `..../X/PLNND/2026`. Untuk angka urut otomatis (001, 002, ...), matikan **Nomor urut ditulis ....** di Pengaturan.
Pola nomor (`{n}/ULTGPAREPARE/{rom}/{yyyy}` dan `{n}/{rom}/PLNND/{yyyy}`) **hanya berdasarkan satu contoh dokumen**.
Konfirmasikan aturan sebenarnya, lalu ubah di Pengaturan atau di `defaults` pada `js/config.js`.

Nama koordinator sengaja dikosongkan di `js/config.js` agar tidak ikut terunggah ke repositori publik. Isi sekali di tab
**Pengaturan** (tersimpan di browser Anda), atau isi di `js/config.js` pada salinan pribadi yang tidak dipublikasikan.

## Template surat

- Posisi, ukuran huruf, garis, dan tabel diambil dari koordinat `Bahan_Proyek.pdf` (Letter, satuan pt).
- Di A4 isi diskalakan seragam setinggi halaman (x1,063) dan dipusatkan secara horizontal.
- Tampilan layar dan cetak: `css/style.css` (kelas `.pg`). PDF unduhan: `pdfLetter()` di `js/pdf.js`.
  Jika mengubah tata letak, ubah **keduanya** agar tetap sama.

## Penyimpanan, keamanan, dan batasan

- Data (personel, tanda tangan, riwayat, pengaturan) tersimpan di `localStorage` browser: **tidak dienkripsi**, hanya ada di
  browser dan perangkat itu, dan tidak dibagi antar admin. Gunakan **Ekspor JSON** (tab Pengaturan) secara berkala.
- Menghapus data situs di browser akan menghapus semuanya.
- Gambar tanda tangan hanya gambar, bukan tanda tangan elektronik tersertifikasi.
- Nomor urut hanya unik di satu browser. Untuk beberapa admin sekaligus diperlukan database bersama, login, dan
  penomoran di sisi server (misalnya Supabase atau Firebase paket gratis). Itu belum ada di sini.
- Logo masih resolusi rendah dari PDF contoh; ganti isi `js/logo.js` bila ada file logo resmi.
- Pada PDF unduhan, huruf kaki halaman memakai Helvetica (Calibri tidak tersedia), tanda pisah panjang (–) menjadi tanda hubung,
  dan simbol gunting digambar sebagai garis.
- Cetak lewat browser: pilih A4, margin **None**, skala **100%**, matikan header/footer, aktifkan background graphics.

## Hosting gratis (opsional)

Panduan langkah demi langkah untuk GitHub Pages ada di **PANDUAN-GITHUB-PAGES.md**.

Karena statis, folder ini bisa diunggah apa adanya:

- **GitHub Pages:** buat repositori, unggah isi folder, lalu Settings, Pages, branch `main`, folder `/ (root)`.
- **Netlify / Cloudflare Pages / Vercel:** tarik-lepas folder atau hubungkan repositori (tanpa perintah build, direktori publish = folder ini).

Perhatikan: situs publik bisa dibuka siapa saja yang tahu alamatnya (datanya tetap di browser masing-masing),
dan kuota serta ketentuan layanan gratis bisa berubah. Jangan mengunggah data personel atau tanda tangan asli ke repositori publik.

## Pengujian

```
npm install
npm test                                  # uji otomatis: parser, nama via NIP, durasi, nomor surat, ukuran A4, integrasi Excel
python tests/compare_template.py Bahan_Proyek.pdf hasil.pdf   # uji visual terhadap dokumen referensi (pip install pymupdf)
```

Uji logika parser dan durasi yang dulu berupa tombol di tab Pengaturan kini dijalankan oleh `npm test` (pernyataannya ada di `tests/fixtures/`).
Pada pengembangan, tata letak diverifikasi dengan Chrome headless terhadap `Bahan_Proyek.pdf`:
selisih garis dasar teks rata-rata 0,02 pt, ketebalan garis sama (0,85 pt setelah diskalakan).
Pengujian cetak pada printer dan browser Anda sendiri tetap perlu dilakukan sebelum dipakai sebagai arsip.


## Tombol modern

Tombol utama (**Surat baru**, **Unduh PDF**, **Simpan ke Excel**, dan tombol berwarna lain) kini berwarna solid bergradasi dengan kilau di sisi atas, bayangan berwarna, dan efek kilat saat disorot; **Surat baru** selalu berlabel dan sejelas Unduh PDF (biru terang; kuning petir di tema PLN). Tombol sekunder bergaya kaca tipis, tombol hapus bergaris merah, dan cincin fokus papan ketik lebih jelas. Di bar tombol yang sempit, Simpan draft/Tandai selesai/Cetak menjadi ikon (nama sebagai tooltip) dan "Simpan ke Excel" diringkas menjadi "Excel" supaya semua muat satu baris. Berkas: `css/tombol.css` (hapus satu baris `<link>` di `index.html` untuk kembali ke gaya sebelumnya). Hanya tampilan layar.

## Logo PLN dan tema PLN (listrik)

Ikon dokumen di header diganti **logo PLN** (di semua tema; berkas `assets/pln-logo.png`, juga dipakai sebagai ikon tab). Tombol tema di pojok kanan atas kini bergiliran **Terang -> Gelap -> PLN (listrik) -> Terang** (pilihan diingat di browser; judul tombol menyebut tema sekarang dan berikutnya). Tema PLN: header biru PLN dengan garis listrik kuning-sian yang berkilat pelan, petir samar, garis kuning di sisi atas kartu, progres kelengkapan kuning ke sian, dan latar kebiruan lembut. Hanya tampilan layar: lembar surat dan hasil Cetak/PDF tidak berubah. Berkas: `css/pln.css` (hapus satu baris `<link>` di `index.html` untuk membatalkan; logo kembali ke ikon dokumen).

## Tampilan panel input yang lebih lega

Panel input dibuat lebih lapang tanpa memperbesar ukurannya, dengan memadatkan "chrome" (bukan kolom isian): pilihan **Lembur TAD / Lembur Driver** digabung ke bar mode di header (empat tombol tetap: Lembur TAD, Lembur Driver, SPPD, Restitusi; posisinya tidak bergeser antarmode); legenda warna disembunyikan dan dibuka dengan tombol **i** di baris kelengkapan; kotak progres "kolom wajib terisi" menjadi satu baris tipis; bar tombol menjadi satu baris (draft, selesai, dan cetak tampil sebagai ikon dengan tooltip bila bar sempit); kotak pesan WhatsApp SPPD/Restitusi punya tombol **Ciutkan/Buka** (bawaan terbuka, pilihan diingat). Di layar 1366x768 area isian terlihat naik dari ±290 px menjadi ±470 px. Berkas: `css/ringkas.css` dan `js/ringkas.js` (dimuat paling akhir; menghapus keduanya mengembalikan tampilan semula).

## Surat Lembur Driver

Di mode **Surat Lembur** ada pilihan **Lembur TAD** (surat SPK yang sudah ada) dan **Lembur Driver**. Lembur Driver memakai template `Form Surat Lembur Driver.pdf`
(perihal Permintaan Lembur Driver kepada Direktur PT. Bumi Jasa Utama) dan Excel `Absensi Lembur Driver ULTG Parepare.xlsx`. Fungsinya sama dengan Lembur TAD:
input manual atau dari WhatsApp (banyak surat sekaligus), pratinjau A4, tanda tangan dan paraf yang bisa digeser, simpan draft/selesai, riwayat, cetak, PDF, cadangan JSON.

- **Isi surat:** tanggal lembur (tampil sebagai Hari / Tanggal), jam (Pukul), Tujuan, dan pemberi perintah (TL). Manager yang mengetahui tetap (Pengaturan).
- **Paraf:** diunggah sekali di **Pengaturan** Lembur Driver (dipotong rapat otomatis, gaya paraf SPPD) dan tampil di garis "Paraf" ujung bawah setiap surat. Posisi/ukuran bisa diatur per surat dengan mengklik parafnya di pratinjau. Tab Tanda Tangan hanya untuk tanda tangan.
- **Nama driver** tidak tampil di surat (templatenya memang tanpa nama); dipakai untuk Excel dan nama berkas. Beberapa driver dipisah koma dan masing-masing dicatat di Excel.
- **WhatsApp:** label dikenali menurut makna, termasuk `Driver:`, `Hari/Tanggal`, `Waktu` (atau `Pukul`/`Jam`), `Uraian Tugas` (atau `Tujuan`), `TL`. Contoh: `Driver: Syahrul` / `Hari/Tanggal: 7 Agustus 2026` / `Waktu: 16.30-21.00` / `Uraian Tugas: ...` / `TL: ...`. Di form dan di surat, label barisnya adalah **Waktu** dan **Uraian Tugas**.
- **PDF:** satu berkas, satu halaman A4 per surat (`LEMBUR DRIVER NAMA DD BULAN YYYY.pdf`; beberapa surat: `DAFTAR FILE LEMBUR DRIVER ... BULAN TAHUN.pdf`).
- **Simpan ke Excel:** pilih file contoh (atau tanpa file: dibuat baru). Satu sheet per driver (NAMA, BULAN, tabel NO/HARI/TANGGAL/JAM/LEMBUR/KETERANGAN, JUMLAH JAM LEMBUR, blok pengesahan).
  Sheet driver dicari dari nama dan bulan; baris sama dilewati; baris diurutkan; tabel minimal 10 baris dan bertambah bila lebih; driver yang sudah punya sheet bulan lain mendapat sheet baru `NAMA BULAN TAHUN`.
  Total jam ditulis jam.menit beserta terbilang, seperti Excel HAR.
- Data driver disimpan terpisah (localStorage `driver.v1`); daftar tanda tangan dipakai bersama modul lain.
- Berkas: `js/drv-logic.js` (parser, tata letak), `js/drv.js` (antarmuka), `js/drv-excel.js` (Excel), `js/drv-assets.js` (kop), `css/driver.css`
  (disalin dari aturan SPPD oleh `tools/mirror_css_driver.py`), uji: `node tests/drv.test.js`.

## Surat Perintah Perjalanan Dinas (SPPD)

Tombol **SPPD** di pojok atas beralih ke mode SPPD (tombol **Surat Lembur** kembali ke mode lama; keduanya tidak saling mengubah).
Tata letak mengikuti `Format Surat Dinas.docx` (satu A4 per surat, pratinjau dan PDF memakai daftar elemen yang sama).

1. **Pegawai:** tab Pegawai, **Impor dari Excel** (kolom NAMA dan NIP; GRADE dan JABATAN/PEKERJAAN bila ada). Data digabung per NIP dan
   hanya tersimpan di browser (kunci `sppd.v1`), tidak ikut di kode. Bisa juga ditambah/diedit manual.
2. **Pengaturan:** pejabat yang memberi perintah (baris 1 dan blok tanda tangan) dan General Manager bersifat tetap di semua surat; ubah hanya lewat tab Pengaturan.
   Bawaan: Kamran, grade 17, NIP 7493103F. Jika repositori publik, kosongkan NIP di `js/sppd-logic.js` (SP_DEF) lalu isi lewat Pengaturan.
3. **Input:** tempel pesan WhatsApp lalu **Proses Pesan**. Contoh:

```
Form SPPD:
Personil :
1. Ikhwan

Destinasi SPPD : Parepare - Pinrang
Maksud SPPD : Koordinasi TJSL TPS3R Tadokkong
Estimasi : 1 hari
Tanggal : 13 Oktober 2026
Transportasi : Kendaraan dinas PP
```

   Aturan: satu personil = satu surat. Di formulir, mengetik nama (mis. "ikhwan", "samsu alam") otomatis mengisi Grade, NIP, dan Jabatan dari
   daftar pegawai (jabatan diberi akhiran unit dari Pengaturan). "Pinrang" menjadi "Kab. Pinrang"; Parepare/Makassar/Palopo menjadi "Kota ...".
   Baris 7 (Urgensi) selalu "Melaksanakan " + isi baris 3 (Maksud). Lama perjalanan selalu mengikuti tanggal berangkat dan tanggal kembali
   (mengubah tanggal berangkat menggeser tanggal kembali dengan lama yang sama; mengubah tanggal kembali menghitung ulang lama).
   "Pada tanggal" di kanan bawah selalu sama dengan tanggal berangkat. Rentang seperti "13-15 Oktober 2026" juga dibaca. Beberapa blok
   (diawali "Form SPPD:" atau label berulang) menjadi beberapa surat.
4. Tanda tangan memakai tab **Tanda Tangan** yang sama dengan surat lembur (tombol **Kelola tanda tangan**). Tanda tangan di pratinjau bisa
   digeser dan diubah ukurannya. Nama berkas PDF: `SPPD NAMA DD BULAN YYYY.pdf`.
5. Riwayat SPPD dan cadangan JSON ada di tab Riwayat/Pengaturan. Uji otomatis: `node tests/sppd.test.js`.

## Catatan pembaruan SPPD

- **Paraf otomatis pas.** Saat gambar paraf diunggah, ruang kosong, latar, dan bayangan/noise foto di tepinya dibuang, lalu gambar dipotong rapat ke goresan tinta, lalu ukuran
  (tinggi 13 pt, lebar maks 26 pt, jarak 2 pt dari nama, rasio asli terjaga) dan posisinya (menempel di kanan nama pejabat, sebaris dengan nama)
  dihitung otomatis. Paraf lama yang sudah tersimpan dirapikan otomatis sekali saat aplikasi dibuka. Geser/ubah ukuran manual per surat tetap bisa, tetapi setiap unggah paraf baru mereset geseran lama.
- **Unduh PDF satu per satu.** "Unduh semua PDF" membuat 1 file PDF per surat (tidak digabung). Nama file:
  `SURAT PERINTAH PERJALANAN DINAS UPT MAKASSAR NAMA PEGAWAI (SPPD 5-7 OKTOBER).pdf`
  (satu hari: `(SPPD 13 OKTOBER)`; lintas bulan: `(SPPD 30 OKTOBER-2 NOVEMBER)`; nama kembar diberi akhiran `(2)`, `(3)`).


## Catatan tampilan

- Antarmuka memakai design system berbasis CSS custom properties (`:root` di `css/style.css`); template surat A4 dan SPPD dipisah dan tidak terpengaruh.
- Footer kredit "© 2026 - Dirancang dan Dikembangkan Oleh Mahasiswa ITH · 231011116" berada di `index.html` (`<footer class="app-foot">`), di luar panel dan lembar surat, sehingga tidak ikut PDF, cetak, maupun Excel.
- Tema terang saja; mode gelap otomatis dari sistem tidak lagi dipakai.

## Modul Restitusi SPPD (tombol "Restitusi" di header)

Paraf pejabat (SAMSU ALAM) pada **Remburse Lumsum**: unggah di **Pengaturan** Restitusi; tampil di ujung kanan bawah (garis "Paraf") dengan gaya paraf SPPD, dan bisa digeser per surat dengan mengklik parafnya di pratinjau.

**Lampiran foto/file (struk dll):** tombol **+ Tambah foto / file** ada di preview, tepat di bawah surat Blangko SPPD tiap pegawai (JPG, PNG, WEBP; file PDF belum didukung). Tiap foto menjadi satu halaman yang UKURANNYA MENGIKUTI FOTO (bukan A4; piksel x 0,5 pt, sekitar 144 dpi) dan ukurannya bisa diubah manual 10-400% di bar atas halaman, beserta tombol urutan naik/turun dan hapus. Halaman lampiran ikut dalam PDF gabungan satu file per pegawai (atau file "LAMPIRAN ..." bila memilih pisah per surat); saat Cetak, foto disesuaikan muat di kertas A4. Kotak **Lampiran foto** di Keluaran mengatur ikut/tidaknya. Foto disimpan di IndexedDB browser (bukan localStorage), diperkecil maksimal 1800 px, dan tetap ada setelah dimuat ulang.
Satu pesan WhatsApp (format sama dengan Form SPPD) mengisi tiga surat: **Remburse Lumsum (Form 3)**, **Surat Pernyataan**, dan **Blangko SPPD (Lampiran VII)**.
- Pegawai memakai daftar pegawai SPPD; tanda tangan memakai tanda tangan terdaftar (Surat Lembur/SPPD). Tidak ada data ganda.
- Remburse: nominal diisi manual; Jumlah dan Total otomatis; keterangan otomatis "-" bila kosong, "Cash" bila ada (bisa diubah).
- Pernyataan: kutipan maksud dan tanggal mengikuti Remburse. Kolom biru = manual; kosongkan = kembali otomatis.
- Blangko: stempel dan pejabat per lokasi didaftarkan sekali di tab **Lokasi**; dicocokkan otomatis dari nama tempat tujuan (kata kunci).
- Data tersimpan di localStorage `restitusi.v1` (terpisah dari `lembur.v1` dan `sppd.v1`). Aset gambar: `js/rs-assets.js`.
- Uji: `node tests/rs.test.js`. CSS panel disalin dari aturan SPPD lewat `tools/mirror_css.py`.

## Ganti logo PLN Nusa Daya (surat Lembur TAD)

Di tab **Pengaturan** Lembur TAD, bagian Kop surat, tombol **Unggah foto logo** mengganti logo PLN Nusa Daya di blok bawah surat (pratinjau, cetak, dan PDF). Format PNG, JPG, atau WEBP (maks 3 MB); gambar diperkecil, margin kosong/putih dipotong otomatis, dan proporsinya dijaga. Penggeser **Ukuran** (50-200%) menyesuaikan besarnya, dan **Pakai logo bawaan** mengembalikan logo semula. Logo tersimpan di pengaturan (`logoNd`), jadi ikut Ekspor/Impor JSON. Logo PLN di blok atas tidak berubah.

## Efek bertema listrik/PLN

Lapisan animasi halus bertema listrik (`css/listrik.css` dan `js/listrik.js`) berlaku di semua tema: gelombang denyut dan garis arus yang berjalan pelan di header, logo PLN yang menarik napas dengan cahaya kuning, aliran energi di bar kelengkapan, lonjakan arus tipis saat pindah mode, bar arus di tepi atas layar saat PDF diproses, dan percikan lembut pada tombol utama. Semuanya hanya tampilan layar (tidak menyentuh lembar surat, cetak, atau PDF) dan hanya memakai transform/opacity.

Tombol bergambar gelombang di pojok kanan atas header menyalakan atau mematikan efek (tersimpan di browser). Efek otomatis mati bila sistem meminta "kurangi gerakan". Untuk menghapusnya sepenuhnya, hapus baris `listrik.css` dan `listrik.js` di `index.html`.


## Lembur Pegawai (Form 01-05 dan Form Kendali Anggaran)
Tombol **Lembur Pegawai** di header (di samping Lembur TAD dan Lembur Driver). Formatnya mengikuti Lampiran III-VIII "Pedoman Pelaksanaan Lembur Baru Pegawai" (10 November 2026):
Form 01 Surat Usulan, Form 02 Surat Permohonan, Form 03 Surat Perintah Lembur, Form 04 Surat Pernyataan Menyetujui, Form 05 Laporan Realisasi, dan Form Kendali Anggaran (Lampiran VIII).
- **Satu isian, banyak form.** Nama pegawai, tanggal, jam, lokasi, dan rincian pekerjaan dipakai di semua form. Form 03, 04, 05 dibuat per pegawai per tanggal; Form 01, 02, dan Kendali Anggaran merangkum seluruh daftar surat.
- **Keluaran.** Bar "Keluaran" di atas pratinjau berupa dropdown yang terlipat secara bawaan (ringkasannya menampilkan jumlah form, susunan, dan bentuk PDF); klik untuk membuka. Isinya memilih form yang dibuat, susunan halaman (per form atau per pegawai), dan bentuk PDF (satu berkas gabungan atau satu berkas per form). Urutan halaman mengikuti pedoman.
- **Tab Pegawai** menyimpan NIP, Person Grade, Position Grade, dan jabatan (bisa tempel banyak baris dari Excel). Pesan WhatsApp mengisinya otomatis bila pegawai sudah terdaftar.
- **Nomor surat perintah** cukup diisi nomor urut (mis. 123); sistem menyusun `123/SDM.06.01/<kode unit>/<tahun>` dan memakainya juga di Form 04 dan 05. Tahun mengikuti tanggal surat.
- **Pengaturan**: nama unit, penandatangan (Manager UPT, Asman/MUL, MD/MDPU), dan data Form Kendali Anggaran (pagu, realisasi bulan lalu, estimasi bulan ini; saldo dihitung otomatis, estimasi kosong = jumlah estimasi biaya Form 02). Nama penandatangan harus sama dengan tab Tanda Tangan agar gambar tanda tangan terpasang; tanda tangan bisa digeser dan diubah ukurannya seperti mode lain.
- **Kejadian penting (Form 05 butir 6)** dibiarkan kosong (titik-titik) bila tidak diisi.
- Data tersimpan terpisah di browser (`pegawai.v1`); ada ekspor/impor JSON di tab Pengaturan. Berkas: `js/pg-logic.js` (tata letak), `js/pg.js` (antarmuka), `css/pegawai.css`. Uji: `node tests/pegawai-regression.js`.
- **Eviden Lembur (foto).** Di paling bawah formulir Input ada bagian "Eviden Lembur (foto)". Foto yang dipilih (maks. 12 per surat, otomatis dikecilkan) dicetak pada halaman A4 berjudul **EVIDEN LEMBUR** (judul di tengah, di bawahnya nama, tanggal, dan lokasi), diletakkan di paling akhir paket (setelah Form Kendali Anggaran). Pilihan "Foto per halaman" (otomatis, 1, 2, 4, atau 6) mengatur susunan; klik sebuah miniatur untuk mengatur ukurannya (20-250%) dan menggeser urutannya. Foto juga bisa diedit **langsung di surat**, seperti tanda tangan: seret untuk menggeser, tarik kotak biru di sudut kanan bawah atau putar roda mouse untuk ukuran, tombol panah untuk geser halus (Shift = lebih jauh). Posisi dan ukuran yang tampil di pratinjau sama dengan di PDF dan cetak. Pegawai tanpa foto tidak mendapat halaman Eviden. Kotak "Eviden" di bar Keluaran mematikan/menyalakan halaman ini. Bila penyimpanan browser penuh, foto tidak ikut tersimpan di riwayat (tetap ikut PDF selama surat terbuka).

## Urutan tombol mode dan nama Lembur TAD
Tombol mode di header berurutan: **SPPD | Lembur Pegawai | Restitusi | Lembur TAD | Lembur Driver**. Mode yang sebelumnya bernama *Lembur HAR* kini bernama **Lembur TAD** (hanya nama tampilan; data, penyimpanan, dan fungsi tidak berubah).
- **Logo PLN di kanan atas.** Setiap halaman Lembur Pegawai (Form 01-05, Kendali Anggaran, dan Eviden) memakai logo PLN di pojok kanan atas, dan seluruh isi halaman diturunkan satu baris (14,2 pt) agar ada ruangnya. Tab Pengaturan, kolom "Logo PLN di kanan atas setiap halaman", dapat menyembunyikannya (isi kembali ke posisi semula).

## Lembur Driver: halaman 2 (Daftar Hadir Excel)
Di mode Lembur Driver, panel surat, Cetak, dan PDF kini menampilkan **halaman ke-2: "Daftar Hadir Lembur Tenaga Alih Daya Driver"** (tampilan sheet Excel) tepat setelah surat.
- **Otomatis dari surat.** Nama driver, bulan, hari, tanggal, jam masuk/pulang, lembur, keterangan (tujuan), jumlah jam beserta terbilang diambil dari surat; tidak ada input manual. Beberapa surat sekaligus menjadi baris-baris di halaman yang sama; beda driver atau beda bulan menjadi halaman Excel terpisah (sama dengan sheet yang ditulis tombol "Simpan ke Excel"). Surat yang belum lengkap (driver, tanggal, jam) tidak dimasukkan. Bila baris lebih dari satu halaman, tabel berlanjut ke halaman berikutnya.
- **Yang bisa diubah manual:** jabatan dan nama empat penanda tangan serta tanggal pengesahan, di kotak "Halaman 2 · Daftar Hadir (Excel)" di bawah formulir tab Input. Nilai awalnya dari Pengaturan (xlLbl1-4, xlNama1-4); tombol "Kembalikan ... ke bawaan" membatalkan perubahan. Gambar tanda tangan terpasang bila nama sama dengan nama di tab Tanda Tangan.
- Kotak "Tampilkan sebagai halaman ke-2" mematikan halaman ini (tidak ikut panel, cetak, dan PDF). Berkas: `js/drv-xlpage.js`, `css/drv-xl.css`; uji: `node tests/driver-xl-regression.js`.

## Lembur Driver: stempel Manager
Di **Pengaturan Lembur Driver**, bagian "Stempel Manager": unggah foto atau gambar stempel (JPG/PNG/WEBP, maks 12 MB). Latar putih kertas dan bayangan foto dihapus otomatis (jadi transparan, warna tinta dipertahankan, dipotong rapat), lalu stempel dipasang di blok **Mengetahui** dan menimpa sebagian tanda tangan/nama Manager.
- **Kekuatan hapus latar** (naikkan bila masih ada bayangan; turunkan bila tinta pudar ikut hilang) dan **ukuran awal** diatur dengan slider; foto asli (dikecilkan) disimpan sehingga bisa disetel ulang tanpa mengunggah lagi.
- **Per surat:** klik stempel di pratinjau lalu seret (geser), roda mouse atau kotak biru (ukuran), seperti tanda tangan dan paraf. Posisi tersimpan bersama surat.
- **Halaman 2 (Excel):** kotak "Pasang juga di halaman 2" memasang stempel di bawah Manajer pada Daftar Hadir (nonaktif secara bawaan).
- Stempel ikut cetak dan PDF; "Hapus stempel" menghapusnya dari semua surat. Berkas: `js/drv-stempel.js`; uji: `node tests/driver-stempel-regression.js`.
