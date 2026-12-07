
import { ArrowDownRight, Users } from "lucide-react";
import ProfessionalCard from "../../components/ProfessionalCard";
import "../../styles/pages.css";

export default function Professionals() {
  return (
    <main className="inner-page professionals-page">

      <section className="professionals-banner">
        <div className="container">
          <span className="professionals-eyebrow">
            MYHEALTH / NUESTRO EQUIPO
          </span>

          <div className="professionals-banner-content">
            <h1>
              Personas<br />
              detrás de<br />
              <span>tu bienestar.</span>
            </h1>

            <div className="professionals-banner-aside">
              <Users size={35} />
              <p>
                Conoce las áreas profesionales que forman parte
                de nuestra plataforma y descubre el tipo de
                atención que ofrecemos.
              </p>
              <a href="#equipo">
                CONOCER AL EQUIPO
                <ArrowDownRight size={18} />
              </a>
            </div>
          </div>

          <div className="professionals-banner-footer">
            <span>01 — NUTRICIÓN</span>
            <span>02 — PSICOLOGÍA</span>
            <span>ATENCIÓN PROFESIONAL</span>
          </div>
        </div>
      </section>

      <section className="professionals-intro" id="equipo">
        <div className="container">
          <span>01 — ÁREAS PROFESIONALES</span>

          <div className="professionals-intro-content">
            <h2>
              Acompañamiento<br />
              desde dos enfoques.
            </h2>

            <p>
              En MyHealth reunimos las áreas de nutrición y psicología
              para facilitar el acceso a orientación profesional
              enfocada en diferentes aspectos de tu bienestar.
            </p>
          </div>
        </div>
      </section>

      <section className="professionals-list-section">
        <div className="container">
          <div className="professionals-list-heading">
            <span>CONOCE NUESTRAS ESPECIALIDADES</span>
            <span>02 ÁREAS DISPONIBLES</span>
          </div>

          <div className="professionals-grid">
            <ProfessionalCard
              name="Profesional de Nutrición"
              specialty="Nutrición"
              description="Atención especializada en orientación nutricional."
              image="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600"
            />

            <ProfessionalCard
              name="Profesional de Psicología"
              specialty="Psicología"
              description="Atención especializada en bienestar emocional."
              image="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600"
            />
          </div>
        </div>
      </section>

    </main>
  );
}
