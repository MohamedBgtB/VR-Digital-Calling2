export interface Agent {
  id: string
  name: string
  business: string
  calls: number
  resolved: number
  status: 'active' | 'paused'
  languages: string[]
  voice: string
  greeting: string
}

export interface CallLog {
  id: string
  caller: string
  language: 'Arabic' | 'English'
  duration: string
  status: 'Resolved' | 'Transferred' | 'Missed'
  business: string
  time: string
  agentName: string
}

export interface NavItem {
  id: string
  label: string
  href: string
  icon: string
}
