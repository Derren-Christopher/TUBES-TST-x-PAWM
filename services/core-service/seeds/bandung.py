"""Seed konten MVP Kota Bandung: misi inti "Jejak Kolonial" (2 titik) dan "Jejak Ganesha" (1 titik di ITB).

Teks cerita dan kuis diambil dari desain Figma kelompok. Sebelum demo:
  - Verifikasi isi cerita dan rujukan oleh "kurator" (anggota kelompok).
Isi tabel konten di-upsert, jadi mengubah file ini lalu restart akan memperbarui konten.
"""

CITIES = [
    {"id": "bandung", "name": "Bandung", "special_tier_enabled": 0},
]

LOCATIONS = [
    {
        "id": "km-0", "city_id": "bandung",
        "name_id": "Titik Nol Kilometer", "name_en": "Kilometer Zero",
        "address": "Jl. Asia Afrika, Bandung", "category": "history",
        # Tugu di depan Kantor Dinas Bina Marga dan Penataan Ruang Jabar (koordinat dari Google Maps).
        "latitude": -6.921381534111622, "longitude": 107.61117211799434, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "gedung-merdeka", "city_id": "bandung",
        "name_id": "Gedung Merdeka", "name_en": "Merdeka Building",
        "address": "Jl. Asia Afrika No. 65, Bandung", "category": "history",
        # Sumber: koordinat artikel Wikipedia "Merdeka Building" (6.92114°S 107.60922°E).
        "latitude": -6.92114, "longitude": 107.60922, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "aula-barat-itb", "city_id": "bandung",
        "name_id": "Aula Barat ITB", "name_en": "ITB West Hall",
        "address": "Kampus ITB Ganesha, Jl. Ganesa No. 10, Bandung", "category": "history",
        # Koordinat dari Google Maps (Aula Barat ITB, Jl. Ganesha No. 10).
        # Radius 300 m (sama untuk semua titik) supaya check-in tetap mudah walau GPS kurang akurat.
        "latitude": -6.8924251, "longitude": 107.6099353, "is_published": 1, "radius_m": 300,
    },
    # Destinasi katalog. Koordinat menyatakan posisi tempat, bukan titik check-in misi.
    {
        "id": "gedung-sate", "city_id": "bandung",
        "name_id": "Gedung Sate", "name_en": "Gedung Sate",
        "address": "Jl. Diponegoro No. 22, Bandung", "category": "history",
        "latitude": -6.902459, "longitude": 107.61873, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "museum-geologi", "city_id": "bandung",
        "name_id": "Museum Geologi", "name_en": "Geology Museum",
        "address": "Jl. Diponegoro No. 57, Bandung", "category": "history",
        "latitude": -6.90071, "longitude": 107.621496, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "museum-konferensi-asia-afrika", "city_id": "bandung",
        "name_id": "Museum Konferensi Asia Afrika", "name_en": "Museum of the Asian-African Conference",
        "address": "Jl. Asia Afrika No. 65, Bandung", "category": "history",
        "latitude": -6.92107, "longitude": 107.60956, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "museum-sri-baduga", "city_id": "bandung",
        "name_id": "Museum Sri Baduga", "name_en": "Sri Baduga Museum",
        "address": "Jl. BKR No. 185, Bandung", "category": "history",
        "latitude": -6.93752, "longitude": 107.60359, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "museum-pos-indonesia", "city_id": "bandung",
        "name_id": "Museum Pos Indonesia", "name_en": "Indonesia Postal Museum",
        "address": "Jl. Cilaki No. 73, Bandung", "category": "history",
        "latitude": -6.902333, "longitude": 107.619972, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "museum-mandala-wangsit-siliwangi", "city_id": "bandung",
        "name_id": "Museum Mandala Wangsit Siliwangi", "name_en": "Mandala Wangsit Siliwangi Museum",
        "address": "Jl. Lembong No. 38, Bandung", "category": "history",
        "latitude": -6.917722, "longitude": 107.611278, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "monumen-perjuangan-rakyat-jawa-barat", "city_id": "bandung",
        "name_id": "Monumen Perjuangan Rakyat Jawa Barat", "name_en": "West Java People's Struggle Monument",
        "address": "Jl. Dipati Ukur No. 48, Bandung", "category": "history",
        "latitude": -6.893444, "longitude": 107.618556, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "saung-angklung-udjo", "city_id": "bandung",
        "name_id": "Saung Angklung Udjo", "name_en": "Saung Angklung Udjo",
        "address": "Jl. Padasuka No. 118, Bandung", "category": "culture",
        "latitude": -6.89759, "longitude": 107.65466, "is_published": 1, "radius_m": 300,
    },
    {
        "id": "museum-barli", "city_id": "bandung",
        "name_id": "Museum Barli", "name_en": "Barli Museum",
        "address": "Jl. Prof. Dr. Sutami No. 91, Bandung", "category": "culture",
        "latitude": -6.878056, "longitude": 107.587222, "is_published": 1, "radius_m": 300,
    },
]

