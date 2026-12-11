import { Link } from 'react-router-dom'
import { AUTHOR_GITHUB_URL, AUTHOR_NAME, TECHNOLOGIES } from '../../utils/constants'
import '../../styles/about.css'

function About() {
  return (
    <section className="about" aria-labelledby="about-title">
      <div className="about__card">
        <div className="about__avatar" aria-hidden="true">
          JD
        </div>
        <p className="about__name">{AUTHOR_NAME}</p>
        <p className="about__role">Desarrollador web full stack</p>
        <a
          className="button button_type_outline"
          href={AUTHOR_GITHUB_URL}
          target="_blank"
          rel="noreferrer"
        >
          Ver mi GitHub
        </a>
      </div>

      <div>
        <p className="about__eyebrow">Sobre el autor</p>
        <h1 id="about-title" className="about__title">
          Hola, soy {AUTHOR_NAME}
        </h1>
        <p className="about__text">
          Soy desarrollador web y estudiante del programa de desarrollo web de
          TripleTen. Me gusta crear interfaces modernas que se vean bien en
          cualquier pantalla y que sean fáciles de usar.
        </p>
        <p className="about__text">
          Wanderly es mi proyecto final: una aplicación para descubrir destinos
          de todo el mundo, comparar precios y planear tu próximo viaje.
        </p>

        <h2 className="about__subtitle">Tecnologías del proyecto</h2>
        <ul className="about__tech">
          {TECHNOLOGIES.map((technology) => (
            <li key={technology} className="about__tech-item">
              {technology}
            </li>
          ))}
        </ul>

        <Link className="button button_type_light" to="/">
          Explorar destinos
        </Link>
      </div>
    </section>
  )
}

export default About
