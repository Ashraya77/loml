import type { Metadata } from "next";
import { BirthdayExperience } from "@/features/birthday/birthday-experience";
import { birthdayEditorial, birthdayScript } from "@/features/birthday/fonts";

export const metadata: Metadata = {
  title: "A private letter",
  robots: { index: false, follow: false, noarchive: true, noimageindex: true },
};

export default function BirthdayPage() {
  return (
    <div className={`${birthdayEditorial.variable} ${birthdayScript.variable}`}>
      <BirthdayExperience />
    </div>
  );
}
