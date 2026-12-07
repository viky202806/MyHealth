
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  HeartPulse,
  Mail,
  Lock,
  ArrowUpRight,
} from "lucide-react";

import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";

import { auth } from "../../firebaseConfig";
import { useAuth } from "../../context/AuthContext";

import "../../styles/auth.css";

export default function Login() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    let authenticated = false;

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );

      authenticated = true;

      const loadedProfile = await refreshProfile();

      if (!loadedProfile) {
        await signOut(auth);

        setError(
          "Tu cuenta existe, pero no encontramos un perfil válido en MyHealth. Contacta al administrador."
        );

        return;
      }

      navigate("/dashboard", {
        replace: true,
      });
    } catch (err) {
      console.error("Error al iniciar sesión:", err);

      if (authenticated) {
        try {
          await signOut(auth);
        } catch (signOutError) {
          console.error(
            "No se pudo cerrar la sesión:",
            signOutError
          );
        }
      }

      const code = (
        err as { code?: string }
      ).code;

      switch (code) {
        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
          setError(
            "El correo o la contraseña son incorrectos."
          );
          break;

        case "auth/invalid-email":
          setError(
            "El correo electrónico no es válido."
          );
          break;

        case "auth/too-many-requests":
          setError(
            "Demasiados intentos. Inténtalo más tarde."
          );
          break;

        case "permission-denied":
        case "firestore/permission-denied":
          setError(
            "No se pudieron consultar los datos de tu perfil. Revisa los permisos de Firestore."
          );
          break;

        default:
          setError(
            "No se pudo iniciar sesión. Inténtalo nuevamente."
          );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError(
        "Escribe tu correo electrónico primero."
      );
      return;
    }

    try {
      await sendPasswordResetEmail(
        auth,
        email.trim().toLowerCase()
      );

      setMessage(
        "Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña."
      );
    } catch {
      setError(
        "No se pudo enviar el correo. Revisa la dirección."
      );
    }
  };

  return (
    <main className="auth-page login-page">
      <section className="auth-visual">
        <Link to="/" className="auth-brand">
          <HeartPulse size={27} />
          MyHealth
        </Link>

        <div className="auth-visual-content">
          <span>MYHEALTH / 02 — TU ESPACIO PERSONAL</span>

          <h1>
            Tu bienestar
            <br />
            sigue
            <br />
            <span>contigo.</span>
          </h1>

          <p>
            Accede a tu espacio personal para consultar
            tus servicios y continuar gestionando tu atención.
          </p>
        </div>

        <div className="auth-visual-footer">
          <span>ATENCIÓN · BIENESTAR · EQUILIBRIO</span>
          <span>02 / 02</span>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrapper">
          <div className="auth-top-link">
            <span>¿ERES NUEVO EN MYHEALTH?</span>

            <Link to="/registro">
              Crear cuenta <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="auth-card">
            <div className="auth-heading">
              <span className="auth-step">
                ACCESO / 01
              </span>

              <h2>Qué bueno tenerte aquí.</h2>

              <p>
                Ingresa tus datos para continuar.
              </p>
            </div>

            <form onSubmit={handleLogin}>
              <label htmlFor="login-email">
                Correo electrónico
              </label>

              <div className="auth-input">
                <Mail size={18} />

                <input
                  id="login-email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  autoComplete="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  required
                />
              </div>

              <label htmlFor="login-password">
                Contraseña
              </label>

              <div className="auth-input">
                <Lock size={18} />

                <input
                  id="login-password"
                  type="password"
                  placeholder="Tu contraseña"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  required
                />
              </div>

              <div className="auth-forgot">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {error && (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              )}

              {message && (
                <p className="auth-success" role="status">
                  {message}
                </p>
              )}

              <button
                className="primary-button auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Iniciando sesión..."
                  : "Iniciar sesión"}

                {!loading && <ArrowUpRight size={18} />}
              </button>
            </form>

            <div className="auth-footer">
              Tu espacio personal de atención y bienestar.
            </div>
          </div>

          <Link to="/" className="back-home">
            ← Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  );
}