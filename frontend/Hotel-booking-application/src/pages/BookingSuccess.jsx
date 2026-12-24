import { Container } from "react-bootstrap"
import { Link, Navigate, useLocation } from "react-router-dom"
import { FaCheck } from "react-icons/fa"
import { formatDate, formatPrice } from "../utils/format"

const BookingSuccess = () => {
	const booking = useLocation().state?.booking
	if (!booking) return <Navigate to="/profile" replace />

	return (
		<Container className="section" style={{ maxWidth: 640 }}>
			<div className="lh-card lh-card-body text-center fade-up">
				<div className="success-check"><FaCheck /></div>
				<h2 className="mb-2">You&apos;re booked!</h2>
				<p className="text-muted-lh mb-4">
					We look forward to welcoming you, {booking.guestName}. Keep your confirmation code handy.
				</p>
				<div className="rounded-3 p-3 mb-4" style={{ background: "var(--lh-cream)" }}>
					<div className="eyebrow mb-1">Confirmation code</div>
					<div className="display-font fs-2" style={{ letterSpacing: ".12em", color: "var(--lh-navy)" }}>
						{booking.bookingConfirmationCode}
					</div>
				</div>
				<div className="text-start mx-auto" style={{ maxWidth: 420 }}>
					<div className="summary-row"><span>Room</span><strong>{booking.room.roomType}</strong></div>
					<div className="summary-row"><span>Check-in</span><strong>{formatDate(booking.checkInDate, "EEE, d MMM yyyy")}</strong></div>
					<div className="summary-row"><span>Check-out</span><strong>{formatDate(booking.checkOutDate, "EEE, d MMM yyyy")}</strong></div>
					<div className="summary-row"><span>Guests</span><strong>{booking.totalNumOfGuests}</strong></div>
					<div className="summary-row summary-total"><span>Total ({booking.nights} night{booking.nights === 1 ? "" : "s"})</span><strong>{formatPrice(booking.totalPrice)}</strong></div>
				</div>
				<div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
					<Link to="/profile" className="btn btn-navy">View my bookings</Link>
					<Link to="/rooms" className="btn btn-ghost">Book another room</Link>
				</div>
			</div>
		</Container>
	)
}

export default BookingSuccess
