'use client'

import React, { useState, useRef } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { Upload, User, Save, CheckCircle, FileText, Loader2, X, Linkedin, Globe } from 'lucide-react'
import { uploadFiles } from '@/lib/aiAgent'

interface ProfileData {
  name: string
  email: string
  experienceLevel: string
  preferredTitles: string
  preferredLocations: string
  resumeText: string
  resumeFileName: string
}

interface ProfileSectionProps {
  profile: ProfileData
  onUpdateProfile: (updates: Partial<ProfileData>) => void
  onSaveProfile: () => void
  sampleMode: boolean
}

const sampleProfile: ProfileData = {
  name: 'Alex Chen',
  email: 'alex.chen@email.com',
  experienceLevel: 'senior',
  preferredTitles: 'Frontend Engineer, Full Stack Developer, Software Engineer',
  preferredLocations: 'San Francisco, Remote, New York',
  resumeText: 'Experienced software engineer with 7+ years building web applications using React, TypeScript, Node.js, and cloud technologies. Led frontend teams at two startups. Strong background in performance optimization and design systems.',
  resumeFileName: 'alex_chen_resume.pdf',
}

const connectedAccounts = [
  { name: 'LinkedIn', icon: Linkedin, connected: true, description: 'Job matching & applications' },
  { name: 'Indeed', icon: Globe, connected: false, description: 'Job board integration' },
  { name: 'Lever', icon: Globe, connected: true, description: 'ATS portal access' },
  { name: 'Greenhouse', icon: Globe, connected: false, description: 'ATS portal access' },
]

export default function ProfileSection({ profile, onUpdateProfile, onSaveProfile, sampleMode }: ProfileSectionProps) {
  const [uploading, setUploading] = useState(false)
  const [saved, setSaved] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const displayProfile = sampleMode ? sampleProfile : profile

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const result = await uploadFiles(file)
      if (result?.success) {
        onUpdateProfile({
          resumeFileName: file.name,
          resumeText: `Resume uploaded: ${file.name}. File ready for analysis.`,
        })
      }
    } catch {
      // Upload failed silently
    } finally {
      setUploading(false)
    }
  }

  const handleSave = () => {
    onSaveProfile()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">Set up your profile for personalized job matching</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
            <CardHeader className="pb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <Upload className="h-4 w-4" /> Resume
              </CardTitle>
              <CardDescription>Upload your resume for AI-powered tailoring</CardDescription>
            </CardHeader>
            <CardContent>
              <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.txt" className="hidden" onChange={handleFileUpload} />
              {displayProfile.resumeFileName ? (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/40 border border-border/50">
                  <div className="p-2 rounded-lg bg-green-100">
                    <FileText className="h-5 w-5 text-green-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{displayProfile.resumeFileName}</p>
                    <p className="text-xs text-muted-foreground">Resume uploaded successfully</p>
                  </div>
                  {!sampleMode && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onUpdateProfile({ resumeFileName: '', resumeText: '' })}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading || sampleMode}
                  className="w-full border-2 border-dashed border-border/60 rounded-xl p-8 text-center hover:border-primary/40 hover:bg-muted/20 transition-all cursor-pointer"
                >
                  {uploading ? (
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
                  ) : (
                    <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  )}
                  <p className="text-sm font-medium">{uploading ? 'Uploading...' : 'Click to upload resume'}</p>
                  <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX, or TXT</p>
                </button>
              )}
            </CardContent>
          </Card>

          <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
            <CardHeader className="pb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4" /> Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs font-medium">Full Name</Label>
                  <Input id="name" placeholder="John Doe" value={displayProfile.name} onChange={(e) => onUpdateProfile({ name: e.target.value })} disabled={sampleMode} className="rounded-[0.875rem]" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-medium">Email</Label>
                  <Input id="email" type="email" placeholder="john@example.com" value={displayProfile.email} onChange={(e) => onUpdateProfile({ email: e.target.value })} disabled={sampleMode} className="rounded-[0.875rem]" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="expLevel" className="text-xs font-medium">Experience Level</Label>
                <Select value={displayProfile.experienceLevel} onValueChange={(val) => onUpdateProfile({ experienceLevel: val })} disabled={sampleMode}>
                  <SelectTrigger className="rounded-[0.875rem]">
                    <SelectValue placeholder="Select experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entry">Entry Level</SelectItem>
                    <SelectItem value="mid">Mid Level</SelectItem>
                    <SelectItem value="senior">Senior</SelectItem>
                    <SelectItem value="lead">Lead / Principal</SelectItem>
                    <SelectItem value="executive">Executive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="titles" className="text-xs font-medium">Preferred Job Titles</Label>
                <Input id="titles" placeholder="Frontend Engineer, Full Stack Developer" value={displayProfile.preferredTitles} onChange={(e) => onUpdateProfile({ preferredTitles: e.target.value })} disabled={sampleMode} className="rounded-[0.875rem]" />
                <p className="text-xs text-muted-foreground">Separate multiple titles with commas</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="locations" className="text-xs font-medium">Preferred Locations</Label>
                <Input id="locations" placeholder="San Francisco, Remote, New York" value={displayProfile.preferredLocations} onChange={(e) => onUpdateProfile({ preferredLocations: e.target.value })} disabled={sampleMode} className="rounded-[0.875rem]" />
                <p className="text-xs text-muted-foreground">Separate multiple locations with commas</p>
              </div>

              {!sampleMode && (
                <div className="pt-2">
                  <Button onClick={handleSave} className="rounded-[0.875rem] px-6">
                    {saved ? <><CheckCircle className="mr-2 h-4 w-4" /> Saved</> : <><Save className="mr-2 h-4 w-4" /> Save Profile</>}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Connected Accounts</CardTitle>
              <CardDescription>Job portals linked to your profile</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {connectedAccounts.map((account) => (
                <div key={account.name} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-background">
                      <account.icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{account.name}</p>
                      <p className="text-xs text-muted-foreground">{account.description}</p>
                    </div>
                  </div>
                  <Switch checked={account.connected} disabled />
                </div>
              ))}
              <p className="text-xs text-muted-foreground text-center pt-2">Portal connections are managed by AI agents</p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Profile Completeness</CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const fields = [
                  { label: 'Name', done: !!(displayProfile.name) },
                  { label: 'Email', done: !!(displayProfile.email) },
                  { label: 'Experience', done: !!(displayProfile.experienceLevel) },
                  { label: 'Job Titles', done: !!(displayProfile.preferredTitles) },
                  { label: 'Locations', done: !!(displayProfile.preferredLocations) },
                  { label: 'Resume', done: !!(displayProfile.resumeFileName) },
                ]
                const completed = fields.filter(f => f.done).length
                const pct = Math.round((completed / fields.length) * 100)
                return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{completed}/{fields.length} complete</span>
                      <span className="font-semibold">{pct}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-primary rounded-full h-2 transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="space-y-1.5 pt-1">
                      {fields.map((f) => (
                        <div key={f.label} className="flex items-center gap-2 text-xs">
                          <CheckCircle className={`h-3.5 w-3.5 ${f.done ? 'text-green-600' : 'text-muted-foreground/30'}`} />
                          <span className={f.done ? 'text-foreground' : 'text-muted-foreground'}>{f.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })()}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
