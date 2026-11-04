import { useEffect, useMemo, useState, type FormEvent } from 'react'
import heroImage from './assets/hero.png'
import maleAvatar from './assets/male_avatar.png'
import femaleAvatar from './assets/female_avatar.png'
import { useAuth } from './Auth'
import './App.css'

type Destination = {
  name: string
  landmark: string
  image: string
  trips: number
  region: string
  description: string
  highlights: string[]
  priceFrom: number
}

type Booking = {
  _id: string
  destinationName: string
  destinationRegion: string
  landmark: string
  priceFrom: number
  departureDate: string
  returnDate: string
  travelers: string
  tripStyle: string
  customerName: string
  customerEmail: string
  status: 'pending' | 'confirmed' | 'cancelled'
  createdAt: string
}

const categories = [
  'All destinations',
  'North America',
  'Europe',
  'Asia',
  'South America',
  'Africa',
  'Oceania',
]

const regionIcons = ['◎', '🌎', '🏛️', '⛩️', '🌎', '🦁', '🌊']

const experts = [
  {
    name: 'Sofia Ramirez',
    role: 'Cultural travel specialist',
    detail:
      'Helps shape thoughtful itineraries around local culture, food, and history.',
    initials: 'SR',
  },
  {
    name: 'Daniel Brooks',
    role: 'Adventure trip planner',
    detail:
      'Builds flexible trips for scenic routes, outdoor activities, and small groups.',
    initials: 'DB',
  },
  {
    name: 'Aiko Tanaka',
    role: 'Custom itinerary expert',
    detail:
      'Turns your interests and travel pace into a practical, personalized plan.',
    initials: 'AT',
  },
]

