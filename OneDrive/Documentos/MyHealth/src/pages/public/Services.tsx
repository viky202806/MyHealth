
import { Apple, Brain, ArrowDownRight, Check } from "lucide-react";
import ServiceCard from "../../components/ServiceCard";
import "../../styles/pages.css";

export default function Services() {
  return (
    <main className="inner-page services-page">

      <section className="services-banner">
        <div className="container">
          <span className="services-eyebrow">MYHEALTH / ÁREAS DE ATENCIÓN</span>

          <div className="services-banner-content">
            <h1>
              Cuidar de ti<br />
              tiene muchas<br />
              <span>formas.</span>
            </h1>

            <div className="services-banner-description">
              <p>
                Descubre nuestros servicios de nutrición y psicología.
                Dos áreas especializadas que buscan acompañarte
                en el cuidado de tu bienestar.
              </p>

              <a href="#areas" className="services-scroll">
                EXPLORAR ÁREAS
                <ArrowDownRight size={19} />
              </a>
            </div>
          </div>

          <div className="services-banner-footer">
            <span>01 — NUTRICIÓN</span>
            <span>02 — PSICOLOGÍA</span>
            <span>ATENCIÓN Y BIENESTAR</span>
          </div>
        </div>
      </section>

      <section className="services-intro" id="areas">
        <div className="container">
          <div className="services-intro-heading">
            <span>01 — NUESTROS SERVICIOS</span>
            <h2>
              Encuentra el espacio<br />
              que necesitas.
            </h2>
          </div>

          <div className="services-intro-text">
            <p>
              Cada persona tiene necesidades diferentes. Por eso,
              MyHealth reúne dos áreas de atención para ofrecerte
              orientación y acompañamiento profesional.
            </p>
          </div>
        </div>
      </section>

      <section className="services-details">
        <div className="container">

          <article className="service-detail nutrition-detail">
            <div className="service-detail-number">01</div>

            <div className="service-detail-icon">
              <Apple size={35} />
            </div>

            <div className="service-detail-content">
              <span>ALIMENTACIÓN Y SALUD</span>
              <h2>Nutrición</h2>
              <p>
                Recibe orientación para mejorar tus hábitos alimenticios,
                conocer tus necesidades nutricionales y desarrollar
                una relación saludable con la alimentación.
              </p>

              <div className="service-detail-points">
                <div><Check size={16} /> Orientación nutricional</div>
                <div><Check size={16} /> Hábitos alimenticios</div>
                <div><Check size={16} /> Atención personalizada</div>
              </div>
            </div>
          </article>

          <article className="service-detail psychology-detail">
            <div className="service-detail-number">02</div>

            <div className="service-detail-icon">
              <Brain size={35} />
            </div>

            <div className="service-detail-content">
              <span>BIENESTAR EMOCIONAL</span>
              <h2>Psicología</h2>
              <p>
                Encuentra un espacio de acompañamiento profesional
                para comprender tus emociones, trabajar en tu bienestar
                y fortalecer tu desarrollo personal.
              </p>

              <div className="service-detail-points">
                <div><Check size={16} /> Acompañamiento psicológico</div>
                <div><Check size={16} /> Bienestar emocional</div>
                <div><Check size={16} /> Desarrollo personal</div>
              </div>
            </div>
          </article>

        </div>
      </section>

      <section className="services-cards-section">
        <div className="container">
          <div className="services-cards-heading">
            <span>MYHEALTH / 02</span>
            <h2>Conoce nuestras áreas de atención.</h2>
          </div>

          <div className="services-grid">
            <ServiceCard
              title="Nutrición"
              type="nutrition"
              description="Orientación profesional para mejorar tus hábitos alimenticios y cuidar tu salud nutricional."
            />

            <ServiceCard
              title="Psicología"
              type="psychology"
              description="Acompañamiento profesional para trabajar en tu bienestar emocional y psicológico."
            />
          </div>
        </div>
      </section>

    </main>
  );
}