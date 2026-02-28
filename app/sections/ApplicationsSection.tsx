'use client'

import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { ChevronDown, ChevronUp, ExternalLink, FileText, Filter, Briefcase } from 'lucide-react'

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

interface ApplicationPackage {
  job_title: string
  company_name: string
  match_score: number
  portal_source: string
}

interface ApplicationsSectionProps {
  submissions: Submission[]
  applicationPackages: ApplicationPackage[]
  sampleMode: boolean
}

const sampleSubmissions: Submission[] = [
  { job_title: 'Senior Frontend Engineer', company_name: 'Stripe', portal: 'LinkedIn', status: 'submitted', submission_id: 'sub_001', submitted_at: '2026-02-27T10:30:00Z', tracking_url: 'https://linkedin.com/jobs/track/001', notes: 'Application submitted successfully via LinkedIn Easy Apply' },
  { job_title: 'Full Stack Developer', company_name: 'Notion', portal: 'Indeed', status: 'under_review', submission_id: 'sub_002', submitted_at: '2026-02-26T14:00:00Z', tracking_url: 'https://indeed.com/track/002', notes: 'Under review by hiring team. Expected response within 1-2 weeks.' },
  { job_title: 'Software Engineer', company_name: 'Vercel', portal: 'Lever', status: 'interview_scheduled', submission_id: 'sub_003', submitted_at: '2026-02-25T09:15:00Z', tracking_url: 'https://lever.co/track/003', notes: 'Phone screen scheduled for March 3rd at 2:00 PM PST.' },
  { job_title: 'Frontend Developer', company_name: 'Figma', portal: 'Greenhouse', status: 'submitted', submission_id: 'sub_004', submitted_at: '2026-02-24T16:45:00Z', tracking_url: '', notes: 'Application submitted through Greenhouse ATS' },
  { job_title: 'React Engineer', company_name: 'Shopify', portal: 'LinkedIn', status: 'rejected', submission_id: 'sub_005', submitted_at: '2026-02-20T11:00:00Z', tracking_url: '', notes: 'Position filled. Recruiter suggested applying for upcoming Q2 openings.' },
]

function getStatusColor(status: string) {
  const s = (status ?? '').toLowerCase().replace(/[_\s]/g, '')
  if (s.includes('submit')) return 'bg-blue-100 text-blue-800 border-blue-200'
  if (s.includes('review') || s.includes('pending')) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  if (s.includes('interview') || s.includes('schedule')) return 'bg-purple-100 text-purple-800 border-purple-200'
  if (s.includes('accept') || s.includes('offer') || s.includes('success')) return 'bg-green-100 text-green-800 border-green-200'
  if (s.includes('reject') || s.includes('fail') || s.includes('decline')) return 'bg-red-100 text-red-800 border-red-200'
  return 'bg-muted text-muted-foreground border-border'
}

function formatDate(dateStr: string) {
  if (!dateStr) return '--'
  try {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function formatStatus(status: string) {
  return (status ?? '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export default function ApplicationsSection({ submissions, applicationPackages, sampleMode }: ApplicationsSectionProps) {
  const [statusFilter, setStatusFilter] = useState('all')
  const [portalFilter, setPortalFilter] = useState('all')
  const [expandedRow, setExpandedRow] = useState<number | null>(null)

  const subs = sampleMode ? sampleSubmissions : submissions

  const portals = Array.from(new Set(subs.map(s => s?.portal).filter(Boolean)))
  const statuses = Array.from(new Set(subs.map(s => s?.status).filter(Boolean)))

  const filtered = subs.filter(sub => {
    if (statusFilter !== 'all' && sub?.status !== statusFilter) return false
    if (portalFilter !== 'all' && sub?.portal !== portalFilter) return false
    return true
  })

  const getMatchScore = (sub: Submission) => {
    const pkg = applicationPackages.find(p => p?.job_title === sub?.job_title && p?.company_name === sub?.company_name)
    return pkg?.match_score
  }

  if (subs.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Applications Tracker</h1>
          <p className="text-muted-foreground text-sm mt-1">Track all your job applications</p>
        </div>
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
          <CardContent className="py-16 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No applications yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">Applications will appear here after you auto-apply to jobs from the Review screen.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Applications Tracker</h1>
        <p className="text-muted-foreground text-sm mt-1">{subs.length} total application{subs.length !== 1 ? 's' : ''}</p>
      </div>

      <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem]">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">Filters:</span>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] h-8 text-xs rounded-[0.875rem]">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {statuses.map(s => (
                  <SelectItem key={s} value={s}>{formatStatus(s)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={portalFilter} onValueChange={setPortalFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs rounded-[0.875rem]">
                <SelectValue placeholder="All Portals" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Portals</SelectItem>
                {portals.map(p => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(statusFilter !== 'all' || portalFilter !== 'all') && (
              <Button variant="ghost" size="sm" className="text-xs h-8" onClick={() => { setStatusFilter('all'); setPortalFilter('all'); }}>
                Clear
              </Button>
            )}
            <span className="text-xs text-muted-foreground ml-auto">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] overflow-hidden">
        <ScrollArea className="max-h-[calc(100vh-300px)]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-xs font-medium">Company</TableHead>
                <TableHead className="text-xs font-medium">Role</TableHead>
                <TableHead className="text-xs font-medium">Portal</TableHead>
                <TableHead className="text-xs font-medium">Date</TableHead>
                <TableHead className="text-xs font-medium">Status</TableHead>
                <TableHead className="text-xs font-medium text-right">Match</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((sub, idx) => {
                const matchScore = getMatchScore(sub)
                const isExpanded = expandedRow === idx
                return (
                  <React.Fragment key={sub?.submission_id ?? idx}>
                    <TableRow className="cursor-pointer hover:bg-muted/30" onClick={() => setExpandedRow(isExpanded ? null : idx)}>
                      <TableCell className="text-sm font-medium">{sub?.company_name ?? '--'}</TableCell>
                      <TableCell className="text-sm">{sub?.job_title ?? '--'}</TableCell>
                      <TableCell><Badge variant="secondary" className="text-xs rounded-full">{sub?.portal ?? '--'}</Badge></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(sub?.submitted_at ?? '')}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-xs rounded-full px-2.5 ${getStatusColor(sub?.status ?? '')}`}>
                          {formatStatus(sub?.status ?? '')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium">
                        {matchScore != null ? `${matchScore}%` : '--'}
                      </TableCell>
                      <TableCell>
                        {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </TableCell>
                    </TableRow>
                    {isExpanded && (
                      <TableRow className="hover:bg-transparent">
                        <TableCell colSpan={7} className="bg-muted/20 p-0">
                          <div className="p-4 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Submission ID</p>
                                <p className="text-sm font-mono">{sub?.submission_id ?? '--'}</p>
                              </div>
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Submitted At</p>
                                <p className="text-sm">{formatDate(sub?.submitted_at ?? '')}</p>
                              </div>
                            </div>
                            {sub?.notes && (
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Notes</p>
                                <p className="text-sm">{sub.notes}</p>
                              </div>
                            )}
                            {sub?.tracking_url && (
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Tracking</p>
                                <a href={sub.tracking_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                                  View on portal <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                )
              })}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  )
}