function App() {
  const { user, logout, openAuth, updateUser } = useAuth()

  const avatarImage =
    user?.avatarGender === 'female'
      ? femaleAvatar
      : user?.avatarGender === 'male'
        ? maleAvatar
        : null

  const [profileFullName, setProfileFullName] = useState('')
  const [profileEmail, setProfileEmail] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deletingAccount, setDeletingAccount] = useState(false)

  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [accountView, setAccountView] = useState<
    'home' | 'profile' | 'information' | 'bookings'
  >('home')
  const [logoutError, setLogoutError] = useState('')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [bookingsLoading, setBookingsLoading] = useState(false)
  const [bookingsError, setBookingsError] = useState('')
  const [bookingSubmitting, setBookingSubmitting] = useState(false)
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(
    null,
  )
  const [cancellationError, setCancellationError] = useState('')

  useEffect(() => {
    if (accountView === 'information' && user) {
      setProfileFullName(user.fullName ?? '')
      setProfileEmail(user.email ?? '')
      setProfileMessage('')
      setProfileError('')
      setPasswordMessage('')
      setPasswordError('')
    }
  }, [accountView, user])

  async function handleProfileUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileSaving(true)
    setProfileMessage('')
    setProfileError('')

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: profileFullName.trim(),
          email: profileEmail.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          openAuth('login')
          throw new Error('Your session expired. Please log in again.')
        }

        throw new Error(data.error || 'Could not update your profile.')
      }

      updateUser(data.user)
      setProfileMessage('Your account information was updated successfully.')
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : 'Something went wrong.',
      )
    } finally {
      setProfileSaving(false)
    }
  }

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError('')

    if (newPassword.length < 8) {
      setPasswordError('Your new password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Your new passwords do not match.')
      return
    }

    setPasswordSaving(true)

    try {
      const response = await fetch('/api/auth/password', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          openAuth('login')
          throw new Error('Your session expired. Please log in again.')
        }

        throw new Error(data.error || 'Could not change your password.')
      }

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Your password was changed successfully.')
    } catch (error) {
      setPasswordError(
        error instanceof Error ? error.message : 'Something went wrong.',
      )
    } finally {
      setPasswordSaving(false)
    }
  }

  async function handleDeleteAccount() {
    setDeleteError('')

    if (!deletePassword) {
      setDeleteError('Please enter your current password.')
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to permanently delete your Wanderly account? This action cannot be undone.',
    )

    if (!confirmed) return

    setDeletingAccount(true)

    try {
      const response = await fetch('/api/auth/account', {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password: deletePassword }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not delete your account.')
      }

      window.location.reload()
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Could not delete your account. Please try again.',
      )
    } finally {
      setDeletingAccount(false)
    }
  }

  useEffect(() => {
    if (accountView !== 'bookings' || !user) return

    let cancelled = false

    async function loadBookings() {
      setBookingsLoading(true)
      setBookingsError('')

      try {
        const response = await fetch('/api/bookings', {
          credentials: 'same-origin',
        })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Could not load your bookings.')
        }

        if (!cancelled) setBookings(data.bookings ?? [])
      } catch (error) {
        if (!cancelled) {
          setBookingsError(
            error instanceof Error
              ? error.message
              : 'Could not load your bookings.',
          )
        }
      } finally {
        if (!cancelled) setBookingsLoading(false)
      }
    }

    loadBookings()

    return () => {
      cancelled = true
    }
  }, [accountView, user])

  async function handleLogout() {
    try {
      await logout()
      setAccountMenuOpen(false)
      setAccountView('home')
      setSelectedDestination(null)
    } catch {
      setLogoutError('Could not log out. Please try again.')
    }
  }

  function openAccountView(
    view: 'profile' | 'information' | 'bookings',
  ) {
    setAccountView(view)
    setAccountMenuOpen(false)
    setSelectedDestination(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const [destinations, setDestinations] = useState<Destination[]>([])
  const [destinationsError, setDestinationsError] = useState('')

  // LOAD DESTINATIONS — handles both API response formats.
  useEffect(() => {
    let isMounted = true

    async function loadDestinations() {
      setDestinationsError('')

      try {
        const response = await fetch('/api/destinations', {
          credentials: 'same-origin',
        })

        if (!response.ok) {
          throw new Error(
            `Destinations API request failed (${response.status}).`,
          )
        }

        const data: unknown = await response.json()

        const destinationList = Array.isArray(data)
          ? data
          : data &&
              typeof data === 'object' &&
              'destinations' in data &&
              Array.isArray(data.destinations)
            ? data.destinations
            : null

        if (!destinationList) {
          throw new Error(
            'The destinations API returned an unexpected response format.',
          )
        }

        if (isMounted) {
          setDestinations(destinationList as Destination[])
        }
      } catch (error) {
        if (isMounted) {
          setDestinations([])
          setDestinationsError(
            error instanceof Error
              ? error.message
              : 'Could not load destinations. Check that the API server is running.',
          )
        }
      }
    }

    loadDestinations()

    return () => {
      isMounted = false
    }
  }, [])

  const [activeCategory, setActiveCategory] = useState('All destinations')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Popular')
  const [selectedDestination, setSelectedDestination] =
    useState<Destination | null>(null)
  const [activePhoto, setActivePhoto] = useState(0)
  const [departureDate, setDepartureDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [travelers, setTravelers] = useState('2')
  const [tripStyle, setTripStyle] = useState('Guided tour')
  const [bookingMessage, setBookingMessage] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [inquirySent, setInquirySent] = useState(false)

  const filteredDestinations = useMemo(() => {
    const query = search.trim().toLowerCase()

    const filtered = destinations.filter((destination) => {
      const matchesCategory =
        activeCategory === 'All destinations' ||
        destination.region === activeCategory

      const matchesSearch =
        !query ||
        [
          destination.name,
          destination.landmark,
          destination.region,
          ...(destination.highlights ?? []),
        ].some((value) => value.toLowerCase().includes(query))

      return matchesCategory && matchesSearch
    })

    if (sort === 'Most trips') {
      return [...filtered].sort((a, b) => b.trips - a.trips)
    }

    if (sort === 'A-Z') {
      return [...filtered].sort((a, b) =>
        a.name.localeCompare(b.name),
      )
    }

    return filtered
  }, [activeCategory, search, sort, destinations])

  const gallery = useMemo(() => {
    if (!selectedDestination) return []

    const sameRegion = destinations.filter(
      (destination) =>
        destination.name !== selectedDestination.name &&
        destination.region === selectedDestination.region,
    )

    const otherDestinations = destinations.filter(
      (destination) =>
        destination.name !== selectedDestination.name &&
        destination.region !== selectedDestination.region,
    )

    const relatedDestinations = [
      ...sameRegion,
      ...otherDestinations,
    ].slice(0, 3)

    return [
      `/images/destinations/${selectedDestination.image}`,
      ...relatedDestinations.map(
        (destination) => `/images/destinations/${destination.image}`,
      ),
    ]
  }, [selectedDestination, destinations])

  function openDestination(destination: Destination) {
    setSelectedDestination(destination)
    setAccountView('home')
    setActivePhoto(0)
    setDepartureDate('')
    setReturnDate('')
    setBookingMessage('')
    setCustomerName('')
    setCustomerEmail('')
    setInquirySent(false)

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSelectedDestination(null)
    setAccountView('home')

    document
      .getElementById('destinations')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  async function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedDestination) return

    if (!user) {
      setBookingMessage(
        'Please log in or create an account before submitting your booking request.',
      )
      openAuth('login')
      return
    }

    if (!departureDate || !returnDate) {
      setBookingMessage('Please select both departure and return dates.')
      return
    }

    if (returnDate <= departureDate) {
      setBookingMessage(
        'Your return date must be after your departure date.',
      )
      return
    }

    if (!customerName.trim() || !customerEmail.trim()) {
      setBookingMessage('Please enter your name and email address.')
      return
    }

    setBookingSubmitting(true)
    setBookingMessage('')

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          destinationName: selectedDestination.name,
          destinationRegion: selectedDestination.region,
          landmark: selectedDestination.landmark,
          priceFrom: selectedDestination.priceFrom,
          departureDate,
          returnDate,
          travelers,
          tripStyle,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
        }),
      })

      const data = await response.json()

      if (response.status === 401) {
        setBookingMessage(
          'Your session has expired. Please log in again.',
        )
        openAuth('login')
        return
      }

      if (!response.ok) {
        throw new Error(
          data.error || 'Could not submit your booking request.',
        )
      }

      setBookingMessage(
        'Your booking request has been saved successfully. You can view it under My Bookings.',
      )
      setInquirySent(true)
    } catch (error) {
      setBookingMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      )
      setInquirySent(false)
    } finally {
      setBookingSubmitting(false)
    }
  }

  // CANCEL A PENDING BOOKING
  async function handleCancelBooking(bookingId: string) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking request?',
    )

    if (!confirmed) return

    setCancellingBookingId(bookingId)
    setCancellationError('')

    try {
      const response = await fetch(
        `/api/bookings/${bookingId}/cancel`,
        {
          method: 'PATCH',
          credentials: 'same-origin',
        },
      )

      const data = await response.json()

      if (response.status === 401) {
        setCancellationError(
          'Your session has expired. Please log in again.',
        )
        openAuth('login')
        return
      }

      if (!response.ok) {
        throw new Error(data.error || 'Could not cancel this booking.')
      }

      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: 'cancelled' }
            : booking,
        ),
      )
    } catch (error) {
      setCancellationError(
        error instanceof Error
          ? error.message
          : 'Could not cancel this booking. Please try again.',
      )
    } finally {
      setCancellingBookingId(null)
    }
  }

  return (
    <>
      <header className="site-header">
        <a
          className="logo"
          href="#home"
          onClick={() => {
            setSelectedDestination(null)
            setAccountView('home')
          }}
          aria-label="Wanderly home"
        >
          wanderly<span>.</span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a
            href="#destinations"
            onClick={() => {
              setSelectedDestination(null)
              setAccountView('home')
            }}
          >
            Destinations
          </a>

          <a
            href="#story"
            onClick={() => {
              setSelectedDestination(null)
              setAccountView('home')
            }}
          >
            Our story
          </a>

          <a
            href="#travel-tips"
            onClick={() => {
              setSelectedDestination(null)
              setAccountView('home')
            }}
          >
            Travel tips
          </a>

          <a
            href="#contact"
            onClick={() => {
              setSelectedDestination(null)
              setAccountView('home')
            }}
          >
            Contact
          </a>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <a
            className="primary-button header-cta"
            href="#destinations"
            onClick={() => {
              setSelectedDestination(null)
              setAccountView('home')
            }}
          >
            Explore trips <span aria-hidden="true">→</span>
          </a>

          {!user && (
            <div
              className="header-auth-actions"
              style={{ display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <button
                type="button"
                onClick={() => openAuth('login')}
                style={{
                  padding: '12px 16px',
                  border: '1px solid #d9ded7',
                  borderRadius: 999,
                  background: 'transparent',
                  color: '#193b2e',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Log in
              </button>

              <button
                type="button"
                onClick={() => openAuth('register')}
                style={{
                  padding: '12px 16px',
                  border: '1px solid #193b2e',
                  borderRadius: 999,
                  background: '#193b2e',
                  color: '#fffefa',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Create account
              </button>
            </div>
          )}

          {user && (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                aria-label="Open account menu"
                aria-expanded={accountMenuOpen}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  padding: '6px 12px 6px 6px',
                  border: '1px solid #e7e4d9',
                  borderRadius: 999,
                  background: '#fffefa',
                  color: '#193b2e',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {avatarImage ? (
                  <img
                    src={avatarImage}
                    alt=""
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <span
                    aria-label="Default avatar"
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: '#e8eee8',
                      color: '#193b2e',
                      fontWeight: 800,
                    }}
                  >
                    W
                  </span>
                )}
                <span>{user.username}</span>
                <span aria-hidden="true">⌄</span>
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    right: 0,
                    zIndex: 50,
                    width: 220,
                    padding: 8,
                    border: '1px solid #e7e4d9',
                    borderRadius: 14,
                    background: '#fffefa',
                    boxShadow: '0 14px 35px rgba(25, 40, 30, 0.16)',
                  }}
                >
                  {[
                    { label: 'My Profile', view: 'profile' as const },
                    {
                      label: 'Account Information',
                      view: 'information' as const,
                    },
                    { label: 'My Bookings', view: 'bookings' as const },
                  ].map((item) => (
                    <button
                      key={item.view}
                      type="button"
                      role="menuitem"
                      onClick={() => openAccountView(item.view)}
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '12px 14px',
                        border: 0,
                        borderRadius: 8,
                        background: 'transparent',
                        color: '#263c32',
                        textAlign: 'left',
                        fontSize: 14,
                        cursor: 'pointer',
                      }}
                    >
                      {item.label}
                    </button>
                  ))}

                  <div
                    style={{
                      height: 1,
                      margin: '5px 0',
                      background: '#e7e4d9',
                    }}
                  />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '12px 14px',
                      border: 0,
                      borderRadius: 8,
                      background: 'transparent',
                      color: '#a33b32',
                      textAlign: 'left',
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Log Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {accountView !== 'home' ? (
        <main
          style={{
            minHeight: '65vh',
            padding: '64px 5%',
            background: '#faf9f5',
          }}
        >
          <button
            type="button"
            className="back-link"
            onClick={() => setAccountView('home')}
          >
            ← Back to Wanderly
          </button>

          <section
            style={{
              maxWidth: 900,
              margin: '35px auto 70px',
            }}
          >
            <p className="eyebrow">Your Wanderly account</p>

            <h1
              style={{
                margin: '0 0 28px',
                color: '#193b2e',
                fontFamily: 'var(--serif)',
                fontSize: 'clamp(34px, 5vw, 52px)',
                fontWeight: 400,
              }}
            >
              {accountView === 'profile'
                ? 'My Profile'
                : accountView === 'information'
                  ? 'Account Information'
                  : 'My Bookings'}
            </h1>

            {accountView === 'profile' && (
              <div
                style={{
                  padding: 28,
                  border: '1px solid #e7e4d9',
                  borderRadius: 18,
                  background: '#fffefa',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 22,
                    flexWrap: 'wrap',
                  }}
                >
                  {avatarImage ? (
                    <img
                      src={avatarImage}
                      alt="Profile avatar"
                      style={{
                        width: 92,
                        height: 92,
                        borderRadius: '50%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <div
                      aria-label="Default profile avatar"
                      style={{
                        width: 92,
                        height: 92,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: '#e8eee8',
                        color: '#193b2e',
                        fontSize: 32,
                        fontWeight: 800,
                      }}
                    >
                      W
                    </div>
                  )}

                  <div>
                    <h2 style={{ margin: '0 0 8px', color: '#193b2e' }}>
                      {user?.fullName?.trim() || user?.username}
                    </h2>
                    <p style={{ margin: '0 0 6px', color: '#778078' }}>
                      @{user?.username}
                    </p>
                    <p style={{ margin: 0, color: '#778078' }}>
                      {user?.email || 'No email address added'}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 12,
                    flexWrap: 'wrap',
                    marginTop: 26,
                  }}
                >
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => openAccountView('information')}
                  >
                    Edit account information
                  </button>

                  <button
                    type="button"
                    className="text-button"
                    onClick={() => openAccountView('bookings')}
                  >
                    View my bookings →
                  </button>
                </div>
              </div>
            )}

            {accountView === 'information' && (
              <div style={{ display: 'grid', gap: 22 }}>
                <section
                  style={{
                    padding: 28,
                    border: '1px solid #e7e4d9',
                    borderRadius: 18,
                    background: '#fffefa',
                  }}
                >
                  <h2 style={{ margin: '0 0 8px', color: '#193b2e' }}>
                    Personal information
                  </h2>

                  <p style={{ margin: '0 0 22px', color: '#778078' }}>
                    Update the name and email address associated with your account.
                  </p>

                  <form
                    onSubmit={handleProfileUpdate}
                    style={{ display: 'grid', gap: 16, maxWidth: 560 }}
                  >
                    <label style={{ display: 'grid', gap: 7, color: '#263c32' }}>
                      Username
                      <input
                        value={user?.username ?? ''}
                        readOnly
                        disabled
                        style={{
                          padding: 13,
                          border: '1px solid #e7e4d9',
                          borderRadius: 9,
                          background: '#f5f3ed',
                          color: '#778078',
                        }}
                      />
                    </label>

                    <label style={{ display: 'grid', gap: 7, color: '#263c32' }}>
                      Full name
                      <input
                        type="text"
                        value={profileFullName}
                        onChange={(event) =>
                          setProfileFullName(event.target.value)
                        }
                        maxLength={100}
                        placeholder="Your full name"
                        autoComplete="name"
                        style={{
                          padding: 13,
                          border: '1px solid #d9ded7',
                          borderRadius: 9,
                          background: '#fff',
                        }}
                      />
                    </label>

                    <label style={{ display: 'grid', gap: 7, color: '#263c32' }}>
                      Email address
                      <input
                        type="email"
                        value={profileEmail}
                        onChange={(event) =>
                          setProfileEmail(event.target.value)
                        }
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        style={{
                          padding: 13,
                          border: '1px solid #d9ded7',
                          borderRadius: 9,
                          background: '#fff',
                        }}
                      />
                    </label>

                    {profileError && (
                      <p role="alert" style={{ margin: 0, color: '#a33b32' }}>
                        {profileError}
                      </p>
                    )}

                    {profileMessage && (
                      <p role="status" style={{ margin: 0, color: '#28633b' }}>
                        {profileMessage}
                      </p>
                    )}

                    <button
                      className="primary-button"
                      type="submit"
                      disabled={profileSaving}
                      style={{ justifySelf: 'start' }}
                    >
                      {profileSaving ? 'Saving...' : 'Save changes'}
                    </button>
                  </form>

                  <div
                    style={{
                      marginTop: 24,
                      paddingTop: 18,
                      borderTop: '1px solid #e7e4d9',
                    }}
                  >
                    <span
                      style={{
                        display: 'block',
                        color: '#778078',
                        fontSize: 13,
                      }}
                    >
                      Account ID
                    </span>
                    <strong style={{ overflowWrap: 'anywhere' }}>
                      {user?.id}
                    </strong>
                  </div>
                </section>

                <section
                  style={{
                    padding: 28,
                    border: '1px solid #e7e4d9',
                    borderRadius: 18,
                    background: '#fffefa',
                  }}
                >
                  <h2 style={{ margin: '0 0 8px', color: '#193b2e' }}>
                    Change password
                  </h2>

                  <p style={{ margin: '0 0 22px', color: '#778078' }}>
                    Choose a new password with at least 8 characters.
                  </p>

                  <form
                    onSubmit={handlePasswordChange}
                    style={{ display: 'grid', gap: 16, maxWidth: 560 }}
                  >
                    <label style={{ display: 'grid', gap: 7, color: '#263c32' }}>
                      Current password
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(event) =>
                          setCurrentPassword(event.target.value)
                        }
                        autoComplete="current-password"
                        required
                        style={{
                          padding: 13,
                          border: '1px solid #d9ded7',
                          borderRadius: 9,
                          background: '#fff',
                        }}
                      />
                    </label>

                    <label style={{ display: 'grid', gap: 7, color: '#263c32' }}>
                      New password
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(event) =>
                          setNewPassword(event.target.value)
                        }
                        autoComplete="new-password"
                        minLength={8}
                        required
                        style={{
                          padding: 13,
                          border: '1px solid #d9ded7',
                          borderRadius: 9,
                          background: '#fff',
                        }}
                      />
                    </label>

                    <label style={{ display: 'grid', gap: 7, color: '#263c32' }}>
                      Confirm new password
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        autoComplete="new-password"
                        minLength={8}
                        required
                        style={{
                          padding: 13,
                          border: '1px solid #d9ded7',
                          borderRadius: 9,
                          background: '#fff',
                        }}
                      />
                    </label>

                    {passwordError && (
                      <p role="alert" style={{ margin: 0, color: '#a33b32' }}>
                        {passwordError}
                      </p>
                    )}

                    {passwordMessage && (
                      <p role="status" style={{ margin: 0, color: '#28633b' }}>
                        {passwordMessage}
                      </p>
                    )}

                    <button
                      className="primary-button"
                      type="submit"
                      disabled={passwordSaving}
                      style={{ justifySelf: 'start' }}
                    >
                      {passwordSaving ? 'Updating...' : 'Update password'}
                    </button>
                  </form>
                </section>

                <section
                  style={{
                    padding: 28,
                    border: '1px solid #ead6d2',
                    borderRadius: 18,
                    background: '#fffefa',
                  }}
                >
                  <h2 style={{ margin: '0 0 8px', color: '#a33b32' }}>
                    Delete Account
                  </h2>

                  <p style={{ margin: '0 0 22px', color: '#778078' }}>
                    Permanently delete your Wanderly account. You can then
                    register again using the same username. Existing booking
                    records will remain in the database.
                  </p>

                  <div style={{ display: 'grid', gap: 16, maxWidth: 560 }}>
                    <label style={{ display: 'grid', gap: 7, color: '#263c32' }}>
                      Confirm your current password
                      <input
                        type="password"
                        value={deletePassword}
                        onChange={(event) => setDeletePassword(event.target.value)}
                        autoComplete="current-password"
                        required
                        style={{
                          padding: 13,
                          border: '1px solid #d9ded7',
                          borderRadius: 9,
                          background: '#fff',
                        }}
                      />
                    </label>

                    {deleteError && (
                      <p role="alert" style={{ margin: 0, color: '#a33b32' }}>
                        {deleteError}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      disabled={deletingAccount}
                      style={{
                        justifySelf: 'start',
                        padding: '13px 22px',
                        border: '1px solid #a33b32',
                        borderRadius: 999,
                        background: '#a33b32',
                        color: '#fffefa',
                        fontWeight: 700,
                        cursor: deletingAccount ? 'not-allowed' : 'pointer',
                        opacity: deletingAccount ? 0.7 : 1,
                      }}
                    >
                      {deletingAccount
                        ? 'Deleting account...'
                        : 'Permanently delete account'}
                    </button>
                  </div>
                </section>
              </div>
            )}

            {accountView === 'bookings' && (
              <div
                style={{
                  padding: 28,
                  border: '1px solid #e7e4d9',
                  borderRadius: 18,
                  background: '#fffefa',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 16,
                    flexWrap: 'wrap',
                    marginBottom: 22,
                  }}
                >
                  <div>
                    <h2 style={{ margin: '0 0 6px', color: '#193b2e' }}>
                      Your trip requests
                    </h2>
                    <p style={{ margin: 0, color: '#778078' }}>
                      Booking requests associated with your account.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      setAccountView('home')
                      setSelectedDestination(null)
                      document
                        .getElementById('destinations')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    Explore destinations →
                  </button>
                </div>

                {bookingsLoading && (
                  <p role="status">Loading your bookings...</p>
                )}

                {bookingsError && (
                  <p role="alert" style={{ color: '#a33b32' }}>
                    {bookingsError}
                  </p>
                )}

                {!bookingsLoading &&
                  !bookingsError &&
                  bookings.length === 0 && (
                    <div style={{ padding: '35px 12px', textAlign: 'center' }}>
                      <div
                        aria-hidden="true"
                        style={{ marginBottom: 12, fontSize: 42 }}
                      >
                        ✈
                      </div>
                      <h3 style={{ margin: '0 0 8px', color: '#193b2e' }}>
                        No bookings yet
                      </h3>
                      <p style={{ color: '#778078' }}>
                        When you submit a trip request, it will appear here.
                      </p>
                    </div>
                  )}

                {cancellationError && (
                  <p role="alert" style={{ color: '#a33b32' }}>
                    {cancellationError}
                  </p>
                )}

                <div style={{ display: 'grid', gap: 16 }}>
                  {bookings.map((booking) => (
                    <article
                      key={booking._id}
                      style={{
                        padding: 20,
                        border: '1px solid #e7e4d9',
                        borderRadius: 14,
                        background: '#fff',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: 12,
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <h3 style={{ margin: '0 0 5px', color: '#193b2e' }}>
                            {booking.destinationName}
                          </h3>
                          <p style={{ margin: 0, color: '#778078' }}>
                            {booking.landmark}
                            {booking.destinationRegion
                              ? ` · ${booking.destinationRegion}`
                              : ''}
                          </p>
                        </div>

                        <span
                          style={{
                            padding: '6px 11px',
                            borderRadius: 999,
                            background:
                              booking.status === 'confirmed'
                                ? '#e7f3e9'
                                : booking.status === 'cancelled'
                                  ? '#fbe9e7'
                                  : '#f5f0df',
                            color:
                              booking.status === 'confirmed'
                                ? '#28633b'
                                : booking.status === 'cancelled'
                                  ? '#a33b32'
                                  : '#80651d',
                            fontSize: 12,
                            fontWeight: 700,
                            textTransform: 'capitalize',
                          }}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns:
                            'repeat(auto-fit, minmax(150px, 1fr))',
                          gap: 14,
                          marginTop: 18,
                        }}
                      >
                        <div>
                          <span style={{ display: 'block', color: '#778078', fontSize: 12 }}>
                            Departure
                          </span>
                          <strong>
                            {new Date(
                              `${booking.departureDate.slice(0, 10)}T00:00:00`,
                            ).toLocaleDateString()}
                          </strong>
                        </div>

                        <div>
                          <span style={{ display: 'block', color: '#778078', fontSize: 12 }}>
                            Return
                          </span>
                          <strong>
                            {new Date(
                              `${booking.returnDate.slice(0, 10)}T00:00:00`,
                            ).toLocaleDateString()}
                          </strong>
                        </div>

                        <div>
                          <span style={{ display: 'block', color: '#778078', fontSize: 12 }}>
                            Travelers
                          </span>
                          <strong>{booking.travelers}</strong>
                        </div>

                        <div>
                          <span style={{ display: 'block', color: '#778078', fontSize: 12 }}>
                            Trip style
                          </span>
                          <strong>{booking.tripStyle}</strong>
                        </div>

                        <div>
                          <span style={{ display: 'block', color: '#778078', fontSize: 12 }}>
                            Price from
                          </span>
                          <strong>
                            ${Number(booking.priceFrom).toLocaleString()}
                          </strong>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 12,
                          flexWrap: 'wrap',
                          marginTop: 18,
                          paddingTop: 16,
                          borderTop: '1px solid #e7e4d9',
                        }}
                      >
                        <div>
                          <span style={{ display: 'block', color: '#778078', fontSize: 12 }}>
                            Requested by
                          </span>
                          <strong>{booking.customerName}</strong>
                          <span style={{ display: 'block', color: '#778078', fontSize: 13 }}>
                            {booking.customerEmail}
                          </span>
                        </div>

                        {booking.status === 'pending' && (
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => handleCancelBooking(booking._id)}
                            disabled={cancellingBookingId === booking._id}
                            style={{ color: '#a33b32' }}
                          >
                            {cancellingBookingId === booking._id
                              ? 'Cancelling...'
                              : 'Cancel request'}
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </section>
        </main>
      ) : selectedDestination ? (
        <main className="destination-detail-page">
          <section className="destination-detail">
            <button
              type="button"
              className="back-link"
              onClick={() => {
                setSelectedDestination(null)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              ← Back to destinations
            </button>

            <div className="destination-detail-grid">
              <div className="destination-gallery">
                <div className="destination-main-photo">
                  <img
                    src={gallery[activePhoto] || `/images/destinations/${selectedDestination.image}`}
                    alt={selectedDestination.name}
                  />
                </div>

                <div className="destination-thumbnails">
                  {gallery.map((photo, index) => (
                    <button
                      type="button"
                      key={photo}
                      className={activePhoto === index ? 'active' : ''}
                      onClick={() => setActivePhoto(index)}
                      aria-label={`View destination photo ${index + 1}`}
                    >
                      <img src={photo} alt="" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="destination-detail-copy">
                <p className="eyebrow">{selectedDestination.region}</p>
                <h1>{selectedDestination.name}</h1>
                <p className="destination-landmark">
                  {selectedDestination.landmark}
                </p>
                <p>{selectedDestination.description}</p>

                <div className="destination-highlights">
                  <h2>Trip highlights</h2>
                  <ul>
                    {selectedDestination.highlights?.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </div>

                <div className="destination-price">
                  <span>Trips from</span>
                  <strong>
                    ${Number(selectedDestination.priceFrom).toLocaleString()}
                  </strong>
                  <small>per person</small>
                </div>
              </div>
            </div>

            <section className="booking-section">
              <div className="booking-heading">
                <p className="eyebrow">Start planning</p>
                <h2>Request your trip</h2>
                <p>
                  Tell us a little about your plans and our team will help you
                  take the next step.
                </p>
              </div>

              <form className="booking-form" onSubmit={handleBooking}>
                <label>
                  Full name
                  <input
                    type="text"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </label>

                <label>
                  Email address
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(event) => setCustomerEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </label>

                <label>
                  Departure date
                  <input
                    type="date"
                    value={departureDate}
                    onChange={(event) => setDepartureDate(event.target.value)}
                    required
                  />
                </label>

                <label>
                  Return date
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(event) => setReturnDate(event.target.value)}
                    min={departureDate || undefined}
                    required
                  />
                </label>

                <label>
                  Number of travelers
                  <select
                    value={travelers}
                    onChange={(event) => setTravelers(event.target.value)}
                  >
                    <option value="1">1 traveler</option>
                    <option value="2">2 travelers</option>
                    <option value="3">3 travelers</option>
                    <option value="4">4 travelers</option>
                    <option value="5">5 travelers</option>
                    <option value="6">6 travelers</option>
                    <option value="7">7 travelers</option>
                    <option value="8">8 travelers</option>
                    <option value="9+">9+ travelers</option>
                  </select>
                </label>

                <label>
                  Trip style
                  <select
                    value={tripStyle}
                    onChange={(event) => setTripStyle(event.target.value)}
                  >
                    <option value="Guided tour">Guided tour</option>
                    <option value="Independent travel">Independent travel</option>
                    <option value="Adventure">Adventure</option>
                    <option value="Cultural experience">Cultural experience</option>
                    <option value="Luxury">Luxury</option>
                    <option value="Family trip">Family trip</option>
                  </select>
                </label>

                {bookingMessage && (
                  <p
                    className={inquirySent ? 'booking-success' : 'booking-error'}
                    role={inquirySent ? 'status' : 'alert'}
                  >
                    {bookingMessage}
                  </p>
                )}

                <button
                  type="submit"
                  className="primary-button"
                  disabled={bookingSubmitting || inquirySent}
                >
                  {bookingSubmitting
                    ? 'Submitting...'
                    : inquirySent
                      ? 'Request submitted'
                      : 'Submit booking request'}
                </button>

                {!user && (
                  <p className="booking-login-note">
                    You will be asked to log in before submitting your request.
                  </p>
                )}
              </form>
            </section>
          </section>
        </main>
      ) : (
        <main id="home">
          <section className="hero-section">
            <div className="hero-content">
              <p className="eyebrow">Discover somewhere wonderful</p>
              <h1>
                The world is
                <br />
                waiting for you.
              </h1>
              <p className="hero-description">
                Thoughtful trips, unforgettable places, and experiences that
                stay with you long after you return.
              </p>

              <div className="hero-actions">
                <a href="#destinations" className="primary-button">
                  Explore destinations <span aria-hidden="true">→</span>
                </a>
                <a href="#story" className="secondary-button">
                  Our story
                </a>
              </div>
            </div>

            <div className="hero-image">
              <img src={heroImage} alt="Beautiful travel destination" />
            </div>
          </section>

          <section className="intro-strip">
            <div>
              <span className="intro-number">01</span>
              <h3>Travel thoughtfully</h3>
              <p>Experiences designed around what matters to you.</p>
            </div>
            <div>
              <span className="intro-number">02</span>
              <h3>Discover more</h3>
              <p>Find meaningful places beyond the usual routes.</p>
            </div>
            <div>
              <span className="intro-number">03</span>
              <h3>Feel at home</h3>
              <p>Support from a team that cares about your journey.</p>
            </div>
          </section>

          <section className="destinations-section" id="destinations">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Find your next adventure</p>
                <h2>Explore destinations</h2>
                <p>
                  From iconic landmarks to quieter corners of the world,
                  discover a place that feels like yours.
                </p>
              </div>
            </div>

            <form className="destination-search" onSubmit={handleSearch}>
              <label className="search-input-wrap">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Search destinations, landmarks, or experiences..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>

              <label className="sort-select">
                <span>Sort by</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                >
                  <option value="Popular">Popular</option>
                  <option value="Most trips">Most trips</option>
                  <option value="A-Z">A-Z</option>
                </select>
              </label>

              <button type="submit" className="primary-button">
                Search
              </button>
            </form>

            <div className="category-list">
              {categories.map((category, index) => (
                <button
                  type="button"
                  key={category}
                  className={
                    activeCategory === category ? 'category active' : 'category'
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  <span aria-hidden="true">{regionIcons[index]}</span>
                  {category}
                </button>
              ))}
            </div>

            {destinationsError && (
              <p className="error-message" role="alert">
                {destinationsError}
              </p>
            )}

            {!destinationsError && destinations.length === 0 && (
              <p className="loading-message" role="status">
                Loading destinations...
              </p>
            )}

            {destinations.length > 0 && filteredDestinations.length === 0 && (
              <div className="empty-results">
                <h3>No destinations found</h3>
                <p>Try a different search or choose another region.</p>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setSearch('')
                    setActiveCategory('All destinations')
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}

            <div className="destination-grid">
              {filteredDestinations.map((destination) => (
                <article
                  className="destination-card"
                  key={destination.name}
                  onClick={() => openDestination(destination)}
                >
                  <button
                    type="button"
                    className="destination-card-image"
                    onClick={() => openDestination(destination)}
                    aria-label={`Explore ${destination.name}`}
                  >
                    <img
                      src={`/images/destinations/${destination.image}`}
                      alt={destination.name}
                      loading="lazy"
                    />
                    <span className="destination-region">
                      {destination.region}
                    </span>
                  </button>

                  <div className="destination-card-content">
                    <p className="destination-landmark">
                      {destination.landmark}
                    </p>
                    <h3>{destination.name}</h3>
                    <p className="destination-card-description">
                      {destination.description}
                    </p>

                    <div className="destination-card-footer">
                      <span>
                        From{' '}
                        <strong>
                          ${Number(destination.priceFrom).toLocaleString()}
                        </strong>
                      </span>
                      <span>{destination.trips} trips</span>
                    </div>

                    <button
                      type="button"
                      className="text-button"
                      onClick={() => openDestination(destination)}
                    >
                      Explore destination →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="story-section" id="story">
            <div className="story-image">
              <img
                src={heroImage}
                alt="A peaceful travel landscape"
                loading="lazy"
              />
            </div>

            <div className="story-content">
              <p className="eyebrow">A little about us</p>
              <h2>Travel should feel like a discovery.</h2>
              <p>
                At Wanderly, we believe the best journeys are not just about
                where you go. They are about the people you meet, the stories
                you bring home, and the moments that change how you see the
                world.
              </p>
              <p>
                Our team helps make travel feel personal, considered, and
                wonderfully uncomplicated.
              </p>
              <a href="#contact" className="text-button">
                Meet the Wanderly team →
              </a>
            </div>
          </section>

          <section className="experts-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">People who make it possible</p>
                <h2>Meet your travel experts</h2>
                <p>
                  A thoughtful team ready to help turn your ideas into a
                  memorable journey.
                </p>
              </div>
            </div>

            <div className="experts-grid">
              {experts.map((expert) => (
                <article className="expert-card" key={expert.initials}>
                  <div className="expert-avatar">{expert.initials}</div>
                  <h3>{expert.name}</h3>
                  <p className="expert-role">{expert.role}</p>
                  <p>{expert.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="travel-tips-section" id="travel-tips">
            <div className="section-heading">
              <div>
                <p className="eyebrow">A few helpful ideas</p>
                <h2>Travel tips for the journey</h2>
                <p>
                  A little preparation can make every part of your trip more
                  enjoyable.
                </p>
              </div>
            </div>

            <div className="tips-grid">
              <article className="tip-card">
                <span className="tip-number">01</span>
                <h3>Leave room for discovery</h3>
                <p>
                  Plan the important details, but leave space for unexpected
                  places and experiences.
                </p>
              </article>

              <article className="tip-card">
                <span className="tip-number">02</span>
                <h3>Learn a few local phrases</h3>
                <p>
                  A simple greeting or thank you can make connecting with
                  people more meaningful.
                </p>
              </article>

              <article className="tip-card">
                <span className="tip-number">03</span>
                <h3>Pack with intention</h3>
                <p>
                  Choose versatile essentials and check the weather before you
                  leave.
                </p>
              </article>
            </div>
          </section>

          <section className="contact-section" id="contact">
            <div className="contact-content">
              <p className="eyebrow">Your next chapter starts here</p>
              <h2>Let's plan something wonderful.</h2>
              <p>
                Whether you have a destination in mind or simply want a little
                inspiration, we would love to hear from you.
              </p>
              <a href="mailto:hello@wanderly.com" className="primary-button">
                Get in touch <span aria-hidden="true">→</span>
              </a>
            </div>
          </section>
        </main>
      )}

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="logo" href="#home">
              wanderly<span>.</span>
            </a>
            <p>
              Thoughtful travel experiences for curious people and meaningful
              journeys.
            </p>
          </div>

          <div className="footer-links">
            <h3>Explore</h3>
            <a
              href="#destinations"
              onClick={() => {
                setSelectedDestination(null)
                setAccountView('home')
              }}
            >
              Destinations
            </a>
            <a
              href="#story"
              onClick={() => {
                setSelectedDestination(null)
                setAccountView('home')
              }}
            >
              Our story
            </a>
            <a
              href="#travel-tips"
              onClick={() => {
                setSelectedDestination(null)
                setAccountView('home')
              }}
            >
              Travel tips
            </a>
          </div>

          <div className="footer-links">
            <h3>Account</h3>
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => openAccountView('profile')}
                >
                  My profile
                </button>
                <button
                  type="button"
                  onClick={() => openAccountView('bookings')}
                >
                  My bookings
                </button>
                <button type="button" onClick={handleLogout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => openAuth('login')}>
                  Log in
                </button>
                <button type="button" onClick={() => openAuth('register')}>
                  Create account
                </button>
              </>
            )}
            {logoutError && (
              <p className="error-message" role="alert">
                {logoutError}
              </p>
            )}
          </div>

          <div className="footer-links">
            <h3>Contact</h3>
            <a href="mailto:hello@wanderly.com">hello@wanderly.com</a>
            <a href="#contact">Get in touch</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Wanderly. All rights reserved.</p>
          <a
            href="#story"
            onClick={() => {
              setSelectedDestination(null)
              setAccountView('home')
            }}
          >
            Our story
          </a>
          <a
            href="#travel-tips"
            onClick={() => {
              setSelectedDestination(null)
              setAccountView('home')
            }}
          >
            Travel tips
          </a>
        </div>
      </footer>
    </>
  )
}

export default App