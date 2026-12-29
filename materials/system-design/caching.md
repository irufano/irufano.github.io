---
url: "https://irufano.is-a.dev/materials/system-design/caching/"
title: "02 - Caching: Ngebut Tanpa Bikin Data Basi"
description: "Pendalaman caching lewat simulasi interaktif: lapisan cache, strategi baca dan tulis, eviction, TTL, invalidasi, stampede, penetration, avalanche, dan hot key."
category: "System Design"
date: "2026-10-27"
author: "irufano"
tags: ["System Design","Caching"]
---

# Caching: Ngebut Tanpa Bikin Data Basi

**Cache** adalah salinan data di tempat yang lebih dekat dan lebih cepat daripada sumber aslinya. Lanjutan dari [System Design 101](https://irufano.is-a.dev/materials/system-design/system-design-101.md).

## 1. Kenapa perlu cache

Angka kira-kira, yang penting ordenya.

| Akses | Waktu | Kalau RAM = 1 detik |
|---|---|---|
| Memori (RAM) | 100 ns | 1 detik |
| Baca SSD | 100 µs | 17 menit |
| Antar server dalam satu data center | 0,5 ms | 1,4 jam |
| Query database | 10 ms | 1,2 hari |
| Antar benua | 150 ms | 17 hari |

## 2. Lapisan cache

```mermaid
flowchart LR
    Pengguna --> Browser --> CDN --> Redis --> DB[(Database)]
```

Request bisa terjawab di lapisan mana pun. Browser: tidak keluar perangkat. CDN: gambar, CSS, JS dari lokasi terdekat. Redis: tanpa menyentuh database. Semakin awal berhenti, semakin ringan lapisan di belakangnya.

## 3. Strategi baca

**Cache-aside:** aplikasi mengecek cache; kalau miss, aplikasi membaca database lalu menyimpan hasilnya ke cache.

```mermaid
sequenceDiagram
    App->>Cache: get
    Cache-->>App: miss
    App->>Database: query
    Database-->>App: data
    App->>Cache: set
```

**Read-through:** aplikasi hanya bertanya ke cache; saat miss, cache sendiri yang mengambil dari database, menyimpannya, lalu menjawab.

## 4. Strategi tulis

| Strategi | Cara | Kelebihan | Risiko |
|---|---|---|---|
| Write-through | Tulis cache dan database sekaligus | Konsisten | Menulis lebih lambat |
| Write-back | Tulis cache, database menyusul | Menulis cepat | Data hilang kalau cache mati sebelum tersimpan |
| Write-around | Tulis langsung ke database | Cache tidak terisi data yang jarang dibaca | Cache bisa menyimpan nilai lama sampai dibuang |

## 5. Eviction: siapa dibuang saat penuh

- **LRU:** yang paling lama tidak dipakai.
- **LFU:** yang paling jarang dipakai.
- **FIFO:** yang paling dulu masuk.

Tidak ada yang selalu menang, tergantung pola akses. LRU biasanya jadi default.

## 6. TTL

**Time To Live** adalah umur data di cache. TTL pendek: lebih segar, database lebih sibuk. TTL panjang: lebih cepat, risiko data basi lebih lama. Selama TTL belum habis, perubahan di database tidak terlihat oleh pembaca cache.

## 7. Invalidasi

Setelah database diubah:

| Tindakan | Akibat |
|---|---|
| Dibiarkan | Pengguna melihat data lama sampai TTL habis |
| Hapus key (paling umum) | Pembaca berikutnya miss, lalu mengisi data baru |
| Timpa isi cache | Langsung segar, tapi dua penulisan bersamaan bisa saling menimpa sehingga tersimpan nilai lama |

Default yang aman: tulis database, **hapus** key, tetap pasang TTL sebagai jaring pengaman.

## 8. Cache stampede

Key populer kedaluwarsa, lalu banyak request serentak ke database untuk data yang sama. Solusi: **lock / single flight**, hanya satu request yang mengambil ke database, yang lain menunggu. Contoh: 12 request menjadi 1 query, bukan 12.

## 9. Cache penetration

Request untuk data yang tidak pernah ada selalu miss dan menembus ke database. Solusi: simpan juga jawaban "tidak ada" dengan TTL pendek, atau pakai **Bloom filter** untuk menolak key yang pasti tidak ada.

## 10. Cache avalanche

Banyak key dibuat bersamaan dengan TTL sama sehingga kedaluwarsa bersamaan. Solusi: tambahkan **jitter** (acak kecil) pada TTL supaya beban tersebar.

## 11. Hot key

Satu key sangat populer membebani satu node cache; menambah node tidak menolong. Solusi: gandakan key ke beberapa node (semua salinan harus dihapus saat data berubah), atau pakai cache lokal di memori aplikasi.

## 12. Hit rate

Persentase request yang terjawab dari cache. Dengan hit 1 ms, miss 100 ms, dan 1.000 request per detik:

| Hit rate | Rata-rata latency | Query database per detik |
|---|---|---|
| 0% | 100 ms | 1.000 |
| 50% | 50,5 ms | 500 |
| 80% | 20,8 ms | 200 |
| 99% | 1,99 ms | 10 |

Ingat: saat hit rate tinggi lalu cache mati, database mendadak menerima semuanya.

## Contekan

- Default yang aman → cache-aside + TTL
- Data berubah → tulis database, hapus key
- Stampede → lock / single flight
- Penetration → simpan "tidak ada", Bloom filter
- Avalanche → TTL + jitter
- Hot key → gandakan atau cache lokal

Pasang cache kalau data sering dibaca, jarang berubah, dan boleh telat sedikit.

**Latihan:** rancang cache untuk halaman profil pengguna. Apa key-nya, berapa TTL-nya, kapan dihapus?
