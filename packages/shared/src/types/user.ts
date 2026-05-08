export interface UserProfile {
  id: string
  name: string
  color: string
}

export interface AwarenessUser extends UserProfile {
  clientId?: number
}
