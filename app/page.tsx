'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Home, User, FileText, BarChart3, Zap, Bell, ChevronLeft, ChevronRight, Loader2, Target, Lightbulb, BookOpen, AlertCircle, Bot } from 'lucide-react'

import DashboardSection from './sections/DashboardSection'
import ProfileSection from './sections/ProfileSection'
import ReviewSection from './sections/ReviewSection'
import ApplicationsSection from './sections/ApplicationsSection'

const MANAGER_AGENT_ID = '69a29832b465805dc60ec97f'
const AUTO_APPLY_AGENT_ID = '69a29832e5f04a341499c6b1'

const THEME_VARS = {
  '--background': '0 0% 100%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 98%',
  '--card-foreground': '222 47% 11%',
  '--primary': '222 47% 11%',
  '--primary-foreground': '210 40% 98%',
  '--secondary': '210 40% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--accent': '210 40% 92%',
  '--accent-foreground': '222 47% 11%',
  '--muted': '210 40% 94%',
  '--muted-foreground': '215 16% 47%',
  '--border': '214 32% 91%',
  '--input': '214 32% 85%',
  '--destructive': '0 84% 60%',
} as React.CSSProperties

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

interface SkillCategory {
  category_name: string
  score: number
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

interface ProfileData {
  name: string
  email: string
  experienceLevel: string
  preferredTitles: string
  preferredLocations: string
  resumeText: string
  resumeFileName: string
}

const defaultProfile: ProfileData = {
  name: '', email: '', experienceLevel: '', preferredTitles: '', preferredLocations: '', resumeText: '', resumeFileName: '',
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'review', label: 'Review', icon: FileText },
  { id: 'applications', label: 'Applications', icon: BarChart3 },
  { id: 'skills', label: 'Skills Hub', icon: Zap },
]

