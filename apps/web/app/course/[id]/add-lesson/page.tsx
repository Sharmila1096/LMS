"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { supabase } from "../../../../lib/supabase"

export default function AddLessonPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params?.id as string

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)

  const handleAddLesson = async () => {
    if (!title.trim() || !content.trim()) {
      alert("Please fill all fields")
      return
    }

    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user

    if (!user) {
      alert("Please login first")
      setLoading(false)
      router.push("/login")
      return
    }

    const { data: courseData } = await supabase
      .from("courses")
      .select("instructor_id")
      .eq("id", courseId)
      .maybeSingle()

    if (!courseData || courseData.instructor_id !== user.id) {
      alert("Only the course instructor can add lessons")
      setLoading(false)
      return
    }

    const { error } = await supabase.from("lessons").insert([
      {
        course_id: courseId,
        title,
        content,
      },
    ])

    setLoading(false)

    if (error) {
      alert(error.message)
      return
    }

    alert("Lesson added successfully")
    router.push(`/course/${courseId}`)
  }

  return (
    <div className="min-h-screen bg-[#f6f0ff] px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold text-[#5b3b8c]">
              Add New Lesson
            </h1>
            <p className="mt-2 text-[#7d69a7]">
              Create a structured lesson and attach it to your course.
            </p>
          </div>

          <button
            onClick={() => router.push(`/course/${courseId}`)}
            className="w-fit rounded-2xl border border-[#d9c8f3] bg-white px-5 py-3 font-semibold text-[#6b4fa1] transition hover:bg-[#f3ebff]"
          >
            ← Back to Course
          </button>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="rounded-[30px] bg-white p-8 shadow-sm ring-1 ring-[#eadcff]"
          >
            <h2 className="text-2xl font-bold text-[#5b3b8c]">
              Lesson Information
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Add a clear lesson title and meaningful content for learners.
            </p>

            <div className="mt-8 space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#6b4fa1]">
                  Lesson Title
                </label>
                <input
                  type="text"
                  placeholder="Enter lesson title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none transition focus:border-[#8b5cf6] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#6b4fa1]">
                  Lesson Content
                </label>
                <textarea
                  placeholder="Write lesson content here"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={10}
                  className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none transition focus:border-[#8b5cf6] focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={handleAddLesson}
                  disabled={loading}
                  className="rounded-2xl bg-[#8b5cf6] px-6 py-3 font-semibold text-white transition hover:bg-[#7c3aed] disabled:opacity-70"
                >
                  {loading ? "Adding..." : "Add Lesson"}
                </button>

                <button
                  onClick={() => router.push(`/course/${courseId}`)}
                  className="rounded-2xl border border-[#d9c8f3] bg-white px-6 py-3 font-semibold text-[#6b4fa1] transition hover:bg-[#f3ebff]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="space-y-6"
          >
            <div className="rounded-[30px] bg-gradient-to-br from-[#d8b4fe] via-[#c4b5fd] to-[#a78bfa] p-6 text-white shadow-lg">
              <p className="text-sm uppercase tracking-[0.18em] text-white/80">
                Live Preview
              </p>

              <div className="mt-5 rounded-[24px] bg-white/20 p-5 backdrop-blur">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20 text-3xl font-bold">
                  {title ? title.slice(0, 1).toUpperCase() : "L"}
                </div>

                <h3 className="mt-5 text-2xl font-bold">
                  {title || "Your Lesson Title"}
                </h3>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/90">
                  {content || "Your lesson content preview will appear here."}
                </p>
              </div>
            </div>

            <div className="rounded-[30px] bg-white p-6 shadow-sm ring-1 ring-[#eadcff]">
              <h3 className="text-xl font-bold text-[#5b3b8c]">Tips</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li>Keep the lesson title short and meaningful.</li>
                <li>Write content in a step-by-step way for better readability.</li>
                <li>Use simple explanations so students can follow easily.</li>
                <li>Break long text into paragraphs for a cleaner lesson experience.</li>
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}