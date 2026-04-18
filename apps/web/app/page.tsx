"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "../lib/supabase"

type Course = {
  id: string
  title: string
  description: string
  instructor_id: string
  created_at?: string
  category?: string | null
  thumbnail_url?: string | null
}

type Lesson = {
  id: string
  course_id: string
  title: string
}

type Progress = {
  id: string
  user_id: string
  lesson_id: string
  completed: boolean
}

type CourseWithMeta = Course & {
  lessonCount: number
  completedCount: number
  progressPercent: number
}

const categories = ["All", "Web Development", "AI", "Cloud", "Database", "Programming"]

export default function HomePage() {
  const router = useRouter()

  const [userEmail, setUserEmail] = useState("")
  const [role, setRole] = useState("")
  const [courses, setCourses] = useState<CourseWithMeta[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")

  useEffect(() => {
    fetchHomepageData()
  }, [])

  const fetchHomepageData = async () => {
    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()
    const currentUser = userData.user

    if (!currentUser) {
      router.push("/login")
      return
    }

    setUserEmail(currentUser.email || "")

    const { data: profileData } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", currentUser.id)
      .maybeSingle()

    setRole(profileData?.role || "")

    const { data: coursesData } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false })

    const { data: lessonsData } = await supabase
      .from("lessons")
      .select("*")

    const { data: progressData } = await supabase
      .from("progress")
      .select("*")
      .eq("user_id", currentUser.id)
      .eq("completed", true)

    const allCourses: Course[] = coursesData || []
    const allLessons: Lesson[] = lessonsData || []
    const allProgress: Progress[] = progressData || []

    const enhancedCourses: CourseWithMeta[] = allCourses.map((course) => {
      const lessonsForCourse = allLessons.filter(
        (lesson) => lesson.course_id === course.id
      )

      const lessonIds = lessonsForCourse.map((lesson) => lesson.id)

      const completedCount = allProgress.filter((item) =>
        lessonIds.includes(item.lesson_id)
      ).length

      const lessonCount = lessonsForCourse.length
      const progressPercent =
        lessonCount > 0 ? Math.round((completedCount / lessonCount) * 100) : 0

      return {
        ...course,
        lessonCount,
        completedCount,
        progressPercent,
      }
    })

    setCourses(enhancedCourses)
    setLoading(false)
  }

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(search.toLowerCase()) ||
        course.description.toLowerCase().includes(search.toLowerCase())

      const matchesCategory =
        selectedCategory === "All" ||
        (course.category || "Programming") === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [courses, search, selectedCategory])

  const totalCourses = courses.length
  const totalLessons = courses.reduce((sum, course) => sum + course.lessonCount, 0)
  const avgProgress =
    courses.length > 0
      ? Math.round(
          courses.reduce((sum, course) => sum + course.progressPercent, 0) /
            courses.length
        )
      : 0

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f0ff] flex items-center justify-center">
        <p className="text-xl font-semibold text-[#6b4fa1]">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f0ff] text-slate-900">
      <nav className="sticky top-0 z-20 border-b border-[#d9c8f3] bg-[#fdfaff]/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-[#8b5cf6] text-white flex items-center justify-center font-bold text-lg shadow-md">
              
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#5b3b8c]">BrainBuzz</h1>
              <p className="text-sm text-[#7b68a6]">Modern learning platform</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="rounded-2xl border border-[#ddd0f6] bg-[#f5efff] px-4 py-2">
              <p className="text-sm font-medium">{userEmail}</p>
              <p className="text-xs text-[#7b68a6] capitalize">Role: {role || "student"}</p>
            </div>

            <button
              onClick={() => router.push("/courses")}
              className="rounded-2xl bg-[#a78bfa] px-5 py-3 text-sm font-semibold text-white hover:bg-[#8b5cf6]"
            >
              All Courses
            </button>

            {role === "instructor" && (
              <button
                onClick={() => router.push("/dashboard/create-course")}
                className="rounded-2xl bg-[#8b5cf6] px-5 py-3 text-sm font-semibold text-white hover:bg-[#7c3aed]"
              >
                Create Course
              </button>
            )}
<button
  onClick={() => router.push("/my-courses")}
  className="rounded-2xl bg-[#c4b5fd] px-5 py-3 text-sm font-semibold text-[#4c2d75] hover:bg-[#b79cf8]"
>
  My Courses
