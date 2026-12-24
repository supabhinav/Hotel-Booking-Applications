import { useState } from "react"
import { Form, Spinner } from "react-bootstrap"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { loginUser } from "../api"
import { useAuth } from "../auth/useAuth"
import { ErrorMessage } from "../components/ui"

export const AuthLayout = ({ title, subtitle, children }) => (
	<div className="auth-wrap">
		<div className="auth-visual">
			<div className="auth-quote">
				<div className="eyebrow text-gold mb-2">Luminous Haven</div>
				<h2 className="mb-2">Your next stay starts here.</h2>
				<p className="mb-0" style={{ color: "rgba(255,255,255,.8)" }}>Manage bookings, see your stay history and book in seconds.</p>
			</div>
		</div>
		<div className="auth-panel">
			<div className="auth-box fade-up">
				<h2 className="mb-1">{title}</h2>
				<p className="text-muted-lh mb-4">{subtitle}</p>
				{children}
			</div>
		</div>
	</div>
)

const Login = () => {
	const { login, sessionExpired, clearSessionExpired } = useAuth()
	const navigate = useNavigate()
	const location = useLocation()
	const redirectTo = location.state?.from || "/"

	const [form, setForm] = useState({ email: "", password: "" })
	const [error, setError] = useState("")
	const [submitting, setSubmitting] = useState(false)

	const update = (e) => {
		setForm({ ...form, [e.target.name]: e.target.value })
		setError("")
	}

	const submit = async (e) => {
		e.preventDefault()
		if (!form.email || !form.password) return setError("Enter your email and password.")
		setSubmitting(true)
		try {
			const { token } = await loginUser(form)
			login(token)
			clearSessionExpired()
			navigate(redirectTo, { replace: true })
		} catch (err) {
			setError(err.status === 401 ? "That email and password don't match an account." : err.message)
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<AuthLayout title="Welcome back" subtitle="Log in to book and manage your stays.">
			{sessionExpired && <div className="alert alert-warning rounded-3">Your session has ended. Please log in again.</div>}
			{location.state?.registered && <div className="alert alert-success rounded-3">Account created. You can log in now.</div>}
			<ErrorMessage>{error}</ErrorMessage>
			<Form onSubmit={submit} noValidate>
				<Form.Group className="mb-3">
					<Form.Label htmlFor="email">Email</Form.Label>
					<Form.Control id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={update} />
				</Form.Group>
				<Form.Group className="mb-4">
					<Form.Label htmlFor="password">Password</Form.Label>
					<Form.Control id="password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={update} />
				</Form.Group>
				<button type="submit" className="btn btn-navy w-100" disabled={submitting}>
					{submitting ? <Spinner size="sm" /> : "Log in"}
				</button>
			</Form>
			<p className="text-center text-muted-lh mt-4 mb-0">
				New here? <Link to="/register" state={location.state}>Create an account</Link>
			</p>
		</AuthLayout>
	)
}

export default Login
