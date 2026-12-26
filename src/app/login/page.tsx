"use client"

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/src/utils/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setErrorMsg(error.message)
    } else {
      // Muat ulang penuh, bukan router.push: router bisa masih menyimpan pengalihan
      // /admin ke /login dari sebelum login, sehingga pengguna tertahan di halaman ini.
      window.location.replace('/admin')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <form onSubmit={handleLogin} className="w-full max-w-md rounded-lg bg-white p-8 shadow">
        <h2 className="mb-6 text-2xl font-bold text-center">Login Sistem Akademik</h2>
        {errorMsg && <p className="mb-4 text-sm text-red-500">{errorMsg}</p>}

        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block mb-1 text-sm font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-semibold">
          Masuk
        </button>

        <Link
          href="/"
          className="mt-4 flex min-h-11 items-center justify-center text-sm font-medium text-blue-700 hover:underline"
        >
          Kembali ke halaman depan
        </Link>
      </form>
    </div>
  )
}