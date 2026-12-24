import { Container } from "react-bootstrap"
import { Link } from "react-router-dom"
import { FaCompass } from "react-icons/fa"
import { EmptyState } from "../components/ui"

const NotFound = () => (
	<Container className="section">
		<EmptyState icon={<FaCompass />} title="We couldn't find that page" action={<Link to="/" className="btn btn-navy">Back to home</Link>}>
			The link may be broken or the page may have moved.
		</EmptyState>
	</Container>
)

export default NotFound