</button>
            <button
              onClick={handleLogout}
              className="rounded-2xl border border-[#cdb7f2] bg-white px-5 py-3 text-sm font-semibold text-[#6b4fa1] hover:bg-[#f3ebff]"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <section className="rounded-[28px] bg-gradient-to-r from-[#c4b5fd] via-[#b794f4] to-[#a78bfa] px-8 py-12 text-white shadow-xl">
          <div className="max-w-3xl">
            <p className="mb-3 inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-medium">
              Full-Stack LMS Platform
            </p>
            <h2 className="text-4xl md:text-5xl font-bold leading-tight">
              "Click. Learn. Level up."
            </h2>
            <p className="mt-4 text-base md:text-lg text-white/90">
              Manage courses, explore lessons, and track progress with a more polished and professional interface.
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              <button
                onClick={() => router.push("/courses")}
                className="rounded-2xl bg-white px-5 py-3 font-semibold text-[#7c3aed] hover:bg-[#f3ebff]"
              >
                Browse Courses
              </button>

              {role === "instructor" && (
                <button
                  onClick={() => router.push("/dashboard/create-course")}
                  className="rounded-2xl border border-white/30 bg-white/10 px-5 py-3 font-semibold text-white hover:bg-white/20"
                >
                  Start Teaching
                </button>
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-white/15 p-4">
              <p className="text-sm text-white/80">Active Courses</p>
              <p className="mt-2 text-3xl font-bold">{totalCourses}</p>
            </div>
            <div className="rounded-2xl bg-white/15 p-4">
              <p className="text-sm text-white/80">Total Lessons</p>
              <p className="mt-2 text-3xl font-bold">{totalLessons}</p>
            </div>
            <div className="rounded-2xl bg-white/15 p-4">
              <p className="text-sm text-white/80">Average Progress</p>
              <p className="mt-2 text-3xl font-bold">{avgProgress}%</p>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#e6d9fb]">
            <p className="text-sm text-[#8d79b4]">My Role</p>
            <h3 className="mt-2 text-2xl font-bold capitalize text-[#5b3b8c]">
              {role || "student"}
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {role === "instructor"
                ? "Create and manage courses and lessons."
                : "Continue your learning and track lesson completion."}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#e6d9fb]">
            <p className="text-sm text-[#8d79b4]">Courses Available</p>
            <h3 className="mt-2 text-2xl font-bold text-[#5b3b8c]">{totalCourses}</h3>
            <p className="mt-2 text-sm text-slate-600">
              Explore available learning paths and open a course to continue.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#e6d9fb]">
            <p className="text-sm text-[#8d79b4]">Learning Progress</p>
            <h3 className="mt-2 text-2xl font-bold text-[#5b3b8c]">{avgProgress}%</h3>
            <p className="mt-2 text-sm text-slate-600">
              Your overall lesson completion across all courses.
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-[#e6d9fb]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-2xl font-bold text-[#5b3b8c]">Featured Courses</h3>
              <p className="text-[#8d79b4] mt-1">
                Discover top learning experiences in your LMS.
              </p>
            </div>

            <div className="w-full lg:w-[360px]">
              <input
                type="text"
                placeholder="Search by title or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl border border-[#d9c8f3] bg-[#faf7ff] px-4 py-3 outline-none focus:border-[#8b5cf6] focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {categories.map((category) => {
              const active = selectedCategory === category
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    active
                      ? "bg-[#8b5cf6] text-white"
                      : "bg-[#f3ebff] text-[#6b4fa1] hover:bg-[#e9ddff]"
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.slice(0, 6).map((course) => (
              <div
                key={course.id}
                className="overflow-hidden rounded-[26px] bg-[#fcfaff] shadow-sm ring-1 ring-[#e7dafc] transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="h-40 bg-gradient-to-r from-[#d8b4fe] via-[#c4b5fd] to-[#a78bfa] flex items-center justify-center">
                  <span className="text-white text-4xl font-bold">
                    {course.title.slice(0, 1).toUpperCase()}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-xl font-bold text-[#5b3b8c] line-clamp-1">
                      {course.title}
                    </h4>
                    <span className="rounded-full bg-[#f3ebff] px-3 py-1 text-xs font-semibold text-[#6b4fa1]">
                      {course.lessonCount} lessons
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                    {course.description}
                  </p>

                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-slate-500">Progress</span>
                      <span className="font-semibold text-[#6b4fa1]">
                        {course.progressPercent}%
                      </span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-[#eadcff]">
                      <div
                        className="h-2 rounded-full bg-[#8b5cf6]"
                        style={{ width: `${course.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <p className="text-sm text-[#8d79b4]">
                      {course.completedCount}/{course.lessonCount} completed
                    </p>

                    <button
                      onClick={() => router.push(`/course/${course.id}`)}
                      className="rounded-xl bg-[#8b5cf6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7c3aed]"
                    >
                      Open
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <button
              onClick={() => router.push("/courses")}
              className="rounded-2xl bg-[#a78bfa] px-6 py-3 font-semibold text-white hover:bg-[#8b5cf6]"
            >
              View All Courses
            </button>

          </div>
        </section>
      </main>
    </div>
  )
}