import { Nav } from "react-bootstrap"
import { NavLink, Outlet } from "react-router-dom"
import { FaBed, FaCalendarCheck, FaChartPie } from "react-icons/fa"

const links = [
	{ to: "/admin", end: true, icon: <FaChartPie />, label: "Dashboard" },
	{ to: "/admin/rooms", icon: <FaBed />, label: "Rooms" },
	{ to: "/admin/bookings", icon: <FaCalendarCheck />, label: "Bookings" }
]

const AdminLayout = () => (
	<div className="admin-layout">
		<aside className="admin-sidebar">
			<div className="sidebar-title">Management</div>
			<Nav className="flex-column gap-1">
				{links.map((l) => (
					<Nav.Link key={l.to} as={NavLink} to={l.to} end={l.end}>
						{l.icon} {l.label}
					</Nav.Link>
				))}
			</Nav>
		</aside>
		<main className="admin-content">
			<Outlet />
		</main>
	</div>
)

export default AdminLayout
