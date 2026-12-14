import { useContext, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { CurrentUserContext } from '../../contexts/CurrentUserContext'
import { MY_TRIPS_PATH, NAV_LINKS, SIGNIN_PATH } from '../../utils/constants'
import menuIcon from '../../images/icons/menu.svg'
import closeIcon from '../../images/icons/close.svg'

interface NavigationProps {
  onLogout: () => void
}

const getLinkClass = ({ isActive }: { isActive: boolean }) =>
  `nav__link ${isActive ? 'nav__link_active' : ''}`

function Navigation({ onLogout }: NavigationProps) {
  const currentUser = useContext(CurrentUserContext)
  const [isOpen, setIsOpen] = useState<boolean>(false)

  const closeMenu = () => setIsOpen(false)

  const handleLogout = () => {
    closeMenu()
    onLogout()
  }

  return (
    <nav className="nav" aria-label="Navegación principal">
      <button
        className="nav__toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls="main-menu"
        aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        onClick={() => setIsOpen((open) => !open)}
      >
        <img src={isOpen ? closeIcon : menuIcon} alt="" width="24" height="24" />
      </button>

      <ul id="main-menu" className={`nav__list ${isOpen ? 'nav__list_open' : ''}`}>
        {NAV_LINKS.map((link) => (
          <li key={link.path}>
            <NavLink to={link.path} end className={getLinkClass} onClick={closeMenu}>
              {link.label}
            </NavLink>
          </li>
        ))}

        {currentUser ? (
          <>
            <li>
              <NavLink to={MY_TRIPS_PATH} className={getLinkClass} onClick={closeMenu}>
                Mis viajes
              </NavLink>
            </li>
            <li>
              <button
                className="nav__link nav__link_type_button"
                type="button"
                onClick={handleLogout}
              >
                Cerrar sesión
                <span className="nav__user"> ({currentUser.name})</span>
              </button>
            </li>
          </>
        ) : (
          <li>
            <NavLink
              to={SIGNIN_PATH}
              className={({ isActive }) =>
                `nav__link nav__link_type_accent ${isActive ? 'nav__link_active' : ''}`
              }
              onClick={closeMenu}
            >
              Iniciar sesión
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  )
}

export default Navigation
