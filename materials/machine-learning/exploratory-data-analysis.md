---
url: "https://irufano.is-a.dev/materials/machine-learning/exploratory-data-analysis/"
title: "02 - Exploratory Data Analysis"
description: "Menyelidiki 160 buah bareng Miko si kucing: ringkasan tabel, histogram, boxplot, korelasi dan jebakannya, sampai mengubah temuan EDA jadi tindakan."
category: "Machine Learning"
date: "2026-12-31"
author: "irufano"
tags: ["Machine Learning","EDA","Beginner"]
---

# Exploratory Data Analysis (EDA)

Menyelidiki 160 buah di kios **Miko si kucing** sebelum melatih model apa pun. Lanjutan dari [Machine Learning 101](https://irufano.is-a.dev/materials/machine-learning/machine-learning-101/index.html), dan bekal untuk [Data Preprocessing](https://irufano.is-a.dev/materials/machine-learning/data-preprocessing/index.html).

**EDA** adalah kebiasaan melihat dan bertanya pada data, sebelum mengubah atau melatih apa pun.

## 1. Angka saja bisa menipu

**Anscombe's quartet** (Francis Anscombe, 1973) adalah empat data dengan ringkasan yang sama: rata-rata x 9, rata-rata y 7,5, simpangan baku y 2,03, korelasi 0,82. Begitu digambar, bentuknya beda semua:

1. Menyebar di sekitar garis
2. Melengkung
3. Lurus, dengan satu titik yang menarik garis
4. Semua di satu nilai x, garisnya ada hanya karena satu titik

Ringkasan angka menyembunyikan bentuk. Karena itu, selalu gambar datanya.

## 2. Empat pertanyaan EDA

| Pertanyaan | Yang dicari |
|---|---|
| Apa isinya? | Jumlah baris, tipe kolom, sel yang kosong |
| Bagaimana sebarannya? | Nilai yang umum, yang jarang, yang jauh sendiri |
| Ada hubungannya? | Dua kolom yang naik turun bersama |
| Apa bedanya? | Kolom yang memisahkan satu kelompok dari yang lain |

EDA hanya melihat. Mengubah datanya itu tugas preprocessing.

## 3. Kenali tabelnya

Datanya 160 buah: 83 apel dan 77 jeruk. Kolomnya berat, diameter, manis (1 sampai 10), harga, hari simpan, dan label buah.

- `df.head(6)`: 6 baris pertama. Satu baris satu buah.
- `df.info()`: tipe dan isi tiap kolom. Hari simpan kosong di 16 buah, kolom lain lengkap.
- `df.describe()`: ringkasan angka. Buah paling ringan cuma 15 g, perlu diselidiki.

| | Berat (g) | Diameter (cm) | Manis | Harga (Rp) | Hari simpan |
|---|---|---|---|---|---|
| count | 160 | 160 | 160 | 160 | 144 |
| mean | 166,2 | 7,2 | 6,4 | 5.067,5 | 5,2 |
| std | 26,4 | 0,3 | 1,4 | 1.313,5 | 4,1 |
| min | 15 | 6,6 | 3,5 | 2.500 | 1 |
| 25% | 153 | 7 | 5,2 | 3.975 | 2 |
| 50% | 164,5 | 7,2 | 6,5 | 5.100 | 4 |
| 75% | 178,3 | 7,4 | 7,5 | 6.300 | 7 |
| max | 320 | 9,1 | 9,1 | 7.600 | 20 |

## 4. Satu kolom, satu bentuk

**Histogram** membagi nilai ke beberapa rentang, lalu menghitung isi tiap rentang. Jumlah batangnya bisa diubah, dan bentuk yang terlihat ikut berubah.

| Kolom | Yang terlihat |
|---|---|
| Berat | Kebanyakan 150 sampai 180 g, dengan beberapa yang jauh sendirian di kedua ujung |
| Hari simpan | Condong ke kanan: rata-rata 5,2 hari, median 4 hari. Median lebih mewakili |
| Manis | Dua puncak, biasanya tanda dua kelompok tercampur |

- **Rata-rata dekat dengan median:** sebarannya kira-kira seimbang.
- **Rata-rata jauh di kanan median:** data condong, segelintir nilai besar menariknya.

## 5. Membaca boxplot

Boxplot berat buah, selangkah demi selangkah:

1. **Titik:** semua buah disebar menurut beratnya.
2. **Kotak:** separuh data di tengah, dari Q1 (153 g) sampai Q3 (178,3 g), dengan garis median 164,5 g. Lebar kotaknya disebut IQR (25,3 g).
3. **Kumis:** sampai data terjauh yang masih dalam 1,5 x IQR dari kotak, yaitu 131 dan 201 g.
4. **Pencilan:** sisanya, yaitu 15, 310, dan 320 g.

Pencilan bukan berarti salah. Boxplot hanya menunjukkan yang jauh dari yang lain. Kamu yang memeriksa: salah catat, atau memang langka?

## 6. Membaca korelasi

**Korelasi (r)** mengukur seberapa rapat titik-titik mengikuti garis lurus, dari -1 sampai 1.

- **Mendekati 1:** satu naik, yang lain ikut naik.
- **Sekitar 0:** tidak ada pola garis lurus. Pola melengkung masih mungkin.
- **Mendekati -1:** satu naik, yang lain turun.

Korelasi yang tepat 1 atau -1 di data nyata justru mencurigakan.

## 7. Peta korelasi

**Heatmap** menampilkan korelasi semua pasangan kolom sekaligus. Dua yang menonjol:

- **Berat dan diameter, 0,91.** Ada satu titik keluar jalur: diameternya 6,7 cm tapi beratnya cuma 15 g. Diameternya wajar, jadi beratnya pasti salah catat.
- **Manis dan harga, 0,77.** Jangan buru-buru menyimpulkan, lihat bagian berikutnya.

## 8. Jebakan korelasi

Manis dan harga naik bersama. Jadi buah mahal karena manis?

| Data | Korelasi manis dan harga |
|---|---|
| Semua buah | 0,77 |
| Apel saja | 0,11 |
| Jeruk saja | -0,05 |

Begitu dipisah per jenis, hubungannya hilang. Yang menentukan adalah jenis buahnya: di kios ini apel lebih manis dan juga lebih mahal.

**Korelasi bukan sebab-akibat.** Es krim dan kasus tenggelam sama-sama naik di musim panas. Penyebabnya cuaca, bukan es krimnya.

## 9. Bandingkan kelompok

Tujuan akhirnya menebak apel atau jeruk. Pilih satu kolom dan satu batas: di atas batas ditebak apel, di bawahnya jeruk.

| Kolom | Tebakan benar dengan batas terbaik |
|---|---|
| Berat | 52% |
| Diameter | 53% |
| Manis | 98%, batas sekitar 6,2 |

Menebak asal kira-kira 50%, jadi berat dan diameter hampir tidak membantu. Manis paling berguna di antara ketiganya.

Di proyek nyata, bandingkan kolom dengan label di **data latih saja**. Kalau data uji ikut dilihat, ujiannya bocor.

## 10. Dari temuan ke tindakan

| Temuan | Tindakan | Alasan |
|---|---|---|
| Hari simpan kosong di 16 buah, sebarannya condong | Isi dengan median | Data condong menarik rata-rata, median tidak |
| Berat 15 g, padahal diameternya 6,7 cm | Kosongkan beratnya | Buah sebesar itu tidak mungkin 15 g |
| Berat 320 g dengan diameter 9,1 cm | Pertahankan | Berat dan ukurannya cocok, memang buah besar |
| Harga ribuan, manis cuma 1 sampai 10 | Samakan skalanya | Tanpa scaling, harga mendominasi model berbasis jarak |
| Berat dan diameter berkorelasi 0,91 | Coba pakai salah satu | Isinya hampir sama, bandingkan hasil modelnya |

## Cek pemahaman

1. Rata-rata dan korelasi dua data sama. Artinya? Bentuknya masih bisa beda jauh.
2. Rata-rata gaji jauh di atas mediannya. Kenapa? Segelintir gaji sangat besar.
3. Boxplot menandai satu titik sebagai pencilan. Lalu? Periksa dulu, bisa salah catat, bisa memang langka.
4. Korelasi dua kolom 0. Kesimpulannya? Tidak ada pola garis lurus.
5. Kota dengan banyak dokter juga banyak pasien. Dokter bikin sakit? Belum tentu, mungkin karena penduduknya banyak.

## Ringkasan

| Pertanyaan | Alat | Di pandas / seaborn |
|---|---|---|
| Apa isinya? | Cuplikan dan ringkasan | `head()`, `info()`, `describe()` |
| Ada yang kosong? | Hitung per kolom | `isna().sum()` |
| Bagaimana sebarannya? | Histogram | `histplot()` |
| Ada yang jauh sendiri? | Boxplot | `boxplot()` |
| Ada hubungannya? | Scatter plot, korelasi | `scatterplot()`, `corr()` |
| Apa bedanya antar kelompok? | Warnai per label | `hue="buah"` |

Tiap temuan berakhir dengan satu tindakan.
