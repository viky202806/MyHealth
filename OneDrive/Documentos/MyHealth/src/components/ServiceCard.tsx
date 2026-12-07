import { Link } from "react-router-dom";
import { ArrowUpRight, Apple, Brain } from "lucide-react";

interface ServiceCardProps {
  title: string;
  description: string;
  type: "nutrition" | "psychology";
}

export default function ServiceCard({
  title,
  description,
  type
}: ServiceCardProps) {

  const Icon = type === "nutrition" ? Apple : Brain;

  return (
    <article className={`service-card ${type}`}>

      <div className="service-icon">
        <Icon size={30} />
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      <Link to="/servicios" className="service-link">
        Conocer servicio
        <ArrowUpRight size={18} />
      </Link>

    </article>
  );
}