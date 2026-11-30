import { useState } from 'react'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(event) {
    event.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Enter email and password')
      return
    }

    try {
      const response = await fetch('http://localhost:8080/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.message)
        return
      }

      localStorage.setItem(
        'user',
        JSON.stringify({
          id: data.id || null,
          email: email.trim().toLowerCase(),
          user_name: data.user_name || '',
        })
      )

      navigate('/Home')
    } catch {
      setError('Cannot connect to server. Is the Java backend running?')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Login Page</h1>

        <p className="message error-message">{error}</p>

        <form onSubmit={handleLogin} className="auth-form">
          <input
            className="text-input"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <div className="password-row">
            <input
              className="text-input"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="eye-button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Show or hide password"
            >
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </button>
          </div>

          <button className="button button-accent auth-button" type="submit">
            Submit
          </button>
        </form>

        <div className="auth-link">
          Don't have an account?{' '}
          <button type="button" onClick={() => navigate('/Signup')}>
            Sign up
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login
