import { Link } from 'react-router-dom'
import { AUTHOR_GITHUB_URL, AUTHOR_NAME, SITE_NAME } from '../../utils/constants'
import '../../styles/footer.css'

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__content">
        <p className="footer__text">
          © {year} {SITE_NAME}. Hecho por {AUTHOR_NAME}
        </p>
        <ul className="footer__links">
          <li>
            <Link className="footer__link" to="/">
              Explorar
            </Link>
          </li>
          <li>
            <Link className="footer__link" to="/about">
              Sobre el autor
            </Link>
          </li>
          <li>
            <a className="footer__link" href={AUTHOR_GITHUB_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </li>
        </ul>
      </div>
    </footer>
  )
}

export default Footer
