"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "../../../lib/supabase"

type Course = {
  id: string
  title: string
  description: string
  category?: string | null
  thumbnail_url?: string | null
  instructor_id?: string
}

type Lesson = {
  id: string
  title: string
  content: string
  course_id: string
}

type ProgressRow = {
  id: string
  lesson_id: string
  completed: boolean
}

export default function CourseDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string

  const [course, setCourse] = useState<Course | null>(null)
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [completedLessons, setCompletedLessons] = useState<string[]>([])
  const [userId, setUserId] = useState("")
  const [role, setRole] = useState("")
  const [loading, setLoading] = useState(true)
  const [actionLoadingId, setActionLoadingId] = useState("")
  const [isEnrolled, setIsEnrolled] = useState(false)
  const [enrolling, setEnrolling] = useState(false)

  useEffect(() => {
    if (id) {
      fetchAllData()
    }
  }, [id])

  const fetchAllData = async () => {
    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()
    const currentUserId = userData.user?.id || ""

    if (!currentUserId) {
      router.push("/login")
      return
    }

    setUserId(currentUserId)

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", currentUserId)
      .maybeSingle()

    if (profileError) {
      console.log("Profile error:", profileError.message)
    }

    const currentRole = profileData?.role || "student"
    setRole(currentRole)

    const { data: courseData, error: courseError } = await supabase
      .from("courses")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (courseError) {
      console.log("Course error:", courseError.message)
    }

    setCourse(courseData)

    const instructorOwnsCourse =
      currentRole === "instructor" && courseData?.instructor_id === currentUserId

    const { data: enrollmentData, error: enrollmentError } = await supabase
      .from("enrollments")
      .select("*")
      .eq("user_id", currentUserId)
      .eq("course_id", id)
      .maybeSingle()

    if (enrollmentError) {
      console.log("Enrollment error:", enrollmentError.message)
    }

    const enrolled = !!enrollmentData || instructorOwnsCourse
    setIsEnrolled(enrolled)

    const { data: lessonsData, error: lessonsError } = await supabase
      .from("lessons")
      .select("*")
      .eq("course_id", id)

    if (lessonsError) {
      console.log("Lessons error:", lessonsError.message)
    }

    const lessonsList = lessonsData || []
    setLessons(lessonsList)

    const lessonIds = lessonsList.map((lesson) => lesson.id)

    const { data: progressData, error: progressError } = await supabase
      .from("progress")
      .select("*")
      .eq("user_id", currentUserId)

    if (progressError) {
      console.log("Progress error:", progressError.message)
    }

    const doneIds =
      (progressData as ProgressRow[] | null)
        ?.filter((item) => item.completed && lessonIds.includes(item.lesson_id))
        .map((item) => item.lesson_id) || []

    setCompletedLessons(doneIds)
    setLoading(false)
  }

  const handleEnroll = async () => {
    if (!userId || !course) return

    setEnrolling(true)

    const { data: existing, error: existingError } = await supabase
      .from("enrollments")
      .select("*")
      .eq("user_id", userId)
      .eq("course_id", course.id)
      .maybeSingle()

    if (existingError) {
      console.log("Check enrollment error:", existingError.message)
    }

    if (existing) {
      setIsEnrolled(true)
      setEnrolling(false)
      return
    }

    const { error } = await supabase.from("enrollments").insert([
      {
        user_id: userId,
        course_id: course.id,
      },
    ])

    if (error) {
      alert(error.message)
      setEnrolling(false)
      return
    }

    setIsEnrolled(true)
    setEnrolling(false)
  }

  const markComplete = async (lessonId: string) => {
    if (!userId) {
      alert("Please login first")
      return
    }

    if (!isEnrolled && role !== "instructor") {
      alert("Please enroll in this course first")
      return
    }

    setActionLoadingId(lessonId)

    const { data: existing, error: existingError } = await supabase
      .from("progress")
      .select("*")
      .eq("user_id", userId)
      .eq("lesson_id", lessonId)
      .maybeSingle()

    if (existingError) {
      console.log("Existing progress error:", existingError.message)
    }

    if (existing) {
      const { error } = await supabase
        .from("progress")
        .update({ completed: true })
        .eq("id", existing.id)

      if (error) {
        alert(error.message)
        setActionLoadingId("")
        return
      }
    } else {
      const { error } = await supabase.from("progress").insert([
        {
          user_id: userId,
          lesson_id: lessonId,
          completed: true,
        },
      ])

      if (error) {
        alert(error.message)
        setActionLoadingId("")
        return
      }
    }

    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev : [...prev, lessonId]
    )
    setActionLoadingId("")
  }

  const totalLessons = lessons.length
  const completedCount = completedLessons.filter((lessonId) =>
    lessons.some((lesson) => lesson.id === lessonId)
  ).length

  const progressPercent = useMemo(() => {
    if (totalLessons === 0) return 0
    return Math.round((completedCount / totalLessons) * 100)
  }, [completedCount, totalLessons])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f0ff] flex items-center justify-center">
        <p className="text-xl font-semibold text-[#6b4fa1]">Loading course...</p>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#f6f0ff] flex items-center justify-center px-6">
        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-[#e7dafc] text-center">
          <h2 className="text-2xl font-bold text-[#5b3b8c]">Course not found</h2>
          <button
            onClick={() => router.push("/courses")}
            className="mt-5 rounded-2xl bg-[#8b5cf6] px-5 py-3 font-semibold text-white hover:bg-[#7c3aed]"
          >
            Go to Courses
          </button>
        </div>
      </div>
    )
  }

  const showLessons =
    isEnrolled || (role === "instructor" && course.instructor_id === userId)

  return (
    <div className="min-h-screen bg-[#f6f0ff] text-slate-900">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <button
            onClick={() => router.push("/courses")}
            className="w-fit rounded-2xl border border-[#d8c6f7] bg-white px-5 py-3 text-sm font-semibold text-[#6b4fa1] hover:bg-[#f4edff]"
          >
            ← Back to Courses
          </button>

          <div className="flex flex-wrap gap-3">
            {role === "instructor" && course.instructor_id === userId && (
              <button
                onClick={() => router.push(`/course/${course.id}/add-lesson`)}
                className="rounded-2xl bg-[#8b5cf6] px-5 py-3 text-sm font-semibold text-white hover:bg-[#7c3aed]"
              >
                + Add Lesson
              </button>
            )}

            {role === "student" && !isEnrolled && (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="rounded-2xl bg-[#8b5cf6] px-5 py-3 text-sm font-semibold text-white hover:bg-[#7c3aed] disabled:opacity-70"
              >
                {enrolling ? "Enrolling..." : "Enroll Now"}
              </button>
            )}

            {role === "student" && isEnrolled && (
              <div className="rounded-2xl bg-green-100 px-5 py-3 text-sm font-semibold text-green-700">
                Enrolled
              </div>
            )}

            {role === "student" && isEnrolled && progressPercent === 100 && (
              <button
                onClick={() => router.push(`/certificate/${course.id}`)}
                className="rounded-2xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
              >
                Download Certificate
              </button>
            )}
          </div>
        </div>

        <section className="overflow-hidden rounded-[30px] bg-gradient-to-r from-[#d8b4fe] via-[#c4b5fd] to-[#a78bfa] shadow-xl">
          <div className="grid gap-6 px-8 py-10 lg:grid-cols-[1.4fr_0.9fr] lg:items-center">
            <div>
              <div className="mb-4 flex flex-wrap gap-3">
                <span className="rounded-full bg-white/25 px-4 py-1 text-sm font-medium text-white">
                  {course.category || "Programming"}
                </span>
                <span className="rounded-full bg-white/25 px-4 py-1 text-sm font-medium text-white">
                  {showLessons ? "Full Access" : "Enroll Required"}
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold leading-tight text-white">
                {course.title}
              </h1>

              <p className="mt-4 max-w-2xl text-base md:text-lg leading-7 text-white/90">
                {course.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-4">
                <div className="rounded-2xl bg-white/20 px-5 py-4 text-white backdrop-blur">
                  <p className="text-sm text-white/80">Lessons</p>
                  <p className="mt-1 text-2xl font-bold">{totalLessons}</p>
                </div>

                <div className="rounded-2xl bg-white/20 px-5 py-4 text-white backdrop-blur">
                  <p className="text-sm text-white/80">Completed</p>
                  <p className="mt-1 text-2xl font-bold">{completedCount}</p>
                </div>

                <div className="rounded-2xl bg-white/20 px-5 py-4 text-white backdrop-blur">
                  <p className="text-sm text-white/80">Progress</p>
                  <p className="mt-1 text-2xl font-bold">{progressPercent}%</p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] bg-white/20 p-5 backdrop-blur">
              {course.thumbnail_url ? (
                <img
                  src={course.thumbnail_url}
                  alt={course.title}
                  className="h-64 w-full rounded-[24px] object-cover"
                />
              ) : (
                <div className="flex h-64 w-full items-center justify-center rounded-[24px] bg-white/20 text-white">
                  <div className="text-center">
                    <p className="text-sm uppercase tracking-[0.25em] text-white/80">
                      LearnSphere
                    </p>
                    <p className="mt-3 text-6xl font-bold">
                      {course.title.slice(0, 1).toUpperCase()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.6fr]">
          <aside className="space-y-6">
            <div className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-[#e7dafc]">
              <h2 className="text-2xl font-bold text-[#5b3b8c]">Course Progress</h2>
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Overall Progress</span>
                  <span className="font-semibold text-[#6b4fa1]">
                    {progressPercent}%
                  </span>
                </div>

                <div className="h-3 w-full rounded-full bg-[#eadcff]">
                  <div
                    className="h-3 rounded-full bg-[#8b5cf6]"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <p className="mt-3 text-sm text-slate-600">
                  {completedCount} of {totalLessons} lessons completed
                </p>
              </div>
            </div>

            <div className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-[#e7dafc]">
              <h2 className="text-2xl font-bold text-[#5b3b8c]">Enrollment Status</h2>
              <p className="mt-4 text-slate-600">
                {showLessons
                  ? "You have access to this course."
                  : "Enroll in this course to unlock all lessons."}
              </p>
            </div>
          </aside>

          <div className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-[#e7dafc]">
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[#5b3b8c]">Course Lessons</h2>
                <p className="mt-1 text-slate-600">
                  {showLessons
                    ? "Open lessons and track your progress."
                    : "Enroll to access course lessons."}
                </p>
              </div>

              <div className="rounded-2xl bg-[#f3ebff] px-4 py-2 text-sm font-semibold text-[#6b4fa1]">
                {totalLessons} Total Lessons
              </div>
            </div>

            {!showLessons ? (
              <div className="rounded-3xl border border-dashed border-[#d9c8f3] bg-[#faf7ff] px-6 py-14 text-center">
                <h3 className="text-xl font-semibold text-[#5b3b8c]">
                  Enrollment Required
                </h3>
                <p className="mt-2 text-slate-600">
                  Please enroll in this course to unlock lessons and track progress.
                </p>
                {role === "student" && (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="mt-5 rounded-2xl bg-[#8b5cf6] px-5 py-3 font-semibold text-white hover:bg-[#7c3aed] disabled:opacity-70"
                  >
                    {enrolling ? "Enrolling..." : "Enroll Now"}
                  </button>
                )}
              </div>
            ) : lessons.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#d9c8f3] bg-[#faf7ff] px-6 py-14 text-center">
                <h3 className="text-xl font-semibold text-[#5b3b8c]">
                  No lessons added yet
                </h3>
              </div>
            ) : (
              <div className="space-y-5">
                {lessons.map((lesson, index) => {
                  const isCompleted = completedLessons.includes(lesson.id)
                  const isActionLoading = actionLoadingId === lesson.id

                  return (
                    <div
                      key={lesson.id}
                      className="rounded-[24px] border border-[#ebdefd] bg-[#fcfaff] p-5 transition hover:shadow-md"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="flex gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e9ddff] text-lg font-bold text-[#6b4fa1]">
                            {index + 1}
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="text-xl font-bold text-[#5b3b8c]">
                                {lesson.title}
                              </h3>

                              {isCompleted && (
                                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                  Completed
                                </span>
                              )}
                            </div>

                            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                              {lesson.content}
                            </p>
                          </div>
                        </div>

                        {role === "student" && (
                          <div className="flex shrink-0 items-center gap-3">
                            <button
                              onClick={() => markComplete(lesson.id)}
                              disabled={isCompleted || isActionLoading}
                              className={`rounded-2xl px-5 py-3 text-sm font-semibold text-white transition ${
                                isCompleted
                                  ? "bg-green-500 cursor-not-allowed"
                                  : "bg-[#8b5cf6] hover:bg-[#7c3aed]"
                              } disabled:opacity-80`}
                            >
                              {isCompleted
                                ? "Completed"
                                : isActionLoading
                                ? "Saving..."
                                : "Mark Complete"}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}