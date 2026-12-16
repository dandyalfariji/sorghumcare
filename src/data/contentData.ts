export interface SorghumArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  imageUrl: string;
  readMinutes: number;
  publishedAt?: string;
  tags?: string[];
  sections: { heading: string; body: string }[];
  published: boolean;
}

export interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  highlights: string[];
  weight?: string;
}

export const ARTICLE_SEEDS: SorghumArticle[] = [
  {
    id: 'budidaya-sorghum-dari-benih', slug: 'budidaya-sorghum-dari-benih',
    title: 'Budidaya Sorgum dari Benih hingga Panen',
    excerpt: 'Panduan dasar menanam sorgum secara bertahap, mulai dari persiapan lahan sampai panen.',
    category: 'Penanaman', imageUrl: '/assets/articles/budidaya-sorghum.jpg', readMinutes: 10, publishedAt: '12 Desember 2026', tags: ['Benih', 'Lahan', 'Panen'], published: true,
    sections: [
      { heading: 'Kenali kondisi lahan sebelum menanam', body: 'Pilih lahan yang mendapat cukup cahaya, memiliki drainase baik, dan bebas dari genangan. Sorgum cukup adaptif, tetapi pertumbuhan terbaik tetap membutuhkan tanah yang gembur dan kaya bahan organik. Perhatikan juga riwayat lahan, sumber air, serta tanaman yang sebelumnya dibudidayakan agar persiapan dapat disesuaikan.' },
      { heading: 'Siapkan tanah dan buat pola tanam', body: 'Bersihkan gulma dan sisa tanaman yang mengganggu, kemudian gemburkan lapisan tanah tempat benih akan tumbuh. Buat barisan tanam yang rapi agar jarak antartanaman mudah dipantau, sirkulasi udara tetap baik, dan perawatan seperti penyiangan dapat dilakukan dengan lebih teratur.' },
      { heading: 'Pilih dan siapkan benih', body: 'Gunakan benih yang sehat, bersih, dan seragam. Pisahkan benih yang rusak atau berubah warna. Benih yang baik membantu pertumbuhan lebih merata sehingga tanaman tidak terlalu bersaing dalam mendapatkan cahaya, air, dan nutrisi pada fase awal.' },
      { heading: 'Lakukan penanaman dan penyulaman', body: 'Tanam benih pada kedalaman yang sesuai dengan kondisi tanah, lalu jaga kelembapan tanpa membuat lahan tergenang. Amati kemunculan tanaman secara berkala. Bila ada titik tanam yang tidak tumbuh, lakukan penyulaman agar populasi tanaman tetap merata.' },
      { heading: 'Rawat tanaman sampai membentuk malai', body: 'Lakukan penyiangan terutama ketika tanaman masih muda karena gulma dapat mengambil air dan nutrisi. Pantau warna daun, pertumbuhan batang, serta kemunculan gejala hama atau penyakit. Pemupukan sebaiknya mengikuti kondisi tanah dan rekomendasi penyuluh setempat.' },
      { heading: 'Kenali waktu panen dan pascapanen', body: 'Panen ketika malai dan biji telah matang sesuai tujuan pemanfaatannya. Setelah dipanen, keringkan hasil dengan baik, bersihkan dari kotoran, dan simpan di tempat kering yang terlindung dari hama. Penanganan yang rapi membantu menjaga mutu biji sebelum diolah atau disimpan.' },
    ],
  },
  {
    id: 'perawatan-sorghum', slug: 'perawatan-sorghum',
    title: 'Cara Merawat Tanaman Sorgum agar Tumbuh Optimal',
    excerpt: 'Langkah praktis menjaga tanaman sorgum tetap sehat selama masa pertumbuhan.',
    category: 'Perawatan', imageUrl: '/assets/articles/sorghum-bicolor.jpg', readMinutes: 9, publishedAt: '10 Desember 2026', tags: ['Air', 'Gulma', 'Hama'], published: true,
    sections: [
      { heading: 'Pahami kebutuhan air di setiap fase', body: 'Pastikan tanaman tidak kekurangan air pada fase awal pertumbuhan dan pembentukan malai. Periksa kelembapan tanah sebelum menyiram, lalu sesuaikan dengan cuaca dan kondisi lahan. Hindari penyiraman berlebihan yang membuat akar terlalu basah dan mengganggu pertukaran udara di dalam tanah.' },
      { heading: 'Jaga kebersihan area tanam', body: 'Gulma dapat mengambil air, cahaya, dan nutrisi dari tanaman sorgum. Lakukan penyiangan berkala terutama saat tanaman masih muda. Sisa tanaman atau gulma yang telah dicabut sebaiknya dikelola agar tidak menjadi tempat berkembangnya hama.' },
      { heading: 'Pantau pertumbuhan tanaman', body: 'Amati tinggi tanaman, warna daun, kekuatan batang, dan perkembangan malai. Perubahan warna atau pertumbuhan yang tidak seragam dapat menjadi tanda adanya gangguan pada air, nutrisi, atau kondisi akar. Catatan sederhana membantu membandingkan perkembangan dari waktu ke waktu.' },
      { heading: 'Kenali hama dan penyakit sejak awal', body: 'Periksa bagian bawah daun, batang, dan malai secara rutin. Cari tanda seperti lubang pada daun, perubahan warna, bercak, atau biji yang rusak. Gunakan pengendalian terpadu dan konsultasikan gejala yang tidak biasa kepada penyuluh pertanian sebelum memilih tindakan.' },
      { heading: 'Atur nutrisi berdasarkan kondisi lahan', body: 'Pemupukan sebaiknya tidak dilakukan secara berlebihan atau hanya berdasarkan perkiraan. Gunakan informasi dari kondisi tanah dan rekomendasi setempat. Nutrisi yang seimbang membantu tanaman membentuk batang, daun, dan malai dengan baik tanpa mengabaikan kesehatan tanah.' },
      { heading: 'Siapkan tanaman menghadapi panen', body: 'Menjelang panen, kurangi gangguan pada lahan dan amati kematangan malai serta biji. Pastikan area pengeringan dan tempat penyimpanan telah siap sehingga hasil panen dapat segera ditangani dengan bersih dan kering.' },
    ],
  },
  {
    id: 'sorghum-untuk-pangan', slug: 'sorghum-untuk-pangan',
    title: 'Dari Komoditas Lokal Menjadi Pangan Sehari-hari',
    excerpt: 'Memahami perjalanan sorgum dari lahan, pengolahan, hingga menjadi bahan pangan.',
    category: 'Pengolahan', imageUrl: '/assets/articles/sorghum-irrigation.jpg', readMinutes: 9, publishedAt: '8 Desember 2026', tags: ['Biji', 'Tepung', 'Pangan lokal'], published: true,
    sections: [
      { heading: 'Pahami bentuk bahan yang akan digunakan', body: 'Sorgum dapat dimanfaatkan sebagai biji utuh, beras sorgum, tepung, atau bahan olahan lainnya. Setiap bentuk memiliki tekstur dan cara persiapan yang berbeda, sehingga tujuan pengolahan perlu ditentukan sejak awal: untuk makanan pokok, bubur, kue, biskuit, camilan, atau kreasi resep lainnya.' },
      { heading: 'Bersihkan dan sortir biji', body: 'Sebelum diolah, periksa biji dan pisahkan kotoran, sisa kulit, atau biji yang rusak. Pembersihan membantu menjaga rasa dan tekstur. Gunakan wadah dan peralatan yang bersih agar bahan tidak mudah tercemar selama proses berikutnya.' },
      { heading: 'Rendam dan masak untuk tekstur yang lebih lembut', body: 'Biji sorgum dapat dicuci lalu direndam selama beberapa jam sebelum dimasak. Perendaman membantu melunakkan biji dan membuat proses pemasakan lebih merata. Waktu dan jumlah air dapat disesuaikan dengan jenis bahan serta tekstur yang diinginkan.' },
      { heading: 'Kembangkan menjadi tepung dan adonan', body: 'Biji yang telah dikeringkan dapat dikembangkan menjadi tepung untuk berbagai olahan. Tepung sorgum dapat digunakan dalam kue, roti, biskuit, bubur, atau camilan. Dalam resep baru, perhatikan karakter tepung dan sesuaikan komposisinya secara bertahap.' },
      { heading: 'Jaga proses pengeringan dan penyimpanan', body: 'Bahan yang akan disimpan perlu dikeringkan dengan baik agar tidak mudah berjamur atau mengalami penurunan mutu. Simpan dalam wadah bersih dan tertutup di tempat yang kering, sejuk, serta terlindung dari hama. Beri label tanggal agar bahan lama dapat digunakan lebih dahulu.' },
      { heading: 'Susun olahan yang mudah diterima keluarga', body: 'Mulailah dari olahan yang familiar, misalnya mencampurkan sorgum dengan bahan pokok lain atau menggunakannya sebagai bagian dari camilan. Setelah terbiasa dengan rasa dan teksturnya, sorgum dapat dieksplorasi menjadi lebih banyak menu harian.' },
    ],
  },

  {
    id: 'fun-fact-sorghum', slug: 'fun-fact-sorghum',
    title: '7 Fakta Menarik tentang Sorgum yang Jarang Diketahui',
    excerpt: 'Kenali fakta unik sorgum, dari ketahanannya terhadap cuaca hingga banyaknya bentuk olahan yang bisa dibuat.',
    category: 'Pengetahuan', imageUrl: '/assets/articles/sorghum-field-mexico.jpg', readMinutes: 6, publishedAt: '16 Desember 2026', tags: ['Fun fact', 'Tanaman', 'Pangan lokal'], published: true,
    sections: [
      { heading: 'Sorgum termasuk tanaman serealia', body: 'Sorgum masih satu kelompok besar dengan tanaman penghasil biji-bijian seperti jagung, padi, dan gandum. Bijinya dapat dimasak sebagai bahan pangan, digiling menjadi tepung, atau dikembangkan menjadi berbagai olahan yang sesuai dengan kebiasaan makan setempat.' },
      { heading: 'Tanaman ini dikenal cukup tahan kering', body: 'Sorgum memiliki kemampuan beradaptasi pada kondisi dengan ketersediaan air yang terbatas. Ketahanan ini bukan berarti sorgum tidak membutuhkan air, melainkan tanaman dapat menjadi salah satu pilihan dalam diversifikasi pangan di wilayah yang menghadapi musim kering.' },
      { heading: 'Biji sorgum bisa hadir dalam banyak bentuk', body: 'Di dapur, sorgum dapat ditemukan sebagai biji utuh, beras sorgum, tepung, sorgum sangrai, kecambah, atau bahan campuran. Perbedaan bentuk ini membuat tekstur dan cara memasaknya dapat disesuaikan dengan menu yang ingin dibuat.' },
      { heading: 'Sorgum bukan hanya makanan pokok', body: 'Sorgum dapat diolah menjadi bubur, nasi goreng, kue, biskuit, roti, camilan, dan minuman. Eksplorasi resep sebaiknya dimulai dari olahan yang familiar agar keluarga lebih mudah menerima rasa dan teksturnya.' },
    ],
  },
  {
    id: 'nutrisi-sorghum', slug: 'nutrisi-sorghum',
    title: 'Mengenal Kandungan Nutrisi Sorgum dalam Pola Makan Seimbang',
    excerpt: 'Panduan memahami serat, mineral, dan peran sorgum sebagai bagian dari pola makan yang beragam.',
    category: 'Nutrisi', imageUrl: '/assets/sorghum/sorghum-grains.jpg', readMinutes: 8, publishedAt: '16 Desember 2026', tags: ['Nutrisi', 'Serat', 'Pola makan'], published: true,
    sections: [
      { heading: 'Sorgum menyumbang karbohidrat sebagai sumber energi', body: 'Seperti serealia lain, sorgum dapat menjadi sumber karbohidrat dalam menu harian. Porsi dan cara penyajian tetap perlu disesuaikan dengan kebutuhan energi, aktivitas, serta komposisi makanan lain dalam satu piring.' },
      { heading: 'Serat membantu melengkapi menu', body: 'Sorgum utuh mengandung serat yang membantu menambah variasi komponen pangan. Agar manfaat pola makan lebih lengkap, sajikan bersama sayur, buah, sumber protein, dan cukup air, bukan mengandalkan satu bahan saja.' },
      { heading: 'Bebas gluten secara alami', body: 'Sorgum secara alami tidak mengandung gluten. Namun, orang dengan penyakit celiac atau sensitivitas gluten tetap perlu memperhatikan label, sertifikasi, dan potensi kontaminasi silang selama penggilingan, pengemasan, dan pemasakan.' },
      { heading: 'Keseimbangan lebih penting daripada klaim tunggal', body: 'Sorgum dapat menjadi bagian dari pola makan beragam, tetapi bukan pengganti nasihat medis atau terapi penyakit. Untuk kebutuhan khusus seperti diabetes, alergi, atau pembatasan tertentu, konsultasikan pilihan porsi dan menu dengan tenaga kesehatan.' },
    ],
  },
  {
    id: 'sejarah-sorghum', slug: 'sejarah-sorghum',
    title: 'Jejak Sorgum: Dari Tanaman Tua Menjadi Pangan Masa Kini',
    excerpt: 'Mengikuti perjalanan sorgum sebagai tanaman pangan yang menyebar lintas wilayah dan terus beradaptasi di dapur modern.',
    category: 'Sejarah', imageUrl: '/assets/articles/sorghum-harvest.jpg', readMinutes: 7, publishedAt: '16 Desember 2026', tags: ['Sejarah', 'Budaya pangan', 'Diversifikasi'], published: true,
    sections: [
      { heading: 'Sorgum telah lama dibudidayakan manusia', body: 'Sorgum merupakan salah satu tanaman biji-bijian yang memiliki sejarah panjang dalam pertanian. Dari waktu ke waktu, masyarakat memilih dan mengembangkan varietas yang sesuai dengan lingkungan, kebutuhan pangan, dan kebiasaan budidaya mereka.' },
      { heading: 'Perjalanan sorgum melewati banyak budaya', body: 'Sorgum menyebar dan digunakan di berbagai wilayah dengan nama, teknik pengolahan, serta bentuk hidangan yang beragam. Perjalanan ini menunjukkan bahwa bahan pangan dapat beradaptasi ketika bertemu tradisi kuliner lokal.' },
      { heading: 'Sorgum relevan dalam diversifikasi pangan', body: 'Ketika kebutuhan pangan semakin beragam dan kondisi iklim berubah, sorgum kembali banyak dibahas sebagai salah satu pilihan tanaman lokal. Diversifikasi tidak berarti meninggalkan pangan lain, melainkan memperluas pilihan agar sistem pangan lebih tangguh.' },
      { heading: 'Dapur modern membuka kemungkinan baru', body: 'Hari ini sorgum dapat dipadukan dengan resep tradisional maupun modern. Dari nasi sorgum hingga cookies dan minuman, inovasi menu membantu memperkenalkan bahan ini kepada generasi baru dengan cara yang dekat dengan keseharian mereka.' },
    ],
  },
];

