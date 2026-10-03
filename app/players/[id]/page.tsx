import { EditorialProfile } from "@/components/editorial-profile";

export default function PlayerProfile({ params }: { params: { id: string } }) {
  return <EditorialProfile id={params.id} role="player" />;
}
