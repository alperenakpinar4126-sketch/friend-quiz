import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gizlilik Politikası — QuizPop",
  description:
    "QuizPop gizlilik politikası, çerez kullanımı ve Google AdSense reklam bilgilendirmesi.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl sm:p-10">
      <header className="border-b border-white/10 pb-5">
        <h1 className="text-3xl font-black tracking-tight text-white">
          Gizlilik Politikası
        </h1>
        <p className="mt-2 text-sm text-white/60">
          Son güncelleme: Aralık 2026
        </p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-lg font-extrabold text-white">
          1. Toplanan Bilgiler
        </h2>
        <p>
          QuizPop üzerinde hesap açma zorunluluğu yoktur. Oluşturduğunuz
          testler, seçtiğiniz takma ad, avatar ve arkadaşlarınızın verdiği
          yanıtlar yalnızca testin çalışması ve liderlik tablosunun
          gösterilmesi amacıyla veritabanımızda (Supabase) saklanır.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-lg font-extrabold text-white">
          2. Yerel Depolama ve Çerezler
        </h2>
        <p>
          Dil tercihinizi, oluşturduğunuz son testleri ve aynı teste birden
          fazla kez girilmesini önlemek için tarayıcınızın yerel depolama alanı
          (<code>localStorage</code>) kullanılır.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-lg font-extrabold text-white">
          3. Üçüncü Taraf Reklamlar (Google AdSense)
        </h2>
        <p>
          Sitemiz, ücretsiz hizmet sunabilmek için Google AdSense gibi üçüncü
          taraf reklam ağlarını kullanabilir. Google, sitemize ve diğer web
          sitelerine yapılan önceki ziyaretlere dayalı olarak reklam göstermek
          için çerezler kullanabilir. Kullanıcılar, Google Reklam Ayarları
          sayfasından kişiselleştirilmiş reklamcılığı diledikleri zaman devre
          dışı bırakabilirler.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-lg font-extrabold text-white">4. İletişim</h2>
        <p>
          Gizlilik politikamız veya verilerinizle ilgili her türlü soru için
          bize <strong>contact@quizpop.app</strong> adresinden ulaşabilirsiniz.
        </p>
      </section>

      <div className="pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/20"
        >
          ← Ana Sayfaya Dön
        </Link>
      </div>
    </article>
  );
}
