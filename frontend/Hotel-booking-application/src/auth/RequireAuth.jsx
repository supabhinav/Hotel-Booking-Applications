import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "./useAuth"

/** Sends guests to the login page; with `admin`, also keeps non-admins out. */
const RequireAuth = ({ children, admin = false }) => {
	const { user, isAdmin } = useAuth()
	const location = useLocation()

	if (!user) {
		return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
	}
	if (admin && !isAdmin) {
		return <Navigate to="/" replace />
	}
	return children
}

export default RequireAuth