CATALOG_DESCRIPTIONS = [
    {
        "location_id": "km-0",
        "description_id": "Tugu kecil di Jalan Asia Afrika ini mengingatkan pengunjung bagaimana jaringan jalan "
                          "awal abad ke-19 ikut membentuk perkembangan Bandung.",
        "description_en": "This small marker on Jalan Asia Afrika recalls how the early 19th-century road network "
                          "helped shape Bandung.",
        "fun_fact": {
            "fact_id": "Di dekat tugu nol kilometer ada monumen mesin penggilas jalan uap yang dikenal sebagai "
                       "stoomwals.",
            "fact_en": "Near the zero-kilometre marker stands a monument featuring a steam road roller, also "
                       "known as a stoomwals.",
            "source_url": "https://www.jpnn.com/news/titik-nol-kilometer-bandung-ada-kisah-kekejaman-di-sana?page=2",
        },
    },
    {
        "location_id": "gedung-merdeka",
        "description_id": "Dahulu dikenal sebagai Gedung Concordia, bangunan di Jalan Asia Afrika ini kini "
                          "menyimpan dokumentasi pertemuan bersejarah melalui museum di dalamnya.",
        "description_en": "Once known as the Concordia building, this landmark on Jalan Asia Afrika now houses "
                          "a museum that preserves records of a historic gathering.",
        "fun_fact": {
            "fact_id": "Pada masa pendudukan Jepang, bangunan utama pernah bernama Dai Toa Kaikan dan digunakan "
                       "sebagai pusat kebudayaan.",
            "fact_en": "During the Japanese occupation, the main building was called Dai Toa Kaikan and served "
                       "as a cultural centre.",
            "source_url": "https://mkaa.kemlu.go.id/halaman/Gedung-Merdeka",
        },
    },
    {
        "location_id": "aula-barat-itb",
        "description_id": "Atap Aula Barat terinspirasi dari bentuk tradisional Nusantara, sementara rangkanya "
                          "menggunakan teknologi kayu berlapis yang modern pada masanya.",
        "description_en": "The West Hall draws on traditional roofs from across the Indonesian archipelago, "
                          "with a laminated-wood frame that was modern for its time.",
        "fun_fact": {
            "fact_id": "Aula Barat punya bangunan kembar, Aula Timur. Keduanya dirancang simetris dan dipisahkan "
                       "oleh gerbang utama kampus Ganesha.",
            "fact_en": "The West Hall has a twin, the East Hall. The pair was designed symmetrically, with the "
                       "main Ganesha campus gate between them.",
            "source_url": "https://itb.ac.id/berita/detail/2688/aula-barat-dan-aula-timur-itb-citra-lokal-yang-monumental",
        },
    },
    # Ringkasan dan fakta kurasi untuk sembilan destinasi sejarah dan seni budaya.
    {
        "location_id": "gedung-sate",
        "description_id": "Landmark di Jalan Diponegoro yang mudah dikenali dari menara bertingkat di tengah fasadnya.",
        "description_en": "A landmark on Jalan Diponegoro, recognizable by the tiered tower at the center of its facade.",
        "fun_fact": {
            "fact_id": "Menurut dokumentasi ISBI Bandung, enam butir pada ornamen puncaknya melambangkan enam juta gulden, biaya pembangunan tahap pertama.",
            "fact_en": "ISBI Bandung documents that the six pieces on the rooftop ornament symbolize the six million guilders spent on the first phase of construction.",
            "source_url": "https://fbm.isbi.ac.id/program-studi/karya-dosen/galeri-cbb-4/gedung-sate/",
        },
    },
    {
        "location_id": "museum-geologi",
        "description_id": "Museum yang memperkenalkan sejarah bumi lewat koleksi batuan, mineral, dan fosil.",
        "description_en": "A museum that tells the story of the Earth through rocks, minerals, and fossils.",
        "fun_fact": {
            "fact_id": "Saat Perang Dunia II, data penting dan koleksi geologi dipindahkan ke sebuah gedung di Jalan Braga agar lebih aman.",
            "fact_en": "During World War II, important records and geological collections were moved to a building on Jalan Braga for safekeeping.",
            "source_url": "https://fbm.isbi.ac.id/program-studi/karya-dosen/galeri-cbb-4/museum-geologi/",
        },
    },
    {
        "location_id": "museum-konferensi-asia-afrika",
        "description_id": "Museum di kompleks Gedung Merdeka yang mendokumentasikan Konferensi Asia Afrika dan pertemuan para delegasinya.",
        "description_en": "A museum in the Gedung Merdeka complex that documents the Asian-African Conference and its delegates.",
        "fun_fact": {
            "fact_id": "Museum ini diresmikan pada 1980, bertepatan dengan peringatan 25 tahun Konferensi Asia Afrika.",
            "fact_en": "The museum was inaugurated in 1980 during the 25th-anniversary commemoration of the Asian-African Conference.",
            "source_url": "https://mkaa.kemlu.go.id/halaman/Gedung-Merdeka",
        },
    },
    {
        "location_id": "museum-sri-baduga",
        "description_id": "Museum negeri Jawa Barat yang memperkenalkan sejarah, alam, dan budaya masyarakat Jawa Barat.",
        "description_en": "West Java's provincial museum explores the region's history, natural heritage, and culture.",
        "fun_fact": {
            "fact_id": "Rintisan museum ini pada 1974 memanfaatkan bangunan bekas kantor Kawedanan Tegallega.",
            "fact_en": "When the museum project began in 1974, it made use of the former Tegallega district office.",
            "source_url": "https://jagabudaya.jabarprov.go.id/museumsribaduga",
        },
    },
    {
        "location_id": "museum-pos-indonesia",
        "description_id": "Museum sejarah komunikasi yang menampilkan prangko, surat, dan peralatan yang pernah digunakan dalam layanan pos.",
        "description_en": "A museum of communication history with stamps, letters, and equipment used in postal services.",
        "fun_fact": {
            "fact_id": "Koleksinya mencakup alat cetak prangko dan timbangan paket, sehingga pengunjung bisa melihat cara prangko diproduksi dan kiriman ditimbang.",
            "fact_en": "Its collection includes stamp-printing equipment and parcel scales, showing how stamps were made and packages weighed.",
            "source_url": "https://repositori.kemendikdasmen.go.id/14144/1/Monografi%20museum%20jawa%20dan%20bali.pdf#page=72",
        },
    },
    {
        "location_id": "museum-mandala-wangsit-siliwangi",
        "description_id": "Museum di Jalan Lembong yang menelusuri sejarah Divisi Siliwangi dan perjuangan di Jawa Barat.",
        "description_en": "A museum on Jalan Lembong tracing the history of the Siliwangi Division and the independence struggle in West Java.",
        "fun_fact": {
            "fact_id": "Gedung ini awalnya dibangun sebagai tempat tinggal perwira Belanda. Setelah kemerdekaan, bangunan itu pernah menjadi markas Divisi Siliwangi.",
            "fact_en": "Originally built to house Dutch officers, the building later served as Siliwangi Division headquarters after independence.",
            "source_url": "https://repositori.kemendikdasmen.go.id/14163/1/Katalog%20Museum%20Indonesia%20Jilid%201.pdf#page=357",
        },
    },
    {
        "location_id": "monumen-perjuangan-rakyat-jawa-barat",
        "description_id": "Monumen di Jalan Dipati Ukur yang mengenang perjuangan rakyat Jawa Barat dari masa kolonial hingga setelah kemerdekaan.",
        "description_en": "A monument on Jalan Dipati Ukur commemorating the struggles of the people of West Java from the colonial era through the years after independence.",
        "fun_fact": {
            "fact_id": "Lima pilar setinggi 17 meter menyerupai bambu runcing. Tingginya merujuk pada tanggal proklamasi Indonesia.",
            "fact_en": "Five 17-metre pillars evoke sharpened bamboo spears. Their height refers to the date of Indonesia's declaration of independence.",
            "source_url": "https://museum.kemenbud.go.id/museum/profile/monumen%2Bperjuangan%2Brakyat%2Bjawa%2Bbarat",
        },
    },
    {
        "location_id": "saung-angklung-udjo",
        "description_id": "Sanggar budaya Sunda di Padasuka yang memperkenalkan angklung melalui pertunjukan dan pembelajaran musik bambu.",
        "description_en": "A Sundanese arts center in Padasuka introducing the angklung through performances and bamboo music education.",
        "fun_fact": {
            "fact_id": "Udjo Ngalagena dan Uum Sumiati mendirikan saung ini pada 1966 sebagai panggung seni sekaligus tempat belajar bagi anak-anak.",
            "fact_en": "Udjo Ngalagena and Uum Sumiati founded the center in 1966 as both a performance space and a place for children to learn.",
            "source_url": "https://mail.angklung-udjo.co.id/heritage/history",
        },
    },
    {
        "location_id": "museum-barli",
        "description_id": "Museum seni yang berawal dari gagasan pelukis Barli Sasmitawinata dan menjadi ruang apresiasi seni rupa di Bandung.",
        "description_en": "An art museum conceived by painter Barli Sasmitawinata as a space for appreciating visual art in Bandung.",
        "fun_fact": {
            "fact_id": "Sebelum dibuka untuk umum, Museum Barli adalah museum privat yang hanya memamerkan lukisan dan patung karya Barli.",
            "fact_en": "Before it opened to the public, the museum was private and exhibited only Barli's paintings and sculptures.",
            "source_url": "https://repositori.kemendikdasmen.go.id/14163/1/Katalog%20Museum%20Indonesia%20Jilid%201.pdf#page=333",
        },
    },
]

