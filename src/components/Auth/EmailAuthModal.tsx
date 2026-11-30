import React, { useEffect, useRef, useState } from 'react';
import { Mail, Lock, Loader2, X, User, Eye, EyeOff, CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../lib/AuthProvider';
import { MIN_PASSWORD_LENGTH, isValidEmail, isValidPassword, translateAuthError } from '../../lib/authErrors';

/**
 * Modal masuk / daftar dengan email + kata sandi.
 *
 * KENAPA DIBUAT SEBAGAI MODAL
 * ---------------------------
 * Sebelumnya satu-satunya cara masuk adalah tombol Google OAuth, dan tombol itu
 * langsung melempar pengguna keluar dari aplikasi ke accounts.google.com. Modal
 * ini menjaga pengguna tetap di halaman: form pendaftaran, form masuk, dan
 * pemulihan kata sandi semuanya terjadi di sini, tanpa kehilangan konteks.
 *
 * ALUR YANG DIDUKUNG
 * ------------------
 *  signin    : email + kata sandi -> masuk
 *  signup    : nama + email + kata sandi -> akun langsung disimpan ke database,
 *              lalu pengguna diarahkan ke form MASUK dengan email sudah terisi
 *  forgot    : email -> kirim tautan reset kata sandi
 *
 * PENTING
 * -------
 * Semua teks ditulis dalam Bahasa Indonesia TANPA terjemahan otomatis, karena
 * tombol/kalimat di sini mengandung nilai dinamis (email pengguna, sisa detik)
 * yang tidak cocok dengan kamus LanguageProvider.
 */
export type AuthModalMode = 'signin' | 'signup' | 'forgot';

interface EmailAuthModalProps {
  open: boolean;
  /** Mode awal saat modal dibuka. */
  initialMode?: AuthModalMode;
  /** Email yang sudah terisi otomatis (dipakai setelah pendaftaran berhasil). */
  prefillEmail?: string | null;
  onClose: () => void;
  /** Dipanggil setelah pengguna benar-benar masuk (sesi aktif). */
  onSuccess?: () => void;
  /** Dipanggil setelah akun berhasil dibuat (sebelum diarahkan ke form masuk). */
  onRegistered?: (email: string) => void;
}

export const EmailAuthModal: React.FC<EmailAuthModalProps> = ({
  open,
  initialMode = 'signin',
  prefillEmail = null,
  onClose,
  onSuccess,
  onRegistered,
}) => {
  const {
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    hasAccount,
  } = useAuth();

  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(prefillEmail ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const firstFieldRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);
  // Supabase memberi sesi sementara tepat setelah akun dibuat, sehingga
  // `hasAccount` sempat bernilai true dan efek "tutup modal begitu masuk" akan
  // menutup form sebelum pengguna diarahkan ke form masuk. Ref ini meredamnya.
  const justRegisteredRef = useRef(false);

  // Setel ulang seluruh form setiap kali modal dibuka, supaya sisa isian
  // percobaan sebelumnya (termasuk pesan error) tidak ikut terbawa.
  // CATATAN: `prefillEmail` TIDAK boleh ada di daftar dependensi. Setelah
  // pendaftaran, App mengirim email hasil daftar lewat prop itu; kalau efek ini
  // ikut berjalan, pesan "Akun berhasil dibuat" langsung terhapus dan pengguna
  // tidak tahu apa yang terjadi. Nilainya dibaca lewat ref agar selalu segar.
  const prefillRef = useRef(prefillEmail);
  prefillRef.current = prefillEmail;

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setError(null);
    setInfo(null);
    setPassword('');
    setConfirm('');
    setShowPassword(false);
    justRegisteredRef.current = false;
    if (prefillRef.current) setEmail(prefillRef.current);
    const t = setTimeout(() => {
      // Kalau email sudah terisi (baru daftar), langsung fokus ke kata sandi.
      if (prefillRef.current && initialMode === 'signin') passwordRef.current?.focus();
      else firstFieldRef.current?.focus();
    }, 80);
    return () => clearTimeout(t);
  }, [open, initialMode]);

  // Tutup modal begitu sesi akun asli aktif (mis. pengguna menyelesaikan login
  // lewat tab lain, atau klik tautan verifikasi di tab yang sama).
  useEffect(() => {
    if (open && hasAccount && !justRegisteredRef.current) {
      onSuccess?.();
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, hasAccount]);

  // Esc untuk menutup.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const switchMode = (next: AuthModalMode) => {
    setMode(next);
    setError(null);
    setInfo(null);
    setPassword('');
    setConfirm('');
  };

  // ---- Aksi --------------------------------------------------------------

  const handleSignin = async () => {
    if (!isValidEmail(email)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (!password) {
      setError('Kata sandi belum diisi.');
      return;
    }
    setBusy(true);
    setError(null);
    const res = await signInWithEmail(email, password);
    setBusy(false);
    if (!res.ok) {
      setError(translateAuthError(res.message));
      return;
    }
    onSuccess?.();
    onClose();
  };

  const handleSignup = async () => {
    if (!isValidEmail(email)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (!isValidPassword(password)) {
      setError(`Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`);
      return;
    }
    if (password !== confirm) {
      setError('Konfirmasi kata sandi tidak sama.');
      return;
    }
    setBusy(true);
    setError(null);
    // Ditandai SEBELUM memanggil server: Supabase bisa memberi sesi sementara
    // lebih dulu, dan efek "tutup modal saat sesi aktif" akan balapan dengan
    // baris-baris di bawah ini kalau penandanya baru diset setelah await.
    justRegisteredRef.current = true;
    const res = await signUpWithEmail(email, password, fullName);
    setBusy(false);
    if (!res.ok) {
      justRegisteredRef.current = false;
      setError(translateAuthError(res.message));
      return;
    }
    // Akun sudah tersimpan. Sesuai alur produk, kita TIDAK menganggap pengguna
    // sudah masuk: pindah ke form masuk dengan email sudah terisi, sandi
    // dikosongkan, dan sisa isian pendaftaran dibersihkan.
    const registered = email.trim();
    setInfo(res.message);
    setMode('signin');
    setEmail(registered);
    setPassword('');
    setConfirm('');
    setFullName('');
    onRegistered?.(registered);
    setTimeout(() => passwordRef.current?.focus(), 60);
    // Setelah transisi selesai, izinkan lagi penutupan otomatis saat pengguna
    // benar-benar masuk lewat form masuk.
    setTimeout(() => {
      justRegisteredRef.current = false;
    }, 1500);
  };

  const handleForgot = async () => {
    if (!isValidEmail(email)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    setBusy(true);
    setError(null);
    const res = await sendPasswordReset(email);
    setBusy(false);
    if (!res.ok) {
      setError(translateAuthError(res.message));
      return;
    }
    setInfo(res.message);
  };

  // ---- Tampilan ----------------------------------------------------------

  const inputClass =
    'w-full pl-10 pr-10 py-3 bg-white border border-[#c2c8c0] rounded-xl text-sm text-[#1A1C1B] ' +
    'placeholder-[#727972] focus:outline-none focus:border-[#163422] focus:ring-1 focus:ring-[#163422]';

  const primaryBtn =
    'w-full py-3 rounded-xl bg-[#163422] text-white text-sm font-bold hover:bg-[#2d4b37] ' +
    'transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer';

  const heading =
    mode === 'signup' ? 'Daftar Akun Baru' : mode === 'forgot' ? 'Lupa Kata Sandi' : 'Masuk ke Akun';

  const subheading =
    mode === 'signup'
      ? 'Cukup email dan kata sandi — tanpa perlu akun Google.'
      : mode === 'forgot'
        ? 'Kami akan mengirim tautan untuk membuat kata sandi baru.'
        : 'Gunakan email dan kata sandi akun Anda.';

  /** Pesan error dijalankan lewat penerjemah supaya konsisten. */
  const errorBox = error ? (
    <div className="flex items-start gap-2 p-3 rounded-xl bg-[#ffdad6]/60 text-[#8c1d18] text-xs leading-relaxed">
      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
      <span>{error}</span>
    </div>
  ) : null;

  const infoBox = info ? (
    <div className="flex items-start gap-2 p-3 rounded-xl bg-[#cbebc3]/50 text-[#324d30] text-xs leading-relaxed">
      <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
      <span>{info}</span>
    </div>
  ) : null;

  return (
    <div className="fixed inset-0 z-[60] bg-[#1a1c1b]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex justify-between items-start gap-3">
          <div>
            <h3 className="font-bold text-lg text-[#163422] leading-tight">{heading}</h3>
            <p className="text-xs text-[#727972] mt-0.5">{subheading}</p>
          </div>
          <button
            type="button"
            onClick={() => !busy && onClose()}
            disabled={busy}
            aria-label="Tutup"
            className="w-7 h-7 rounded-full bg-[#f4f4f2] flex items-center justify-center text-[#424843] hover:bg-[#e2e3e1] disabled:opacity-50 flex-shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorBox}
        {infoBox}

        {mode === 'forgot' ? (
          /* ---------- Form lupa kata sandi ---------- */
          <div className="space-y-3">
            <div>
              <label htmlFor="auth-forgot-email" className="block text-xs font-bold text-[#424843] mb-1">
                Email
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-[#727972] absolute left-3.5 pointer-events-none" />
                <input
                  id="auth-forgot-email"
                  ref={firstFieldRef}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleForgot()}
                  placeholder="nama@contoh.com"
                  className={inputClass}
                />
              </div>
            </div>
            <button type="button" onClick={handleForgot} disabled={busy} className={primaryBtn}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
              <span>Kirim tautan reset</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode('signin')}
              disabled={busy}
              className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-[#424843] hover:text-[#163422] disabled:opacity-60 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke form masuk</span>
            </button>
          </div>
        ) : (
          /* ---------- Form masuk / daftar ---------- */
          <div className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-bold text-[#424843] mb-1">
                  Nama Lengkap <span className="font-normal text-[#727972]">(opsional)</span>
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-[#727972] absolute left-3.5 pointer-events-none" />
                  <input
                    id="auth-name"
                    ref={firstFieldRef}
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama Anda"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-bold text-[#424843] mb-1">
                Email
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-[#727972] absolute left-3.5 pointer-events-none" />
                <input
                  id="auth-email"
                  ref={mode === 'signup' ? undefined : firstFieldRef}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (mode === 'signup' ? handleSignup() : handleSignin())}
                  placeholder="nama@contoh.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="auth-password" className="block text-xs font-bold text-[#424843]">
                  Kata Sandi
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-[11px] font-semibold text-[#163422] hover:underline cursor-pointer"
                  >
                    Lupa kata sandi?
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-[#727972] absolute left-3.5 pointer-events-none" />
                <input
                  id="auth-password"
                  ref={passwordRef}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (mode === 'signup' ? handleSignup() : handleSignin())}
                  placeholder={mode === 'signup' ? `Minimal ${MIN_PASSWORD_LENGTH} karakter` : 'Kata sandi Anda'}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-3 text-[#727972] hover:text-[#163422] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-confirm" className="block text-xs font-bold text-[#424843] mb-1">
                  Ulangi Kata Sandi
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-[#727972] absolute left-3.5 pointer-events-none" />
                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSignup()}
                    placeholder="Ulangi kata sandi"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={mode === 'signup' ? handleSignup : handleSignin}
              disabled={busy}
              className={primaryBtn}
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{mode === 'signup' ? 'Daftar' : 'Masuk'}</span>
            </button>

            <div className="text-center text-xs text-[#727972]">
              {mode === 'signup' ? (
                <>
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="font-bold text-[#163422] hover:underline cursor-pointer"
                  >
                    Masuk di sini
                  </button>
                </>
              ) : (
                <>
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-bold text-[#163422] hover:underline cursor-pointer"
                  >
                    Daftar sekarang
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailAuthModal;
