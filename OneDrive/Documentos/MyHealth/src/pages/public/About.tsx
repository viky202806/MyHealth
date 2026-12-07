
import { HeartPulse, Users, ShieldCheck, Target } from "lucide-react";
import "../../styles/pages.css";

export default function About() {
  return (
    <main className="inner-page about-page">

      <section className="about-banner">
        <div className="container">
          <span>MYHEALTH / NUESTRA IDENTIDAD</span>

          <h1>
            El bienestar<br />
            empieza con<br />
            <span>el cuidado.</span>
          </h1>

          <div className="about-banner-bottom">
            <p>
              Una plataforma digital que conecta a las personas
              con servicios profesionales de nutrición y psicología.
            </p>
            <span>01 — QUIÉNES SOMOS</span>
          </div>
        </div>
      </section>

      <section className="about-story">
        <div className="container">
          <div className="about-story-label">
            <span>02 — NUESTRA HISTORIA</span>
            <span>MYHEALTH / 2026</span>
          </div>

          <div className="about-story-content">
            <div className="about-story-heading">
              <span>UNA PLATAFORMA PARA TI</span>
              <h2>
                La salud también necesita espacios accesibles.
              </h2>
            </div>

            <div className="about-story-text">
              <p>
                MyHealth nace como una plataforma digital que busca
                facilitar el acceso a servicios profesionales de
                nutrición y psicología.
              </p>

              <p>
                Nuestro objetivo es ofrecer una experiencia sencilla
                para consultar servicios, conocer profesionales
                y gestionar citas desde un mismo lugar.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-values-section">
        <div className="container">
          <div className="about-values-heading">
            <span>03 — LO QUE NOS DEFINE</span>
            <h2>Nuestros principios.</h2>
          </div>

          <div className="about-values">
            <article>
              <span className="about-value-number">01</span>
              <HeartPulse size={30} />
              <h3>Bienestar</h3>
              <p>
                Promovemos la importancia del cuidado integral
                de la salud.
              </p>
            </article>

            <article>
              <span className="about-value-number">02</span>
              <Users size={30} />
              <h3>Atención</h3>
              <p>
                Conectamos pacientes con profesionales de
                distintas áreas.
              </p>
            </article>

            <article>
              <span className="about-value-number">03</span>
              <ShieldCheck size={30} />
              <h3>Confianza</h3>
              <p>
                Buscamos ofrecer una experiencia clara,
                organizada y sencilla.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="about-purpose">
        <div className="container">
          <div className="about-purpose-icon">
            <Target size={30} />
          </div>

          <div>
            <span>04 — NUESTRO PROPÓSITO</span>
            <h2>
              Hacer más sencillo el acceso a la atención profesional.
            </h2>
          </div>
        </div>
      </section>

    </main>
  );
}
