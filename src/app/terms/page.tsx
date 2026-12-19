import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kullanım Şartları — QuizPop",
  description: "QuizPop kullanım şartları ve topluluk kuralları.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl sm:p-10">
      <header className="border-b border-white/10 pb-5">
        <h1 className="text-3xl font-black tracking-tight text-white">
          Kullanım Şartları
        </h1>
        <p className="mt-2 text-sm text-white/60">
          Son güncelleme: Aralık 2026
        </p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-lg font-extrabold text-white">
          1. Hizmetin Kullanımı
        </h2>
        <p>
          QuizPop, arkadaşların birbirini eğlenceli soru-cevap testleriyle
          ölçebilmesi için hazırlanmış ücretsiz bir platformdur. Siteyi
          kullanarak bu şartları kabul etmiş sayılırsınız.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-lg font-extrabold text-white">
          2. İçerik Kuralları
        </h2>
        <p>
          Kendi oluşturduğunuz açık uçlu veya özel sorularda hakaret, nefret
          söylemi, yasa dışı içerik veya başkalarının kişisel verilerini
          paylaşmak yasaktır. Kullanıcı tarafından üretilen içeriklerden
          içeriği oluşturan kişi sorumludur.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-lg font-extrabold text-white">
          3. Değişiklikler ve Reklamlar
        </h2>
        <p>
          QuizPop, hizmetin sürdürülebilirliği için sayfalarda reklam
          gösterebilir ve bu kullanım şartlarını önceden bildirmeksizin
          güncelleyebilir.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-white/80">
        <h2 className="text-lg font-extrabold text-white">4. İletişim</h2>
        <p>
          Sorularınız veya kaldırma talepleriniz için{" "}
          <strong>contact@quizpop.app</strong> adresine e-posta
          gönderebilirsiniz.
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
