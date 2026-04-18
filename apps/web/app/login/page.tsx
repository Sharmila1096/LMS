"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { supabase } from "../../lib/supabase"

export default function LoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alert("Please enter email and password")
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setLoading(false)

    if (error) {
      alert(error.message)
      return
    }

    router.push("/")
  }

  return (
    <div className="min-h-screen bg-[#f6f0ff] flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="grid w-full max-w-5xl overflow-hidden rounded-[32px] bg-white shadow-xl ring-1 ring-[#eadcff] lg:grid-cols-2"
      >
        <div className="bg-gradient-to-br from-[#d8b4fe] via-[#c4b5fd] to-[#a78bfa] p-10 text-white">
          <p className="rounded-full bg-white/20 px-4 py-1 text-sm font-medium inline-block">
            Welcome Back
          </p>
          <h1 className="mt-6 text-4xl font-bold leading-tight">
            Sign in to your professional workspace
          </h1>
          <p className="mt-4 text-white/90 leading-7">
            Access courses, continue lessons, track progress, and manage learning.
          
          </p>

          <div className="mt-10 rounded-[24px] bg-white/15 p-5 backdrop-blur">
            <h3 className="text-xl font-semibold">BrainBuzz</h3>
            <p className="mt-2 text-sm text-white/90">
              Modern interface, clean structure, and smooth user experience for
              students and instructors.
            </p>
          </div>
        </div>

        <div className="p-8 md:p-10">
          <h2 className="text-3xl font-bold text-[#5b3b8c]">Login</h2>
          <p className="mt-2 text-slate-600">
            Enter your account details to continue.
          </p>

          <div className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#6b4fa1]">
                Email
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none transition focus:border-[#8b5cf6] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#6b4fa1]">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none transition focus:border-[#8b5cf6] focus:bg-white"
              />
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full rounded-2xl bg-[#8b5cf6] px-5 py-3 font-semibold text-white transition hover:bg-[#7c3aed] disabled:opacity-70"
            >
              {loading ? "Signing in..." : "Login"}
            </button>

            <button
              onClick={() => router.push("/signup")}
              className="w-full rounded-2xl border border-[#d9c8f3] bg-white px-5 py-3 font-semibold text-[#6b4fa1] transition hover:bg-[#f3ebff]"
            >
              Create New Account
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}