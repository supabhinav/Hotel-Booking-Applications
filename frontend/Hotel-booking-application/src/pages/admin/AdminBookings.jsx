import { useEffect, useMemo, useState } from "react"
import { Col, Form, InputGroup, Row, Table } from "react-bootstrap"
import { FaSearch } from "react-icons/fa"
import { cancelBooking, getAllBookings } from "../../api"
import { EmptyState, ErrorMessage, Loader, StatusBadge } from "../../components/ui"
import { formatDate, formatPrice, stayStatus } from "../../utils/format"

const AdminBookings = () => {
	const [bookings, setBookings] = useState(null)
	const [error, setError] = useState("")
	const [notice, setNotice] = useState("")
	const [filters, setFilters] = useState({ q: "", status: "", from: "", to: "" })

	const load = () => {
		setError("")
		getAllBookings().then(setBookings).catch((e) => setError(e.message))
	}
	useEffect(load, [])

	const set = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })

	const visible = useMemo(() => {
		if (!bookings) return []
		const q = filters.q.trim().toLowerCase()
		return bookings
			.map((b) => ({ ...b, status: stayStatus(b) }))
			.filter((b) => !q || [b.guestName, b.guestEmail, b.bookingConfirmationCode, b.room.roomType].some((v) => v?.toLowerCase().includes(q)))
			.filter((b) => !filters.status || b.status === filters.status)
			// Keep stays that overlap the chosen date range.
			.filter((b) => !filters.from || b.checkOutDate > filters.from)
			.filter((b) => !filters.to || b.checkInDate <= filters.to)
	}, [bookings, filters])

	const cancel = async (b) => {
		if (!window.confirm(`Cancel booking ${b.bookingConfirmationCode} for ${b.guestName}?`)) return
		try {
			await cancelBooking(b.id)
			setNotice(`Booking ${b.bookingConfirmationCode} cancelled.`)
			setBookings((list) => list.filter((x) => x.id !== b.id))
		} catch (e) {
			setError(e.message)
		}
	}

	const hasFilters = Object.values(filters).some(Boolean)

	return (
		<>
			<div className="mb-4">
				<div className="eyebrow mb-1">Reservations</div>
				<h2 className="mb-0">Bookings</h2>
			</div>

			<ErrorMessage onRetry={load}>{error}</ErrorMessage>
			{notice && <div className="alert alert-success rounded-3">{notice}</div>}

			<div className="lh-card">
				<Row className="g-2 p-3 border-bottom align-items-end">
					<Col xs={12} xxl={4}>
						<InputGroup>
							<InputGroup.Text className="bg-white"><FaSearch className="text-muted-lh" /></InputGroup.Text>
							<Form.Control name="q" placeholder="Guest, email, code or room" value={filters.q} onChange={set} />
						</InputGroup>
					</Col>
					<Col sm={4} xxl={2}>
						<Form.Select name="status" value={filters.status} onChange={set} aria-label="Filter by status">
							<option value="">Any status</option>
							<option value="upcoming">Upcoming</option>
							<option value="in-house">In house</option>
							<option value="completed">Completed</option>
						</Form.Select>
					</Col>
					<Col sm={4} xxl={2}><Form.Control type="date" name="from" value={filters.from} onChange={set} aria-label="From date" /></Col>
					<Col sm={4} xxl={2}><Form.Control type="date" name="to" value={filters.to} onChange={set} aria-label="To date" /></Col>
					<Col xs={12} xxl={2}>
						{hasFilters && <button className="btn btn-ghost w-100" onClick={() => setFilters({ q: "", status: "", from: "", to: "" })}>Clear</button>}
					</Col>
				</Row>

				{bookings === null ? (
					<Loader />
				) : visible.length === 0 ? (
					<EmptyState title={hasFilters ? "No bookings match these filters" : "No bookings yet"} />
				) : (
					<div className="table-responsive">
						<Table className="lh-table">
							<thead>
								<tr><th>Booking</th><th>Guest</th><th>Stay</th><th>Total</th><th /></tr>
							</thead>
							<tbody>
								{visible.map((b) => (
									<tr key={b.id}>
										<td>
											<span className="code-chip">{b.bookingConfirmationCode}</span>
											<div className="mt-1"><StatusBadge status={b.status} /></div>
										</td>
										<td><div className="fw-semibold">{b.guestName}</div><div className="small text-muted-lh">{b.guestEmail}</div></td>
										<td>
											<div className="text-nowrap">{b.room.roomType} <span className="small text-muted-lh">#{b.room.id}</span></div>
											<div className="small text-muted-lh">
												{formatDate(b.checkInDate, "d MMM")} – {formatDate(b.checkOutDate, "d MMM yyyy")} · {b.nights} night{b.nights === 1 ? "" : "s"} · {b.totalNumOfGuests} guest{b.totalNumOfGuests === 1 ? "" : "s"}
											</div>
										</td>
										<td>{formatPrice(b.totalPrice)}</td>
										<td className="text-end">
											{b.status !== "completed" && <button className="btn btn-sm btn-danger-soft" onClick={() => cancel(b)}>Cancel</button>}
										</td>
									</tr>
								))}
							</tbody>
						</Table>
					</div>
				)}
				{bookings && visible.length > 0 && <div className="px-3 py-2 small text-muted-lh border-top">Showing {visible.length} of {bookings.length} bookings</div>}
			</div>
		</>
	)
}

export default AdminBookings
