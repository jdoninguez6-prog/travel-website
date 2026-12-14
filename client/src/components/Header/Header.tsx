import { Link } from 'react-router-dom'
import Navigation from '../Navigation/Navigation'
import { SITE_NAME } from '../../utils/constants'
import '../../styles/header.css'

interface HeaderProps {
  onLogout: () => void
}

function Header({ onLogout }: HeaderProps) {
  return (
    <header className="header">
      <Link className="header__logo" to="/" aria-label={`${SITE_NAME}: inicio`}>
        {SITE_NAME}
        <span className="header__logo-dot">.</span>
      </Link>
      <Navigation onLogout={onLogout} />
    </header>
  )
}

export default Header
