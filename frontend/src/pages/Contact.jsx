import { useState } from "react";
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from "lucide-react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    // Simulation d'envoi — à connecter à un service d'emailing en production
    setSent(true);
    setForm({ name: "", email: "", message: "" });
  }

  return (
    <div className="container-shop py-12">
      <div className="text-center mb-10">
        <h1 className="text-2xl sm:text-3xl font-bold font-display mb-2">Contactez-nous</h1>
        <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Une question ? Notre équipe à Thiès vous répond rapidement.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <div className="card p-6 space-y-5">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="text-cayor-blue dark:text-cayor-gold mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Adresse</p>
              <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65">Avenue Léopold Sédar Senghor, Thiès, Sénégal</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone size={18} className="text-cayor-blue dark:text-cayor-gold mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Téléphone</p>
              <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65">+221 77 123 45 67</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail size={18} className="text-cayor-blue dark:text-cayor-gold mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Email</p>
              <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65">contact@cayorshop.sn</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock size={18} className="text-cayor-blue dark:text-cayor-gold mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Horaires</p>
              <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65">Lun – Sam : 8h30 – 19h00</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          {sent ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-8">
              <CheckCircle2 size={36} className="text-emerald-500 mb-3" />
              <p className="font-semibold mb-1">Message envoyé !</p>
              <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Nous vous répondrons dans les plus brefs délais.</p>
              <button onClick={() => setSent(false)} className="btn-outline mt-4 text-sm">Envoyer un autre message</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-field">Nom</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-field">Email</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-field">Message</label>
                <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field resize-none" />
              </div>
              <button type="submit" className="btn-primary w-full"><Send size={15} /> Envoyer le message</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
