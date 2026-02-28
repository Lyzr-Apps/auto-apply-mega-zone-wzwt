'use client'

import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { ChevronDown, ChevronUp, MapPin, Briefcase, FileText, Edit, Send, Loader2, AlertCircle, CheckCircle, Star, Tag } from 'lucide-react'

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

interface ReviewSectionProps {
  applicationPackages: ApplicationPackage[]
  selectedJobs: Set<number>
  onToggleSelection: (index: number) => void
  onSelectAll: () => void
  onDeselectAll: () => void
  onAutoApply: () => void
  onUpdatePackage: (index: number, updates: Partial<ApplicationPackage>) => void
  applyLoading: boolean
  sampleMode: boolean
}

const samplePackages: ApplicationPackage[] = [
  { job_title: 'Senior Frontend Engineer', company_name: 'Stripe', location: 'San Francisco, CA', portal_source: 'LinkedIn', match_score: 92, job_description_summary: 'Build and maintain Stripe\'s next-generation payment UI components. Work closely with design and product teams to deliver world-class user experiences.', experience_level: 'Senior', salary_range: '$180k-$220k', key_requirements: ['React', 'TypeScript', 'GraphQL', 'Design Systems', 'Performance Optimization'], tailored_resume: 'Alex Chen\nSenior Frontend Engineer\n\nExperienced engineer with 7+ years building scalable React applications. Led design system initiatives at two startups. Expert in TypeScript, performance optimization, and modern build tools.', cover_letter: 'Dear Hiring Manager,\n\nI am excited to apply for the Senior Frontend Engineer position at Stripe. With 7+ years of experience building React applications at scale, I am confident I can contribute to your payment UI initiatives.\n\nBest regards,\nAlex Chen', ats_keywords: ['React', 'TypeScript', 'GraphQL', 'Design Systems', 'CI/CD'], skill_match_score: 88, skill_gaps: ['GraphQL expertise', 'Payment systems domain'], match_explanation: 'Strong match based on React and TypeScript expertise. Design system experience aligns well with role requirements.' },
  { job_title: 'Full Stack Developer', company_name: 'Notion', location: 'Remote', portal_source: 'Indeed', match_score: 85, job_description_summary: 'Join Notion\'s engineering team to build productivity features used by millions. Full stack role with emphasis on frontend innovation.', experience_level: 'Mid-Senior', salary_range: '$150k-$190k', key_requirements: ['Node.js', 'React', 'PostgreSQL', 'Real-time collaboration', 'API Design'], tailored_resume: 'Alex Chen\nFull Stack Developer\n\nVersatile engineer with frontend focus and strong backend capabilities. Proficient in Node.js, React, and database optimization.', cover_letter: 'Dear Hiring Manager,\n\nI am writing to express my interest in the Full Stack Developer role at Notion. My experience building collaborative web applications aligns perfectly with your team\'s mission.\n\nBest regards,\nAlex Chen', ats_keywords: ['Node.js', 'React', 'PostgreSQL', 'REST API', 'WebSocket'], skill_match_score: 82, skill_gaps: ['Real-time collaboration systems', 'PostgreSQL advanced optimization'], match_explanation: 'Good overall match. Strong frontend skills with adequate backend experience.' },
  { job_title: 'Software Engineer', company_name: 'Vercel', location: 'Remote', portal_source: 'Lever', match_score: 78, job_description_summary: 'Work on the Next.js framework and Vercel platform. Focus on developer experience, edge computing, and serverless infrastructure.', experience_level: 'Mid', salary_range: '$140k-$175k', key_requirements: ['Next.js', 'Edge Functions', 'Serverless', 'Open Source', 'Developer Tools'], tailored_resume: 'Alex Chen\nSoftware Engineer\n\nPassionate about developer tools and modern web frameworks. Extensive Next.js experience with contributions to the ecosystem.', cover_letter: 'Dear Hiring Manager,\n\nI am thrilled about the opportunity to work on Next.js at Vercel. As an avid user and advocate of the framework, I would love to contribute to its continued success.\n\nBest regards,\nAlex Chen', ats_keywords: ['Next.js', 'Vercel', 'Edge Computing', 'Serverless', 'TypeScript'], skill_match_score: 75, skill_gaps: ['Edge Functions', 'Serverless architecture depth', 'Open source contribution history'], match_explanation: 'Aligned with Next.js experience but lacking depth in edge computing and serverless.' },
]

