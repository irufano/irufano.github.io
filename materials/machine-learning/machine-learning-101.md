---
url: "https://irufano.is-a.dev/materials/machine-learning/machine-learning-101/"
title: "01 - Machine Learning 101"
description: "Kelas dasar machine learning bareng Miko si kucing: klasifikasi, clustering, regresi, gradient descent, overfitting, dan evaluasi lewat simulasi interaktif."
category: "Machine Learning"
date: "2026-04-03"
author: "irufano"
tags: ["Machine Learning","Beginner"]
---

# Machine Learning 101

Kelas dasar bersama **Miko si kucing**: bagaimana komputer belajar dari contoh.

## 1. Apa itu machine learning

Mulai dari yang paling dasar: apa bedanya dengan program biasa?

| Pendekatan | Masukan | Keluaran |
|---|---|---|
| Pemrograman biasa | Data + aturan yang ditulis manusia | Jawaban |
| Machine learning | Data + jawaban (contoh) | Aturan, yang disebut model |

Contohnya menyaring email spam. Dengan pemrograman biasa, kamu menulis sendiri aturannya: kalau judul email berisi kata "HADIAH", buang. Begitu penipu menggantinya jadi "BONUS", aturan itu tidak mempan lagi. Dengan machine learning, kamu memberi ribuan contoh email yang sudah ditandai spam atau bukan, lalu komputer menemukan sendiri ciri-cirinya. Kalau polanya berubah, model bisa dilatih ulang.

## 2. Tiga cara belajar

Belajar dari contoh yang sudah ditandai, seperti email tadi, baru satu dari tiga cara.

- **Supervised:** contoh berlabel. Menebak kategori (klasifikasi) atau angka (regresi). Contoh: mesin diberi banyak email yang sudah ditandai spam atau aman, menemukan polanya, lalu menebak email baru yang belum ditandai.
- **Unsupervised:** tanpa label. Mencari kemiripan. Contoh: dari data belanja, mesin mengumpulkan pelanggan yang mirip menjadi tiga kelompok. Nama kelompoknya (belanja kecil, belanja besar, pemburu diskon) kita yang beri.
- **Reinforcement:** coba-coba dengan hadiah dan hukuman. Contoh: Miko bermain game. Dua jalan pertama berujung lubang dan nilainya dikurangi, jalan ketiga sampai ke bintang dan nilainya ditambah, jadi jalan itu yang diulang.

## 3. Klasifikasi: k-Nearest Neighbors

Kita coba cara pertama dulu, **supervised**.

Tugasnya: mengajari komputer membedakan apel dan jeruk.

1. **Ukur buahnya.** Komputer hanya mengolah angka, jadi tiap buah diukur berat dan manisnya. Ukuran seperti ini disebut **fitur**.
2. **Jadikan titik.** Makin berat makin ke kanan, makin manis makin ke atas. Satu buah menjadi satu titik.
3. **Kumpulkan contoh.** Ulangi untuk 24 buah yang sudah diketahui namanya (**label**). Buah sejenis cenderung berdekatan.
4. **Datang buah baru.** Berat dan manisnya diketahui, namanya belum. Petunjuknya ada di titik-titik sekitarnya.

Dari situ muncul k-Nearest Neighbors: lihat k contoh terdekat, lalu ikuti suara terbanyak. k ganjil menghindari seri pada dua kelas. k kecil peka terhadap noise, k besar membuat batas lebih halus.

## 4. Clustering: k-means

Tadi tiap contoh punya label. Kalau tidak ada label sama sekali? Itu cara kedua, **unsupervised**.

Misalnya tiap titik adalah pelanggan toko dan kita mau tahu siapa yang mirip:

1. Taruh k pusat secara acak.
2. Tiap titik ikut pusat terdekat.
3. Pusat pindah ke tengah anggotanya.
4. Ulangi 2 dan 3 sampai tidak ada titik yang berpindah.

