import { Route, Routes } from 'react-router-dom'
import Header from '../Header/Header'
import Main from '../Main/Main'
import DestinationPage from '../DestinationPage/DestinationPage'
import About from '../About/About'
import NotFound from '../NotFound/NotFound'
import Footer from '../Footer/Footer'
import ScrollToTop from '../ScrollToTop/ScrollToTop'

function App() {
  return (
    <div className="page">
      <ScrollToTop />
      <Header />
      <main className="page__main">
        <Routes>
          <Route path="/" element={<Main />} />
          <Route path="/destinations/:slug" element={<DestinationPage />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
