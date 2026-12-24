import { useEffect, useMemo, useState } from "react"
import { Col, Row, Table } from "react-bootstrap"
import { Link } from "react-router-dom"
import { FaBed, FaCalendarCheck, FaDollarSign, FaDoorOpen } from "react-icons/fa"
import { getAllBookings, getAllRooms } from "../../api"
import { EmptyState, ErrorMessage, Loader, StatusBadge } from "../../components/ui"
import { formatDate, formatPrice, stayStatus } from "../../utils/format"

const StatCard = ({ icon, label, value, hint }) => (
	<div className="lh-card stat-card h-100">
		<div className="d-flex justify-content-between align-items-start">
			<div>
				<div className="stat-label">{label}</div>
				<div className="stat-value">{value}</div>
			</div>
			<div className="stat-icon">{icon}</div>
		</div>
		{hint && <div className="small text-muted-lh mt-2">{hint}</div>}
	</div>
)

const Dashboard = () => {
	const [rooms, setRooms] = useState(null)
	const [bookings, setBookings] = useState(null)
	const [error, setError] = useState("")

	const load = () => {
		setError("")
		Promise.all([getAllRooms(), getAllBookings()])
			.then(([r, b]) => {
				setRooms(r)
				setBookings(b)
			})
			.catch((e) => setError(e.message))
	}
	useEffect(load, [])

	const stats = useMemo(() => {
		if (!rooms || !bookings) return null
		const withStatus = bookings.map((b) => ({ ...b, status: stayStatus(b) }))
		const inHouse = withStatus.filter((b) => b.status === "in-house")
		const upcoming = withStatus.filter((b) => b.status === "upcoming").sort((a, b) => a.checkInDate.localeCompare(b.checkInDate))
		const revenue = bookings.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0)
		const byType = Object.entries(
			bookings.reduce((acc, b) => ({ ...acc, [b.room.roomType]: (acc[b.room.roomType] || 0) + 1 }), {})
		).sort((a, b) => b[1] - a[1])
		const occupiedRooms = new Set(inHouse.map((b) => b.room.id)).size
		return { inHouse, upcoming, revenue, byType, occupiedRooms }
	}, [rooms, bookings])

	if (error) return <ErrorMessage onRetry={load}>{error}</ErrorMessage>
	if (!stats) return <Loader label="Loading dashboard..." />

	const occupancy = rooms.length ? Math.round((stats.occupiedRooms / rooms.length) * 100) : 0
	const maxType = stats.byType[0]?.[1] || 1

	return (
		<>
			<div className="mb-4">
				<div className="eyebrow mb-1">Overview</div>
				<h2 className="mb-0">Dashboard</h2>
			</div>

			<Row className="g-3 mb-4">
				<Col sm={6} xl={3}><StatCard icon={<FaBed />} label="Rooms" value={rooms.length} hint={`${new Set(rooms.map((r) => r.roomType)).size} room types`} /></Col>
				<Col sm={6} xl={3}><StatCard icon={<FaDoorOpen />} label="Occupancy today" value={`${occupancy}%`} hint={`${stats.occupiedRooms} of ${rooms.length} rooms in use`} /></Col>
				<Col sm={6} xl={3}><StatCard icon={<FaCalendarCheck />} label="Upcoming stays" value={stats.upcoming.length} hint={`${bookings.length} bookings in total`} /></Col>
				<Col sm={6} xl={3}><StatCard icon={<FaDollarSign />} label="Booked revenue" value={formatPrice(stats.revenue)} hint="All bookings on record" /></Col>
			</Row>

			<Row className="g-3">
				<Col xl={8}>
					<div className="lh-card h-100">
						<div className="d-flex justify-content-between align-items-center px-4 pt-4 pb-2">
							<h5 className="mb-0">Next arrivals</h5>
							<Link to="/admin/bookings" className="small fw-semibold">All bookings</Link>
						</div>
						{stats.upcoming.length === 0 ? (
							<EmptyState title="No upcoming arrivals" />
						) : (
							<div className="table-responsive">
								<Table className="lh-table">
									<thead><tr><th>Guest</th><th>Room</th><th>Dates</th><th>Status</th></tr></thead>
									<tbody>
										{stats.upcoming.slice(0, 6).map((b) => (
											<tr key={b.id}>
												<td><div className="fw-semibold">{b.guestName}</div><div className="small text-muted-lh">{b.guestEmail}</div></td>
												<td>{b.room.roomType}</td>
												<td className="text-nowrap">{formatDate(b.checkInDate, "d MMM")} – {formatDate(b.checkOutDate, "d MMM")}</td>
												<td><StatusBadge status={b.status} /></td>
											</tr>
										))}
									</tbody>
								</Table>
							</div>
						)}
					</div>
				</Col>
				<Col xl={4}>
					<div className="lh-card lh-card-body h-100">
						<h5 className="mb-4">Bookings by room type</h5>
						{stats.byType.length === 0 ? (
							<p className="text-muted-lh mb-0">No bookings yet.</p>
						) : (
							stats.byType.map(([type, count]) => (
								<div key={type} className="mb-3">
									<div className="d-flex justify-content-between small mb-1"><span className="fw-semibold">{type}</span><span className="text-muted-lh">{count}</span></div>
									<div className="bar-track"><div className="bar-fill" style={{ width: `${(count / maxType) * 100}%` }} /></div>
								</div>
							))
						)}
					</div>
				</Col>
			</Row>
		</>
	)
}

export default Dashboard
