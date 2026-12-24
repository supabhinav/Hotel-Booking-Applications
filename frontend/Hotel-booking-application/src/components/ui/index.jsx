import { Alert, Container, Spinner } from "react-bootstrap"
import { FaConciergeBell, FaHotel } from "react-icons/fa"

export const PageHero = ({ eyebrow, title, subtitle }) => (
	<section className="page-hero">
		<div className="container fade-up">
			{eyebrow && <div className="eyebrow text-gold mb-2">{eyebrow}</div>}
			<h1>{title}</h1>
			{subtitle && <p>{subtitle}</p>}
		</div>
	</section>
)

export const SectionTitle = ({ eyebrow, title, subtitle, center = false, className = "" }) => (
	<div className={`${center ? "text-center mx-auto" : ""} mb-4 ${className}`} style={center ? { maxWidth: 640 } : undefined}>
		{eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
		<h2 className="mb-2">{title}</h2>
		{subtitle && <p className="text-muted-lh mb-0">{subtitle}</p>}
	</div>
)

export const Loader = ({ label = "Loading..." }) => (
	<div className="d-flex align-items-center justify-content-center gap-2 py-5 text-muted-lh">
		<Spinner animation="border" size="sm" /> {label}
	</div>
)

export const ErrorMessage = ({ children, onRetry }) =>
	children ? (
		<Alert variant="danger" className="d-flex justify-content-between align-items-center rounded-3">
			<span>{children}</span>
			{onRetry && (
				<button className="btn btn-sm btn-ghost" onClick={onRetry}>
					Try again
				</button>
			)}
		</Alert>
	) : null

export const EmptyState = ({ icon = <FaConciergeBell />, title, children, action }) => (
	<div className="empty-state">
		<div className="empty-icon">{icon}</div>
		<h5 className="mb-1">{title}</h5>
		{children && <p className="mb-3">{children}</p>}
		{action}
	</div>
)

export const RoomCardSkeleton = () => (
	<div className="lh-card overflow-hidden h-100">
		<div className="skeleton" style={{ aspectRatio: "4 / 3", borderRadius: 0 }} />
		<div className="p-3">
			<div className="skeleton mb-2" style={{ height: 22, width: "60%" }} />
			<div className="skeleton mb-3" style={{ height: 14, width: "40%" }} />
			<div className="skeleton" style={{ height: 38, width: "100%" }} />
		</div>
	</div>
)

export const RoomImage = ({ photo, alt, className = "room-img" }) =>
	photo ? (
		<img src={`data:image/jpeg;base64,${photo}`} alt={alt} className={className} loading="lazy" />
	) : (
		<div className="img-placeholder" aria-label="No photo available">
			<FaHotel />
		</div>
	)

export const StatusBadge = ({ status }) => {
	const labels = { upcoming: "Upcoming", "in-house": "In house", completed: "Completed" }
	return <span className={`badge-status badge-${status}`}>{labels[status]}</span>
}

export const NarrowContainer = ({ children, className = "" }) => (
	<Container className={className} style={{ maxWidth: 1120 }}>
		{children}
	</Container>
)
