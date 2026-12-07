
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  HeartPulse,
  User,
  Mail,
  Lock,
  ArrowUpRight,
} from "lucide-react";

import {
  createUserWithEmailAndPassword,
  deleteUser,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";

import {
  doc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { auth, db } from "../../firebaseConfig";
import { useAuth } from "../../context/AuthContext";

import "../../styles/auth.css";

export default function Register() {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length < 3) {
      setError("Escribe tu nombre completo.");
      return;
    }

    if (password.length < 6) {
      setError(
        "La contraseña debe tener al menos 6 caracteres."
      );
      return;
    }

    setLoading(true);

    let createdUser: FirebaseUser | null = null;
    let profileSaved = false;

    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );

      createdUser = result.user;

      await updateProfile(createdUser, {
        displayName: normalizedName,
      });

      await setDoc(
        doc(db, "users", createdUser.uid),
        {
          uid: createdUser.uid,
          name: normalizedName,
          email: normalizedEmail,
          role: "patient",
          createdAt: serverTimestamp(),
        }
      );

      profileSaved = true;

      const loadedProfile = await refreshProfile();

      if (!loadedProfile) {
        await signOut(auth);

        setError(
          "Tu cuenta se creó, pero no pudimos validar tu perfil. Comprueba los permisos de Firestore e inicia sesión nuevamente."
        );

        return;
      }

      navigate("/dashboard", {
        replace: true,
      });
    } catch (err) {
      console.error("Error al registrar:", err);

      let cleanupFailed = false;

      if (createdUser && !profileSaved) {
        try {
          await deleteUser(createdUser);
        } catch (cleanupError) {
          cleanupFailed = true;
          console.error(
            "No se pudo eliminar la cuenta incompleta:",
            cleanupError
          );
        }
      }

      if (createdUser && profileSaved) {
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
        case "auth/email-already-in-use":
          setError(
            "Este correo ya tiene una cuenta registrada."
          );
          break;

        case "auth/invalid-email":
          setError(
            "El correo electrónico no es válido."
          );
          break;

        case "auth/weak-password":
          setError(
            "La contraseña debe tener al menos 6 caracteres."
          );
          break;

        case "permission-denied":
        case "firestore/permission-denied":
          setError(
            cleanupFailed
              ? "No se pudo guardar el perfil y tampoco eliminar la cuenta incompleta. Se requiere revisión administrativa."
              : "No se pudo guardar el perfil. Revisa las reglas de Firestore."
          );
          break;

        default:
          setError(
            cleanupFailed
              ? "Ocurrió un error y no se pudo limpiar la cuenta incompleta. Contacta al administrador."
              : profileSaved
                ? "La cuenta se creó, pero no se pudo cargar el perfil. Inténtalo nuevamente."
                : "No se pudo crear la cuenta. Inténtalo nuevamente."
          );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page register-page">
      <section className="auth-visual">
        <Link to="/" className="auth-brand">
          <HeartPulse size={27} />
          MyHealth
        </Link>

        <div className="auth-visual-content">
          <span>MYHEALTH / 01 — NUEVO COMIENZO</span>

          <h1>
            Empieza
            <br />
            por cuidar
            <br />
            <span>de ti.</span>
          </h1>

          <p>
            Crea tu cuenta y descubre una forma más sencilla
            de acceder a servicios de nutrición y psicología.
          </p>
        </div>

        <div className="auth-visual-footer">
          <span>ATENCIÓN · BIENESTAR · EQUILIBRIO</span>
          <span>01 / 02</span>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrapper">
          <div className="auth-top-link">
            <span>¿YA TIENES UNA CUENTA?</span>

            <Link to="/login">
              Iniciar sesión <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="auth-card">
            <div className="auth-heading">
              <span className="auth-step">
                CREAR CUENTA / 01
              </span>

              <h2>Únete a MyHealth.</h2>

              <p>
                Completa tus datos para comenzar.
              </p>
            </div>

            <form onSubmit={handleRegister}>
              <label htmlFor="register-name">
                Nombre completo
              </label>

              <div className="auth-input">
                <User size={18} />

                <input
                  id="register-name"
                  type="text"
                  placeholder="Tu nombre completo"
                  autoComplete="name"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  required
                />
              </div>

              <label htmlFor="register-email">
                Correo electrónico
              </label>

              <div className="auth-input">
                <Mail size={18} />

                <input
                  id="register-email"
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

              <label htmlFor="register-password">
                Contraseña
              </label>

              <div className="auth-input">
                <Lock size={18} />

                <input
                  id="register-password"
                  type="password"
                  placeholder="Crea una contraseña"
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  required
                />
              </div>

              {error && (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              )}

              <button
                className="primary-button auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Creando cuenta..."
                  : "Crear cuenta"}

                {!loading && <ArrowUpRight size={18} />}
              </button>
            </form>

            <div className="auth-footer">
              Al continuar, aceptas utilizar MyHealth de
              acuerdo con sus condiciones de uso.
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