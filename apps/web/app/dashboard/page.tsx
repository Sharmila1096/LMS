"use client"

import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()
      setUser(data.user)
    }
    getUser()
  }, [])

  return (
    <div className="p-5">
      <h1 className="text-2xl font-bold">Instructor Dashboard</h1>
      <p>Welcome: {user?.email}</p>
    </div>
  )
}