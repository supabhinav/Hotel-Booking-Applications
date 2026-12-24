import { Col, Container, Row } from "react-bootstrap"
import { Link } from "react-router-dom"
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa"

const Footer = () => (
	<footer className="footer">
		<Container>
			<Row className="gy-4">
				<Col lg={4}>
					<div className="d-flex align-items-center gap-2 mb-3">
						<span className="brand-mark">L</span>
						<span className="display-font text-white fs-5">Luminous Haven</span>
					</div>
					<p className="mb-0" style={{ maxWidth: 320 }}>
						Thoughtfully designed rooms, warm service and everything you need for a restful stay.
					</p>
				</Col>
				<Col sm={6} lg={2}>
					<h6>Explore</h6>
					<ul className="list-unstyled d-grid gap-2 mb-0">
						<li><Link to="/rooms">Rooms & suites</Link></li>
						<li><Link to="/find-booking">Find a booking</Link></li>
						<li><Link to="/profile">My account</Link></li>
					</ul>
				</Col>
				<Col sm={6} lg={3}>
					<h6>Contact</h6>
					<ul className="list-unstyled d-grid gap-2 mb-0">
						<li className="d-flex gap-2 align-items-center"><FaMapMarkerAlt /> 12 Lakeside Avenue</li>
						<li className="d-flex gap-2 align-items-center"><FaPhoneAlt /> +1 (555) 010 2040</li>
						<li className="d-flex gap-2 align-items-center"><FaEnvelope /> stay@luminoushaven.example</li>
					</ul>
				</Col>
				<Col lg={3}>
					<h6>Front desk</h6>
					<p className="mb-0">Open 24 hours, every day. Check-in from 2 pm, check-out by 11 am.</p>
				</Col>
			</Row>
			<div className="footer-bottom d-flex flex-wrap justify-content-between gap-2">
				<span>&copy; {new Date().getFullYear()} Luminous Haven Hotel</span>
				<span>Made with care for every guest</span>
			</div>
		</Container>
	</footer>
)

export default Footer
