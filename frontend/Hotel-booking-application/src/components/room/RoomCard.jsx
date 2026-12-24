import { Link } from "react-router-dom"
import { FaCoffee, FaSnowflake, FaWifi } from "react-icons/fa"
import { RoomImage } from "../ui"
import { formatPrice } from "../../utils/format"

/** `search` carries chosen dates through to the booking page. */
const RoomCard = ({ room, search = "" }) => (
	<div className="lh-card room-card fade-up">
		<Link to={`/book-room/${room.id}${search}`} aria-label={`Book the ${room.roomType} room`}>
			<RoomImage photo={room.photo} alt={`${room.roomType} room`} />
		</Link>
		<div className="room-body">
			<div className="d-flex justify-content-between align-items-start gap-2">
				<h5>{room.roomType}</h5>
				<div className="room-price text-end text-nowrap">
					{formatPrice(room.roomPrice)}
					<small> / night</small>
				</div>
			</div>
			<div className="room-amenities">
				<span><FaSnowflake /> Air conditioning</span>
				<span><FaWifi /> Free Wi-Fi</span>
				<span><FaCoffee /> Breakfast</span>
			</div>
			<Link to={`/book-room/${room.id}${search}`} className="btn btn-navy w-100 mt-auto">
				Book this room
			</Link>
		</div>
	</div>
)

export default RoomCard
