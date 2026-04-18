"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "../../lib/supabase"

type Course = {
  id: string
  title: string
  description: string
  thumbnail_url?: string | null
  category?: string | null
}

export default function MyCoursesPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMyCourses()
  }, [])

  const fetchMyCourses = async () => {
    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user

    if (!user) {
      router.push("/login")
      return
    }

    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("course_id")
      .eq("user_id", user.id)

    const courseIds = enrollments?.map((item) => item.course_id) || []

    if (courseIds.length === 0) {
      setCourses([])
      setLoading(false)
      return
    }

    const { data: coursesData } = await supabase
      .from("courses")
      .select("*")
      .in("id", courseIds)

    setCourses(coursesData || [])
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f0ff] flex items-center justify-center">
        <p className="text-xl font-semibold text-[#6b4fa1]">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f0ff] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-[#5b3b8c]">My Courses</h1>
            <p className="mt-2 text-[#7d69a7]">
              Courses you have enrolled in
            </p>
          </div>

          <button
            onClick={() => router.push("/")}
            className="rounded-2xl bg-[#8b5cf6] px-5 py-3 font-semibold text-white hover:bg-[#7c3aed]"
          >
            Back Home
          </button>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-[28px] bg-white p-10 text-center shadow-sm ring-1 ring-[#eadcff]">
            <h2 className="text-2xl font-bold text-[#5b3b8c]">
              No enrolled courses yet
            </h2>
            <p className="mt-3 text-slate-600">
              Browse courses and enroll to see them here.
            </p>
            <button
              onClick={() => router.push("/courses")}
              className="mt-5 rounded-2xl bg-[#8b5cf6] px-5 py-3 font-semibold text-white hover:bg-[#7c3aed]"
            >
              Explore Courses
            </button>
          </div>
        ) : (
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
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-[#5b3b8c]">
                      {course.title}
                    </h2>
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      Enrolled
                    </span>
                  </div>

                  <p className="text-slate-600 mb-4">{course.description}</p>

                  <button
                    onClick={() => router.push(`/course/${course.id}`)}
                    className="rounded-xl bg-[#8b5cf6] px-4 py-2 text-white font-semibold hover:bg-[#7c3aed]"
                  >
                    Continue Course
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}