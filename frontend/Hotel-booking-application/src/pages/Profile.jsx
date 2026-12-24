import { useEffect, useMemo, useState } from "react"
import { Col, Container, Nav, Row, Table } from "react-bootstrap"
import { Link, useNavigate } from "react-router-dom"
import { FaCalendarAlt, FaUserCircle } from "react-icons/fa"
import { cancelBooking, deleteUser, getBookingsByUser, getUser } from "../api"
import { useAuth } from "../auth/useAuth"
import { EmptyState, ErrorMessage, Loader, StatusBadge } from "../components/ui"
import { formatDate, formatPrice, stayStatus } from "../utils/format"

const Profile = () => {
	const { user, logout } = useAuth()
	const navigate = useNavigate()
	const [account, setAccount] = useState(null)
	const [bookings, setBookings] = useState(null)
	const [tab, setTab] = useState("upcoming")
	const [error, setError] = useState("")
	const [notice, setNotice] = useState("")

	const load = () => {
		setError("")
		Promise.all([getUser(user.email), getBookingsByUser(user.email)])
			.then(([u, b]) => {
				setAccount(u)
				setBookings(b)
			})
			.catch((e) => {
				setError(e.message)
				setBookings([])
			})
	}
	useEffect(load, [user.email])

	const grouped = useMemo(() => {
		const g = { upcoming: [], past: [] }
		;(bookings || []).forEach((b) => (stayStatus(b) === "completed" ? g.past : g.upcoming).push(b))
		g.upcoming.sort((a, b) => a.checkInDate.localeCompare(b.checkInDate))
		return g
	}, [bookings])

	const cancel = async (booking) => {
		if (!window.confirm(`Cancel your ${booking.room.roomType} booking on ${formatDate(booking.checkInDate)}?`)) return
		try {
			await cancelBooking(booking.id)
			setBookings((list) => list.filter((b) => b.id !== booking.id))
			setNotice("Booking cancelled.")
		} catch (e) {
			setError(e.message)
		}
	}

	const closeAccount = async () => {
		if (!window.confirm("Close your account? This permanently deletes it and cannot be undone.")) return
		try {
			await deleteUser(user.email)
			logout()
			navigate("/", { replace: true })
		} catch (e) {
			setError(e.message)
		}
	}

	if (bookings === null) return <Loader label="Loading your account..." />
	const list = grouped[tab]

	return (
		<Container className="section-tight">
			<Row className="g-4">
				<Col lg={4} xl={3}>
					<div className="lh-card lh-card-body text-center">
						<FaUserCircle size={64} className="text-gold mb-3" />
						<h4 className="mb-0">{account ? `${account.firstName} ${account.lastName}` : user.email}</h4>
						<p className="text-muted-lh mb-3">{user.email}</p>
						<div className="d-flex justify-content-center gap-4 mb-4">
							<div><div className="stat-number" style={{ fontSize: "1.8rem" }}>{grouped.upcoming.length}</div><div className="small text-muted-lh">Upcoming</div></div>
							<div><div className="stat-number" style={{ fontSize: "1.8rem" }}>{grouped.past.length}</div><div className="small text-muted-lh">Past stays</div></div>
						</div>
						<Link to="/rooms" className="btn btn-gold w-100 mb-2">Book a room</Link>
						<button className="btn btn-link text-danger btn-sm" onClick={closeAccount}>Close account</button>
					</div>
				</Col>
				<Col lg={8} xl={9}>
					<div className="lh-card">
						<div className="d-flex justify-content-between align-items-center flex-wrap gap-2 px-4 pt-4">
							<h4 className="mb-0">My bookings</h4>
							<Nav variant="pills" activeKey={tab} onSelect={setTab} className="gap-1">
								<Nav.Item><Nav.Link eventKey="upcoming" className="btn-sm">Upcoming</Nav.Link></Nav.Item>
								<Nav.Item><Nav.Link eventKey="past" className="btn-sm">Past</Nav.Link></Nav.Item>
							</Nav>
						</div>
						<div className="px-4 pt-3">
							<ErrorMessage onRetry={load}>{error}</ErrorMessage>
							{notice && <div className="alert alert-success rounded-3">{notice}</div>}
						</div>
						{list.length === 0 ? (
							<EmptyState icon={<FaCalendarAlt />} title={tab === "upcoming" ? "No upcoming stays" : "No past stays yet"}
								action={tab === "upcoming" && <Link to="/rooms" className="btn btn-navy">Find a room</Link>}>
								{tab === "upcoming" ? "When you book a room it will show up here." : "Your completed stays will appear here."}
							</EmptyState>
						) : (
							<div className="table-responsive mt-2">
								<Table className="lh-table">
									<thead>
										<tr><th>Stay</th><th>Total</th><th>Code</th><th>Status</th><th /></tr>
									</thead>
									<tbody>
										{list.map((b) => {
											const status = stayStatus(b)
											return (
												<tr key={b.id}>
													<td>
														<div className="fw-semibold">{b.room.roomType}</div>
														<div className="small text-muted-lh text-nowrap">
															{formatDate(b.checkInDate, "d MMM")} – {formatDate(b.checkOutDate, "d MMM yyyy")} · {b.totalNumOfGuests} guest{b.totalNumOfGuests === 1 ? "" : "s"}
														</div>
													</td>
													<td>{formatPrice(b.totalPrice)}</td>
													<td><span className="code-chip">{b.bookingConfirmationCode}</span></td>
													<td><StatusBadge status={status} /></td>
													<td className="text-end">
														{status === "upcoming" && <button className="btn btn-sm btn-danger-soft" onClick={() => cancel(b)}>Cancel</button>}
													</td>
												</tr>
											)
										})}
									</tbody>
								</Table>
							</div>
						)}
					</div>
				</Col>
			</Row>
		</Container>
	)
}

export default Profile
