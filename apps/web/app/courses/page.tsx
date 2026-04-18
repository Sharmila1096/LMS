"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "../../lib/supabase"

type Course = {
  id: string
  title: string
  description: string
  thumbnail_url?: string | null
}

export default function CoursesPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    const { data } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false })

    setCourses(data || [])
  }

  return (
    <div className="min-h-screen bg-[#f6f0ff] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-[#5b3b8c]">All Courses</h1>
          <button
            onClick={() => router.push("/")}
            className="rounded-2xl bg-[#8b5cf6] px-5 py-3 text-white font-semibold hover:bg-[#7c3aed]"
          >
            Back Home
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course.id}
              className="rounded-[24px] bg-white shadow-sm ring-1 ring-[#e7dafc] overflow-hidden"
            >
              <div className="h-40 bg-gradient-to-r from-[#d8b4fe] via-[#c4b5fd] to-[#a78bfa] flex items-center justify-center">
                <span className="text-white text-4xl font-bold">
                  {course.title.slice(0, 1).toUpperCase()}
                </span>
              </div>

              <div className="p-5">
                <h2 className="text-2xl font-bold text-[#5b3b8c] mb-2">
                  {course.title}
                </h2>
                <p className="text-slate-600 mb-4">{course.description}</p>

                <button
                  onClick={() => router.push(`/course/${course.id}`)}
                  className="rounded-xl bg-[#8b5cf6] px-4 py-2 text-white font-semibold hover:bg-[#7c3aed]"
                >
                  Open Course
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}