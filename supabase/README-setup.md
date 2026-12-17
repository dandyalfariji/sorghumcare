# Setup Supabase untuk SorghumCare

## Database baru (kosong)

Buat project Supabase dan pastikan dashboard yang terbuka menunjuk ke project yang benar. Di **SQL Editor → New query**, buka dan jalankan setiap file berikut, **satu file per Run**, dalam urutan ini. Berhenti jika ada error dan periksa langkah tersebut sebelum lanjut.

```text
supabase/migrations/001_schema_core.sql
supabase/migrations/recipe_comments.sql
supabase/migrations/comment_likes.sql
supabase/migrations/002_seed_catalog.sql
supabase/migrations/003_recipe_source_fields.sql
supabase/migrations/004_seed_full_catalog.sql
supabase/migrations/005_user_recipes_rls.sql
supabase/migrations/006_private_recipes_rls.sql
supabase/migrations/007_admin_configs.sql
supabase/migrations/008_reports_and_admin_rls.sql
supabase/migrations/009_revoke_testing_policies.sql
supabase/migrations/010_cleanup_tmp_helpers.sql
supabase/migrations/011_admin_configs_public_read.sql
supabase/migrations/012_drop_price_columns.sql
supabase/migrations/013_recipe_likes_and_reviews.sql
supabase/migrations/014_profiles_bio.sql
supabase/migrations/015_admin_panel_completion.sql
supabase/migrations/016_fix_profiles_rls_recursion.sql
supabase/migrations/017_security_profile_roles.sql
supabase/migrations/018_security_recipe_visibility.sql
supabase/migrations/019_security_private_reports.sql
```

Jangan jalankan file dalam urutan abjad atau mengandalkan `supabase db push` tanpa
menata ulang riwayat migrasi: dua file tanpa nomor harus jalan setelah `001`,
sebelum dipakai oleh migrasi berikutnya. `ALL-IN-ONE-setup.sql` adalah snapshot
lama yang berakhir di `013` dan bukan installer lengkap.

## Upgrade database yang sudah dipakai

Jangan menjalankan ulang file seed atau snapshot lama. Periksa migrasi yang
sudah diterapkan (untuk setup manual lihat catatan SQL Editor atau catatan tim),
buat cadangan, lalu coba di staging dahulu. Jika database sudah di `016`,
jalankan hanya `017`, `018`, lalu `019`. Jika sebelumnya hanya memakai snapshot lama,
mulai dari `014` setelah memastikan tidak ada migrasi yang sudah diterapkan.

Sebelum upgrade, pemilik project perlu memeriksa daftar akun admin di dashboard
dan meninjau peran yang tidak dikenal. Pembatasan akses baru tidak otomatis
membatalkan peran yang telanjur ada.

## Sambungkan aplikasi

- Gunakan Project URL dan key **publishable** (atau anon legacy) dari project yang
  sama untuk `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
- Jangan masukkan key `service_role`, secret key Supabase, atau key penyedia AI
  ke variabel `VITE_*`. Key tersebut tidak boleh dikirim ke browser.
- Aktifkan **Authentication → Sign In / Providers → Anonymous Sign-Ins** bila
  aplikasi akan mendukung tamu. Untuk Google OAuth, lihat
  [panduan project baru](../docs/PANDUAN-PROJECT-BARU.md#bagian-6--menyalakan-login-google).

## Verifikasi awal

Di SQL Editor, periksa bahwa katalog terisi dan fitur profil terbaru tersedia:

```sql
select count(*) as jumlah_resep from public.recipes;
select count(*) as jumlah_bahan from public.ingredients;
select column_name
from information_schema.columns
where table_schema = 'public' and table_name = 'profiles' and column_name = 'bio';
select to_regprocedure('public.admin_set_user_role(uuid,text)') as admin_rpc;
```

Untuk staging, cek juga alur mengedit profil, pengelolaan peran lewat panel admin,
akses resep publik dan akses pemilik ke resep privat, serta antrean laporan admin.
