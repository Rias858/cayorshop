export default function Loader({ label = "Chargement..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-cayor-charcoal/60 dark:text-cayor-sand/60">
      <div className="h-8 w-8 rounded-full border-2 border-cayor-blue/25 border-t-cayor-blue animate-spin mb-3" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
