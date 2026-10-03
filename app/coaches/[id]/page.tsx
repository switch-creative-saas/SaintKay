import { EditorialProfile } from "@/components/editorial-profile";

export default function CoachProfile({ params }: { params: { id: string } }) {
  return <EditorialProfile id={params.id} role="coach" />;
}
