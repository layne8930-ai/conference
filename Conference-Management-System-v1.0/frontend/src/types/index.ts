// Type definitions for the conference management system
export interface Conference {
  id: string
  cover: string
  coverImage?: string
  kicker: string
  title: string
  titleEn?: string
  when: string
  where: string
  tag: string
  spots: string
  description?: string
}

export interface Speaker {
  name: string
  nameEn?: string
  role: string
  organization: string
}

export interface AgendaItem {
  time: string
  title: string
  speaker: string
}

export interface VolunteerPost {
  id: string
  title: string
  date: string
  place: string
  capacity: string
  tags: string[]
  status: 'open' | 'closing' | 'full' | 'new'
}

export interface UserTicket {
  id: string
  conferenceName: string
  date: string
  place: string
  seat: string
  status: 'PAID' | 'FREE' | 'PENDING'
}

export type Theme = 'light' | 'dark' | 'system'
export type Locale = 'zh-CN' | 'en-US'
