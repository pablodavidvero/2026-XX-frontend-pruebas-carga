import { LOGO_MP_PRINCIPAL_DUOTONO } from "@/utils/helpers/cdnHelper";
import { LoginForm } from "../components/LoginForm";

/** Velos institucionales sobre el fondo azul, como en la página de acceso del portal. */
const FONDO = [
  "radial-gradient(115% 85% at 0% 0%, rgba(0,19,38,0.93) 0%, rgba(0,19,38,0.5) 42%, rgba(0,19,38,0) 72%)",
  "linear-gradient(100deg, rgba(0,33,68,1) 0%, rgba(0,51,102,0.9) 52%, rgba(0,70,135,0.85) 100%)",
].join(", ");

const AIRE_LATERAL = "px-[clamp(24px,4vw,64px)]";

/**
 * Página de acceso, calcada de la del portal de Servicios MP: logotipo a la
 * izquierda sobre el fondo institucional y el formulario en un panel blanco a
 * la derecha. En pantallas angostas el panel pasa debajo del logotipo.
 */
const LoginPage = () => (
  <main
    className="relative flex min-h-screen flex-col bg-mp-primary-950 text-white lg:grid lg:h-screen lg:grid-cols-[minmax(0,1fr)_clamp(400px,33vw,512px)] lg:grid-rows-[auto_minmax(0,1fr)] lg:overflow-hidden"
    style={{ backgroundImage: FONDO }}
  >
    <span aria-hidden="true" className="absolute inset-x-0 top-0 z-[3] h-[3px] bg-mp-modulo-linea" />

    <header className={`${AIRE_LATERAL} flex flex-wrap items-end gap-x-2 pt-[clamp(32px,4.5vw,64px)] pb-[30px] lg:col-start-1 lg:row-start-1`}>
      <img
        src={LOGO_MP_PRINCIPAL_DUOTONO}
        alt="Ministerio Público de Guatemala"
        className="h-[clamp(96px,9vw,136px)] w-auto drop-shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
      />
      <p className="relative -top-[3px] mt-[22px] inline-flex items-center gap-3 text-[11.5px] font-bold uppercase tracking-[0.2em] text-mp-secondary-300 before:h-0.5 before:w-[30px] before:shrink-0 before:bg-mp-secondary-600 before:content-['']">
        Pruebas de carga · Servicios MP
      </p>
    </header>

    <section className={`${AIRE_LATERAL} hidden pb-12 lg:col-start-1 lg:row-start-2 lg:block lg:self-end`}>
      <h1 className="max-w-[560px] text-[clamp(28px,2.6vw,40px)] leading-[1.15] font-bold tracking-[-0.02em]">
        Cuánto aguanta cada módulo cuando muchas personas lo usan a la vez
      </h1>
      <p className="mt-4 max-w-[520px] text-[14.5px] leading-[1.6] text-white/80">
        Lance corridas con usuarios de prueba, reinicie escenarios y compare los tiempos de cada paso entre corridas y ambientes.
      </p>
    </section>

    <aside
      aria-label="Acceso a la herramienta"
      className="relative flex flex-1 flex-col justify-center overflow-hidden rounded-t-[26px] bg-mp-surface-card px-6 pt-8 pb-9 text-mp-ink shadow-[0_-20px_50px_-30px_rgba(0,19,38,0.6)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:overflow-y-auto lg:rounded-none lg:px-[clamp(28px,3vw,52px)] lg:py-10"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -top-[90px] -right-[90px] size-[300px] rounded-full border-[34px] border-mp-primary-50" />
      <div className="relative mx-auto w-full max-w-[372px]">
        <LoginForm />
        <p className="mt-[26px] border-t border-mp-line pt-[18px] text-center text-[11px] leading-[1.5] text-mp-ink-subtle">
          Ministerio Público de Guatemala
        </p>
      </div>
    </aside>
  </main>
);

export default LoginPage;