STORIES = [
    {
        "id": "story-km-0", "location_id": "km-0", "label": "historical_fact",
        "translations": {
            "id": ("Titik Nol Kilometer",
                   "Di Jalan Asia Afrika, tugu Kilometer 0 menandai salah satu titik penting dalam sejarah Jalan Raya "
                   "Pos di Bandung. Jalan yang diperlebar pada awal abad ke-19 ini membantu membentuk jaringan jalan "
                   "yang menghubungkan kota-kota di Jawa Barat.\n\n"
                   "Perhatikan penanda \"0\" pada tugu. Di tengah lalu lintas hari ini, penanda kecil itu mengingatkan "
                   "kita bagaimana sebuah jalan ikut mengubah perkembangan kota."),
            "en": ("Kilometer Zero",
                   "On Jalan Asia Afrika, the Kilometer 0 marker points to an important spot in the history of the "
                   "Great Post Road in Bandung. Widened in the early 19th century, the road helped shape the network "
                   "linking the towns of West Java.\n\n"
                   "Look for the \"0\" on the marker. Amid today's traffic, this small sign is a reminder of how a "
                   "single road changed the way the city grew."),
        },
        "sources": [{"id": "src-km-0-1", "citation": "Dinas Bina Marga dan Penataan Ruang Jawa Barat", "url": None}],
        "media": [],
    },
    {
        "id": "story-gedung-merdeka", "location_id": "gedung-merdeka", "label": "historical_fact",
        "translations": {
            "id": ("Gedung Merdeka",
                   "Gedung ini dulu dikenal sebagai Gedung Concordia. Pada 7 April 1955, Presiden Soekarno meresmikan "
                   "nama Gedung Merdeka menjelang Konferensi Asia Afrika.\n\n"
                   "Pada April 1955, para delegasi dari negara-negara Asia dan Afrika bersidang di gedung ini. Museum "
                   "Konperensi Asia Afrika kini menyimpan dokumentasi pertemuan bersejarah tersebut."),
            "en": ("Merdeka Building",
                   "This building was once known as the Concordia Society building. On 7 April 1955, President "
                   "Soekarno renamed it Gedung Merdeka ahead of the Asian-African Conference.\n\n"
                   "In April 1955, delegates from Asian and African nations met here. The Museum of the Asian-African "
                   "Conference now keeps the records of that historic gathering."),
        },
        "sources": [{"id": "src-gm-1", "citation": "Museum Konperensi Asia Afrika - Kementerian Luar Negeri", "url": None}],
        "media": [],
    },
    {
        "id": "story-aula-barat-itb", "location_id": "aula-barat-itb", "label": "legend",
        "translations": {
            "id": ("Aula Barat ITB",
                   "Aula Barat dan Aula Timur adalah gedung kuliah pertama Technische Hoogeschool te Bandoeng, cikal "
                   "bakal ITB. Arsitek Henri Maclaine Pont merancangnya pada 1918, dan sekolah tinggi ini dibuka pada "
                   "3 Juli 1920.\n\n"
                   "Perhatikan atapnya yang bertingkat dan melengkung. Bentuk itu terinspirasi dari atap tradisional "
                   "Nusantara, sementara rangka di dalamnya memakai kayu berlapis (laminated wood) yang saat itu "
                   "tergolong teknologi modern."),
            "en": ("ITB West Hall",
                   "The West and East Halls were the first lecture buildings of the Technische Hoogeschool te Bandoeng, "
                   "the forerunner of ITB. Architect Henri Maclaine Pont designed them in 1918, and the school opened "
                   "on 3 July 1920.\n\n"
                   "Look at the tiered, curving roof. Its shape draws on traditional roofs from across the archipelago, "
                   "while the frame inside uses laminated wood, a modern technique at the time."),
        },
        "sources": [{"id": "src-itb-1", "citation": "Humas ITB - Aula Barat dan Aula Timur ITB, cagar budaya",
                     "url": "https://itb.ac.id/news/itbs-west-hall-and-east-hall-proposed-as-national-cultural-heritage-sites/62869"}],
        "media": [],
    },
]

