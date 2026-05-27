import type {
  CreatePublicUserProfileInput,
  PublicUserProfile,
  UpdatePublicUserProfileInput,
} from "./public-profile.types"

export interface PublicUserProfileRepository {
  getByUserId(userId: string): Promise<PublicUserProfile | null>
  getPublicByProfileName(profileName: string): Promise<PublicUserProfile | null>
  getByProfileName(profileName: string): Promise<PublicUserProfile | null>
  create(input: CreatePublicUserProfileInput): Promise<PublicUserProfile>
  updateByUserId(userId: string, patch: UpdatePublicUserProfileInput): Promise<PublicUserProfile>
  publishByUserId(userId: string): Promise<PublicUserProfile>
  unpublishByUserId(userId: string): Promise<PublicUserProfile>
}
