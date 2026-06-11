// Domain types for Testimonial
// Shared across packages (domain package)

export type TestimonialOfferType = 'formation' | 'coaching' | 'ateliers'

export type TestimonialStatus = 'pending' | 'approved' | 'rejected'

export interface Testimonial {
  id: string
  userId: string | null
  quote: string
  author: string
  role?: string
  rating: number
  photo?: string
  offerTypes: TestimonialOfferType[]
  offerSlugs?: string[]
  videoUrl?: string
  videoDuration?: number
  avatar?: string
  status: TestimonialStatus
  moderatedBy?: string
  moderatedAt?: Date
  moderationReason?: string
  createdAt: Date
  updatedAt: Date
}

export interface TestimonialRepository {
  findApproved(options?: {
    limit?: number
    offerSlugs?: string[]
    offerTypes?: TestimonialOfferType[]
  }): Promise<Testimonial[]>

  findApprovedByUser(userId: string): Promise<Testimonial[]>

  findById(id: string): Promise<Testimonial | null>

  findPending(options?: { limit?: number }): Promise<Testimonial[]>

  create(input: CreateTestimonialInput): Promise<Testimonial>

  moderate(id: string, input: ModerateTestimonialInput): Promise<Testimonial | null>
}

export interface CreateTestimonialInput {
  userId: string
  quote: string
  author: string
  role?: string
  rating: number
  photo?: string
  offerTypes: TestimonialOfferType[]
  offerSlugs?: string[]
  videoUrl?: string
  videoDuration?: number
  avatar?: string
}

export interface ModerateTestimonialInput {
  action: 'approve' | 'reject'
  moderatedBy: string
  reason?: string
}