export const PRODUCT_CATALOG: CatalogProduct[] = [
  {
    id: 'beras-sorghum', name: 'Beras Sorgum', category: 'Beras Sorgum',
    description: 'Beras Sorgum merupakan produk pangan berbahan biji sorgum yang dapat menjadi pilihan untuk menambah variasi bahan pangan sehari-hari. Beras sorgum berupa biji sorgum pilihan yang telah disosoh sehingga siap ditanak, dan secara alami tidak mengandung gluten. Rendam terlebih dahulu selama 2–4 jam agar hasilnya lebih lembut, atau campurkan dengan beras putih bagi keluarga yang baru mulai mencoba. Produk ini dapat disiapkan sebagai bahan hidangan utama atau dikembangkan menjadi kreasi makanan lain seperti bubur, nasi goreng, maupun isian salad.',
    imageUrl: '/assets/catalog/beras-sorghum.jpg', highlights: ['350 gr / pouch', 'Biji sorgum pilihan', 'Siap ditanak'], weight: '350 gr/Pouch',
  },
  {
    id: 'rempeyek', name: 'Rempeyek', category: 'Camilan Sehat',
    description: 'Rempeyek merupakan camilan tradisional Indonesia dengan bentuk tipis, tekstur renyah, dan cita rasa gurih. Rempeyek Sorgum dari KWT Melati Sorgum dibuat dengan resep rumahan, berupa adonan tipis berbumbu gurih yang dipenuhi butiran kacang di setiap kepingnya. Rempeyek dapat langsung dinikmati sebagai camilan atau disajikan bersama nasi, pecel, gado-gado, dan hidangan lainnya.',
    imageUrl: '/assets/catalog/rempeyek.jpg', highlights: ['250 gr / pouch', 'Resep rumahan', 'Camilan gurih'], weight: '250 gr / Pouch',
  },
  {
    id: 'snackbar', name: 'Snackbar', category: 'Camilan Sehat',
    description: 'Snackbar merupakan camilan berbentuk batangan yang praktis untuk dinikmati ketika menjalani aktivitas sehari-hari. Snackbar Sorgum dari KWT Melati Sorgum memadukan butiran sorgum yang renyah dengan cokelat. Butiran sorgum dipadatkan bersama cokelat menjadi batangan, sehingga setiap gigitan menghadirkan rasa manis cokelat dan sensasi renyah sorgum.',
    imageUrl: '/assets/catalog/snackbar.jpg', highlights: ['250 gr / pouch', 'Berbentuk batangan', 'Sorgum dan cokelat'], weight: '250 gr / Pouch',
  },
  {
    id: 'sistik-sorghum', name: 'Sistik Sorgum', category: 'Camilan Sehat',
    description: 'Sistik Sorgum merupakan camilan berbentuk stik dengan tekstur renyah untuk menemani berbagai aktivitas sehari-hari. Sistik Sorgum digoreng hingga renyah dengan bumbu gurih yang meresap merata di setiap batangnya. Produk ini dapat langsung dinikmati tanpa perlu diolah kembali, dibawa saat bepergian, atau dijadikan suguhan bagi tamu.',
    imageUrl: '/assets/catalog/sistik-sorghum.jpg', highlights: ['250 gr / pouch', 'Bentuk stik renyah', 'Bumbu gurih'], weight: '250 gr / Pouch',
  },
];

export function getArticleBySlug(slug?: string) {
  return ARTICLE_SEEDS.find((article) => article.slug === slug) || null;
}
