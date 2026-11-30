# Split App — Patungan App

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-brightgreen)](https://ifa-pdn.github.io/split-app/)

## 日本語

2人以上で使う割り勘・支出記録アプリ。同居人同士、パートナー、旅行グループなど、毎日の出費を記録して均等に割り、誰が誰にいくら払うか一目で分かる。実生活で毎日使うために作ったアプリで、サンプルプロジェクトではない。

### このプロジェクトについて

共有の家計支出を、メモやチャットのやり取りに頼らず記録するために作った。デモでもチュートリアルでもなく、実際に毎日使っているツールで、食費・掃除用品・薬などの共有出費を記録し、月末に精算している。袋代と税金を別枠にした仕様や、精算の支払い済み管理といった細部は、仕様書からではなく毎日の実使用から生まれた。デザインは落ち着いた森のグリーンを基調に、手描き風に少し揺れた角丸で、表計算っぽくない、温かく個人的な雰囲気を目指した。

### 機能

- **ログイン必須** — Firebase Authentication。共有アカウントだけが読み書きでき、未認証のアクセスは Realtime Database のルールで拒否される
- **複数の支出ノート** — 月ごと・旅行ごとなど、ノートを分けて管理できる
- **5つのカテゴリー** — 食費、掃除用品、薬、アメニティ、その他
- **袋代・税金** — 各記録で商品金額とは別に記録できる
- **カテゴリー別集計** — カテゴリーごとの支出が一目で分かる
- **均等割りの精算** — 2人でもグループでも、ノート内の全員の残高を自動計算し、精算を支払い済みにできる
- **リアルタイム同期** — Firebase Realtime Database で入力が即座に反映される
- **画像として書き出し** — まとめを画像で保存できる
- **3言語UI** — インドネシア語、英語、日本語
- **PWA** — インストール可能で、Service Worker がアプリ本体をキャッシュする

### 技術スタック

| 層 | 技術 |
| --- | --- |
| フロントエンド | JavaScript（バニラ、フレームワークなし） |
| 認証 | Firebase Authentication |
| データベース | Firebase Realtime Database |
| オフライン / インストール | Service Worker（PWA） |

### 仕組み

1. 共有アカウントでログインする。
2. 支出ノートを選び、記録を追加する（払った人、金額、日付、カテゴリー、必要なら袋代と税金）。
3. アプリが各自の支払い合計を集計し、ノート内の全員で均等に割った残高を表示する。
4. 精算のときは残高を支払い済みにマークする。記録は支払い済みとして残る。

Service Worker がキャッシュするのはアプリ本体だけで、支出データは常にデータベースから取得するので、表示は常に最新になる。

### ローカルで動かす

`index.html` を直接開かないこと。ES モジュールと Firebase を使うため、`file://` ではブラウザにブロックされる。ローカルサーバーで動かす：

```bash
git clone https://github.com/ifa-pdn/split-app.git
cd split-app
python3 -m http.server 8080
# http://localhost:8080 を開く
```

または VS Code の Live Server 拡張でも可。使うには共有アカウントでログインする。下のデモ版はアカウント不要。

### プロジェクト構成

```
split-app/
├── index.html
├── script.js          # アプリ本体（Firebase Auth + Realtime Database）
├── style.css
├── manifest.json
├── sw.js              # Service Worker（PWA）
├── icon-192.png / icon-512.png / apple-touch-icon.png / title-icon.png
├── .gitignore
└── docs/              # デモ版（GitHub Pages で公開）
    ├── （同じアプリファイル。Firebase を firebase-shim.js に置き換え）
    └── firebase-shim.js   # Firebase の代わりの localStorage 層。サンプルデータのみ
```

### デモ

デモ版は `docs/` フォルダから GitHub Pages で公開している：

**https://ifa-pdn.github.io/split-app/**

ブラウザだけで完結する。Firebase を localStorage の層（`docs/firebase-shim.js`）に置き換え、サンプルデータ（2人のノートと、3人の旅行ノート）を入れ、ログインは何でも通る。デモで何をしても本番データには一切触れない。本番アプリ自体は非公開で、ここにはリンクしていない。

### 備考

- このリポジトリは、毎日使っている実アプリの公開用。本番のデプロイは別で、非公開。
- コード内の Firebase API キーは設計上公開のもの。アクセスは鍵を隠すのではなく、Firebase Authentication とデータベースルールで守っている。

### 今後の改善アイデア

- **精算ステータスの変更を受け取る人だけに制限する** — 現在は、ログインした人なら誰でも精算の「支払い済み」を切り替えられる。払う側が自分の支払いを済んだことにするのは自己申告でしかないので、受け取る側が「受け取った」と確認して初めてステータスを変えられる形にしたい。前提として、操作しているのが誰かをアプリが知る仕組み（最低限、端末ごとの利用者名。厳密にはアカウントの分離）が要る。

---

## English

A shared expense tracker for two or more people — housemates, partners, or a travel group. Add everyday expenses, split them equally, and see at a glance who owes whom — built for daily use, not a sample project.

### About the Project

I built this app to track shared household expenses without relying on notes and chat threads. It is not a demo or a tutorial project — it is a tool in daily use, recording groceries, cleaning supplies, medicine and other shared costs, with the balance settled at the end of each month. Details like the separate bag-fee and tax fields and the mark-as-paid settlement came from real daily use, not from a spec. The design uses a calm forest-green palette with hand-drawn, slightly wobbly corners, so the app feels warm and personal rather than like a spreadsheet.

### Features

- **Login required** — Firebase Authentication; only the shared account can read or write data (unauthenticated access is denied by Realtime Database rules)
- **Multiple expense books** — separate books for each month or for trips, e.g. a monthly book and a travel book
- **5 expense categories** — Food, Cleaning Supplies, Medicine, Amenities, Other
- **Bag fee and tax** — recorded separately from the item amount on each entry
- **Category breakdown** — see spending by category at a glance
- **Equal-split settlement** — balances are calculated automatically for everyone in the book, whether that is two people or a group, and a settlement can be marked as paid
- **Real-time sync** — entries update live through Firebase Realtime Database
- **Export as image** — save a summary as an image
- **3-language UI** — Indonesian, English, and Japanese
- **PWA** — installable, with a service worker that caches the app shell

### Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | JavaScript (vanilla, no framework) |
| Authentication | Firebase Authentication |
| Database | Firebase Realtime Database |
| Offline / install | Service Worker (PWA) |

### How It Works

1. Sign in with the shared account.
2. Pick an expense book, add an entry (who paid, amount, date, category, plus bag fee and tax if any).
3. The app totals what each person paid and keeps a running, equally-split balance for everyone in the book.
4. At settlement time, mark the balance as paid — the record stays visible as paid.

The service worker caches only the app shell; expense data always comes from the database, so what you see is always current.

### Run Locally

Do not open `index.html` directly — the app uses ES modules and Firebase, so browsers block it on `file://`. Run a local server instead:

```bash
git clone https://github.com/ifa-pdn/split-app.git
cd split-app
python3 -m http.server 8080
# then open http://localhost:8080
```

Or use VS Code's Live Server extension. Sign in with the shared account to use the app. The demo build below needs no account.

### Project Structure

```
split-app/
├── index.html
├── script.js          # app logic (Firebase Auth + Realtime Database)
├── style.css
├── manifest.json
├── sw.js              # service worker (PWA)
├── icon-192.png / icon-512.png / apple-touch-icon.png / title-icon.png
├── .gitignore
└── docs/              # demo build, published with GitHub Pages
    ├── (same app files, Firebase replaced by firebase-shim.js)
    └── firebase-shim.js   # localStorage stand-in for Firebase; sample data only
```

### Demo

A demo build is published with GitHub Pages from the `docs/` folder:

**https://ifa-pdn.github.io/split-app/**

It runs entirely in the browser: Firebase is replaced by a localStorage layer (`docs/firebase-shim.js`), seeded with sample data (a two-person book and a three-person trip book), and any login is accepted. Nothing you do in the demo touches the real data. The live app itself is private and is not linked here.

### Notes

- This repository is a showcase of the real app I use every day. The production deployment is separate and private.
- The Firebase API key visible in the code is public by design; access is protected by Firebase Authentication and the database rules, not by hiding the key.

### Future Improvements

- **Restrict settlement status changes to the recipient** — Currently, anyone signed in can toggle a settlement's paid status. A payer marking their own payment as paid is only a self-report; the status should change only when the recipient confirms the money arrived. This needs a way for the app to know who is operating it (at minimum a per-device user name; separate accounts for strict enforcement).

---

## Bahasa Indonesia

Aplikasi pencatat pengeluaran bersama untuk dua orang atau lebih — teman serumah, pasangan, atau grup perjalanan. Catat pengeluaran harian, bagi rata, dan lihat sekilas siapa berutang kepada siapa — dibuat untuk dipakai setiap hari, bukan proyek contoh.

### Tentang Proyek Ini

Saya membuat aplikasi ini untuk mencatat pengeluaran rumah tangga bersama tanpa bergantung pada catatan dan obrolan chat. Ini bukan demo dan bukan proyek tutorial — aplikasi ini dipakai setiap hari untuk mencatat belanjaan, perlengkapan kebersihan, obat, dan pengeluaran bersama lainnya, dengan penyelesaian saldo di akhir bulan. Detail seperti kolom terpisah untuk biaya kantong plastik dan pajak, serta penandaan pelunasan, lahir dari pemakaian nyata sehari-hari, bukan dari dokumen spesifikasi. Desainnya memakai palet hijau hutan yang tenang dengan sudut membulat ala gambar tangan yang sedikit bergelombang, supaya terasa hangat dan personal, bukan seperti spreadsheet.

### Fitur

- **Wajib login** — Firebase Authentication; hanya akun bersama yang bisa membaca dan menulis data (akses tanpa autentikasi ditolak oleh aturan Realtime Database)
- **Banyak buku pengeluaran** — buku terpisah untuk setiap bulan atau perjalanan, misalnya buku bulanan dan buku perjalanan
- **5 kategori pengeluaran** — Makanan, Perlengkapan Kebersihan, Obat, Amenitas, Lainnya
- **Biaya kantong dan pajak** — dicatat terpisah dari jumlah item pada setiap entri
- **Rincian per kategori** — lihat pengeluaran berdasarkan kategori sekilas
- **Penyelesaian bagi rata** — saldo dihitung otomatis untuk semua orang di dalam buku, baik dua orang maupun grup, dan penyelesaian bisa ditandai sebagai lunas
- **Sinkronisasi real-time** — entri langsung diperbarui melalui Firebase Realtime Database
- **Ekspor sebagai gambar** — simpan ringkasan sebagai gambar
- **Antarmuka 3 bahasa** — Indonesia, Inggris, dan Jepang
- **PWA** — bisa diinstal, dengan service worker yang menyimpan cache kerangka aplikasi

### Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Frontend | JavaScript (vanilla, tanpa framework) |
| Autentikasi | Firebase Authentication |
| Basis data | Firebase Realtime Database |
| Offline / instal | Service Worker (PWA) |

### Cara Kerja

1. Masuk dengan akun bersama.
2. Pilih buku pengeluaran, tambahkan entri (siapa yang membayar, jumlah, tanggal, kategori, plus biaya kantong dan pajak bila ada).
3. Aplikasi menjumlahkan pembayaran setiap orang dan menampilkan saldo bagi rata untuk semua orang di dalam buku.
4. Saat penyelesaian, tandai saldo sebagai lunas — catatan tetap terlihat sebagai sudah dibayar.

Service worker hanya menyimpan cache kerangka aplikasi; data pengeluaran selalu diambil dari basis data, jadi yang terlihat selalu yang terbaru.

### Menjalankan di Lokal

Jangan buka `index.html` langsung — aplikasi ini memakai ES modules dan Firebase, jadi browser akan memblokirnya di `file://`. Jalankan server lokal:

```bash
git clone https://github.com/ifa-pdn/split-app.git
cd split-app
python3 -m http.server 8080
# lalu buka http://localhost:8080
```

Atau gunakan ekstensi Live Server di VS Code. Masuk dengan akun bersama untuk memakai aplikasi. Versi demo di bawah tidak memerlukan akun.

### Struktur Proyek

```
split-app/
├── index.html
├── script.js          # logika aplikasi (Firebase Auth + Realtime Database)
├── style.css
├── manifest.json
├── sw.js              # service worker (PWA)
├── icon-192.png / icon-512.png / apple-touch-icon.png / title-icon.png
├── .gitignore
└── docs/              # versi demo, diterbitkan dengan GitHub Pages
    ├── (file aplikasi yang sama, Firebase diganti firebase-shim.js)
    └── firebase-shim.js   # pengganti Firebase berbasis localStorage; hanya data contoh
```

### Demo

Versi demo diterbitkan dengan GitHub Pages dari folder `docs/`:

**https://ifa-pdn.github.io/split-app/**

Berjalan sepenuhnya di browser: Firebase diganti dengan lapisan localStorage (`docs/firebase-shim.js`), diisi data contoh (buku untuk dua orang dan buku perjalanan untuk tiga orang), dan login apa pun diterima. Apa pun yang dilakukan di demo tidak menyentuh data asli. Aplikasi aslinya bersifat pribadi dan tidak ditautkan di sini.

### Catatan

- Repositori ini adalah etalase aplikasi asli yang saya pakai setiap hari. Deployment produksi terpisah dan bersifat pribadi.
- API key Firebase yang terlihat di kode memang publik by design; akses dilindungi oleh Firebase Authentication dan aturan basis data, bukan dengan menyembunyikan key.

### Rencana Perbaikan

- **Membatasi perubahan status pelunasan hanya untuk penerima** — Saat ini, siapa pun yang masuk dapat mengubah status "lunas" suatu penyelesaian. Pembayar yang menandai pembayarannya sendiri sebagai lunas hanyalah laporan sepihak; status seharusnya berubah hanya ketika penerima mengonfirmasi bahwa uang sudah diterima. Ini memerlukan cara agar aplikasi mengetahui siapa yang sedang menggunakannya (minimal nama pengguna per perangkat; akun terpisah untuk penerapan yang ketat).
