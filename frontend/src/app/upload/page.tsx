'use client'
import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, Check, X, Loader2, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Background from '@/components/layout/Background'
import Sidebar from '@/components/layout/Sidebar'
import { api } from '@/services/api'

interface UploadedFile { name: string; chunks: number; status: 'done' | 'error'; error?: string }

export default function UploadPage() {
  const [dragging,  setDragging]  = useState(false)
  const [uploading, setUploading] = useState(false)
  const [files,     setFiles]     = useState<UploadedFile[]>([])

  const processFile = async (file: File) => {
    setUploading(true)
    try {
      const res = await api.upload(file)
      setFiles(prev => [...prev, { name: file.name, chunks: res.chunks_indexed, status: 'done' }])
    } catch (e: any) {
      setFiles(prev => [...prev, { name: file.name, chunks: 0, status: 'error', error: e.message }])
    } finally {
      setUploading(false)
    }
  }

  const successCount = files.filter(f => f.status === 'done').length

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    Array.from(e.dataTransfer.files).forEach(processFile)
  }, [])

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    Array.from(e.target.files ?? []).forEach(processFile)
  }

  return (
    <main className="flex h-screen overflow-hidden" style={{ background: '#08090b' }}>
      <Background />
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center px-6 h-12 shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span className="text-[13px] font-medium text-zinc-200">Documents</span>
        </div>

        <div className="px-8 py-10">
          <div className="max-w-[680px] mx-auto">
            <div className="mb-8">
              <h1 className="text-[20px] font-semibold tracking-tight text-zinc-100">Knowledge base</h1>
              <p className="text-[13px] text-zinc-500 mt-1">
                Upload PDFs or text files to index them for retrieval-augmented answers.
              </p>
            </div>

            {/* Drop zone */}
            <label
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className="flex flex-col items-center justify-center gap-3 px-6 py-12 rounded-lg cursor-pointer transition-colors"
              style={{
                background: dragging ? 'rgba(99,102,241,0.04)' : 'rgba(255,255,255,0.015)',
                border: `1px dashed ${dragging ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.1)'}`,
              }}
            >
              <input type="file" accept=".pdf,.txt" multiple onChange={onFileInput} className="hidden" />
              <div className="w-9 h-9 rounded-md flex items-center justify-center"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}>
                {uploading
                  ? <Loader2 size={16} className="text-indigo-400 animate-spin" strokeWidth={2}/>
                  : <Upload size={16} className="text-zinc-400" strokeWidth={2}/>}
              </div>
              <div className="text-center">
                <p className="text-[13px] text-zinc-300 font-medium">
                  {dragging ? 'Release to upload' : 'Drop files or click to browse'}
                </p>
                <p className="text-[11.5px] text-zinc-600 mt-1">PDF, TXT · 20MB max</p>
              </div>
            </label>

            {/* Uploaded files */}
            <AnimatePresence>
              {files.length > 0 && (
                <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="mt-8">
                  <div className="text-[10px] uppercase tracking-[0.08em] font-semibold text-zinc-600 mb-2 px-1">
                    Indexed · {files.length}
                  </div>
                  <div className="rounded-lg overflow-hidden" style={{
                    background: 'rgba(255,255,255,0.015)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    {files.map((f, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 px-3.5 h-11"
                        style={{
                          borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.04)',
                        }}
                      >
                        <FileText size={13} strokeWidth={1.75} className="text-zinc-500 shrink-0"/>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] text-zinc-200 truncate">{f.name}</p>
                          <p className="text-[11px] text-zinc-600">
                            {f.status === 'done' ? `${f.chunks} chunks indexed` : f.error}
                          </p>
                        </div>
                        {f.status === 'done'
                          ? <Check size={13} strokeWidth={2.5} className="text-emerald-500 shrink-0"/>
                          : <X     size={13} strokeWidth={2.5} className="text-red-400 shrink-0"/>}
                      </div>
                    ))}
                  </div>

                  {successCount > 0 && (
                    <motion.div
                      initial={{ opacity:0, y:4 }}
                      animate={{ opacity:1, y:0 }}
                      transition={{ delay: 0.15 }}
                      className="mt-4 flex items-center justify-between px-3.5 py-3 rounded-lg"
                      style={{
                        background: 'rgba(99,102,241,0.04)',
                        border: '1px solid rgba(99,102,241,0.18)',
                      }}
                    >
                      <p className="text-[12.5px] text-zinc-300">
                        <span className="text-indigo-300 font-medium">
                          {successCount} file{successCount > 1 ? 's' : ''} ready.
                        </span>{' '}
                        <span className="text-zinc-500">Ask Axon anything about them.</span>
                      </p>
                      <Link href="/chat">
                        <button className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12px] font-medium text-white transition-colors hover:bg-indigo-500"
                          style={{ background: '#6366f1' }}>
                          Open chat <ArrowRight size={12} strokeWidth={2}/>
                        </button>
                      </Link>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </main>
  )
}
