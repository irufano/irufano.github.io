---
url: "https://irufano.is-a.dev/materials/system-design/database-scaling/"
title: "03 - Database Scaling: Saat Satu Database Tidak Cukup"
description: "Pendalaman scaling database lewat simulasi interaktif: index, N+1, connection pool, read replica, failover, partisi, sharding, shard key, dan consistent hashing."
category: "System Design"
date: "2026-10-28"
author: "irufano"
tags: ["System Design","Database"]
---

# Database Scaling: Saat Satu Database Tidak Cukup

Lanjutan dari [System Design 101](https://irufano.is-a.dev/materials/system-design/system-design-101.md) dan [Caching](https://irufano.is-a.dev/materials/system-design/caching.md). Cache meringankan beban baca, tapi data terus membesar dan penulisan tetap masuk ke database.

## 1. Gejala dan obatnya

| Gejala | Langkah pertama |
|---|---|
| Query makin lambat | Periksa index dan query boros |
| "Too many connections" | Connection pool |
| CPU tinggi karena baca | Cache atau read replica |
| Disk penuh, tulis mentok | Perbesar mesin, partisi, lalu sharding |

## 2. Index

Tanpa index, database memeriksa baris demi baris. Index adalah struktur terurut: tiap langkah membuang sebagian besar kemungkinan (ilustrasi: pencarian biner, 64 baris cukup paling banyak 7 langkah, 1 juta baris sekitar 20). Harganya: makan disk dan memperlambat INSERT/UPDATE.

## 3. Masalah N+1

Satu query mengambil 10 pesanan, lalu 10 query lagi untuk nama pelanggan tiap pesanan: 11 query. Dengan `JOIN` atau `IN (...)` cukup 2 query. Dengan 5 ms per bolak-balik: 55 ms vs 10 ms; untuk 1.000 pesanan, 1.001 query sekitar 5 detik.

## 4. Connection pool

Membuka koneksi itu mahal dan jumlahnya terbatas. Contoh: batas 10 koneksi, datang 20 request. Tanpa pool, 10 ditolak. Dengan pool 5 koneksi, ke-20 request dilayani bergiliran.

## 5. Read replica dan replication lag

Tulis ke primary, baca dari replica. Salinan butuh waktu, sehingga pengguna bisa melihat data lama tepat setelah mengubahnya. Salah satu solusi (**read your writes**): setelah menulis, baca dari primary untuk sementara.

```mermaid
flowchart LR
    App -->|tulis| Primary
    Primary -->|replikasi, ada jeda| Replica
    App -->|baca| Replica
```

## 6. Failover

Saat primary mati, replica dipromosikan.

| Replikasi | Kelebihan | Risiko |
|---|---|---|
| Async | Tulis cepat | Transaksi yang belum tersalin hilang |
| Sync | Tidak ada data hilang | Tiap tulis menunggu replica |

## 7. Partitioning vs sharding

| | Partitioning | Sharding |
|---|---|---|
| Lokasi potongan | Satu database | Server database terpisah |
| Untung | Query per rentang cepat, data lama mudah dibuang | Kapasitas tulis dan simpan bertambah |
| Rugi | Tetap dibatasi satu mesin | JOIN dan transaksi lintas shard sulit, operasional berlipat |

## 8. Shard key

Kunci yang baik: nilainya banyak, tersebar rata, dan sering dipakai untuk mencari.

| Shard key | Sebaran tulisan baru (ilustrasi, 3 shard) |
|---|---|
| hash(pelanggan_id) | 34% / 33% / 33%, rata |
| kota | 78% / 14% / 8%, satu shard kepanasan |
| tanggal pesanan | 0% / 0% / 100%, semua ke shard terakhir |

## 9. Consistent hashing

Dengan `hash mod N`, mengubah N memindahkan sebagian besar key (dari 3 ke 4 node sekitar 75%). Dengan consistent hashing, node dan key ditaruh di sebuah lingkaran (tiap node punya banyak titik virtual) dan key menjadi milik titik berikutnya; menambah node ke-N hanya memindahkan sekitar 1/N key (node ke-4: sekitar 25%).

## 10. Query lintas shard

Query yang membawa shard key cukup ke satu shard. Query tanpa shard key (misalnya total penjualan hari ini) harus ke semua shard lalu digabung (**scatter-gather**), dan secepat shard yang paling lambat.

## 11. Urutan langkah

1. Perbaiki query dan index
2. Connection pool
3. Perbesar mesin
4. Cache
5. Read replica
6. Partisi dan arsipkan data lama
7. Sharding

Naik ke langkah berikutnya hanya kalau yang sebelumnya sudah tidak cukup.

## Cek pemahaman

1. Pencarian lambat di tabel besar? Index dulu.
2. Satu halaman memicu 101 query? N+1.
3. Foto sudah diganti tapi masih lama? Replication lag.
4. Shard key yang menumpuk tulisan di satu shard? Tanggal dibuat.
5. Tambah node tanpa memindahkan hampir semua key? Consistent hashing.

**Latihan:** aplikasi chat dengan 1 miliar pesan. Apa shard key-nya, dan query apa yang jadi lintas shard?
