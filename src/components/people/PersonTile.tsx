import Link from "next/link";
import { Portrait } from "@/components/ui/Portrait";
import { roleOf, type PersonSummary } from "@/lib/content-shared";

export function PersonTile({ person, showBio = false }: { person: PersonSummary; showBio?: boolean }) {
  return (
    <Link href={`/our-people/${person.slug}`} className="person-tile">
      <Portrait src={person.portrait} name={person.name} sizes="(min-width: 1100px) 22vw, (min-width: 700px) 30vw, 45vw" />
      <span className="person-tile__role">{roleOf(person.role).label}</span>
      <span className="person-tile__name">{person.name}</span>
      {showBio && <span className="person-tile__bio">{person.shortBio}</span>}
    </Link>
  );
}
