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
    title: 'Budidaya Sorghum dari Benih hingga Panen',
    excerpt: 'Panduan dasar menanam sorghum secara bertahap, mulai dari persiapan lahan sampai panen.',
    category: 'Penanaman', imageUrl: '/assets/sorghum/sorghum-grains.jpg', readMinutes: 10, publishedAt: '12 Desember 2026', tags: ['Benih', 'Lahan', 'Panen'], published: true,
    sections: [
      { heading: 'Kenali kondisi lahan sebelum menanam', body: 'Pilih lahan yang mendapat cukup cahaya, memiliki drainase baik, dan bebas dari genangan. Sorghum cukup adaptif, tetapi pertumbuhan terbaik tetap membutuhkan tanah yang gembur dan kaya bahan organik. Perhatikan juga riwayat lahan, sumber air, serta tanaman yang sebelumnya dibudidayakan agar persiapan dapat disesuaikan.' },
      { heading: 'Siapkan tanah dan buat pola tanam', body: 'Bersihkan gulma dan sisa tanaman yang mengganggu, kemudian gemburkan lapisan tanah tempat benih akan tumbuh. Buat barisan tanam yang rapi agar jarak antartanaman mudah dipantau, sirkulasi udara tetap baik, dan perawatan seperti penyiangan dapat dilakukan dengan lebih teratur.' },
      { heading: 'Pilih dan siapkan benih', body: 'Gunakan benih yang sehat, bersih, dan seragam. Pisahkan benih yang rusak atau berubah warna. Benih yang baik membantu pertumbuhan lebih merata sehingga tanaman tidak terlalu bersaing dalam mendapatkan cahaya, air, dan nutrisi pada fase awal.' },
      { heading: 'Lakukan penanaman dan penyulaman', body: 'Tanam benih pada kedalaman yang sesuai dengan kondisi tanah, lalu jaga kelembapan tanpa membuat lahan tergenang. Amati kemunculan tanaman secara berkala. Bila ada titik tanam yang tidak tumbuh, lakukan penyulaman agar populasi tanaman tetap merata.' },
      { heading: 'Rawat tanaman sampai membentuk malai', body: 'Lakukan penyiangan terutama ketika tanaman masih muda karena gulma dapat mengambil air dan nutrisi. Pantau warna daun, pertumbuhan batang, serta kemunculan gejala hama atau penyakit. Pemupukan sebaiknya mengikuti kondisi tanah dan rekomendasi penyuluh setempat.' },
      { heading: 'Kenali waktu panen dan pascapanen', body: 'Panen ketika malai dan biji telah matang sesuai tujuan pemanfaatannya. Setelah dipanen, keringkan hasil dengan baik, bersihkan dari kotoran, dan simpan di tempat kering yang terlindung dari hama. Penanganan yang rapi membantu menjaga mutu biji sebelum diolah atau disimpan.' },
    ],
  },
  {
    id: 'perawatan-sorghum', slug: 'perawatan-sorghum',
    title: 'Cara Merawat Tanaman Sorghum agar Tumbuh Optimal',
    excerpt: 'Langkah praktis menjaga tanaman sorghum tetap sehat selama masa pertumbuhan.',
    category: 'Perawatan', imageUrl: '/assets/sorghum/sorghum-field.jpg', readMinutes: 9, publishedAt: '10 Desember 2026', tags: ['Air', 'Gulma', 'Hama'], published: true,
    sections: [
      { heading: 'Pahami kebutuhan air di setiap fase', body: 'Pastikan tanaman tidak kekurangan air pada fase awal pertumbuhan dan pembentukan malai. Periksa kelembapan tanah sebelum menyiram, lalu sesuaikan dengan cuaca dan kondisi lahan. Hindari penyiraman berlebihan yang membuat akar terlalu basah dan mengganggu pertukaran udara di dalam tanah.' },
      { heading: 'Jaga kebersihan area tanam', body: 'Gulma dapat mengambil air, cahaya, dan nutrisi dari tanaman sorghum. Lakukan penyiangan berkala terutama saat tanaman masih muda. Sisa tanaman atau gulma yang telah dicabut sebaiknya dikelola agar tidak menjadi tempat berkembangnya hama.' },
      { heading: 'Pantau pertumbuhan tanaman', body: 'Amati tinggi tanaman, warna daun, kekuatan batang, dan perkembangan malai. Perubahan warna atau pertumbuhan yang tidak seragam dapat menjadi tanda adanya gangguan pada air, nutrisi, atau kondisi akar. Catatan sederhana membantu membandingkan perkembangan dari waktu ke waktu.' },
      { heading: 'Kenali hama dan penyakit sejak awal', body: 'Periksa bagian bawah daun, batang, dan malai secara rutin. Cari tanda seperti lubang pada daun, perubahan warna, bercak, atau biji yang rusak. Gunakan pengendalian terpadu dan konsultasikan gejala yang tidak biasa kepada penyuluh pertanian sebelum memilih tindakan.' },
      { heading: 'Atur nutrisi berdasarkan kondisi lahan', body: 'Pemupukan sebaiknya tidak dilakukan secara berlebihan atau hanya berdasarkan perkiraan. Gunakan informasi dari kondisi tanah dan rekomendasi setempat. Nutrisi yang seimbang membantu tanaman membentuk batang, daun, dan malai dengan baik tanpa mengabaikan kesehatan tanah.' },
      { heading: 'Siapkan tanaman menghadapi panen', body: 'Menjelang panen, kurangi gangguan pada lahan dan amati kematangan malai serta biji. Pastikan area pengeringan dan tempat penyimpanan telah siap sehingga hasil panen dapat segera ditangani dengan bersih dan kering.' },
    ],
  },
  {
    id: 'sorghum-untuk-pangan', slug: 'sorghum-untuk-pangan',
    title: 'Dari Komoditas Lokal Menjadi Pangan Sehari-hari',
    excerpt: 'Memahami perjalanan sorghum dari lahan, pengolahan, hingga menjadi bahan pangan.',
    category: 'Pengolahan', imageUrl: '/assets/sorghum/sorghum-grains.jpg', readMinutes: 9, publishedAt: '8 Desember 2026', tags: ['Biji', 'Tepung', 'Pangan lokal'], published: true,
    sections: [
      { heading: 'Pahami bentuk bahan yang akan digunakan', body: 'Sorghum dapat dimanfaatkan sebagai biji utuh, beras sorghum, tepung, atau bahan olahan lainnya. Setiap bentuk memiliki tekstur dan cara persiapan yang berbeda, sehingga tujuan pengolahan perlu ditentukan sejak awal: untuk makanan pokok, bubur, kue, biskuit, camilan, atau kreasi resep lainnya.' },
      { heading: 'Bersihkan dan sortir biji', body: 'Sebelum diolah, periksa biji dan pisahkan kotoran, sisa kulit, atau biji yang rusak. Pembersihan membantu menjaga rasa dan tekstur. Gunakan wadah dan peralatan yang bersih agar bahan tidak mudah tercemar selama proses berikutnya.' },
      { heading: 'Rendam dan masak untuk tekstur yang lebih lembut', body: 'Biji sorghum dapat dicuci lalu direndam selama beberapa jam sebelum dimasak. Perendaman membantu melunakkan biji dan membuat proses pemasakan lebih merata. Waktu dan jumlah air dapat disesuaikan dengan jenis bahan serta tekstur yang diinginkan.' },
      { heading: 'Kembangkan menjadi tepung dan adonan', body: 'Biji yang telah dikeringkan dapat dikembangkan menjadi tepung untuk berbagai olahan. Tepung sorghum dapat digunakan dalam kue, roti, biskuit, bubur, atau camilan. Dalam resep baru, perhatikan karakter tepung dan sesuaikan komposisinya secara bertahap.' },
      { heading: 'Jaga proses pengeringan dan penyimpanan', body: 'Bahan yang akan disimpan perlu dikeringkan dengan baik agar tidak mudah berjamur atau mengalami penurunan mutu. Simpan dalam wadah bersih dan tertutup di tempat yang kering, sejuk, serta terlindung dari hama. Beri label tanggal agar bahan lama dapat digunakan lebih dahulu.' },
      { heading: 'Susun olahan yang mudah diterima keluarga', body: 'Mulailah dari olahan yang familiar, misalnya mencampurkan sorghum dengan bahan pokok lain atau menggunakannya sebagai bagian dari camilan. Setelah terbiasa dengan rasa dan teksturnya, sorghum dapat dieksplorasi menjadi lebih banyak menu harian.' },
    ],
  },
];

export const PRODUCT_CATALOG: CatalogProduct[] = [
  {
    id: 'beras-sorghum', name: 'Beras Sorghum', category: 'Beras Sorghum',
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
    id: 'sistik-sorghum', name: 'Sistik Sorghum', category: 'Camilan Sehat',
    description: 'Sistik Sorgum merupakan camilan berbentuk stik dengan tekstur renyah untuk menemani berbagai aktivitas sehari-hari. Sistik Sorgum digoreng hingga renyah dengan bumbu gurih yang meresap merata di setiap batangnya. Produk ini dapat langsung dinikmati tanpa perlu diolah kembali, dibawa saat bepergian, atau dijadikan suguhan bagi tamu.',
    imageUrl: '/assets/catalog/sistik-sorghum.jpg', highlights: ['250 gr / pouch', 'Bentuk stik renyah', 'Bumbu gurih'], weight: '250 gr / Pouch',
  },
];

export function getArticleBySlug(slug?: string) {
  return ARTICLE_SEEDS.find((article) => article.slug === slug) || null;
}
