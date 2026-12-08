import { Film } from "@/components/site/home/film";
import { Promises } from "@/components/site/home/promises";
import {
  Doors,
  FamiliesBand,
  FinalCta,
  LearnBand,
  MembershipBand,
  ProjectsBand,
  RepairsMenu,
  Seasons,
  StartHere,
} from "@/components/site/home/sections";
import { Statement } from "@/components/site/home/statement";
import { home } from "@/content/site";

export default function HomePage() {
  return (
    <>
      <Film />
      <Statement text={home.statement} />
      <Promises />
      <StartHere />
      <RepairsMenu />
      <MembershipBand />
      <FamiliesBand />
      <Seasons />
      <LearnBand />
      <ProjectsBand />
      <Doors />
      <FinalCta />
    </>
  );
}
