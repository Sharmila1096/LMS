"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "../../../lib/supabase"

type Course = {
  id: string
  title: string
  description: string
}

type Lesson = {
  id: string
  course_id: string
}

type Progress = {
  lesson_id: string
  completed: boolean
}

export default function CertificatePage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string

  const [course, setCourse] = useState<Course | null>(null)
  const [studentEmail, setStudentEmail] = useState("")
  const [completedLessons, setCompletedLessons] = useState<string[]>([])
  const [totalLessons, setTotalLessons] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      fetchCertificateData()
    }
  }, [id])

  const fetchCertificateData = async () => {
    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user

    if (!user) {
      router.push("/login")
      return
    }

    setStudentEmail(user.email || "Student")

    const { data: courseData, error: courseError } = await supabase
      .from("courses")
      .select("*")
      .eq("id", id)
      .maybeSingle()

    if (courseError) {
      console.log(courseError.message)
    }

    setCourse(courseData)

    const { data: lessonsData, error: lessonsError } = await supabase
      .from("lessons")
      .select("*")
      .eq("course_id", id)

    if (lessonsError) {
      console.log(lessonsError.message)
    }

    const lessons: Lesson[] = lessonsData || []
    setTotalLessons(lessons.length)

    const { data: progressData, error: progressError } = await supabase
      .from("progress")
      .select("*")
      .eq("user_id", user.id)

    if (progressError) {
      console.log(progressError.message)
    }

    const lessonIds = lessons.map((lesson) => lesson.id)

    const doneIds =
      (progressData as Progress[] | null)
        ?.filter((item) => item.completed && lessonIds.includes(item.lesson_id))
        .map((item) => item.lesson_id) || []

    setCompletedLessons(doneIds)
    setLoading(false)
  }

  const progressPercent = useMemo(() => {
    if (totalLessons === 0) return 0
    return Math.round((completedLessons.length / totalLessons) * 100)
  }, [completedLessons, totalLessons])

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f0ff] flex items-center justify-center">
        <p className="text-xl font-semibold text-[#6b4fa1]">
          Loading certificate...
        </p>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#f6f0ff] flex items-center justify-center px-4">
        <div className="rounded-[28px] bg-white p-8 shadow-sm ring-1 ring-[#eadcff] text-center">
          <h2 className="text-2xl font-bold text-[#5b3b8c]">
            Course not found
          </h2>
          <button
            onClick={() => router.push("/courses")}
            className="mt-5 rounded-2xl bg-[#8b5cf6] px-5 py-3 font-semibold text-white hover:bg-[#7c3aed]"
          >
            Back to Courses
          </button>
        </div>
      </div>
    )
  }

  if (progressPercent < 100) {
    return (
      <div className="min-h-screen bg-[#f6f0ff] flex items-center justify-center px-4">
        <div className="max-w-xl rounded-[28px] bg-white p-8 shadow-sm ring-1 ring-[#eadcff] text-center">
          <h2 className="text-3xl font-bold text-[#5b3b8c]">
            Certificate Locked
          </h2>
          <p className="mt-3 text-slate-600">
            Complete all lessons in this course to unlock your certificate.
          </p>
          <p className="mt-2 font-semibold text-[#6b4fa1]">
            Current Progress: {progressPercent}%
          </p>
          <button
            onClick={() => router.push(`/course/${id}`)}
            className="mt-6 rounded-2xl bg-[#8b5cf6] px-5 py-3 font-semibold text-white hover:bg-[#7c3aed]"
          >
            Go Back to Course
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f0ff] px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <button
            onClick={() => router.push(`/course/${id}`)}
            className="rounded-2xl border border-[#d9c8f3] bg-white px-5 py-3 font-semibold text-[#6b4fa1] hover:bg-[#f3ebff]"
          >
            ← Back to Course
          </button>

          <button
            onClick={handlePrint}
            className="rounded-2xl bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
          >
            Print / Save as PDF
          </button>
        </div>

        <div className="rounded-[36px] bg-white p-4 shadow-xl ring-1 ring-[#eadcff]">
          <div className="rounded-[32px] border-[10px] border-[#d8b4fe] bg-gradient-to-br from-white via-[#fcf8ff] to-[#f7f0ff] px-8 py-12 text-center md:px-16 md:py-16">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#8d79b4]">
              Certificate of Completion
            </p>

            <h1 className="mt-6 text-4xl font-bold text-[#5b3b8c] md:text-5xl">
              BrainBuzz
            </h1>

            <div className="mx-auto mt-6 h-1 w-32 rounded-full bg-[#c4b5fd]" />

            <p className="mt-10 text-lg text-slate-600">
              This certificate is proudly presented to
            </p>

            <h2 className="mt-4 break-words text-3xl font-bold text-[#6b4fa1] md:text-4xl">
              {studentEmail}
            </h2>

            <p className="mt-10 text-lg text-slate-600">
              for successfully completing the course
            </p>

            <h3 className="mt-4 text-3xl font-bold text-[#5b3b8c] md:text-4xl">
              {course.title}
            </h3>

            <p className="mx-auto mt-8 max-w-3xl text-base leading-7 text-slate-600">
              This certifies that the learner has completed all required lessons
              and achieved 100% progress in the above course on the BrainBuzz
              platform.
            </p>

            <div className="mt-12 grid items-end gap-8 md:grid-cols-2">
              <div className="text-center md:text-left">
                <div className="mx-auto h-[2px] w-48 bg-[#cdb7f2] md:mx-0" />
                <p className="mt-3 text-sm font-semibold text-[#6b4fa1]">
                  Student
                </p>
                <p className="text-sm text-slate-500">{studentEmail}</p>
              </div>

              <div className="text-center md:text-right">
                <div className="mx-auto h-[2px] w-48 bg-[#cdb7f2] md:ml-auto md:mr-0" />
                <p className="mt-3 text-sm font-semibold text-[#6b4fa1]">
                  Issued By
                </p>
                <p className="text-sm text-slate-500">BrainBuzz</p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <span className="rounded-full bg-[#f3ebff] px-4 py-2 text-sm font-semibold text-[#6b4fa1]">
                100% Completed
              </span>
              <span className="rounded-full bg-[#f3ebff] px-4 py-2 text-sm font-semibold text-[#6b4fa1]">
                {new Date().toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}