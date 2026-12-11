import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { NAV_LINKS } from '../../utils/constants'
import menuIcon from '../../images/icons/menu.svg'
import closeIcon from '../../images/icons/close.svg'

function Navigation() {
  const [isOpen, setIsOpen] = useState<boolean>(false)

  const closeMenu = () => setIsOpen(false)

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
            <NavLink
              to={link.path}
              end
              className={({ isActive }) =>
                `nav__link ${isActive ? 'nav__link_active' : ''}`
              }
              onClick={closeMenu}
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default Navigation
