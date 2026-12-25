(function (global) {
  "use strict";

  const ARTICLES = {
    id: {
      bmi_underweight: [
        {
          id: "id-bmi-under-1",
          topic: "nutrition",
          title: "Panduan Gizi Seimbang untuk Mencapai Berat Badan Ideal",
          source: "Ayo Sehat Kemenkes RI",
          summary: "Prinsip Isi Piringku, asupan protein berkualitas, dan pola makan teratur untuk menaikkan berat badan secara sehat.",
          url: "https://ayosehat.kemkes.go.id/isi-piringku-pedoman-makan-kekinian-orang-indonesia"
        },
        {
          id: "id-bmi-under-2",
          topic: "nutrition",
          title: "Healthy Diet — Panduan Pola Makan Sehat",
          source: "World Health Organization (WHO)",
          summary: "Rekomendasi global tentang keseimbangan energi, mikronutrien, dan pola makan padat gizi.",
          url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet"
        }
      ],
      bmi_overweight: [
        {
          id: "id-bmi-over-1",
          topic: "nutrition",
          title: "Cara Mengatur Pola Makan untuk Mencegah dan Mengatasi Obesitas",
          source: "Ayo Sehat Kemenkes RI",
          summary: "Strategi defisit kalori aman, membatasi gula-garam-lemak (GGL), dan mengatur porsi harian.",
          url: "https://ayosehat.kemkes.go.id/topik-penyakit/pencegahan-infeksi-bagi-dewasa/obesitas"
        },
        {
          id: "id-bmi-over-2",
          topic: "nutrition",
          title: "Obesity and Overweight: Fakta & Langkah Pencegahan",
          source: "World Health Organization (WHO)",
          summary: "Penjelasan risiko kelebihan berat badan serta intervensi gaya hidup berbasis bukti.",
          url: "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight"
        }
      ],
      hydration: [
        {
          id: "id-water-1",
          topic: "hydration",
          title: "Pentingnya Minum Air Putih yang Cukup Setiap Hari",
          source: "Ayo Sehat Kemenkes RI",
          summary: "Kebutuhan cairan harian tubuh, tanda dehidrasi ringan, dan kebiasaan mudah mencukupi hidrasi.",
          url: "https://ayosehat.kemkes.go.id/pentingnya-minum-air-putih"
        },
        {
          id: "id-water-2",
          topic: "hydration",
          title: "Water and Healthier Drinks",
          source: "CDC",
          summary: "Panduan memilih minuman sehat dan manfaat hidrasi terhadap fokus, metabolisme, dan suhu tubuh.",
          url: "https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html"
        }
      ],
      sleep: [
        {
          id: "id-sleep-1",
          topic: "sleep",
          title: "Kebutuhan Tidur Sesuai Usia dan Tips Tidur Berkualitas",
          source: "Ayo Sehat Kemenkes RI",
          summary: "Durasi tidur ideal orang dewasa serta kebiasaan sleep hygiene agar bangun lebih segar.",
          url: "https://ayosehat.kemkes.go.id/kebutuhan-tidur-sesuai-usia"
        },
        {
          id: "id-sleep-2",
          topic: "sleep",
          title: "About Sleep and Sleep Hygiene",
          source: "CDC",
          summary: "Langkah praktis memperbaiki jadwal tidur, mengurangi paparan layar malam, dan menjaga ritme sirkadian.",
          url: "https://www.cdc.gov/sleep/about/index.html"
        }
      ],
      activity: [
        {
          id: "id-steps-1",
          topic: "activity",
          title: "Panduan Aktivitas Fisik Harian untuk Orang Dewasa",
          source: "Ayo Sehat Kemenkes RI",
          summary: "Target minimal 150 menit aktivitas sedang per minggu dan cara menambah langkah di sela rutinitas.",
          url: "https://ayosehat.kemkes.go.id/pentingnya-aktivitas-fisik"
        },
        {
          id: "id-steps-2",
          topic: "activity",
          title: "Physical Activity Guidelines",
          source: "World Health Organization (WHO)",
          summary: "Rekomendasi global latihan aerobik, penguatan otot, dan pengurangan waktu duduk terlalu lama.",
          url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity"
        }
      ],
      mental: [
        {
          id: "id-mental-1",
          topic: "mental",
          title: "Cara Mengelola Stres agar Kesehatan Mental Tetap Terjaga",
          source: "Ayo Sehat Kemenkes RI",
          summary: "Teknik relaksasi, manajemen beban harian, dan kapan perlu mencari dukungan profesional.",
          url: "https://ayosehat.kemkes.go.id/cara-mengelola-stres"
        },
        {
          id: "id-mental-2",
          topic: "mental",
          title: "Doing What Matters in Times of Stress",
          source: "World Health Organization (WHO)",
          summary: "Panduan praktis manajemen stres, teknik grounding, dan menjaga keseimbangan emosi.",
          url: "https://www.who.int/publications/i/item/9789240003927"
        }
      ],
      healthy: [
        {
          id: "id-healthy-1",
          topic: "nutrition",
          title: "Gerakan Masyarakat Hidup Sehat (GERMAS)",
          source: "Ayo Sehat Kemenkes RI",
          summary: "Kebiasaan harian untuk mempertahankan tubuh bugar: makan buah-sayur, aktif bergerak, dan cek kesehatan berkala.",
          url: "https://ayosehat.kemkes.go.id/germas"
        },
        {
          id: "id-healthy-2",
          topic: "activity",
          title: "Benefits of Physical Activity",
          source: "CDC",
          summary: "Manfaat jangka panjang menjaga rutinitas gerak, kualitas tidur, dan kebugaran kardiovaskular.",
          url: "https://www.cdc.gov/physical-activity-basics/benefits/index.html"
        }
      ]
    },
    en: {
      bmi_underweight: [
        {
          id: "en-bmi-under-1",
          topic: "nutrition",
          title: "Healthy Ways to Gain Weight Safely",
          source: "NHS",
          summary: "Nutrient-dense meal strategies, protein intake, and gradual healthy weight gain guidelines.",
          url: "https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/healthy-ways-to-gain-weight/"
        },
        {
          id: "en-bmi-under-2",
          topic: "nutrition",
          title: "Healthy Diet Key Facts",
          source: "World Health Organization (WHO)",
          summary: "Evidence-based guidance on energy balance, whole foods, and micronutrient sufficiency.",
          url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet"
        }
      ],
      bmi_overweight: [
        {
          id: "en-bmi-over-1",
          topic: "nutrition",
          title: "Healthy Weight, Nutrition, and Physical Activity",
          source: "CDC",
          summary: "Sustainable calorie balance, portion habits, and realistic weight management steps.",
          url: "https://www.cdc.gov/healthy-weight-growth/about/index.html"
        },
        {
          id: "en-bmi-over-2",
          topic: "nutrition",
          title: "Obesity and Overweight Fact Sheet",
          source: "World Health Organization (WHO)",
          summary: "Understanding BMI categories, metabolic risk, and practical lifestyle adjustments.",
          url: "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight"
        }
      ],
      hydration: [
        {
          id: "en-water-1",
          topic: "hydration",
          title: "Water and Healthier Drinks",
          source: "CDC",
          summary: "Daily fluid needs, signs of dehydration, and simple habits to stay hydrated.",
          url: "https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html"
        },
        {
          id: "en-water-2",
          topic: "hydration",
          title: "Water, Drinks and Hydration",
          source: "NHS",
          summary: "How much fluid your body needs daily and how hydration supports energy and concentration.",
          url: "https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/"
        }
      ],
      sleep: [
        {
          id: "en-sleep-1",
          topic: "sleep",
          title: "About Sleep & Better Sleep Habits",
          source: "CDC",
          summary: "Recommended sleep duration for adults and practical sleep hygiene routines.",
          url: "https://www.cdc.gov/sleep/about/index.html"
        },
        {
          id: "en-sleep-2",
          topic: "sleep",
          title: "How to Fall Asleep Faster and Sleep Better",
          source: "NHS",
          summary: "Actionable tips for circadian consistency, bedroom environment, and evening wind-down.",
          url: "https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/"
        }
      ],
      activity: [
        {
          id: "en-steps-1",
          topic: "activity",
          title: "Physical Activity Guidelines for Adults",
          source: "World Health Organization (WHO)",
          summary: "Aiming for 150–300 minutes of moderate activity weekly and reducing sedentary time.",
          url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity"
        },
        {
          id: "en-steps-2",
          topic: "activity",
          title: "Adding Physical Activity to Your Life",
          source: "CDC",
          summary: "Simple ways to increase daily steps, brisk walking, and muscle-strengthening habits.",
          url: "https://www.cdc.gov/physical-activity-basics/adding-pa/index.html"
        }
      ],
      mental: [
        {
          id: "en-mental-1",
          topic: "mental",
          title: "Managing Stress and Supporting Mental Wellbeing",
          source: "CDC",
          summary: "Healthy coping techniques, breathing routines, and recognizing when to seek support.",
          url: "https://www.cdc.gov/mental-health/living-with/index.html"
        },
        {
          id: "en-mental-2",
          topic: "mental",
          title: "Doing What Matters in Times of Stress",
          source: "World Health Organization (WHO)",
          summary: "Practical illustrated stress-management techniques for everyday mental resilience.",
          url: "https://www.who.int/publications/i/item/9789240003927"
        }
      ],
      healthy: [
        {
          id: "en-healthy-1",
          topic: "nutrition",
          title: "Live Well: Maintaining a Healthy Lifestyle",
          source: "NHS",
          summary: "Long-term habits for balanced nutrition, regular movement, and preventive wellbeing.",
          url: "https://www.nhs.uk/live-well/"
        },
        {
          id: "en-healthy-2",
          topic: "activity",
          title: "Benefits of Physical Activity",
          source: "CDC",
          summary: "How consistent movement, sleep, and hydration protect heart and brain health.",
          url: "https://www.cdc.gov/physical-activity-basics/benefits/index.html"
        }
      ]
    }
  };

  const I18N = {
    id: {
      meta: {
        title: "HealthTrack | Smart Health Tracker & Wellness Landing Page"
      },
      nav: {
        about: "Tentang",
        tracker: "Kalkulator",
        result: "Hasil",
        tools: "Alat Bantu",
        articles: "Artikel",
        faq: "FAQ",
        pdfLink: "PDF Umum"
      },
      controls: {
        unitMetric: "Metrik (kg/cm)",
        unitImperial: "Imperial (lb/ft)",
        themeLight: "Terang",
        themeDark: "Gelap"
      },
      hero: {
        eyebrow: "Dashboard kesehatan mandiri · 100% sisi browser · tanpa akun",
        title: "Ukur dan pahami kondisi kesehatanmu dari data harian secara cepat & personal.",
        lead: "HealthTrack adalah landing page kalkulator kesehatan statis untuk menghitung BMI (WHO & Asia-Pasifik), BMR/TDEE, kebutuhan air personal, makronutrisi, analisis gaya hidup, hingga rekomendasi artikel kesehatan tepercaya.",
        ctaStart: "Mulai Analisa",
        ctaDemo: "Coba Data Contoh",
        ctaPdf: "Buka PDF Umum",
        card1Label: "Standar BMI",
        card1Value: "WHO & Asia-Pasifik",
        card2Label: "Kalkulator",
        card2Value: "BMI · TDEE · Air · Makro",
        card3Label: "Privasi",
        card3Value: "100% Tanpa Database",
        panelLabel: "Ringkasan Sesi",
        panelTitle: "Analisis instan dari datamu sendiri",
        panelDesc: "Isi data di kalkulator atau klik \"Coba Data Contoh\". Semua hitungan berjalan langsung di browser tanpa mengirim data ke server.",
        previewBmi: "BMI",
        previewScore: "Health Score",
        previewWater: "Target Air",
        previewCalories: "Kalori (TDEE)"
      },
      about: {
        eyebrow: "Tentang HealthTrack",
        title: "Pengukuran kesehatan menyeluruh hanya dari informasi yang kamu ketahui sendiri.",
        c1Title: "Analisis Tubuh & Kalori",
        c1Desc: "Hitung BMI standar WHO atau Asia-Pasifik, rentang berat badan ideal, BMR, TDEE, makronutrisi, hingga estimasi lemak tubuh & rasio pinggang.",
        c2Title: "Target Personal & Simulasi",
        c2Desc: "Kebutuhan air menyesuaikan berat badan & aktivitas. Gunakan What-If Simulator untuk melihat kenaikan skor jika kebiasaanmu membaik.",
        c3Title: "Rekomendasi Artikel Otomatis",
        c3Desc: "Jika terdeteksi masalah seperti kurang tidur atau kurang minum, sistem langsung menyorot tautan artikel kesehatan tepercaya dari internet."
      },
      tracker: {
        eyebrow: "Health Calculator",
        title: "Masukkan datamu lalu klik Analisa Kesehatan.",
        modeQuick: "Cek Cepat",
        modeDeep: "Cek Lengkap",
        bmiStandardLabel: "Standar BMI:",
        bmiWho: "WHO Global",
        bmiAsia: "Asia-Pasifik (Kemenkes)",
        sectionBasic: "Data Utama",
        sectionProfile: "Profil Personal (untuk BMR, TDEE & Target Ideal)",
        sectionDeep: "Data Lanjutan (Opsional — Akurasi Lebih Tinggi)",
        weightMetric: "Berat Badan (kg)",
        weightImperial: "Berat Badan (lb)",
        heightMetric: "Tinggi Badan (cm)",
        heightImperialFt: "Tinggi (ft)",
        heightImperialIn: "Tinggi (in)",
        waterMetric: "Air Minum Hari Ini (ml)",
        waterImperial: "Air Minum Hari Ini (fl oz)",
        sleep: "Durasi Tidur (jam)",
        steps: "Langkah Harian",
        mood: "Mood Hari Ini",
        moodPlaceholder: "Pilih mood",
        moodHappy: "Bahagia / Bugar",
        moodNormal: "Normal / Stabil",
        moodTired: "Lelah / Kurang Energi",
        moodStress: "Stres / Tertekan",
        age: "Usia (tahun)",
        gender: "Jenis Kelamin",
        genderMale: "Laki-laki",
        genderFemale: "Perempuan",
        activity: "Tingkat Aktivitas",
        actSedentary: "Jarang Gerak (kerja duduk)",
        actLight: "Ringan (olahraga 1–3x/minggu)",
        actModerate: "Sedang (olahraga 3–5x/minggu)",
        actActive: "Aktif (olahraga 6–7x/minggu)",
        actAthlete: "Sangat Aktif / Atlet",
        goal: "Tujuan Kesehatan",
        goalLose: "Turun Berat Badan (Defisit)",
        goalMaintain: "Jaga Berat Badan (Stabil)",
        goalGain: "Naik Massa Otot (Surplus)",
        waistMetric: "Lingkar Pinggang (cm, opsional)",
        waistImperial: "Lingkar Pinggang (in, opsional)",
        neckMetric: "Lingkar Leher (cm, opsional)",
        neckImperial: "Lingkar Leher (in, opsional)",
        hipMetric: "Lingkar Pinggul (cm, opsional - wanita)",
        hipImperial: "Lingkar Pinggul (in, opsional - wanita)",
        rhr: "Detak Jantung Istirahat (bpm, opsional)",
        exerciseMin: "Olahraga per Minggu (menit)",
        veggies: "Porsi Sayur & Buah / Hari",
        sleepQuality: "Kualitas Tidur",
        sqGood: "Nyenyak & segar saat bangun",
        sqFair: "Cukup baik",
        sqPoor: "Sering terbangun / tidak nyenyak",
        smoking: "Kebiasaan Merokok",
        smokeNo: "Tidak merokok",
        smokeOccasional: "Kadang-kadang",
        smokeDaily: "Merokok rutin",
        submit: "Analisa Kesehatan",
        demoBtn: "Data Contoh",
        resetBtn: "Reset",
        validationMissing: "Periksa kembali kolom yang ditandai merah di atas.",
        validationWeight: "Masukkan berat badan yang realistis.",
        validationHeight: "Masukkan tinggi badan yang realistis.",
        validationWater: "Masukkan jumlah air minum yang valid (0–10.000 ml).",
        validationSleep: "Masukkan jam tidur antara 0 hingga 24 jam.",
        validationSteps: "Masukkan jumlah langkah antara 0 hingga 100.000.",
        validationMood: "Pilih mood harianmu terlebih dulu.",
        validationAge: "Masukkan usia antara 10 hingga 100 tahun."
      },
      result: {
        eyebrow: "Hasil Analisis Kesehatan",
        title: "Ringkasan Kondisi Tubuhmu",
        downloadImgBtn: "Unduh Gambar ▾",
        downloadPng: "Simpan PNG (Tajam)",
        downloadJpg: "Simpan JPG (Ringan)",
        downloadDocBtn: "Unduh Dokumen ▾",
        downloadPdf: "Simpan PDF (.pdf)",
        downloadWord: "Simpan Word (.doc)",
        waitingTitle: "Menunggu data kesehatanmu",
        waitingSubtitle: "Isi form di sebelah kiri lalu tekan \"Analisa Kesehatan\" atau klik \"Data Contoh\" untuk melihat simulasi hasil lengkap.",
        waitingPoints: [
          "Skor kesehatan dihitung dari BMI, hidrasi personal, tidur, langkah, mood, dan gaya hidup.",
          "Kebutuhan air, kalori (BMR/TDEE), dan makronutrisi akan dihitung otomatis.",
          "Jika ada metrik yang kurang optimal, artikel solusi dari internet akan langsung muncul di bawah."
        ],
        bmiLabel: "Indeks Massa Tubuh (BMI)",
        scoreLabel: "Skor Kesehatan",
        idealWeightLabel: "Berat Badan Ideal",
        waterTargetLabel: "Target Air Personal",
        breakdownTitle: "Rincian Skor per Kategori",
        priorityTitle: "3 Aksi Prioritas Untukmu",
        recommendedArticlesTitle: "Artikel Rekomendasi Sesuai Hasilmu",
        recommendedArticlesSubtitle: "Berdasarkan hasil analisis, berikut bacaan tepercaya dari internet yang paling relevan dengan kondisimu saat ini:",
        openArticle: "Baca Artikel ↗",
        disclaimer: "Catatan Medis: HealthTrack bersifat edukatif dan hanya memberikan estimasi berdasarkan data mandiri. Hasil ini bukan diagnosis medis dan tidak menggantikan konsultasi dengan dokter atau tenaga kesehatan profesional."
      },
      metrics: {
        eyebrow: "Metrik Tubuh & Nutrisi Personal",
        title: "Estimasi kalori, makronutrisi, komposisi tubuh, dan perbandingan target.",
        bmrTitle: "BMR (Kalori Dasar)",
        bmrSub: "Energi minimum saat istirahat total",
        tdeeTitle: "TDEE (Kalori Harian)",
        tdeeSub: "Kebutuhan kalori sesuai aktivitas",
        targetCalTitle: "Target Kalori Tujuan",
        macroTitle: "Estimasi Makronutrisi Harian",
        protein: "Protein",
        carbs: "Karbohidrat",
        fat: "Lemak",
        bodyCompTitle: "Komposisi Tubuh & Jantung",
        whtrLabel: "Rasio Pinggang/Tinggi (WHtR)",
        bodyFatLabel: "Estimasi Lemak Tubuh (US Navy)",
        hrZoneLabel: "Zona Detak Jantung Latihan",
        notProvided: "Isi di mode Cek Lengkap",
        compareTitle: "Saat Ini vs Target Ideal",
        colMetric: "Metrik",
        colCurrent: "Saat Ini",
        colTarget: "Target Ideal",
        colGap: "Status / Selisih",
        rowWater: "Air Minum",
        rowSleep: "Durasi Tidur",
        rowSteps: "Langkah Harian",
        rowWeight: "Berat Badan",
        onTarget: "Sesuai target"
      },
      charts: {
        eyebrow: "Visualisasi & Simulasi Interaktif",
        title: "Grafik pencapaian target, keseimbangan kesehatan, dan simulator What-If.",
        barTitle: "Pencapaian Target Harian (%)",
        barDesc: "Arahkan kursor ke batang grafik untuk melihat detail. Penanda >100% muncul jika melebihi target.",
        radarTitle: "Radar Keseimbangan Kesehatan",
        radarDesc: "Menunjukkan keseimbangan seluruh dimensi kesehatanmu secara sekilas.",
        whatIfTitle: "Simulasi Interaktif (What-If)",
        whatIfDesc: "Geser slider di bawah untuk melihat bagaimana perubahan kebiasaan harian menaikkan Health Score-mu secara real-time.",
        simWater: "Air Minum",
        simSleep: "Durasi Tidur",
        simSteps: "Langkah Harian",
        simProjected: "Proyeksi Skor",
        simDelta: "Perubahan",
        simReset: "Kembalikan ke Data Asli"
      },
      tools: {
        eyebrow: "Alat Bantu Kesehatan Cepat",
        title: "Kalkulator jam tidur ideal & cek tingkat stres singkat.",
        bedtimeTitle: "Kalkulator Jam Tidur Ideal",
        bedtimeDesc: "Pilih jam bangun yang kamu inginkan. Sistem menghitung waktu tidur terbaik berdasarkan siklus tidur 90 menit (+15 menit untuk terlelap).",
        wakeLabel: "Ingin bangun pukul:",
        bedtimeResultLabel: "Rekomendasi waktu mulai tidur:",
        cycleOptimal: "6 siklus (9 jam) · Pemulihan optimal",
        cycleRecommended: "5 siklus (7,5 jam) · Paling disarankan",
        cycleMinimum: "4 siklus (6 jam) · Batas minimum",
        stressTitle: "Cek Tingkat Stres Singkat",
        stressDesc: "Jawab 4 pertanyaan cepat tentang kondisimu dalam 7 hari terakhir (skala 0–3).",
        stressQ1: "Seberapa sering kamu merasa kewalahan dengan tugas atau tanggung jawab harian?",
        stressQ2: "Seberapa sering pikiran terasa sulit berhenti atau gelisah saat akan istirahat?",
        stressQ3: "Seberapa sering kamu merasa mudah tersinggung atau kehilangan fokus?",
        stressQ4: "Seberapa sering tubuh terasa tegang (leher, bahu, atau kepala) akibat tekanan?",
        stressOpt0: "Tidak pernah",
        stressOpt1: "Kadang-kadang",
        stressOpt2: "Cukup sering",
        stressOpt3: "Hampir setiap hari",
        stressScoreLabel: "Skor Stres:",
        stressLow: "Stres Rendah — Kondisi mentalmu relatif terjaga. Pertahankan waktu istirahat dan hobi yang menenangkan.",
        stressMod: "Stres Sedang — Mulai ada beban berlebih. Jadwalkan jeda singkat, tidur cukup, dan kurangi multitasking.",
        stressHigh: "Stres Tinggi — Beban mental cukup berat. Prioritaskan istirahat, teknik pernapasan, dan pertimbangkan berbicara dengan profesional."
      },
      library: {
        eyebrow: "Pustaka Artikel Kesehatan",
        title: "Bacaan tepercaya dari internet & panduan PDF umum.",
        pdfEyebrow: "Artikel PDF Default (Umum)",
        pdfTitle: "Panduan Umum Gaya Hidup Sehat",
        pdfDesc: "Dokumen ringkas bawaan HealthTrack yang dapat dibuka langsung di browser atau diunduh untuk dibaca kapan saja.",
        pdfOpen: "Buka PDF",
        pdfDownload: "Unduh PDF",
        sidebarTitle: "Bilah Topik",
        collapseTopics: "Minimize bilah topik",
        expandTopics: "Perluas bilah topik",
        filterAll: "Semua Topik",
        filterNutrition: "Nutrisi & BMI",
        filterHydration: "Hidrasi",
        filterSleep: "Tidur",
        filterActivity: "Olahraga",
        filterMental: "Kesehatan Mental",
        showMoreArticles: "Perluas Semua (+{more} artikel) ▾",
        showLessArticles: "Minimize (Tampilkan Lebih Sedikit) ▴",
        showingCount: "Menampilkan {shown} dari {total} artikel"
      },
      faq: {
        eyebrow: "FAQ & Transparansi Rumus",
        title: "Bagaimana HealthTrack menghitung hasil kesehatanmu?",
        q1: "Bagaimana cara kerja BMI WHO Global vs Asia-Pasifik?",
        a1: "BMI dihitung dengan rumus Berat (kg) / Tinggi (m)². Pada standar WHO Global, kategori Normal adalah 18.5–24.9 dan Overweight 25.0–29.9. Pada standar Asia-Pasifik (acuan Kemenkes RI), kategori Normal adalah 18.5–22.9, Berlebih 23.0–24.9, dan Obesitas ≥ 25.0 karena risiko metabolik populasi Asia muncul di BMI lebih rendah.",
        q2: "Bagaimana Health Score dan kebutuhan air personal dihitung?",
        a2: "Pada Cek Cepat, Health Score menggabungkan BMI (30%), Hidrasi Personal (20%), Tidur (20%), Langkah (15%), dan Mood (15%). Pada Cek Lengkap, skor juga memasukkan gaya hidup (olahraga mingguan, sayur-buah, kualitas tidur, merokok). Kebutuhan air personal dihitung dari berat badan (~33 ml/kg) ditambah bonus sesuai tingkat aktivitas.",
        q3: "Bagaimana BMR, TDEE, dan Lemak Tubuh dihitung?",
        a3: "BMR menggunakan persamaan Mifflin-St Jeor berdasarkan berat, tinggi, usia, dan jenis kelamin, lalu dikalikan faktor aktivitas untuk mendapatkan TDEE. Estimasi persentase lemak tubuh menggunakan rumus US Navy (berdasarkan tinggi, lingkar pinggang, leher, serta pinggul untuk wanita).",
        q4: "Apakah data kesehatan saya disimpan di server atau database?",
        a4: "Tidak. HealthTrack adalah landing page statis murni tanpa backend dan tanpa database. Seluruh data hanya diproses sementara di browser perangkatmu dan tidak pernah dikirim ke mana pun."
      },
      footer: {
        copyright: "HealthTrack © 2026 · Static Wellness Landing Page",
        backToTop: "Kembali ke atas ↑"
      },
      categories: {
        bmiUnder: "Kurus (Underweight)",
        bmiNormal: "Normal (Ideal)",
        bmiOver: "Kelebihan Berat Badan",
        bmiObese: "Obesitas",
        lvlHealthy: "Sehat",
        lvlImprove: "Perlu Perbaikan",
        lvlAttention: "Perlu Perhatian",
        dimBmi: "BMI",
        dimWater: "Hidrasi",
        dimSleep: "Tidur",
        dimSteps: "Langkah",
        dimMood: "Mood",
        dimLifestyle: "Gaya Hidup",
        whtrLow: "Sangat ramping",
        whtrHealthy: "Sehat (risiko rendah)",
        whtrIncreased: "Risiko meningkat",
        whtrHigh: "Risiko tinggi",
        goalDeficit: "Defisit aman (-400 kkal)",
        goalMaintain: "Pertahankan berat badan",
        goalSurplus: "Surplus otot (+300 kkal)"
      },
      summary: {
        healthyTitle: "Kondisi tubuhmu tergolong sehat",
        improveTitle: "Kondisi cukup baik, masih bisa ditingkatkan",
        attentionTitle: "Kondisi tubuh perlu perhatian khusus",
        healthyBody: "Skor {score}% menunjukkan kebiasaan harian dan komposisi tubuhmu sudah selaras. BMI berada di kategori {bmiCat}.",
        improveBody: "Skor {score}% berada di zona tengah (BMI {bmi} — {bmiCat}). Perbaikan kecil pada metrik terendah akan berdampak besar.",
        attentionBody: "Skor {score}% menunjukkan beberapa kebiasaan penting masih jauh dari target ideal (BMI {bmi} — {bmiCat}). Mulailah memperbaiki secara bertahap.",
        moodNotes: {
          Happy: "Mood positifmu sangat mendukung kebugaran fisik.",
          Normal: "Mood stabil membantu menjaga konsistensi rutinitas.",
          Tired: "Rasa lelah menandakan tubuh perlu pemulihan dan tidur lebih baik.",
          Stress: "Tingkat stres yang tinggi dapat mengganggu tidur dan metabolisme."
        },
        actions: {
          water: "Tambah asupan air sekitar {diff} lagi untuk mencapai target personalmu ({target}).",
          sleepLow: "Tambah waktu tidur sekitar {diff} jam agar masuk rentang ideal 7–9 jam.",
          sleepHigh: "Durasi tidurmu cukup panjang ({val} jam); coba jaga jadwal bangun yang konsisten di kisaran 7–9 jam.",
          steps: "Tambah sekitar {diff} langkah harian (misal jalan santai 15–20 menit) menuju target {target} langkah.",
          bmiUnder: "Fokus pada makanan padat gizi dan surplus kalori sehat (+300 kkal/hari) disertai latihan beban ringan.",
          bmiOver: "Terapkan defisit kalori ringan (-400 kkal/hari), perbanyak protein & serat, serta batasi minuman manis.",
          mood: "Luangkan 10–15 menit untuk relaksasi, peregangan, atau teknik napas dalam guna meredakan kelelahan/stres.",
          lifestyle: "Tingkatkan aktivitas olahraga menuju 150 menit/minggu, tambah porsi sayur-buah, dan jaga kualitas tidur.",
          maintain: "Pertahankan konsistensi hidrasi, tidur 7–9 jam, dan aktivitas fisik rutinmu setiap minggu."
        }
      }
    },
    en: {
      meta: {
        title: "HealthTrack | Smart Health Tracker & Wellness Landing Page"
      },
      nav: {
        about: "About",
        tracker: "Calculator",
        result: "Result",
        tools: "Tools",
        articles: "Articles",
        faq: "FAQ",
        pdfLink: "General PDF"
      },
      controls: {
        unitMetric: "Metric (kg/cm)",
        unitImperial: "Imperial (lb/ft)",
        themeLight: "Light",
        themeDark: "Dark"
      },
      hero: {
        eyebrow: "Self-reported wellness dashboard · 100% client-side · no account",
        title: "Measure and understand your health from daily data — fast & personal.",
        lead: "HealthTrack is a pure static health calculator landing page for BMI (WHO & Asia-Pacific), BMR/TDEE, personalized hydration, macronutrients, lifestyle scoring, and targeted health articles.",
        ctaStart: "Start Analysis",
        ctaDemo: "Try Demo Data",
        ctaPdf: "Open General PDF",
        card1Label: "BMI Standard",
        card1Value: "WHO & Asia-Pacific",
        card2Label: "Calculators",
        card2Value: "BMI · TDEE · Water · Macros",
        card3Label: "Privacy",
        card3Value: "100% No Database",
        panelLabel: "Session Summary",
        panelTitle: "Instant insights from your own inputs",
        panelDesc: "Enter your numbers below or click \"Try Demo Data\". Everything runs locally in your browser with zero server or database.",
        previewBmi: "BMI",
        previewScore: "Health Score",
        previewWater: "Water Target",
        previewCalories: "Calories (TDEE)"
      },
      about: {
        eyebrow: "About HealthTrack",
        title: "Comprehensive wellness estimates using only information you already know.",
        c1Title: "Body & Calorie Metrics",
        c1Desc: "Calculate WHO or Asia-Pacific BMI, ideal weight range, BMR, TDEE, daily macros, plus optional body fat % and waist-to-height ratio.",
        c2Title: "Personal Targets & Simulator",
        c2Desc: "Hydration targets adapt to your body weight and activity. Use the What-If Simulator to see how habit changes boost your score.",
        c3Title: "Targeted Article Links",
        c3Desc: "When an issue like short sleep or low hydration is detected, HealthTrack highlights trusted online articles matched to that exact need."
      },
      tracker: {
        eyebrow: "Health Calculator",
        title: "Enter your data and click Analyze Health.",
        modeQuick: "Quick Check",
        modeDeep: "Deep Check",
        bmiStandardLabel: "BMI Standard:",
        bmiWho: "WHO Global",
        bmiAsia: "Asia-Pacific",
        sectionBasic: "Core Daily Inputs",
        sectionProfile: "Personal Profile (for BMR, TDEE & Ideal Targets)",
        sectionDeep: "Advanced Inputs (Optional — Higher Precision)",
        weightMetric: "Weight (kg)",
        weightImperial: "Weight (lb)",
        heightMetric: "Height (cm)",
        heightImperialFt: "Height (ft)",
        heightImperialIn: "Height (in)",
        waterMetric: "Water Intake Today (ml)",
        waterImperial: "Water Intake Today (fl oz)",
        sleep: "Sleep Duration (hours)",
        steps: "Daily Steps",
        mood: "Today's Mood",
        moodPlaceholder: "Select mood",
        moodHappy: "Happy / Energized",
        moodNormal: "Normal / Steady",
        moodTired: "Tired / Low Energy",
        moodStress: "Stressed / Tense",
        age: "Age (years)",
        gender: "Sex",
        genderMale: "Male",
        genderFemale: "Female",
        activity: "Activity Level",
        actSedentary: "Sedentary (desk work)",
        actLight: "Light (exercise 1–3x/week)",
        actModerate: "Moderate (exercise 3–5x/week)",
        actActive: "Active (exercise 6–7x/week)",
        actAthlete: "Very Active / Athlete",
        goal: "Health Goal",
        goalLose: "Lose Weight (Deficit)",
        goalMaintain: "Maintain Weight",
        goalGain: "Build Muscle (Surplus)",
        waistMetric: "Waist Circumference (cm, optional)",
        waistImperial: "Waist Circumference (in, optional)",
        neckMetric: "Neck Circumference (cm, optional)",
        neckImperial: "Neck Circumference (in, optional)",
        hipMetric: "Hip Circumference (cm, optional - female)",
        hipImperial: "Hip Circumference (in, optional - female)",
        rhr: "Resting Heart Rate (bpm, optional)",
        exerciseMin: "Weekly Exercise (minutes)",
        veggies: "Fruit & Veg Servings / Day",
        sleepQuality: "Sleep Quality",
        sqGood: "Deep & refreshed on waking",
        sqFair: "Fair / average",
        sqPoor: "Restless / frequent waking",
        smoking: "Smoking Habit",
        smokeNo: "Non-smoker",
        smokeOccasional: "Occasional",
        smokeDaily: "Daily smoker",
        submit: "Analyze Health",
        demoBtn: "Demo Data",
        resetBtn: "Reset",
        validationMissing: "Please review the highlighted fields above.",
        validationWeight: "Please enter a realistic body weight.",
        validationHeight: "Please enter a realistic height.",
        validationWater: "Please enter a valid water intake.",
        validationSleep: "Please enter sleep duration between 0 and 24 hours.",
        validationSteps: "Please enter daily steps between 0 and 100,000.",
        validationMood: "Please select your mood first.",
        validationAge: "Please enter an age between 10 and 100."
      },
      result: {
        eyebrow: "Health Analysis Result",
        title: "Your Wellness Summary",
        downloadImgBtn: "Download Image ▾",
        downloadPng: "Save PNG (Crisp)",
        downloadJpg: "Save JPG (Light)",
        downloadDocBtn: "Download Doc ▾",
        downloadPdf: "Save PDF (.pdf)",
        downloadWord: "Save Word (.doc)",
        waitingTitle: "Waiting for your health inputs",
        waitingSubtitle: "Fill out the form on the left and click \"Analyze Health\" or \"Demo Data\" to preview a complete wellness breakdown.",
        waitingPoints: [
          "Health Score combines BMI, personalized hydration, sleep, steps, mood, and optional lifestyle habits.",
          "Personal water target, BMR/TDEE calories, and macros are calculated automatically.",
          "If any metric needs attention, trusted online articles for that exact topic will appear right below."
        ],
        bmiLabel: "Body Mass Index (BMI)",
        scoreLabel: "Health Score",
        idealWeightLabel: "Ideal Weight Range",
        waterTargetLabel: "Personal Water Target",
        breakdownTitle: "Score Breakdown by Category",
        priorityTitle: "Top 3 Priority Actions",
        recommendedArticlesTitle: "Recommended Articles for Your Results",
        recommendedArticlesSubtitle: "Based on your analysis, here are trusted online guides most relevant to your current results:",
        openArticle: "Read Article ↗",
        disclaimer: "Medical Disclaimer: HealthTrack is for educational purposes and provides estimates based on self-reported data only. It is not a medical diagnosis and does not replace professional healthcare advice."
      },
      metrics: {
        eyebrow: "Personal Body & Nutrition Metrics",
        title: "Estimated calories, macros, body composition, and target comparison.",
        bmrTitle: "BMR (Basal Metabolic Rate)",
        bmrSub: "Minimum daily energy at rest",
        tdeeTitle: "TDEE (Daily Calories)",
        tdeeSub: "Estimated daily energy expenditure",
        targetCalTitle: "Goal Calorie Target",
        macroTitle: "Estimated Daily Macronutrients",
        protein: "Protein",
        carbs: "Carbohydrates",
        fat: "Fat",
        bodyCompTitle: "Body Composition & Heart",
        whtrLabel: "Waist-to-Height Ratio (WHtR)",
        bodyFatLabel: "Estimated Body Fat (US Navy)",
        hrZoneLabel: "Training Heart Rate Zones",
        notProvided: "Enter in Deep Check mode",
        compareTitle: "Current vs Ideal Target",
        colMetric: "Metric",
        colCurrent: "Current",
        colTarget: "Ideal Target",
        colGap: "Status / Gap",
        rowWater: "Water Intake",
        rowSleep: "Sleep Duration",
        rowSteps: "Daily Steps",
        rowWeight: "Body Weight",
        onTarget: "On target"
      },
      charts: {
        eyebrow: "Visualization & Interactive Simulation",
        title: "Daily target progress, wellness balance radar, and What-If simulator.",
        barTitle: "Daily Target Progress (%)",
        barDesc: "Hover over any bar for exact numbers. Indicators highlight metrics exceeding 100%.",
        radarTitle: "Wellness Balance Radar",
        radarDesc: "See how balanced your core health dimensions are at a glance.",
        whatIfTitle: "Interactive What-If Simulator",
        whatIfDesc: "Drag the sliders below to see how improving daily habits impacts your Health Score in real time.",
        simWater: "Water Intake",
        simSleep: "Sleep Hours",
        simSteps: "Daily Steps",
        simProjected: "Projected Score",
        simDelta: "Change",
        simReset: "Reset to My Inputs"
      },
      tools: {
        eyebrow: "Quick Wellness Tools",
        title: "Ideal bedtime calculator & quick stress check.",
        bedtimeTitle: "Ideal Bedtime Calculator",
        bedtimeDesc: "Pick your desired wake-up time. Bedtimes are calculated using 90-minute sleep cycles (+15 minutes to fall asleep).",
        wakeLabel: "I want to wake up at:",
        bedtimeResultLabel: "Recommended bedtimes:",
        cycleOptimal: "6 cycles (9h) · Full recovery",
        cycleRecommended: "5 cycles (7.5h) · Most recommended",
        cycleMinimum: "4 cycles (6h) · Minimum target",
        stressTitle: "Quick Stress Check",
        stressDesc: "Answer 4 quick questions about your past 7 days (scale 0–3).",
        stressQ1: "How often did you feel overwhelmed by daily tasks or responsibilities?",
        stressQ2: "How often was it hard to quiet your thoughts when trying to rest?",
        stressQ3: "How often did you feel easily irritated or unable to focus?",
        stressQ4: "How often did you notice physical tension (neck, shoulders, or headaches)?",
        stressOpt0: "Never",
        stressOpt1: "Sometimes",
        stressOpt2: "Fairly often",
        stressOpt3: "Almost daily",
        stressScoreLabel: "Stress Score:",
        stressLow: "Low Stress — Your mental balance looks steady. Keep protecting your rest and relaxing routines.",
        stressMod: "Moderate Stress — Pressure is building up. Schedule short breaks, protect sleep, and reduce multitasking.",
        stressHigh: "High Stress — Mental load is elevated. Prioritize recovery, breathing exercises, and consider talking to a professional."
      },
      library: {
        eyebrow: "Health Article Library",
        title: "Curated online reading & default general PDF guide.",
        pdfEyebrow: "Default PDF Guide (General)",
        pdfTitle: "General Healthy Lifestyle Guide",
        pdfDesc: "HealthTrack's built-in general health PDF that you can open directly in your browser or download anytime.",
        pdfOpen: "Open PDF",
        pdfDownload: "Download PDF",
        sidebarTitle: "Topics",
        collapseTopics: "Minimize topics sidebar",
        expandTopics: "Expand topics sidebar",
        filterAll: "All Topics",
        filterNutrition: "Nutrition & BMI",
        filterHydration: "Hydration",
        filterSleep: "Sleep",
        filterActivity: "Exercise",
        filterMental: "Mental Health",
        showMoreArticles: "Show All (+{more} more) ▾",
        showLessArticles: "Minimize (Show Fewer) ▴",
        showingCount: "Showing {shown} of {total} articles"
      },
      faq: {
        eyebrow: "FAQ & Formula Transparency",
        title: "How does HealthTrack calculate your health results?",
        q1: "How do WHO Global vs Asia-Pacific BMI standards differ?",
        a1: "BMI is calculated as Weight (kg) / Height (m)². WHO Global defines Normal as 18.5–24.9 and Overweight as 25.0–29.9. Asia-Pacific defines Normal as 18.5–22.9, Overweight as 23.0–24.9, and Obese as ≥ 25.0 because cardiometabolic risks tend to appear at lower BMI in Asian populations.",
        q2: "How are Health Score and personal water target calculated?",
        a2: "In Quick Check, Health Score weights BMI (30%), Personal Hydration (20%), Sleep (20%), Steps (15%), and Mood (15%). In Deep Check, lifestyle habits (weekly exercise, produce servings, sleep quality, smoking) are also included. Personal water target scales with body weight (~33 ml/kg) plus an activity bonus.",
        q3: "How are BMR, TDEE, and Body Fat % estimated?",
        a3: "BMR uses the Mifflin-St Jeor equation based on weight, height, age, and sex, multiplied by an activity factor for TDEE. Body fat % uses the US Navy circumference method (height, waist, neck, plus hip for females).",
        q4: "Is any of my health data saved to a server or database?",
        a4: "No. HealthTrack is a pure static landing page with no backend and no database. All calculations run locally in your browser session and nothing is transmitted anywhere."
      },
      footer: {
        copyright: "HealthTrack © 2026 · Static Wellness Landing Page",
        backToTop: "Back to top ↑"
      },
      categories: {
        bmiUnder: "Underweight",
        bmiNormal: "Normal (Healthy)",
        bmiOver: "Overweight",
        bmiObese: "Obese",
        lvlHealthy: "Healthy",
        lvlImprove: "Needs Improvement",
        lvlAttention: "Needs Attention",
        dimBmi: "BMI",
        dimWater: "Hydration",
        dimSleep: "Sleep",
        dimSteps: "Steps",
        dimMood: "Mood",
        dimLifestyle: "Lifestyle",
        whtrLow: "Very lean",
        whtrHealthy: "Healthy (low risk)",
        whtrIncreased: "Increased risk",
        whtrHigh: "High risk",
        goalDeficit: "Safe deficit (-400 kcal)",
        goalMaintain: "Maintain current weight",
        goalSurplus: "Lean surplus (+300 kcal)"
      },
      summary: {
        healthyTitle: "Your overall health profile looks strong",
        improveTitle: "Good foundation, with room to improve",
        attentionTitle: "Your daily habits need focused attention",
        healthyBody: "A score of {score}% shows well-aligned body metrics and daily habits. Your BMI is in the {bmiCat} range.",
        improveBody: "A score of {score}% is in the middle zone (BMI {bmi} — {bmiCat}). Small upgrades to your lowest metrics will make a big difference.",
        attentionBody: "A score of {score}% indicates key habits are far from target (BMI {bmi} — {bmiCat}). Start improving one step at a time.",
        moodNotes: {
          Happy: "Your positive mood supports overall physical recovery.",
          Normal: "A steady mood helps you stay consistent with daily habits.",
          Tired: "Feeling tired suggests your body needs better rest and recovery.",
          Stress: "High stress can disrupt sleep quality, energy, and metabolism."
        },
        actions: {
          water: "Drink about {diff} more water to reach your personal target ({target}).",
          sleepLow: "Add roughly {diff} hours of sleep to reach the ideal 7–9 hour range.",
          sleepHigh: "Your sleep is quite long ({val}h); aim for a consistent 7–9 hour wake schedule.",
          steps: "Add around {diff} daily steps (e.g., a 15–20 minute walk) toward your {target} step goal.",
          bmiUnder: "Focus on nutrient-dense meals with a gentle calorie surplus (+300 kcal/day) and light resistance training.",
          bmiOver: "Aim for a moderate calorie deficit (-400 kcal/day), prioritize protein & fiber, and cut sugary drinks.",
          mood: "Take 10–15 minutes for breathing exercises, stretching, or a screen-free break to ease fatigue or stress.",
          lifestyle: "Work toward 150 minutes/week of exercise, add daily fruit & vegetables, and protect sleep quality.",
          maintain: "Keep up your steady hydration, 7–9 hours of sleep, and regular weekly movement."
        }
      }
    }
  };

  global.HealthTrackData = {
    I18N,
    ARTICLES
  };
})(window);
