import '../../styles/preloader.css'

interface PreloaderProps {
  text?: string
  size?: 'normal' | 'small'
}

function Preloader({ text = 'Cargando...', size = 'normal' }: PreloaderProps) {
  return (
    <div className={`preloader ${size === 'small' ? 'preloader_size_small' : ''}`} role="status">
      <span className="preloader__circle" aria-hidden="true" />
      <span>{text}</span>
    </div>
  )
}

export default Preloader
