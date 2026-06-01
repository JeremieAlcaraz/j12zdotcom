import type { PublicUserProfileDto } from "@jeremie/domain"
import SoftPublicProfileView from "./SoftPublicProfileView"

type PublicProfileViewProps = {
  profile: PublicUserProfileDto
}

export default function PublicProfileView({ profile }: PublicProfileViewProps) {
  return <SoftPublicProfileView profile={profile} />
}
