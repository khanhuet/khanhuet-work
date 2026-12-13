import LoginForm from '@/components/admin/LoginForm'

export const metadata = { title: 'Admin sign in', robots: { index: false } }

export default function Login() {
  return <div className="wrap lg-wrap"><LoginForm /></div>
}
