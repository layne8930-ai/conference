export interface AdminUser {
  id: number
  username: string
  email?: string
  role: string
  createdAt?: string
}

export interface Conference {
  id: number
  title: string
  description?: string
  agenda?: string
  speakers?: string
  location: string
  startDate: string
  endDate: string
  maxAttendees?: number
  currentCount?: number
  status: string
  registrationCount?: number
}

export interface Registration {
  id: number
  userId: number
  conferenceId: number
  ticketNumber: string
  checkinUrl: string
  checkedIn: boolean
  checkedInAt?: string
  status: string
  registeredAt: string
  user?: { id: number; username: string }
}

export interface VolunteerPosition {
  id: number
  conferenceId: number
  title: string
  description?: string
  requirements?: string
  maxCount: number
  currentCount: number
  conference?: { id: number; title: string }
}

export interface Application {
  id: number
  userId: number
  positionId: number
  status: string
  appliedAt: string
  user?: { id: number; username: string }
}

export interface CheckinResult {
  userName: string
  conferenceTitle: string
  checkedIn: boolean
  checkedInAt?: string
}
