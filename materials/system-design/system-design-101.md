---
url: "https://irufano.is-a.dev/materials/system-design/system-design-101/"
title: "01 - System Design 101"
description: "Belajar dasar system design lewat analogi warung kopi dan simulasi interaktif: scaling, load balancer, cache, database, queue, sampai CAP theorem."
category: "System Design"
date: "2026-10-20"
author: "irufano"
tags: ["System Design","Backend"]
---

# System Design 101

Dasar system design lewat cerita **warung kopi** yang mendadak viral: bagaimana aplikasi tetap cepat saat penggunanya naik dari 10 menjadi 10 juta.

## 1. Apa itu system design?

Menentukan **komponen apa** yang dibutuhkan sebuah sistem, **bagaimana mereka berkomunikasi**, dan **kompromi apa** yang diterima.

| Aspek | Pertanyaan | Contoh di warung |
|---|---|---|
| Kebutuhan fungsional | Sistemnya bisa apa? | Pesan kopi, bayar, dapat struk |
| Kebutuhan non-fungsional | Harus sebagus apa? | Kopi jadi < 3 menit, tetap buka walau satu mesin rusak, 500 orang per jam |
| Trade-off | Apa yang dikorbankan? | Tambah barista lebih cepat, tapi biaya naik dan koordinasi lebih rumit |

## 2. Empat langkah mendesain

1. **Tanya kebutuhan.** Fitur wajib, jumlah pengguna, lebih banyak baca atau tulis, boleh telat atau tidak.
2. **Hitung kasar.** Request per detik dan besar data setahun.
3. **Gambar versi sederhana.** Client → server → database, satu alur utama jalan dulu.
4. **Cari yang bakal jebol.** Mana yang penuh duluan, mana yang kalau mati semua ikut mati.

## 3. Perjalanan satu request

```mermaid
sequenceDiagram
    Client->>DNS: alamat nama domain?
    DNS-->>Client: alamat IP
    Client->>Server: pesan es kopi susu
    Server->>Database: catat pesanan, cek stok
    Database-->>Server: stok aman
    Server-->>Client: 200 OK
```

## 4. Hitung kasar

- **Latency:** lama satu permintaan selesai. **Throughput:** jumlah permintaan selesai per detik.
- QPS rata-rata = pengguna aktif harian × request per pengguna ÷ 86.400.
- Jam sibuk diasumsikan 3× rata-rata.
- Contoh: 100.000 pengguna × 20 request ≈ 23 QPS, puncak ≈ 69 QPS.

Patokan kasar untuk QPS puncak: di bawah 500 biasanya cukup satu server; 500–5.000 perlu beberapa server, load balancer, dan cache; di atasnya perlu scale out serius dan strategi database.

## 5. Scaling

| Jenis | Cara | Kelebihan | Kekurangan |
|---|---|---|---|
| Vertical | Perbesar satu mesin | Sederhana | Ada batas fisik, cepat mahal, tetap satu titik gagal |
| Horizontal | Tambah mesin | Hampir tanpa batas, tahan kegagalan | Butuh load balancer |

Satu server yang mati berarti layanan mati: itulah **single point of failure**.

## 6. Load balancer

Membagi request ke server yang sehat.

- **Round robin:** digilir satu per satu.
- **Least connections:** pilih server dengan antrian paling sedikit, berguna kalau ada server yang lebih lambat.
- **Health check** membuat server mati dilewati. Kalau semua mati, hasilnya `503 Service Unavailable`.

## 7. Cache

Salinan data yang sering dibaca, disimpan di tempat yang lebih cepat.

- Ada di cache = **hit** (ilustrasi 1 ms). Tidak ada = **miss**, ambil dari database (ilustrasi 100 ms).
- Kalau penuh, **LRU** membuang yang paling lama tidak dipakai.
- Data asli berubah: cache dihapus (invalidasi) atau diberi masa berlaku (TTL).
- **CDN** adalah cache file statis yang diletakkan dekat pengguna.

Pendalaman: materi [Caching](https://irufano.is-a.dev/materials/system-design/caching.md).

## 8. SQL atau NoSQL

| | SQL | NoSQL |
|---|---|---|
| Bentuk | Tabel dan relasi | Lentur (dokumen, key-value, dan lainnya) |
| Kuat di | Transaksi ACID, JOIN | Mudah disebar ke banyak mesin |
| Contoh | PostgreSQL, MySQL | MongoDB, Cassandra, Redis |
| Cocok untuk | Transfer uang, laporan penjualan | Log sensor, sesi login |

Ini kecenderungan, bukan hukum mutlak.

## 9. Replikasi dan sharding

- **Replikasi (fotokopi):** data yang sama di beberapa mesin. Tulis ke primary, baca dari replica. Replica bisa telat menyusul (**replication lag**).
- **Sharding (potong):** tiap mesin memegang data berbeda, ditentukan oleh kunci. Contoh: `user_id mod 3` menentukan shard.

## 10. Message queue

Pengirim (producer) menaruh tugas di antrian, pekerja (consumer) mengerjakannya sesuai kemampuan. Lonjakan tertampung dan pengirim tidak perlu menunggu. Menambah consumer mempercepat pengosongan antrian.

## 11. Rate limiting

Model **token bucket**: tiap request memakai satu token, token terisi lagi secara berkala sampai batas maksimum (contoh: 5 token, 1 token per 2 detik). Token habis menghasilkan `429 Too Many Requests`.

## 12. CAP theorem

Saat sambungan antar node putus (**partition**), sistem harus memilih:

| Pilihan | Perilaku | Cocok untuk |
|---|---|---|
| **CP** | Menolak sebagian request agar data tetap benar | Saldo bank, stok tiket |
| **AP** | Tetap melayani, data dicocokkan belakangan | Like, feed, keranjang belanja |

## 13. Gambar besar

```mermaid
flowchart LR
    Client --> CDN
    Client --> LB[Load Balancer] --> App[App Server]
    App --> Cache
    App --> DB[(Database)]
    App --> Queue --> Worker
```

## Contekan

- Server kewalahan → scale out + load balancer
- Baca data lambat → index, cache, read replica
- Data tidak muat → sharding
- Kerja berat → message queue
- Disalahgunakan → rate limiting
- Satu titik gagal → redundansi

Mulai sederhana, tambah komponen hanya kalau ada masalah nyata yang dipecahkan.

## Cek pemahaman

1. Satu server sering tumbang saat ramai? Tambah server di belakang load balancer.
2. Halaman sangat sering dibaca, jarang berubah? Cache.
3. Kirim email membuat checkout lambat? Masukkan ke queue, kirim lewat worker.
4. Menolak request saat partition agar data benar? CP.
5. Data 50 TB tidak muat di satu mesin? Sharding.

**Latihan:** desain URL shortener dengan empat langkah di atas.
