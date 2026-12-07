
import { Mail, MapPin, Phone, ArrowUpRight, MessageSquare } from "lucide-react";
import "../../styles/pages.css";

export default function Contact() {
  return (
    <main className="inner-page contact-page">

      <section className="contact-banner">
        <div className="container">
          <span>MYHEALTH / CONTACTO</span>

          <div className="contact-banner-content">
            <h1>
              Hablemos<br />
              de lo que<br />
              <span>necesitas.</span>
            </h1>

            <div className="contact-banner-aside">
              <MessageSquare size={35} />
              <p>
                ¿Tienes alguna duda sobre nuestros servicios?
                Consulta nuestros medios de contacto o déjanos
                un mensaje.
              </p>
            </div>
          </div>

          <div className="contact-banner-footer">
            <span>ESTAMOS PARA AYUDARTE</span>
            <span>MYHEALTH — ATENCIÓN Y BIENESTAR</span>
          </div>
        </div>
      </section>

      <section className="contact-main">
        <div className="container contact-layout">

          <div className="contact-information">
            <span className="contact-section-label">
              01 — INFORMACIÓN
            </span>

            <h2>
              Ponte en<br />
              contacto.
            </h2>

            <p className="contact-description">
              Si necesitas información sobre nuestros servicios,
              puedes comunicarte con nosotros mediante los siguientes
              medios.
            </p>

            <div className="contact-item">
              <div className="contact-item-icon">
                <Mail size={21} />
              </div>
              <div>
                <strong>Correo electrónico</strong>
                <span>contacto@myhealth.com</span>
              </div>
              <ArrowUpRight size={17} />
            </div>

            <div className="contact-item">
              <div className="contact-item-icon">
                <Phone size={21} />
              </div>
              <div>
                <strong>Teléfono</strong>
                <span>Información próximamente</span>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-item-icon">
                <MapPin size={21} />
              </div>
              <div>
                <strong>Ubicación</strong>
                <span>Información próximamente</span>
              </div>
            </div>
          </div>

          <div className="contact-form-container">
            <span className="contact-section-label">
              02 — ENVÍANOS UN MENSAJE
            </span>

            <h2>¿En qué podemos ayudarte?</h2>

            <form
              className="contact-form"
              onSubmit={(e) => {
                e.preventDefault();
                alert("Este formulario estará disponible próximamente.");
              }}
            >
              <div className="contact-form-field">
                <label htmlFor="contact-name">Nombre completo</label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Escribe tu nombre"
                  required
                />
              </div>

              <div className="contact-form-field">
                <label htmlFor="contact-email">Correo electrónico</label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  required
                />
              </div>

              <div className="contact-form-field">
                <label htmlFor="contact-message">Tu mensaje</label>
                <textarea
                  id="contact-message"
                  placeholder="Cuéntanos cómo podemos ayudarte..."
                  rows={6}
                  required
                />
              </div>

              <button className="primary-button" type="submit">
                Enviar mensaje
                <ArrowUpRight size={18} />
              </button>
            </form>
          </div>

        </div>
      </section>

    </main>
  );
}
