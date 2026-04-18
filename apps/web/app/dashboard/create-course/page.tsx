"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { supabase } from "../../../lib/supabase"

export default function CreateCoursePage() {
  const router = useRouter()

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("Programming")
  const [thumbnailUrl, setThumbnailUrl] = useState("")
  const [loading, setLoading] = useState(false)

  const handleCreateCourse = async () => {
    if (!title.trim() || !description.trim()) {
      alert("Please fill in title and description")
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

    const { error } = await supabase.from("courses").insert([
      {
        title,
        description,
        category,
        thumbnail_url: thumbnailUrl || null,
        instructor_id: user.id,
      },
    ])

    setLoading(false)

    if (error) {
      alert(error.message)
      return
    }

    alert("Course created successfully")
    router.push("/courses")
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
              Create New Course
            </h1>
            <p className="mt-2 text-[#7d69a7]">
              Build a polished course with category, description, and visual identity.
            </p>
          </div>

          <button
            onClick={() => router.push("/")}
            className="w-fit rounded-2xl border border-[#d9c8f3] bg-white px-5 py-3 font-semibold text-[#6b4fa1] transition hover:bg-[#f3ebff]"
          >
            ← Back Home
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
              Course Information
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Fill in the details below to create a professional course page.
            </p>

            <div className="mt-8 space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#6b4fa1]">
                  Course Title
                </label>
                <input
                  type="text"
                  placeholder="Enter course title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none transition focus:border-[#8b5cf6] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#6b4fa1]">
                  Description
                </label>
                <textarea
                  placeholder="Write a short course description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none transition focus:border-[#8b5cf6] focus:bg-white"
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#6b4fa1]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none transition focus:border-[#8b5cf6] focus:bg-white"
                  >
                    <option>Programming</option>
                    <option>Web Development</option>
                    <option>AI</option>
                    <option>Cloud</option>
                    <option>Database</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#6b4fa1]">
                    Thumbnail URL
                  </label>
                  <input
                    type="text"
                    placeholder="Paste image URL"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    className="w-full rounded-2xl border border-[#d9c8f3] bg-[#fcfaff] px-4 py-3 outline-none transition focus:border-[#8b5cf6] focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={handleCreateCourse}
                  disabled={loading}
                  className="rounded-2xl bg-[#8b5cf6] px-6 py-3 font-semibold text-white transition hover:bg-[#7c3aed] disabled:opacity-70"
                >
                  {loading ? "Creating..." : "Create Course"}
                </button>

                <button
                  onClick={() => router.push("/courses")}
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

              <div className="mt-5 rounded-[24px] bg-white/20 p-4 backdrop-blur">
                <div className="mb-4 flex h-44 items-center justify-center rounded-[20px] bg-white/20 overflow-hidden">
                  {thumbnailUrl ? (
                    <img
                      src={thumbnailUrl}
                      alt="Thumbnail preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-5xl font-bold">
                      {title ? title.slice(0, 1).toUpperCase() : "L"}
                    </span>
                  )}
                </div>

                <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                  {category}
                </span>

                <h3 className="mt-4 text-2xl font-bold">
                  {title || "Your Course Title"}
                </h3>

                <p className="mt-3 text-sm leading-6 text-white/90">
                  {description || "Your course description preview will appear here."}
                </p>
              </div>
            </div>

            <div className="rounded-[30px] bg-white p-6 shadow-sm ring-1 ring-[#eadcff]">
              <h3 className="text-xl font-bold text-[#5b3b8c]">Tips</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li>Use a clear and short course title.</li>
                <li>Add a meaningful category for filtering.</li>
                <li>Use a thumbnail to make the course card more attractive.</li>
                <li>Write a description that explains what students will learn.</li>
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}