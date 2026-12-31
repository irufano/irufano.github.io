---
url: "https://irufano.is-a.dev/materials/machine-learning/data-preprocessing/"
title: "03 - Data Preprocessing"
description: "Bereskan satu tabel kotor bareng Miko si kucing sampai siap dilatih: format, duplikat, nilai mustahil, bagi data, isi kosong, encoding, scaling, dan Pipeline."
category: "Machine Learning"
date: "2026-12-31"
author: "irufano"
tags: ["Machine Learning","Data Preprocessing","Beginner"]
---

# Data Preprocessing

Membereskan satu tabel buah yang berantakan sampai siap dilatih, bersama **Miko si kucing**. Lanjutan dari [Machine Learning 101](https://irufano.is-a.dev/materials/machine-learning/machine-learning-101/index.html) dan [Exploratory Data Analysis](https://irufano.is-a.dev/materials/machine-learning/exploratory-data-analysis/index.html).

Urutan kerjanya: **rapikan dengan aturan tetap, bagi data, baru hitung sesuatu dari data latih.**

## 1. Kalau langsung dilatih?

Tugasnya sama seperti di 101: menebak apel atau jeruk dengan k-NN (k = 3), yaitu meniru 3 contoh terdekat. Kali ini datanya kotor:

| Kode | Berat (g) | Manis | Asal | Matang | Buah |
|---|---|---|---|---|---|
| B01 | 150 | 8 | Malang | matang | Apel |
| B02 | 0,17 kg | 5 | Medan | setengah | Jeruk |
| B03 | 140 | 7,5 | malang | matang | Apel |
| B04 | 320 | 4,5 | Garut | matang | Jeruk |
| b01 | 150 | 8 | MALANG | matang | apel |
| B05 | -5 | 7 | Malang | setengah | Apel |
| B06 | 190 | (kosong) | Garut | mentah | Jeruk |
| B07 | 130 | 5 | mdn | setengah | jeruk |
| B08 | 180 | 8,5 | Mlg | matang | Apel |
| B02 | 170 | 5 | medan | setengah | Jeruk |
| B09 | 160 | 90 | Medan | mentah | Jeruk |
| B10 | 125 | 7,5 | Malang | setengah | Apel |
| B11 | 135 | 4 | Medan | mentah | Jeruk |
| B12 | 175 | 9 | Malang | matang | Apel |

- **Latih langsung:** gagal, `ValueError: could not convert string to float: 'Malang'`.
- **Tambal seadanya** (buang kolom teks dan baris yang angkanya tidak terbaca): jalan, tapi keempat buah uji ditebak apel. Hanya 2 dari 4 yang benar, tanpa pesan error.

## 2. Kenali datanya

Mengenali data seperti ini disebut **EDA** (*Exploratory Data Analysis*). Satu baris adalah satu buah, dan manis dinilai 1 sampai 10. Ada lima jenis kejanggalan:

| Jenis | Contoh |
|---|---|
| Format tidak seragam (8 sel) | `0,17 kg`, `malang`, `MALANG`, `Mlg`, `mdn`, `apel` |
| Baris ganda (2) | b01 dan B02 yang kedua |
| Kosong (1) | manis B06 |
| Nilai mustahil (2) | berat -5, manis 90 |
| Langka, belum tentu salah (1) | berat 320 |

## 3. Rapikan format

Bagi komputer, "Malang", "malang", dan "Mlg" adalah tiga kota berbeda. Tiga aturan: samakan huruf besar dan kecil, samakan singkatan, samakan satuan (0,17 kg menjadi 170 g). Kota yang terbaca turun dari 8 menjadi 3: Garut, Malang, Medan.

## 4. Buang duplikat

Sebelum format dirapikan, komputer menemukan 0 duplikat karena "b01" dan "B01" dianggap beda. Sesudahnya ketemu 2: baris ke-5 sama dengan baris ke-1 (B01), dan baris ke-10 sama dengan baris ke-2 (B02). Baris asli dipertahankan, duplikatnya dibuang, jadi 14 baris menjadi 12.

Duplikat memberi suara ganda pada satu buah. Kalau kembarannya masuk ke data uji, model tinggal menyontek.

## 5. Mustahil atau cuma langka?

Pertanyaannya bukan besar atau kecil, tapi mungkin terjadi atau tidak.

- **-5 g:** mustahil. Kosongkan.
- **Manis 90 (B09) pada skala 1 sampai 10:** mustahil. Jangan ditebak 9, karena jeruk lain di tabel cuma 4 sampai 5. Kosongkan.
- **Jeruk 320 g:** langka, tapi ada. Pertahankan.

## 6. Bagi data

Data uji itu soal ujian. Kalau ikut dipakai menghitung, terjadi **data leakage** dan nilai model bisa tampak lebih bagus dari aslinya.

Data latih 8 buah, data uji 4 buah (B03, B07, B09, B12).

| Urutan | Median berat |
|---|---|
| Hitung dulu, baru bagi | 160 g, dari 11 buah termasuk buah uji (bocor) |
| Bagi dulu, baru hitung | 170 g, dari 7 buah latih (aman) |

## 7. Isi yang kosong

Berat B05 kosong. Rata-rata mudah tertarik nilai ekstrem, median tidak: dengan B04 seberat 320 g rata-ratanya 181,4 g, dan kalau B04 digeser ke 600 g rata-ratanya menjadi 221,4 g. Mediannya tetap 170 g, jadi B05 diisi 170 g.

- **Kolom angka:** median, apalagi kalau ada nilai ekstrem.
- **Kolom kategori:** modus, nilai yang paling sering muncul.
- **Hampir semua kosong:** pertimbangkan membuang kolomnya.

## 8. Kategori jadi angka

Caranya tergantung: apakah kategorinya punya urutan?

| Kolom | Nomor urut | One-hot |
|---|---|---|
| Asal (setara) | Salah kaprah: Garut 0, Malang 1, Medan 2 membuat Garut dua kali lebih jauh dari Medan dibanding dari Malang | **Cocok:** semua kota berjarak sama (1,41) |
| Matang (bertingkat) | **Cocok:** mentah 0, setengah 1, matang 2 | Bisa, tapi urutannya hilang |

## 9. Samakan skala

Selisih berat bisa puluhan gram, selisih manis cuma beberapa poin. Tanpa scaling, jarak hampir seluruhnya ditentukan berat. Contoh menebak B07 (aslinya jeruk) dari berat dan manis saja:

| Skala | 3 terdekat | Tebakan |
|---|---|---|
| Angka asli | B11 jeruk, B10 apel, B01 apel | Apel, salah |
| Min-max (rentang 0 sampai 1) | B02 jeruk, B11 jeruk, B05 apel | Jeruk, benar |
| Standardisasi (rata-rata 0, simpangan baku 1) | B11 jeruk, B02 jeruk, B05 apel | Jeruk, benar |

Pada min-max, nilai ekstrem 320 g memakai ujung rentang sehingga buah lain berdesakan.

- **Butuh scaling:** k-NN, k-means, dan model yang dilatih dengan gradient descent.
- **Tidak butuh:** decision tree dan random forest.

## 10. Rangkai dengan Pipeline

`fit` belajar median dan skala dari data latih. Data uji hanya diubah memakai angka itu.

```python
ubah = ColumnTransformer([
    ("angka", make_pipeline(
        SimpleImputer(strategy="median"),
        StandardScaler()), ["berat", "manis"]),
    ("urut", make_pipeline(
        OrdinalEncoder(categories=[["mentah", "setengah", "matang"]]),
        StandardScaler()), ["matang"]),
    ("setara", OneHotEncoder(handle_unknown="ignore"), ["asal"]),
])
model = Pipeline([
    ("ubah", ubah),
    ("knn", KNeighborsClassifier(n_neighbors=3)),
])
model.fit(X_latih, y_latih)       # belajar dari data latih
model.predict(X_uji)              # data uji hanya diubah, lalu ditebak
```

Perjalanan B09, buah uji yang manisnya kosong (urutan: berat, manis, matang, lalu asal):

1. **Isi yang kosong:** 160, 7, mentah, Medan
2. **Kategori jadi angka:** 160, 7, 0, lalu Garut 0, Malang 0, Medan 1
3. **Samakan skala:** -0,35, 0,35, -1,44, lalu 0, 0, 1
4. **Tebak:** tiga terdekat B06 jeruk, B02 jeruk, B05 apel, jadi ditebak jeruk. Benar.

## 11. Bandingkan hasilnya

Model dan buah ujinya sama, yang berubah cuma datanya:

| Data | Benar |
|---|---|
| Tambal seadanya | 2 dari 4 |
| Preprocessing lengkap | 4 dari 4 |

Empat buah cukup untuk melihat caranya, tapi terlalu sedikit untuk menilai model. Di proyek nyata, data ujinya harus jauh lebih banyak.

## Cek pemahaman

1. Kenapa format dirapikan sebelum mencari duplikat? Supaya baris yang sama benar-benar terbaca sama.
2. Umur pelanggan tercatat 212 tahun? Mustahil. Kosongkan, lalu isi nanti. Jangan menebak 21.
3. Median untuk mengisi data kosong dihitung dari mana? Data latih saja.
4. Kolom merek HP: A, B, C? One-hot, karena merek tidak punya urutan.
5. Model mana yang paling butuh scaling: decision tree, random forest, atau k-NN? k-NN, karena menghitung jarak.

## Ringkasan

| Masalah | Tindakan | Di scikit-learn / pandas |
|---|---|---|
| Format beda-beda | Satu arti, satu tulisan | `str.lower()`, `replace()` |
| Duplikat | Sisakan satu | `drop_duplicates()` |
| Nilai mustahil | Kosongkan | `mask()` |
| **Bagi data latih dan uji** | | `train_test_split()` |
| Data kosong | Median atau modus | `SimpleImputer` |
| Kategori berurutan | Nomor urut | `OrdinalEncoder` |
| Kategori setara | One-hot | `OneHotEncoder` |
| Skala timpang | Standardisasi, min-max | `StandardScaler`, `MinMaxScaler` |

Sekarang coba bereskan tabelmu sendiri dengan urutan yang sama.
