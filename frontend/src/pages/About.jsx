import { Link } from "react-router-dom";
import { Target, Eye, HeartHandshake, ArrowRight } from "lucide-react";
import WaxStrip from "../components/WaxStrip";

export default function About() {
  return (
    <div>
      <section className="bg-cayor-night text-cayor-sand relative overflow-hidden">
        <div className="absolute inset-0 wax-pattern-bg" />
        <div className="container-shop relative py-16 text-center">
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-4">Notre histoire, notre engagement</h1>
          <p className="text-cayor-sand/75 max-w-2xl mx-auto">
            CayorShop est né à Thiès avec une conviction simple : les produits importés de qualité doivent être
            accessibles, fiables et livrés rapidement à toute la région.
          </p>
        </div>
        <WaxStrip />
      </section>

      <section className="container-shop py-14 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-cayor-blue dark:text-cayor-gold">Qui sommes-nous</span>
          <h2 className="text-2xl font-bold font-display mt-2 mb-4">Une marketplace pensée pour Thiès</h2>
          <p className="text-sm leading-relaxed text-cayor-charcoal/75 dark:text-cayor-sand/75 mb-4">
            Basé au cœur du Cayor, CayorShop connecte les consommateurs de Thiès et de sa région à une sélection
            rigoureuse de produits importés : téléphonie, mode, beauté, maison, bijoux et accessoires de sport.
          </p>
          <p className="text-sm leading-relaxed text-cayor-charcoal/75 dark:text-cayor-sand/75">
            Chaque article proposé est vérifié par notre équipe avant sa mise en ligne, et nos livreurs locaux
            garantissent une remise rapide, dans le respect des délais annoncés.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="card p-5">
            <Target size={22} className="text-cayor-blue dark:text-cayor-gold mb-2" />
            <h3 className="font-semibold text-sm mb-1">Notre mission</h3>
            <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60">Rendre l'import accessible à tous, à Thiès et au-delà.</p>
          </div>
          <div className="card p-5">
            <Eye size={22} className="text-cayor-blue dark:text-cayor-gold mb-2" />
            <h3 className="font-semibold text-sm mb-1">Notre vision</h3>
            <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60">Devenir la référence e-commerce de la région de Thiès.</p>
          </div>
          <div className="card p-5 col-span-2">
            <HeartHandshake size={22} className="text-cayor-blue dark:text-cayor-gold mb-2" />
            <h3 className="font-semibold text-sm mb-1">Nos valeurs</h3>
            <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60">Confiance, qualité, teranga : l'hospitalité sénégalaise au service de nos clients.</p>
          </div>
        </div>
      </section>

      <section className="container-shop pb-16 text-center">
        <div className="card p-8 sm:p-10">
          <h2 className="text-xl font-bold font-display mb-2">Prêt à découvrir nos produits ?</h2>
          <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-5">Parcourez notre catalogue et profitez de la livraison rapide à Thiès.</p>
          <Link to="/boutique" className="btn-primary">Voir la boutique <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}
