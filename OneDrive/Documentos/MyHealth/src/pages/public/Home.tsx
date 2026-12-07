
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Heart,
  ShieldCheck,
  CalendarDays,
  CheckCircle2
} from "lucide-react";

import ServiceCard from "../../components/ServiceCard";
import ProfessionalCard from "../../components/ProfessionalCard";

import "../../styles/home.css";

export default function Home() {
  return (
    <main className="home-page">

      {/* PORTADA */}

      <section className="hero">
        <div className="hero-content">

          <div className="hero-text">
            <span className="hero-label">
              <Heart size={15} />
              SALUD · EQUILIBRIO · BIENESTAR
            </span>

            <p className="hero-index">01 — MYHEALTH / TU ESPACIO DE SALUD</p>

            <h1>
              Tu salud
              <br />
              merece
              <br />
              <span>atención.</span>
            </h1>

            <p className="hero-description">
              Encuentra el acompañamiento que necesitas para
              cuidar tu alimentación y bienestar emocional.
              Tu salud merece atención.
            </p>

            <div className="hero-buttons">
              <Link to="/servicios" className="primary-button">
                Explorar servicios
                <ArrowRight size={18} />
              </Link>

              <Link to="/nosotros" className="outline-button">
                Conocer MyHealth
              </Link>
            </div>

            <div className="hero-benefits">
              <div>
                <CheckCircle2 size={17} />
                Atención especializada
              </div>

              <div>
                <CheckCircle2 size={17} />
                Profesionales
              </div>
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200"
              alt="Profesional de salud"
            />

            <div className="hero-image-caption">
              <span>01 / 03</span>
              <p>Un espacio para cuidar de ti.</p>
            </div>
          </div>

        </div>

        <div className="hero-bottom">
          <span>MYHEALTH — PLATAFORMA DE ATENCIÓN</span>
          <span>CAMINO HACIA TU BIENESTAR ↓</span>
        </div>
      </section>


      {/* SERVICIOS */}

      <section className="section services-section">
        <div className="container">

          <div className="section-heading">
            <span>02 — ÁREAS DE ATENCIÓN</span>

            <h2>
              Dos áreas.
              <br />
              Un mismo propósito.
            </h2>

            <p>
              Contamos con dos áreas especializadas para
              acompañarte en diferentes aspectos de tu salud.
            </p>
          </div>

          <div className="services-grid">
            <ServiceCard
              title="Nutrición"
              type="nutrition"
              description="Recibe orientación nutricional y aprende a desarrollar hábitos alimenticios saludables."
            />

            <ServiceCard
              title="Psicología"
              type="psychology"
              description="Encuentra un espacio de acompañamiento profesional para cuidar tu bienestar emocional."
            />
          </div>

          <div className="section-note">
            <span>MYHEALTH / 02</span>
            <span>ATENCIÓN EN NUTRICIÓN Y PSICOLOGÍA</span>
          </div>

        </div>
      </section>


      {/* SOBRE MYHEALTH */}

      <section className="about-section">
        <div className="container about-content">

          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=1000"
              alt="Atención y bienestar"
            />

            <span className="about-image-number">MH — 2026</span>
          </div>

          <div className="about-text">
            <span className="section-tag">03 — SOBRE NOSOTROS</span>

            <h2>
              El cuidado de tu salud comienza con una decisión.
            </h2>

            <p>
              MyHealth es una plataforma diseñada para
              facilitar el acceso a servicios de nutrición
              y psicología mediante una experiencia sencilla.
            </p>

            <div className="about-feature">
              <ShieldCheck />

              <div>
                <strong>Atención especializada</strong>
                <p>Servicios enfocados en tus necesidades.</p>
              </div>
            </div>

            <div className="about-feature">
              <CalendarDays />

              <div>
                <strong>Organización sencilla</strong>
                <p>Consulta los horarios disponibles y solicita citas.</p>
              </div>
            </div>

            <Link to="/nosotros" className="primary-button">
              Conocer más
              <ArrowRight size={18} />
            </Link>
          </div>

        </div>
      </section>


      {/* PROFESIONALES */}

      <section className="section professionals-section">
        <div className="container">

          <div className="professionals-heading">
            <div>
              <span>04 — NUESTRO EQUIPO</span>

              <h2>
                Personas preparadas
                <br />
                para acompañarte.
              </h2>
            </div>

            <p>
              Conoce las áreas de atención disponibles
              en nuestra plataforma.
            </p>
          </div>

          <div className="professionals-grid">
            <ProfessionalCard
              name="Profesional de Nutrición"
              specialty="Nutrición"
              description="Orientación para desarrollar hábitos alimenticios saludables."
              image="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600"
            />

            <ProfessionalCard
              name="Profesional de Psicología"
              specialty="Psicología"
              description="Acompañamiento enfocado en el bienestar emocional."
              image="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600"
            />
          </div>

          <div className="professionals-more">
            <Link to="/profesionales" className="outline-button">
              Ver profesionales
              <ArrowRight size={17} />
            </Link>
          </div>

        </div>
      </section>


      {/* LLAMADA A LA ACCIÓN */}

      <section className="cta-section">
        <div className="container cta-content">

          <div>
            <span>05 — COMIENZA HOY</span>

            <h2>
              Haz espacio
              <br />
              para tu bienestar.
            </h2>

            <p>
              Crea tu cuenta y descubre los servicios
              disponibles en MyHealth.
            </p>
          </div>

          <Link to="/registro" className="cta-button">
            Crear mi cuenta
            <ArrowRight size={18} />
          </Link>

        </div>
      </section>

    </main>
  );
}
