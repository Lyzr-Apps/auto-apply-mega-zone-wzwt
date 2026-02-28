'use client'

import React from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Briefcase, Send, TrendingUp, Clock, Rocket, Loader2, CheckCircle, AlertCircle, FileText } from 'lucide-react'

interface ApplicationPackage {
  job_title: string
  company_name: string
  location: string
  portal_source: string
  match_score: number
  job_description_summary: string
  experience_level: string
  salary_range: string
  key_requirements: string[]
  tailored_resume: string
  cover_letter: string
  ats_keywords: string[]
  skill_match_score: number
  skill_gaps: string[]
  match_explanation: string
}

interface Submission {
  job_title: string
  company_name: string
  portal: string
  status: string
  submission_id: string
  submitted_at: string
  tracking_url: string
  notes: string
}

interface DashboardSectionProps {
  applicationPackages: ApplicationPackage[]
  submissions: Submission[]
  loading: boolean
  profileComplete: boolean
  onFindJobs: () => void
  onNavigate: (screen: string) => void
  sampleMode: boolean
}

const samplePackages: ApplicationPackage[] = [
  { job_title: 'Senior Frontend Engineer', company_name: 'Stripe', location: 'San Francisco, CA', portal_source: 'LinkedIn', match_score: 92, job_description_summary: 'Build next-gen payment UI', experience_level: 'Senior', salary_range: '$180k-$220k', key_requirements: ['React', 'TypeScript', 'GraphQL'], tailored_resume: '', cover_letter: '', ats_keywords: ['React', 'TypeScript'], skill_match_score: 88, skill_gaps: ['GraphQL'], match_explanation: 'Strong match based on React expertise.' },
  { job_title: 'Full Stack Developer', company_name: 'Notion', location: 'Remote', portal_source: 'Indeed', match_score: 85, job_description_summary: 'Build productivity tools', experience_level: 'Mid-Senior', salary_range: '$150k-$190k', key_requirements: ['Node.js', 'React', 'PostgreSQL'], tailored_resume: '', cover_letter: '', ats_keywords: ['Node.js', 'React'], skill_match_score: 82, skill_gaps: ['PostgreSQL optimization'], match_explanation: 'Good match with strong fundamentals.' },
  { job_title: 'Software Engineer', company_name: 'Vercel', location: 'Remote', portal_source: 'Lever', match_score: 78, job_description_summary: 'Work on Next.js platform', experience_level: 'Mid', salary_range: '$140k-$175k', key_requirements: ['Next.js', 'Vercel', 'Edge Functions'], tailored_resume: '', cover_letter: '', ats_keywords: ['Next.js'], skill_match_score: 75, skill_gaps: ['Edge Functions'], match_explanation: 'Aligned with Next.js experience.' },
]

const sampleSubmissions: Submission[] = [
  { job_title: 'Senior Frontend Engineer', company_name: 'Stripe', portal: 'LinkedIn', status: 'submitted', submission_id: 'sub_001', submitted_at: '2026-02-27T10:30:00Z', tracking_url: '', notes: 'Application submitted successfully' },
  { job_title: 'Full Stack Developer', company_name: 'Notion', portal: 'Indeed', status: 'under_review', submission_id: 'sub_002', submitted_at: '2026-02-26T14:00:00Z', tracking_url: '', notes: 'Under review by hiring team' },
]

function getStatusColor(status: string) {
  const s = (status ?? '').toLowerCase()
  if (s.includes('submit')) return 'bg-blue-100 text-blue-800 border-blue-200'
  if (s.includes('review')) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  if (s.includes('accept') || s.includes('success')) return 'bg-green-100 text-green-800 border-green-200'
  if (s.includes('reject') || s.includes('fail')) return 'bg-red-100 text-red-800 border-red-200'
  return 'bg-muted text-muted-foreground border-border'
}

export default function DashboardSection({ applicationPackages, submissions, loading, profileComplete, onFindJobs, onNavigate, sampleMode }: DashboardSectionProps) {
  const packages = sampleMode ? samplePackages : applicationPackages
  const subs = sampleMode ? sampleSubmissions : submissions
  const jobsMatched = packages.length
  const appsSent = subs.length
  const avgScore = packages.length > 0 ? Math.round(packages.reduce((sum, p) => sum + (p?.match_score ?? 0), 0) / packages.length) : 0
  const pendingReviews = packages.filter(p => !subs.some(s => s?.job_title === p?.job_title && s?.company_name === p?.company_name)).length

  const stats = [
    { label: 'Jobs Matched', value: jobsMatched, icon: Briefcase, color: 'text-blue-600' },
    { label: 'Applications Sent', value: appsSent, icon: Send, color: 'text-green-600' },
    { label: 'Avg Match Score', value: `${avgScore}%`, icon: TrendingUp, color: 'text-purple-600' },
    { label: 'Pending Review', value: pendingReviews, icon: Clock, color: 'text-amber-600' },
  ]

  const recentApps = subs.slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Your job search command center</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`p-2.5 rounded-xl bg-muted/50 ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] overflow-hidden">
        <div className="bg-gradient-to-r from-primary/5 via-primary/3 to-transparent p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Rocket className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Find & Prepare Applications</h2>
                <p className="text-sm text-muted-foreground">AI matches jobs, tailors resumes, and prepares cover letters</p>
              </div>
            </div>
            <Button onClick={onFindJobs} disabled={loading} className="rounded-[0.875rem] px-6">
              {loading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Searching...</>
              ) : (
                <><Rocket className="mr-2 h-4 w-4" /> Launch Search</>
              )}
            </Button>
          </div>
        </div>
      </Card>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
              <CardContent className="p-5 space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!profileComplete && !sampleMode && (
        <Card className="backdrop-blur-[16px] bg-white/75 border border-amber-200/50 rounded-[0.875rem]">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium">Complete your profile for better results</p>
                <p className="text-xs text-muted-foreground mt-0.5">Add your resume and preferences to get personalized job matches</p>
              </div>
              <Button variant="outline" size="sm" className="rounded-[0.875rem]" onClick={() => onNavigate('profile')}>
                Go to Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Recent Applications</CardTitle>
            {recentApps.length > 0 && (
              <Button variant="ghost" size="sm" className="text-xs" onClick={() => onNavigate('applications')}>
                View All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {recentApps.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No applications yet</p>
              <p className="text-xs text-muted-foreground mt-1">Run a job search to get started</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[280px]">
              <div className="space-y-2">
                {recentApps.map((app, idx) => (
                  <div key={app?.submission_id ?? idx} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-background">
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{app?.job_title ?? 'Untitled'}</p>
                        <p className="text-xs text-muted-foreground">{app?.company_name ?? 'Unknown'} -- {app?.portal ?? ''}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className={`text-xs rounded-full px-2.5 py-0.5 ${getStatusColor(app?.status ?? '')}`}>
                      {app?.status ?? 'unknown'}
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
