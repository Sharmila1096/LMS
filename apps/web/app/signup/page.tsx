"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { supabase } from "../../lib/supabase"

export default function SignupPage() {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"student" | "instructor">("student")
  const [loading, setLoading] = useState(false)

  const handleSignup = async () => {
    if (!email || !password) {
      alert("Please fill all fields")
      return
    }

    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      alert(error.message)
      setLoading(false)
      return
    }

    const user = data.user

    if (user) {
      const { error: profileError } = await supabase.from("profiles").insert([
        {
          id: user.id,
          role: role,
        },
      ])

      if (profileError) {
        alert(profileError.message)
        setLoading(false)
        return
      }
    }

    alert("Signup successful! Please login.")
    setLoading(false)
    router.push("/login")
  }

  return (
    <div className="min-h-screen bg-[#f6f0ff] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md rounded-[30px] bg-white p-8 shadow-lg ring-1 ring-[#eadcff]"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#5b3b8c]">
            Welcome to BrainBuzz
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Create your account and start learning
          </p>
        </div>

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
              className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none focus:border-[#8b5cf6]"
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
              className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none focus:border-[#8b5cf6]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6b4fa1]">
              Select Role
            </label>

            <div className="flex gap-3">
              <button
                onClick={() => setRole("student")}
                className={`flex-1 rounded-2xl px-4 py-3 font-semibold transition ${
                  role === "student"
                    ? "bg-[#8b5cf6] text-white"
                    : "bg-[#f3ebff] text-[#6b4fa1]"
                }`}
              >
                Student
              </button>

              <button
                onClick={() => setRole("instructor")}
                className={`flex-1 rounded-2xl px-4 py-3 font-semibold transition ${
                  role === "instructor"
                    ? "bg-[#8b5cf6] text-white"
                    : "bg-[#f3ebff] text-[#6b4fa1]"
                }`}
              >
                Instructor
              </button>
            </div>
          </div>

          <button
            onClick={handleSignup}
            disabled={loading}
            className="w-full rounded-2xl bg-[#8b5cf6] py-3 font-semibold text-white hover:bg-[#7c3aed] disabled:opacity-70"
          >
            {loading ? "Creating..." : "Create Account"}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <span
            onClick={() => router.push("/login")}
            className="cursor-pointer font-semibold text-[#6b4fa1]"
          >
            Login
          </span>
        </p>
      </motion.div>
    </div>
  )
}