const agentsList = [
  { id: MANAGER_AGENT_ID, name: 'Job Application Manager', role: 'Orchestrates job search, resume tailoring, and skill analysis' },
  { id: AUTO_APPLY_AGENT_ID, name: 'Auto-Apply Agent', role: 'Submits applications to job portals' },
  { id: '69a29812dd5a942ec2a6e75e', name: 'Job Matcher Agent', role: 'Finds and matches relevant jobs (sub-agent)' },
  { id: '69a298120082f39a3a37ce5f', name: 'Resume & Cover Letter Agent', role: 'Tailors resumes and writes cover letters (sub-agent)' },
  { id: '69a298123ce1cadc5d8c9933', name: 'Skill Analyzer Agent', role: 'Analyzes skills and identifies gaps (sub-agent)' },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function SkillsHubInline({ overallScore, categories, recommendations, sampleMode }: {
  overallScore: number
  categories: SkillCategory[]
  recommendations: string[]
  sampleMode: boolean
}) {
  const sampleCategories: SkillCategory[] = [
    { category_name: 'Frontend Development', score: 92 },
    { category_name: 'Backend Development', score: 78 },
    { category_name: 'System Design', score: 70 },
    { category_name: 'DevOps & CI/CD', score: 65 },
    { category_name: 'Communication', score: 85 },
  ]
  const sampleRecs = [
    'Deepen GraphQL knowledge with advanced query optimization patterns',
    'Build a serverless project to strengthen edge computing skills',
    'Contribute to an open-source Next.js plugin for portfolio visibility',
    'Take a PostgreSQL performance tuning course',
  ]

  const displayScore = sampleMode ? 82 : overallScore
  const displayCats = sampleMode ? sampleCategories : categories
  const displayRecs = sampleMode ? sampleRecs : recommendations
  const hasCats = Array.isArray(displayCats) && displayCats.length > 0
  const hasRecs = Array.isArray(displayRecs) && displayRecs.length > 0

  if (!sampleMode && !hasCats && !hasRecs && displayScore === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Skills Hub</h1>
          <p className="text-muted-foreground text-sm mt-1">Understand your skills and identify areas for growth</p>
        </div>
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
          <CardContent className="py-16 text-center">
            <Zap className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No skill data yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">Run a job search from the Dashboard to see your skill analysis and recommendations.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Skills Hub</h1>
        <p className="text-muted-foreground text-sm mt-1">Your skill profile based on AI analysis</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
          <CardContent className="p-6 flex flex-col items-center justify-center">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">Overall Skill Score</p>
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
                <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--primary))" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(displayScore / 100) * 327} 327`} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{displayScore}</span>
                <span className="text-xs text-muted-foreground">/ 100</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-3">
              {displayScore >= 80 ? 'Excellent' : displayScore >= 60 ? 'Good' : 'Needs Improvement'}
            </p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4" /> Skill Categories
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {hasCats ? displayCats.map((cat, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{cat?.category_name ?? 'Unknown'}</span>
                  <span className="text-muted-foreground">{cat?.score ?? 0}%</span>
                </div>
                <Progress value={cat?.score ?? 0} className="h-2.5 rounded-full" />
              </div>
            )) : (
              <p className="text-sm text-muted-foreground text-center py-4">No categories available</p>
            )}
          </CardContent>
        </Card>
      </div>
      {hasRecs && (
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="h-4 w-4" /> Top Recommendations
            </CardTitle>
            <CardDescription>AI-powered suggestions to improve your profile</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {displayRecs.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30">
                  <div className="p-1.5 rounded-lg bg-primary/10 mt-0.5">
                    <BookOpen className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <p className="text-sm">{rec}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default function Page() {
  const [activeScreen, setActiveScreen] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [applyLoading, setApplyLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [profile, setProfile] = useState<ProfileData>(defaultProfile)
  const [applicationPackages, setApplicationPackages] = useState<ApplicationPackage[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [overallSkillScore, setOverallSkillScore] = useState(0)
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([])
  const [topRecommendations, setTopRecommendations] = useState<string[]>([])
  const [selectedJobs, setSelectedJobs] = useState<Set<number>>(new Set())

  useEffect(() => {
    try {
      const saved = localStorage.getItem('jobpilot_profile')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && typeof parsed === 'object') setProfile(prev => ({ ...prev, ...parsed }))
      }
      const savedSubs = localStorage.getItem('jobpilot_submissions')
      if (savedSubs) {
        const parsed = JSON.parse(savedSubs)
        if (Array.isArray(parsed)) setSubmissions(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  const saveProfile = useCallback(() => {
    try { localStorage.setItem('jobpilot_profile', JSON.stringify(profile)) } catch { /* ignore */ }
  }, [profile])

  const updateProfile = useCallback((updates: Partial<ProfileData>) => {
    setProfile(prev => ({ ...prev, ...updates }))
  }, [])

  const profileComplete = !!(profile.name && profile.email && profile.resumeFileName)

  const handleFindJobs = useCallback(async () => {
    setLoading(true)
    setError(null)
    setActiveAgentId(MANAGER_AGENT_ID)
    try {
      const message = `Find jobs and prepare application packages for the following candidate:\n\nName: ${profile.name || 'Job Seeker'}\nExperience Level: ${profile.experienceLevel || 'mid'}\nPreferred Job Titles: ${profile.preferredTitles || 'Software Engineer'}\nPreferred Locations: ${profile.preferredLocations || 'Remote'}\nResume: ${profile.resumeText || 'Experienced software engineer with strong web development skills.'}`
      const result = await callAIAgent(message, MANAGER_AGENT_ID)
      if (result?.success && result?.response?.status === 'success') {
        const data = result.response.result
        const packages = Array.isArray(data?.application_packages) ? data.application_packages : []
        setApplicationPackages(packages)
        setOverallSkillScore(data?.overall_skill_score ?? 0)
        setSkillCategories(Array.isArray(data?.skill_categories) ? data.skill_categories : [])
        setTopRecommendations(Array.isArray(data?.top_recommendations) ? data.top_recommendations : [])
        setSelectedJobs(new Set())
        if (packages.length > 0) setActiveScreen('review')
      } else {
        setError(result?.response?.message ?? 'Failed to fetch job matches. Please try again.')
      }
    } catch {
      setError('An error occurred while searching for jobs. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [profile])

  const handleAutoApply = useCallback(async () => {
    if (selectedJobs.size === 0) return
    setApplyLoading(true)
    setError(null)
    setActiveAgentId(AUTO_APPLY_AGENT_ID)
    try {
      const selectedPackages = Array.from(selectedJobs).map(idx => applicationPackages[idx]).filter(Boolean)
      const message = `Auto-apply to the following jobs with their prepared application packages:\n\n${JSON.stringify(selectedPackages, null, 2)}`
      const result = await callAIAgent(message, AUTO_APPLY_AGENT_ID)
      if (result?.success && result?.response?.status === 'success') {
        const data = result.response.result
        const newSubs = Array.isArray(data?.submissions) ? data.submissions : []
        const allSubs = [...submissions, ...newSubs]
        setSubmissions(allSubs)
        try { localStorage.setItem('jobpilot_submissions', JSON.stringify(allSubs)) } catch { /* ignore */ }
        setSelectedJobs(new Set())
        setActiveScreen('applications')
      } else {
        setError(result?.response?.message ?? 'Failed to submit applications. Please try again.')
      }
    } catch {
      setError('An error occurred while submitting applications. Please try again.')
    } finally {
      setApplyLoading(false)
      setActiveAgentId(null)
    }
  }, [selectedJobs, applicationPackages, submissions])

  const toggleSelection = useCallback((index: number) => {
    setSelectedJobs(prev => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }, [])

  const selectAll = useCallback(() => {
    const pkgs = sampleMode ? [] : applicationPackages
    setSelectedJobs(new Set(pkgs.map((_, i) => i)))
  }, [applicationPackages, sampleMode])

  const deselectAll = useCallback(() => setSelectedJobs(new Set()), [])

  const updatePackage = useCallback((index: number, updates: Partial<ApplicationPackage>) => {
    setApplicationPackages(prev => prev.map((pkg, i) => i === index ? { ...pkg, ...updates } : pkg))
  }, [])

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        <div className="flex h-screen overflow-hidden">
          <aside className={cn('flex flex-col bg-card border-r border-border transition-all duration-300 flex-shrink-0', sidebarCollapsed ? 'w-[68px]' : 'w-[240px]')}>
            <div className="flex items-center gap-3 px-4 h-14 border-b border-border flex-shrink-0">
              <div className="p-1.5 rounded-lg bg-primary">
                <Zap className="h-4 w-4 text-primary-foreground" />
              </div>
              {!sidebarCollapsed && <span className="font-bold text-sm tracking-tight">JobPilot AI</span>}
            </div>
            <nav className="flex-1 py-3 px-2 space-y-1">
              {navItems.map((item) => (
                <button key={item.id} onClick={() => setActiveScreen(item.id)} className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.875rem] text-sm font-medium transition-all', activeScreen === item.id ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground')}>
                  <item.icon className="h-4 w-4 flex-shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              ))}
            </nav>
            <div className="p-2 border-t border-border flex-shrink-0">
              <button onClick={() => setSidebarCollapsed(prev => !prev)} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[0.875rem] text-xs text-muted-foreground hover:bg-muted/60 transition-colors">
                {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <><ChevronLeft className="h-4 w-4" /><span>Collapse</span></>}
              </button>
            </div>
          </aside>

          <div className="flex-1 flex flex-col overflow-hidden">
            <header className="flex items-center justify-between px-6 h-14 border-b border-border flex-shrink-0 bg-background/80 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                {activeAgentId && (
                  <Badge variant="outline" className="text-xs rounded-full animate-pulse">
                    <Loader2 className="h-3 w-3 animate-spin mr-1" /> AI Processing
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
                  <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                  <Bell className="h-4 w-4" />
                </Button>
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary" />
                </div>
              </div>
            </header>

            <main className="flex-1 overflow-y-auto">
              <div className="max-w-5xl mx-auto px-6 py-6">
                {error && (
                  <div className="mb-4 p-3 rounded-[0.875rem] bg-destructive/10 border border-destructive/20 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                    <p className="text-sm text-destructive">{error}</p>
                    <button onClick={() => setError(null)} className="ml-auto text-xs text-destructive hover:underline">Dismiss</button>
                  </div>
                )}

                {activeScreen === 'dashboard' && (
                  <DashboardSection applicationPackages={applicationPackages} submissions={submissions} loading={loading} profileComplete={profileComplete} onFindJobs={handleFindJobs} onNavigate={setActiveScreen} sampleMode={sampleMode} />
                )}
                {activeScreen === 'profile' && (
                  <ProfileSection profile={profile} onUpdateProfile={updateProfile} onSaveProfile={saveProfile} sampleMode={sampleMode} />
                )}
                {activeScreen === 'review' && (
                  <ReviewSection applicationPackages={applicationPackages} selectedJobs={selectedJobs} onToggleSelection={toggleSelection} onSelectAll={selectAll} onDeselectAll={deselectAll} onAutoApply={handleAutoApply} onUpdatePackage={updatePackage} applyLoading={applyLoading} sampleMode={sampleMode} />
                )}
                {activeScreen === 'applications' && (
                  <ApplicationsSection submissions={submissions} applicationPackages={applicationPackages} sampleMode={sampleMode} />
                )}
                {activeScreen === 'skills' && (
                  <SkillsHubInline overallScore={overallSkillScore} categories={skillCategories} recommendations={topRecommendations} sampleMode={sampleMode} />
                )}

                <Card className="mt-8 backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Bot className="h-4 w-4" /> AI Agents
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {agentsList.map((agent) => (
                        <div key={agent.id} className="flex items-center gap-2 p-2 rounded-lg">
                          <div className={cn('h-2 w-2 rounded-full flex-shrink-0', activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30')} />
                          <div className="min-w-0">
                            <p className="text-xs font-medium truncate">{agent.name}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{agent.role}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </main>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
