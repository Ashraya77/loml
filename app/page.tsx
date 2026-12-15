import { BirthdayExperience } from "@/features/birthday/birthday-experience";
import { birthdayEditorial, birthdayScript } from "@/features/birthday/fonts";

export default function Home() {
  return <div className={`${birthdayEditorial.variable} ${birthdayScript.variable}`}><BirthdayExperience /></div>;
}
