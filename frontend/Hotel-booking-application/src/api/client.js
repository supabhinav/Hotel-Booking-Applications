import axios from "axios"

export const TOKEN_KEY = "lh_token"
export const AUTH_EXPIRED_EVENT = "auth:expired"

export const api = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
})

api.interceptors.request.use((config) => {
	const token = localStorage.getItem(TOKEN_KEY)
	if (token) config.headers.Authorization = `Bearer ${token}`
	return config
})

api.interceptors.response.use(
	(response) => response,
	(error) => {
		const status = error.response?.status
		const data = error.response?.data
		if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
			window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
		}
		const message =
			(typeof data === "object" && data?.message) ||
			(typeof data === "string" && data) ||
			(status ? `Request failed (${status})` : "Cannot reach the server. Is the backend running?")
		const err = new Error(message)
		err.status = status
		err.fieldErrors = data?.fieldErrors
		return Promise.reject(err)
	}
)