Hasil bisa berbeda tergantung posisi awal pusat.

## 5. Regresi linear

Kembali ke **supervised**. Tadi yang ditebak nama buah, sekarang sebuah angka.

Model berupa garis `nilai = kemiringan × jam belajar + titik awal`. Error diukur dengan rata-rata kuadrat selisih (MSE). Pada data contoh (8 siswa), garis terbaik sekitar kemiringan 9,8 dan titik awal 16, dengan MSE sekitar 6,8.

## 6. Gradient descent

Komputer bisa menemukan garis terbaik tadi sendiri. Begini caranya.

Bayangkan bukit yang tingginya adalah error: rasakan kemiringannya, melangkah turun, ulangi sampai dasar. Besar langkah disebut **learning rate**.

| Learning rate (contoh lembah di slide) | Akibat |
|---|---|
| Terlalu kecil (0,02) | Belum sampai dasar setelah 12 langkah |
| Sedang (0,1 sampai 0,5) | Sampai di dasar |
| Agak besar (0,9) | Melompat bolak-balik, tapi masih mendekat |
| Terlalu besar (1,05) | Makin lama makin jauh |

Angka batasnya khusus untuk contoh ini, tiap masalah berbeda.

## 7. Data latih dan data uji

Modelnya sudah terlatih. Tapi apakah tebakannya juga bagus untuk data baru?

Bagi data, misalnya 80% latih dan 20% uji. Model tidak boleh belajar dari data uji.

## 8. Underfitting dan overfitting

Karena ada data uji, kita bisa menangkap model yang cuma menghafal.

Contoh polinomial pada 10 data latih:

| Derajat | Keadaan |
|---|---|
| 1 sampai 2 | **Underfitting**: error latih dan uji sama-sama tinggi |
| 3 sampai 5 | Pas: error uji paling rendah |
| 6 sampai 9 | **Overfitting**: error latih mendekati nol, error uji naik |

## 9. Evaluasi

Tebakan angka dinilai dari jauhnya meleset. Kalau tebakannya "spam" atau "bukan", kita hitung benar dan salahnya.

Filter spam dengan ambang skor:

- **Akurasi:** tebakan benar dari semua email.
- **Precision:** dari yang ditandai spam, berapa memang spam. Penting kalau takut email baik terbuang.
- **Recall:** dari semua spam, berapa tertangkap. Penting kalau takut spam lolos.

Menaikkan ambang umumnya menaikkan precision dan menurunkan recall. Pada data contoh, ambang 50 memberi akurasi 80%, precision 78%, recall 78%.

## 10. Alur proyek

Data, model, latihan, dan ujian sudah kamu kenal. Begini urutannya di proyek nyata.

```mermaid
flowchart LR
    A[Rumuskan soal] --> B[Kumpulkan data] --> C[Bersihkan] --> D[Latih] --> E[Evaluasi] --> F[Pakai dan pantau]
    F --> B
```

## 11. Jebakan umum

Di atas kertas alurnya mulus. Di lapangan, empat hal ini sering merusaknya.

- **Data bias:** contoh berat sebelah menghasilkan tebakan berat sebelah.
- **Data leakage:** info dari data uji atau masa depan terpakai saat latihan.
- **Menghafal:** overfitting.
- **Model basi:** dunia berubah (drift), perlu dipantau dan dilatih ulang.

## Cek pemahaman

1. Menebak harga rumah? Regresi.
2. Mengelompokkan pelanggan tanpa label? Unsupervised.
3. Skor latih 99%, uji 60%? Overfitting.
4. Learning rate terlalu besar? Error bisa melompat makin jauh.
5. Takut email penting terbuang? Perhatikan precision.

**Lanjutan:** Python dan scikit-learn, dataset iris untuk klasifikasi, harga rumah untuk regresi. Bekal utamanya: data bagus, soal jelas, ujian jujur.
