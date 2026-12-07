import { CalendarDays } from "lucide-react";

interface ProfessionalCardProps {
  name: string;
  specialty: string;
  description: string;
  image: string;
}

export default function ProfessionalCard({
  name,
  specialty,
  description,
  image
}: ProfessionalCardProps) {

  return (
    <article className="professional-card">

      <div className="professional-image">
        <img src={image} alt={name} />
      </div>

      <div className="professional-info">

        <span className="professional-specialty">
          {specialty}
        </span>

        <h3>{name}</h3>

        <p>{description}</p>

        <button
          className="professional-button"
          onClick={() => alert("La solicitud de citas estará disponible próximamente.")}
        >
          <CalendarDays size={17} />
          Consultar disponibilidad
        </button>

      </div>

    </article>
  );
}