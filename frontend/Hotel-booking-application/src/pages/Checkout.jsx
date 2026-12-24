import { useEffect, useState } from "react"
import { Col, Container, Form, Row, Spinner } from "react-bootstrap"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { FaArrowLeft, FaCar, FaCocktail, FaParking, FaTshirt, FaTv, FaUtensils, FaWifi } from "react-icons/fa"
import { bookRoom, getRoomById } from "../api"
import { useAuth } from "../auth/useAuth"
import { ErrorMessage, Loader, RoomImage } from "../components/ui"
import { addDaysISO, formatDate, formatPrice, nightsBetween, todayISO } from "../utils/format"

const ROOM_SERVICES = [
	[FaWifi, "Wi-Fi"], [FaTv, "Smart TV"], [FaUtensils, "Breakfast"], [FaCocktail, "Mini-bar"],
	[FaCar, "Car service"], [FaParking, "Parking"], [FaTshirt, "Laundry"]
]

const Checkout = () => {
	const { roomId } = useParams()
	const [params] = useSearchParams()
	const navigate = useNavigate()
	const { user } = useAuth()

	const [room, setRoom] = useState(null)
	const [loadError, setLoadError] = useState("")
	const [submitting, setSubmitting] = useState(false)
	const [error, setError] = useState("")
	const [fieldErrors, setFieldErrors] = useState({})
	const [form, setForm] = useState({
		guestFullName: "",
		checkInDate: params.get("checkInDate") || "",
		checkOutDate: params.get("checkOutDate") || "",
		numOfAdults: 1,
		numOfChildren: 0
	})

	useEffect(() => {
		getRoomById(roomId).then(setRoom).catch((e) => setLoadError(e.message))
	}, [roomId])

	const nights = nightsBetween(form.checkInDate, form.checkOutDate)
	const total = room ? nights * Number(room.roomPrice) : 0

	const update = (e) => {
		const { name, value } = e.target
		setForm((f) => {
			const next = { ...f, [name]: value }
			if (name === "checkInDate" && value && (!f.checkOutDate || f.checkOutDate <= value)) {
				next.checkOutDate = addDaysISO(value, 1)
			}
			return next
		})
		setFieldErrors((fe) => ({ ...fe, [name]: undefined }))
		setError("")
	}

	const validate = () => {
		const fe = {}
		if (!form.guestFullName.trim()) fe.guestFullName = "Enter the name the booking should be under."
		if (!form.checkInDate) fe.checkInDate = "Choose a check-in date."
		if (!form.checkOutDate) fe.checkOutDate = "Choose a check-out date."
		else if (nights < 1) fe.checkOutDate = "Check-out must be after check-in."
		if (Number(form.numOfAdults) < 1) fe.numOfAdults = "At least one adult is required."
		if (Number(form.numOfChildren) < 0) fe.numOfChildren = "Cannot be negative."
		setFieldErrors(fe)
		return Object.keys(fe).length === 0
	}

	const submit = async (e) => {
		e.preventDefault()
		if (!validate()) return
		setSubmitting(true)
		try {
			const booking = await bookRoom(roomId, {
				...form,
				numOfAdults: Number(form.numOfAdults),
				numOfChildren: Number(form.numOfChildren)
			})
			navigate("/booking-success", { replace: true, state: { booking } })
		} catch (err) {
			setError(err.message)
			if (err.fieldErrors) setFieldErrors(err.fieldErrors)
		} finally {
			setSubmitting(false)
		}
	}

	if (loadError) {
		return (
			<Container className="section-tight">
				<ErrorMessage>{loadError}</ErrorMessage>
				<Link to="/rooms" className="btn btn-ghost">Back to rooms</Link>
			</Container>
		)
	}
	if (!room) return <Loader label="Loading room..." />

	return (
		<Container className="section-tight">
			<Link to="/rooms" className="text-decoration-none d-inline-flex align-items-center gap-2 mb-4 small fw-semibold">
				<FaArrowLeft /> All rooms
			</Link>
			<Row className="g-4">
				<Col lg={7}>
					<div className="lh-card overflow-hidden mb-4">
						<RoomImage photo={room.photo} alt={`${room.roomType} room`} className="room-img w-100" />
						<div className="lh-card-body">
							<div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
								<div>
									<div className="eyebrow mb-1">Your room</div>
									<h2 className="mb-0">{room.roomType}</h2>
								</div>
								<div className="room-price fs-4">{formatPrice(room.roomPrice)}<small> / night</small></div>
							</div>
							<hr className="my-4" />
							<h6 className="mb-3">Included with this room</h6>
							<Row className="g-2">
								{ROOM_SERVICES.map(([Icon, label]) => (
									<Col xs={6} md={4} key={label} className="d-flex align-items-center gap-2 text-muted-lh">
										<Icon className="text-gold" /> {label}
									</Col>
								))}
							</Row>
						</div>
					</div>
				</Col>

				<Col lg={5}>
					<div className="lh-card lh-card-body sticky-panel">
						<h4 className="mb-1">Reserve your stay</h4>
						<p className="text-muted-lh small mb-4">Booking as <strong>{user.email}</strong></p>
						<ErrorMessage>{error}</ErrorMessage>
						<Form onSubmit={submit} noValidate>
							<Form.Group className="mb-3">
								<Form.Label htmlFor="guestFullName">Full name</Form.Label>
								<Form.Control id="guestFullName" name="guestFullName" value={form.guestFullName} onChange={update} placeholder="Name on the booking" isInvalid={!!fieldErrors.guestFullName} />
								<Form.Control.Feedback type="invalid">{fieldErrors.guestFullName}</Form.Control.Feedback>
							</Form.Group>
							<Row className="g-3 mb-3">
								<Col sm={6}>
									<Form.Label htmlFor="checkInDate">Check-in</Form.Label>
									<Form.Control id="checkInDate" type="date" name="checkInDate" min={todayISO()} value={form.checkInDate} onChange={update} isInvalid={!!fieldErrors.checkInDate} />
									<Form.Control.Feedback type="invalid">{fieldErrors.checkInDate}</Form.Control.Feedback>
								</Col>
								<Col sm={6}>
									<Form.Label htmlFor="checkOutDate">Check-out</Form.Label>
									<Form.Control id="checkOutDate" type="date" name="checkOutDate" min={form.checkInDate ? addDaysISO(form.checkInDate, 1) : todayISO()} value={form.checkOutDate} onChange={update} isInvalid={!!(fieldErrors.checkOutDate || fieldErrors.dateRangeValid)} />
									<Form.Control.Feedback type="invalid">{fieldErrors.checkOutDate || fieldErrors.dateRangeValid}</Form.Control.Feedback>
								</Col>
								<Col sm={6}>
									<Form.Label htmlFor="numOfAdults">Adults</Form.Label>
									<Form.Control id="numOfAdults" type="number" min={1} max={10} name="numOfAdults" value={form.numOfAdults} onChange={update} isInvalid={!!fieldErrors.numOfAdults} />
									<Form.Control.Feedback type="invalid">{fieldErrors.numOfAdults}</Form.Control.Feedback>
								</Col>
								<Col sm={6}>
									<Form.Label htmlFor="numOfChildren">Children</Form.Label>
									<Form.Control id="numOfChildren" type="number" min={0} max={10} name="numOfChildren" value={form.numOfChildren} onChange={update} isInvalid={!!fieldErrors.numOfChildren} />
									<Form.Control.Feedback type="invalid">{fieldErrors.numOfChildren}</Form.Control.Feedback>
								</Col>
							</Row>

							<div className="rounded-3 p-3 mb-4" style={{ background: "var(--lh-cream)" }}>
								<div className="summary-row"><span>Dates</span><strong>{nights > 0 ? `${formatDate(form.checkInDate, "d MMM")} to ${formatDate(form.checkOutDate, "d MMM")}` : "Not chosen"}</strong></div>
								<div className="summary-row"><span>{formatPrice(room.roomPrice)} × {nights} night{nights === 1 ? "" : "s"}</span><strong>{formatPrice(total)}</strong></div>
								<div className="summary-row"><span>Guests</span><strong>{Number(form.numOfAdults) + Number(form.numOfChildren || 0)}</strong></div>
								<div className="summary-row summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
							</div>

							<button type="submit" className="btn btn-gold w-100" disabled={submitting}>
								{submitting ? <><Spinner size="sm" className="me-2" /> Confirming...</> : "Confirm booking"}
							</button>
							<p className="text-muted-lh small text-center mt-3 mb-0">Pay at the hotel. Free cancellation before check-in.</p>
						</Form>
					</div>
				</Col>
			</Row>
		</Container>
	)
}

export default Checkout
