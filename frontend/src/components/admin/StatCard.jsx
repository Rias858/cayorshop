export default function StatCard({ icon: Icon, label, value, tone = "blue", suffix = "" }) {
  const tones = {
    blue: "bg-cayor-blueSoft dark:bg-cayor-blue/15 text-cayor-blue dark:text-cayor-blueLight",
    gold: "bg-cayor-goldSoft dark:bg-cayor-gold/15 text-cayor-goldDark dark:text-cayor-gold",
    coral: "bg-cayor-coral/10 text-cayor-coral",
    emerald: "bg-emerald-100 dark:bg-emerald-400/15 text-emerald-600 dark:text-emerald-400",
  };
  return (
    <div className="card p-4 sm:p-5 flex items-center gap-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55 truncate">{label}</p>
        <p className="text-xl font-display font-bold truncate">{value}{suffix}</p>
      </div>
    </div>
  );
}
