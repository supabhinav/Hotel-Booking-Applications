import { useEffect, useState } from "react"
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom"
import { Toast } from "react-bootstrap"
import { AuthProvider } from "./auth/AuthProvider"
import RequireAuth from "./auth/RequireAuth"
import NavBar from "./components/layout/NavBar"
import Footer from "./components/layout/Footer"
import Home from "./pages/Home"
import Rooms from "./pages/Rooms"
import Checkout from "./pages/Checkout"
import BookingSuccess from "./pages/BookingSuccess"
import FindBooking from "./pages/FindBooking"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Profile from "./pages/Profile"
import NotFound from "./pages/NotFound"
import AdminLayout from "./pages/admin/AdminLayout"
import Dashboard from "./pages/admin/Dashboard"
import AdminRooms from "./pages/admin/AdminRooms"
import AdminBookings from "./pages/admin/AdminBookings"

/** Scrolls to the top on navigation and shows one-off messages passed in navigation state. */
const RouteEffects = () => {
	const location = useLocation()
	const navigate = useNavigate()
	const [toast, setToast] = useState("")

	useEffect(() => {
		window.scrollTo({ top: 0, left: 0, behavior: "instant" })
	}, [location.pathname])

	useEffect(() => {
		if (location.state?.toast) {
			setToast(location.state.toast)
			navigate(location.pathname + location.search, { replace: true, state: null })
		}
	}, [location, navigate])

	return (
		<div className="toast-container-lh">
			<Toast show={!!toast} onClose={() => setToast("")} delay={3500} autohide>
				<Toast.Body>{toast}</Toast.Body>
			</Toast>
		</div>
	)
}

const App = () => (
	<AuthProvider>
		<BrowserRouter>
			<div className="app-shell">
				<NavBar />
				<RouteEffects />
				<main className="app-main">
					<Routes>
						<Route path="/" element={<Home />} />
						<Route path="/rooms" element={<Rooms />} />
						<Route path="/browse-all-rooms" element={<Navigate to="/rooms" replace />} />
						<Route path="/login" element={<Login />} />
						<Route path="/register" element={<Register />} />

						<Route path="/book-room/:roomId" element={<RequireAuth><Checkout /></RequireAuth>} />
						<Route path="/booking-success" element={<RequireAuth><BookingSuccess /></RequireAuth>} />
						<Route path="/find-booking" element={<RequireAuth><FindBooking /></RequireAuth>} />
						<Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />

						<Route path="/admin" element={<RequireAuth admin><AdminLayout /></RequireAuth>}>
							<Route index element={<Dashboard />} />
							<Route path="rooms" element={<AdminRooms />} />
							<Route path="bookings" element={<AdminBookings />} />
						</Route>

						<Route path="*" element={<NotFound />} />
					</Routes>
				</main>
				<Footer />
			</div>
		</BrowserRouter>
	</AuthProvider>
)

export default App
