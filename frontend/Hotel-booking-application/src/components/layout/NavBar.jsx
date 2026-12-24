import { Container, Nav, Navbar, NavDropdown } from "react-bootstrap"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { FaUserCircle } from "react-icons/fa"
import { useAuth } from "../../auth/useAuth"

const NavBar = () => {
	const { user, isAdmin, logout } = useAuth()
	const navigate = useNavigate()

	const handleLogout = () => {
		logout()
		navigate("/", { state: { toast: "You have been logged out." } })
	}

	return (
		<Navbar expand="lg" sticky="top" className="lh-nav py-2" collapseOnSelect>
			<Container>
				<Navbar.Brand as={Link} to="/">
					<span className="brand-mark">L</span>
					Luminous Haven
				</Navbar.Brand>
				<Navbar.Toggle aria-controls="main-nav" />
				<Navbar.Collapse id="main-nav">
					<Nav className="me-auto ms-lg-4 gap-lg-1">
						<Nav.Link as={NavLink} to="/" end eventKey="home">
							Home
						</Nav.Link>
						<Nav.Link as={NavLink} to="/rooms" eventKey="rooms">
							Rooms
						</Nav.Link>
						<Nav.Link as={NavLink} to="/find-booking" eventKey="find">
							Find booking
						</Nav.Link>
						{isAdmin && (
							<Nav.Link as={NavLink} to="/admin" eventKey="admin">
								Admin
							</Nav.Link>
						)}
					</Nav>
					<Nav className="align-items-lg-center gap-2">
						{user ? (
							<NavDropdown
								align="end"
								title={
									<span className="d-inline-flex align-items-center gap-2">
										<FaUserCircle size={20} /> {user.email}
									</span>
								}>
								<NavDropdown.Item as={Link} to="/profile">
									My bookings & profile
								</NavDropdown.Item>
								{isAdmin && (
									<NavDropdown.Item as={Link} to="/admin">
										Admin dashboard
									</NavDropdown.Item>
								)}
								<NavDropdown.Divider />
								<NavDropdown.Item onClick={handleLogout}>Log out</NavDropdown.Item>
							</NavDropdown>
						) : (
							<>
								<Nav.Link as={NavLink} to="/login" eventKey="login">
									Log in
								</Nav.Link>
								<Link to="/register" className="btn btn-navy btn-sm">
									Create account
								</Link>
							</>
						)}
					</Nav>
				</Navbar.Collapse>
			</Container>
		</Navbar>
	)
}

export default NavBar