MISSIONS = [
    {
        "id": "jejak-kolonial", "city_id": "bandung", "kind": "core", "is_published": 1,
        "title_id": "Jejak Kolonial", "title_en": "Colonial Trail",
        "description_id": "Susuri Jalan Asia Afrika dari Titik Nol Kilometer hingga Gedung Merdeka.",
        "description_en": "Walk Jalan Asia Afrika from Kilometer Zero to the Merdeka Building.",
        "cover_url": None,
        "steps": [
            {
                "id": "jejak-kolonial-1", "location_id": "km-0", "position": 1,
                "quiz": {
                    "id": "quiz-km-0", "pass_percent": 100, "xp_reward": 50,
                    "questions": [
                        {
                            "id": "q-km-0-1", "position": 1, "kind": "multiple_choice",
                            "prompt_id": "Jalan mana yang terkait dengan sejarah Titik Nol Kilometer?",
                            "prompt_en": "Which road is linked to the history of Kilometer Zero?",
                            "options": [
                                {"id": "q-km-0-1-a", "label_id": "Jalan Raya Pos", "label_en": "Great Post Road", "is_correct": 1},
                                {"id": "q-km-0-1-b", "label_id": "Jalan Surapati", "label_en": "Jalan Surapati", "is_correct": 0},
                                {"id": "q-km-0-1-c", "label_id": "Jalan Dipati Ukur", "label_en": "Jalan Dipati Ukur", "is_correct": 0},
                            ],
                        },
                    ],
                },
            },
            {
                "id": "jejak-kolonial-2", "location_id": "gedung-merdeka", "position": 2,
                "quiz": {
                    "id": "quiz-gedung-merdeka", "pass_percent": 100, "xp_reward": 50,
                    "questions": [
                        {
                            "id": "q-gm-1", "position": 1, "kind": "true_false",
                            "prompt_id": "Gedung Merdeka menjadi tempat Konferensi Asia Afrika pada 1955.",
                            "prompt_en": "The Merdeka Building hosted the Asian-African Conference in 1955.",
                            "options": [
                                {"id": "q-gm-1-true", "label_id": "Benar", "label_en": "True", "is_correct": 1},
                                {"id": "q-gm-1-false", "label_id": "Salah", "label_en": "False", "is_correct": 0},
                            ],
                        },
                    ],
                },
            },
        ],
    },
    {
        "id": "jejak-ganesha", "city_id": "bandung", "kind": "core", "is_published": 1,
        "title_id": "Jejak Ganesha", "title_en": "Ganesha Trail",
        "description_id": "Kunjungi gedung kuliah pertama sekolah teknik tertua di Indonesia.",
        "description_en": "Visit the first lecture hall of Indonesia's oldest engineering school.",
        "cover_url": None,
        "steps": [
            {
                "id": "jejak-ganesha-1", "location_id": "aula-barat-itb", "position": 1,
                "quiz": {
                    "id": "quiz-aula-barat-itb", "pass_percent": 100, "xp_reward": 50,
                    "questions": [
                        {
                            "id": "q-itb-1", "position": 1, "kind": "multiple_choice",
                            "prompt_id": "Siapa arsitek yang merancang Aula Barat ITB?",
                            "prompt_en": "Which architect designed the ITB West Hall?",
                            "options": [
                                {"id": "q-itb-1-a", "label_id": "Henri Maclaine Pont", "label_en": "Henri Maclaine Pont", "is_correct": 1},
                                {"id": "q-itb-1-b", "label_id": "Wolff Schoemaker", "label_en": "Wolff Schoemaker", "is_correct": 0},
                                {"id": "q-itb-1-c", "label_id": "Albert Aalbers", "label_en": "Albert Aalbers", "is_correct": 0},
                            ],
                        },
                    ],
                },
            },
        ],
    },
]
