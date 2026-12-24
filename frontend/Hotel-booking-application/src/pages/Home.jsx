import { useEffect, useState } from "react"
import { Col, Container, Row } from "react-bootstrap"
import { Link, useNavigate } from "react-router-dom"
import { FaCar, FaClock, FaCocktail, FaSnowflake, FaTshirt, FaUtensils, FaWifi } from "react-icons/fa"
import { getAllRooms } from "../api"
import RoomSearch from "../components/room/RoomSearch"
import RoomCard from "../components/room/RoomCard"
import { EmptyState, ErrorMessage, RoomCardSkeleton, SectionTitle } from "../components/ui"

const AMENITIES = [
	{ icon: <FaWifi />, title: "High-speed Wi-Fi", text: "Fast, free internet in every room and common area." },
	{ icon: <FaUtensils />, title: "Breakfast included", text: "A fresh buffet each morning, from pastries to hot dishes." },
	{ icon: <FaClock />, title: "24-hour front desk", text: "Our team is here day and night, whenever you need us." },
	{ icon: <FaCocktail />, title: "In-room mini-bar", text: "Chilled drinks and snacks, ready when you arrive." },
	{ icon: <FaCar />, title: "On-site parking", text: "Secure parking for guests, steps from the entrance." },
	{ icon: <FaTshirt />, title: "Laundry service", text: "Same-day laundry and pressing for longer stays." },
	{ icon: <FaSnowflake />, title: "Climate control", text: "Individually controlled air conditioning and heating." }
]

const Home = () => {
	const navigate = useNavigate()
	const [rooms, setRooms] = useState(null)
	const [error, setError] = useState("")

	const load = () => {
		setError("")
		getAllRooms()
			.then(setRooms)
			.catch((e) => {
				setError(e.message)
				setRooms([])
			})
	}
	useEffect(load, [])

	const handleSearch = (q) => navigate(`/rooms?${new URLSearchParams(q).toString()}`)
	const featured = rooms ? [...rooms].sort((a, b) => b.roomPrice - a.roomPrice).slice(0, 3) : null

	return (
		<>
			<section className="hero">
				<Container className="py-5">
					<div className="fade-up" style={{ maxWidth: 720 }}>
						<div className="eyebrow text-gold mb-3">Boutique hotel & suites</div>
						<h1 className="mb-3">A calm place to rest, right where you need to be.</h1>
						<p className="lead mb-5">
							Elegant rooms, a generous breakfast and a team that remembers your name. Book directly for the best rate.
						</p>
					</div>
					<div className="fade-up" style={{ animationDelay: ".1s" }}>
						<RoomSearch onSearch={handleSearch} />
					</div>
				</Container>
			</section>

			<section className="section">
				<Container>
					<div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
						<SectionTitle
							className="mb-0"
							eyebrow="Rooms & suites"
							title="Featured stays"
							subtitle="A few of our guests' favourite rooms."
						/>
						<Link to="/rooms" className="btn btn-ghost">View all rooms</Link>
					</div>
					<ErrorMessage onRetry={load}>{error}</ErrorMessage>
					<Row className="g-4">
						{featured === null
							? [0, 1, 2].map((i) => (
									<Col md={6} lg={4} key={i}><RoomCardSkeleton /></Col>
							))
							: featured.map((room) => (
									<Col md={6} lg={4} key={room.id}><RoomCard room={room} /></Col>
							))}
					</Row>
					{featured?.length === 0 && !error && (
						<EmptyState title="No rooms yet">Rooms will appear here once they are added.</EmptyState>
					)}
				</Container>
			</section>

			<section className="feature-band">
				<Container>
					<Row className="align-items-center gy-4">
						<Col lg={6}>
							<div className="eyebrow text-gold mb-2">Why guests return</div>
							<h2 className="mb-3">Hospitality that feels personal</h2>
							<p className="mb-0" style={{ color: "rgba(255,255,255,.8)", maxWidth: 520 }}>
								From the moment you book to the moment you leave, every detail is handled for you, so all you
								have to do is relax.
							</p>
						</Col>
						<Col lg={6}>
							<Row className="text-center gy-4">
								<Col xs={4}><div className="stat-number">24/7</div><div className="small mt-2">Front desk</div></Col>
								<Col xs={4}><div className="stat-number">2 pm</div><div className="small mt-2">Check-in from</div></Col>
								<Col xs={4}><div className="stat-number">0</div><div className="small mt-2">Booking fees</div></Col>
							</Row>
						</Col>
					</Row>
				</Container>
			</section>

			<section className="section">
				<Container>
					<SectionTitle center eyebrow="Included with every stay" title="Services & amenities" />
					<Row className="g-4 mt-1">
						{AMENITIES.slice(0, 6).map((a) => (
							<Col md={6} lg={4} key={a.title}>
								<div className="lh-card amenity">
									<div className="amenity-icon">{a.icon}</div>
									<div>
										<h6>{a.title}</h6>
										<p>{a.text}</p>
									</div>
								</div>
							</Col>
						))}
					</Row>
				</Container>
			</section>

			<section className="section-tight pb-5">
				<Container>
					<div className="lh-card lh-card-body d-flex flex-wrap align-items-center justify-content-between gap-3" style={{ background: "var(--lh-navy)" }}>
						<div>
							<h3 className="text-white mb-1">Already booked?</h3>
							<p className="mb-0" style={{ color: "rgba(255,255,255,.75)" }}>Look up your reservation with your confirmation code.</p>
						</div>
						<Link to="/find-booking" className="btn btn-gold">Find my booking</Link>
					</div>
				</Container>
			</section>
		</>
	)
}

export default Home
