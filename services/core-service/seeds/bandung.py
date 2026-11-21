"""Seed konten MVP Kota Bandung: misi inti "Jejak Kolonial" dengan 2 titik.

Teks cerita dan kuis diambil dari desain Figma kelompok. Sebelum demo:
  - VERIFIKASI koordinat di Google Maps (terutama km-0, yang masih perkiraan).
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
        # PERKIRAAN: tugu berada di depan Kantor Dinas Bina Marga dan Penataan Ruang Jabar. Cek ulang!
        "latitude": -6.921381534111622, "longitude": 107.61117211799434, "is_published": 1, "radius_m": 100,
    },
    {
        "id": "gedung-merdeka", "city_id": "bandung",
        "name_id": "Gedung Merdeka", "name_en": "Merdeka Building",
        "address": "Jl. Asia Afrika No. 65, Bandung", "category": "history",
        # Sumber: koordinat artikel Wikipedia "Merdeka Building" (6.92114°S 107.60922°E).
        "latitude": -6.92114, "longitude": 107.60922, "is_published": 1, "radius_m": 100,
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
]
