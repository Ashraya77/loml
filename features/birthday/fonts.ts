import localFont from "next/font/local";

export const birthdayScript = localFont({
  src: "./caveat-latin.woff2",
  variable: "--birthday-script",
  weight: "400 700",
  display: "swap",
});

export const birthdayEditorial = localFont({
  src: "./cormorant-garamond-latin.woff2",
  variable: "--birthday-editorial",
  weight: "300 700",
  display: "swap",
});