function getScoreColor(score: number) {
  if (score >= 80) return 'bg-green-100 text-green-800 border-green-200'
  if (score >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  return 'bg-red-100 text-red-800 border-red-200'
}

function getScoreBg(score: number) {
  if (score >= 80) return 'bg-green-500'
  if (score >= 60) return 'bg-yellow-500'
  return 'bg-red-500'
}

export default function ReviewSection({ applicationPackages, selectedJobs, onToggleSelection, onSelectAll, onDeselectAll, onAutoApply, onUpdatePackage, applyLoading, sampleMode }: ReviewSectionProps) {
  const [expandedCard, setExpandedCard] = useState<number | null>(null)
  const [editingResume, setEditingResume] = useState<number | null>(null)
  const [editingCover, setEditingCover] = useState<number | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const packages = sampleMode ? samplePackages : applicationPackages
  const selectedCount = selectedJobs.size

  if (packages.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Review Applications</h1>
          <p className="text-muted-foreground text-sm mt-1">Review AI-prepared application packages</p>
        </div>
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
          <CardContent className="py-16 text-center">
            <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No applications to review</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">Run a job search from the Dashboard to populate application packages here.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Review Applications</h1>
          <p className="text-muted-foreground text-sm mt-1">{packages.length} application packages ready for review</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-[0.875rem] text-xs" onClick={onSelectAll}>Select All</Button>
          <Button variant="outline" size="sm" className="rounded-[0.875rem] text-xs" onClick={onDeselectAll}>Deselect All</Button>
        </div>
      </div>

      <ScrollArea className="h-[calc(100vh-260px)]">
        <div className="space-y-4 pr-3">
          {packages.map((pkg, idx) => {
            const isExpanded = expandedCard === idx
            const isSelected = selectedJobs.has(idx)
            return (
              <Card key={idx} className={`backdrop-blur-[16px] bg-white/75 border rounded-[0.875rem] transition-all ${isSelected ? 'border-primary/40 shadow-md' : 'border-white/[0.18]'}`}>
                <CardContent className="p-0">
                  <div className="p-5">
                    <div className="flex items-start gap-3">
                      <Checkbox checked={isSelected} onCheckedChange={() => onToggleSelection(idx)} className="mt-1" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-base">{pkg?.job_title ?? 'Untitled'}</h3>
                            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
                              <Briefcase className="h-3.5 w-3.5" /> {pkg?.company_name ?? 'Unknown'}
                              <span className="text-muted-foreground/40 mx-1">|</span>
                              <MapPin className="h-3.5 w-3.5" /> {pkg?.location ?? ''}
                            </p>
                          </div>
                          <Badge variant="outline" className={`text-xs font-semibold rounded-full px-3 py-1 ${getScoreColor(pkg?.match_score ?? 0)}`}>
                            {pkg?.match_score ?? 0}% match
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-3">
                          <Badge variant="secondary" className="text-xs rounded-full">{pkg?.portal_source ?? ''}</Badge>
                          <Badge variant="secondary" className="text-xs rounded-full">{pkg?.experience_level ?? ''}</Badge>
                          <Badge variant="secondary" className="text-xs rounded-full">{pkg?.salary_range ?? ''}</Badge>
                          <div className="flex items-center gap-1 ml-auto">
                            <Star className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">Skill: {pkg?.skill_match_score ?? 0}%</span>
                          </div>
                        </div>

                        <p className="text-sm text-muted-foreground mt-3">{pkg?.job_description_summary ?? ''}</p>
                      </div>
                    </div>

                    <Button variant="ghost" size="sm" className="w-full mt-3 text-xs" onClick={() => setExpandedCard(isExpanded ? null : idx)}>
                      {isExpanded ? <><ChevronUp className="mr-1 h-3.5 w-3.5" /> Hide Details</> : <><ChevronDown className="mr-1 h-3.5 w-3.5" /> View Details</>}
                    </Button>
                  </div>

                  {isExpanded && (
                    <div className="px-5 pb-5 space-y-4 border-t border-border/50 pt-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Match Explanation</p>
                        <p className="text-sm">{pkg?.match_explanation ?? ''}</p>
                      </div>

                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Key Requirements</p>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.isArray(pkg?.key_requirements) && pkg.key_requirements.map((req, i) => (
                            <Badge key={i} variant="outline" className="text-xs rounded-full">{req}</Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">ATS Keywords</p>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.isArray(pkg?.ats_keywords) && pkg.ats_keywords.map((kw, i) => (
                            <Badge key={i} className="text-xs rounded-full bg-primary/10 text-primary border-0">
                              <Tag className="h-3 w-3 mr-1" />{kw}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {Array.isArray(pkg?.skill_gaps) && pkg.skill_gaps.length > 0 && (
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Skill Gaps</p>
                          <div className="flex flex-wrap gap-1.5">
                            {pkg.skill_gaps.map((gap, i) => (
                              <Badge key={i} variant="outline" className="text-xs rounded-full border-amber-200 text-amber-700 bg-amber-50">
                                <AlertCircle className="h-3 w-3 mr-1" />{gap}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <Separator />

                      <Collapsible>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="w-full justify-between text-xs">
                            <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" /> Tailored Resume</span>
                            <ChevronDown className="h-3.5 w-3.5" />
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="mt-2">
                            {editingResume === idx ? (
                              <div className="space-y-2">
                                <Textarea value={pkg?.tailored_resume ?? ''} onChange={(e) => onUpdatePackage(idx, { tailored_resume: e.target.value })} rows={10} className="text-xs font-mono rounded-[0.875rem]" />
                                <Button size="sm" variant="outline" className="text-xs rounded-[0.875rem]" onClick={() => setEditingResume(null)}>
                                  <CheckCircle className="mr-1 h-3 w-3" /> Done Editing
                                </Button>
                              </div>
                            ) : (
                              <div className="relative">
                                <pre className="text-xs bg-muted/40 p-4 rounded-xl whitespace-pre-wrap font-sans">{pkg?.tailored_resume ?? 'No resume generated'}</pre>
                                <Button size="sm" variant="ghost" className="absolute top-2 right-2 text-xs h-7" onClick={() => setEditingResume(idx)}>
                                  <Edit className="h-3 w-3 mr-1" /> Edit
                                </Button>
                              </div>
                            )}
                          </div>
                        </CollapsibleContent>
                      </Collapsible>

                      <Collapsible>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="w-full justify-between text-xs">
                            <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" /> Cover Letter</span>
                            <ChevronDown className="h-3.5 w-3.5" />
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="mt-2">
                            {editingCover === idx ? (
                              <div className="space-y-2">
                                <Textarea value={pkg?.cover_letter ?? ''} onChange={(e) => onUpdatePackage(idx, { cover_letter: e.target.value })} rows={10} className="text-xs font-mono rounded-[0.875rem]" />
                                <Button size="sm" variant="outline" className="text-xs rounded-[0.875rem]" onClick={() => setEditingCover(null)}>
                                  <CheckCircle className="mr-1 h-3 w-3" /> Done Editing
                                </Button>
                              </div>
                            ) : (
                              <div className="relative">
                                <pre className="text-xs bg-muted/40 p-4 rounded-xl whitespace-pre-wrap font-sans">{pkg?.cover_letter ?? 'No cover letter generated'}</pre>
                                <Button size="sm" variant="ghost" className="absolute top-2 right-2 text-xs h-7" onClick={() => setEditingCover(idx)}>
                                  <Edit className="h-3 w-3 mr-1" /> Edit
                                </Button>
                              </div>
                            )}
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </ScrollArea>

      {selectedCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/80 backdrop-blur-lg border-t border-border">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <p className="text-sm font-medium">{selectedCount} application{selectedCount > 1 ? 's' : ''} selected</p>
            <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
              <DialogTrigger asChild>
                <Button className="rounded-[0.875rem] px-6">
                  <Send className="mr-2 h-4 w-4" /> Auto-Apply Selected ({selectedCount})
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[0.875rem]">
                <DialogHeader>
                  <DialogTitle>Confirm Auto-Apply</DialogTitle>
                  <DialogDescription>
                    You are about to submit {selectedCount} application{selectedCount > 1 ? 's' : ''} through connected job portals. This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2">
                  <Button variant="outline" className="rounded-[0.875rem]" onClick={() => setConfirmOpen(false)}>Cancel</Button>
                  <Button className="rounded-[0.875rem]" disabled={applyLoading} onClick={() => { setConfirmOpen(false); onAutoApply(); }}>
                    {applyLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</> : <><Send className="mr-2 h-4 w-4" /> Confirm & Apply</>}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      )}
    </div>
  )
}
