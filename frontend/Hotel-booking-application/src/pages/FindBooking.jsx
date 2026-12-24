import { useState } from "react"
import { Container, Form, InputGroup, Spinner } from "react-bootstrap"
import { FaSearch } from "react-icons/fa"
import { cancelBooking, getBookingByConfirmationCode } from "../api"
import { ErrorMessage, PageHero, StatusBadge } from "../components/ui"
import { formatDate, formatPrice, stayStatus } from "../utils/format"

const FindBooking = () => {
	const [code, setCode] = useState("")
	const [booking, setBooking] = useState(null)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState("")
	const [notice, setNotice] = useState("")

	const search = async (e) => {
		e.preventDefault()
		if (!code.trim()) return setError("Enter your confirmation code.")
		setLoading(true)
		setError("")
		setNotice("")
		setBooking(null)
		try {
			setBooking(await getBookingByConfirmationCode(code))
		} catch (err) {
			setError(err.message)
		} finally {
			setLoading(false)
		}
	}

	const cancel = async () => {
		if (!window.confirm("Cancel this booking? This cannot be undone.")) return
		try {
			await cancelBooking(booking.id)
			setBooking(null)
			setCode("")
			setNotice("Your booking has been cancelled.")
		} catch (err) {
			setError(err.message)
		}
	}

	const status = booking && stayStatus(booking)

	return (
		<>
			<PageHero eyebrow="Reservations" title="Find my booking" subtitle="Enter the confirmation code from your booking." />
			<Container className="section-tight" style={{ maxWidth: 720 }}>
				<div className="lh-card lh-card-body mb-4" style={{ marginTop: "-5rem", position: "relative", zIndex: 2 }}>
					<Form onSubmit={search}>
						<Form.Label htmlFor="code">Confirmation code</Form.Label>
						<InputGroup>
							<Form.Control id="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. 8K2Q7MZP4D" style={{ letterSpacing: ".08em" }} />
							<button type="submit" className="btn btn-gold ms-2 d-flex align-items-center gap-2" disabled={loading}>
								{loading ? <Spinner size="sm" /> : <FaSearch />} Find
							</button>
						</InputGroup>
					</Form>
				</div>

				<ErrorMessage>{error}</ErrorMessage>
				{notice && <div className="alert alert-success rounded-3">{notice}</div>}

				{booking && (
					<div className="lh-card lh-card-body fade-up">
						<div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
							<div>
								<div className="eyebrow mb-1">Booking {booking.bookingConfirmationCode}</div>
								<h3 className="mb-0">{booking.room.roomType}</h3>
							</div>
							<StatusBadge status={status} />
						</div>
						<div className="summary-row"><span>Guest</span><strong>{booking.guestName}</strong></div>
						<div className="summary-row"><span>Email</span><strong>{booking.guestEmail}</strong></div>
						<div className="summary-row"><span>Check-in</span><strong>{formatDate(booking.checkInDate, "EEE, d MMM yyyy")}</strong></div>
						<div className="summary-row"><span>Check-out</span><strong>{formatDate(booking.checkOutDate, "EEE, d MMM yyyy")}</strong></div>
						<div className="summary-row"><span>Guests</span><strong>{booking.numOfAdults} adult{booking.numOfAdults === 1 ? "" : "s"}, {booking.numOfChildren} {booking.numOfChildren === 1 ? "child" : "children"}</strong></div>
						<div className="summary-row summary-total"><span>Total</span><strong>{formatPrice(booking.totalPrice)}</strong></div>
						{status === "upcoming" && (
							<button className="btn btn-danger-soft mt-3" onClick={cancel}>Cancel booking</button>
						)}
					</div>
				)}
			</Container>
		</>
	)
}

export default FindBooking
