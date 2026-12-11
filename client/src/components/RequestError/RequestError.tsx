import { REQUEST_ERROR_MESSAGE } from '../../utils/constants'
import '../../styles/preloader.css'

interface RequestErrorProps {
  onRetry: () => void
}

function RequestError({ onRetry }: RequestErrorProps) {
  return (
    <div className="request-error" role="alert">
      <p className="request-error__text">{REQUEST_ERROR_MESSAGE}</p>
      <button className="button button_type_outline" type="button" onClick={onRetry}>
        Intentar de nuevo
      </button>
    </div>
  )
}

export default RequestError
