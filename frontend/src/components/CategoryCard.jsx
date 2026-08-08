import { Link } from "react-router-dom";

export default function CategoryCard({ category }) {
  return (
    <Link
      to={`/boutique?categorie=${category.slug}`}
      className="group relative flex flex-col justify-end overflow-hidden rounded-xl2 aspect-[4/3] shadow-card hover:shadow-cardHover transition-shadow"
    >
      <img
        src={category.image}
        alt={category.name}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-cayor-night/90 via-cayor-night/20 to-transparent" />
      <div className="relative p-4">
        <h3 className="font-display font-semibold text-white text-base leading-tight">{category.name}</h3>
        <p className="text-xs text-white/75 mt-0.5">{category.product_count} produit{category.product_count > 1 ? "s" : ""}</p>
      </div>
    </Link>
  );
}
