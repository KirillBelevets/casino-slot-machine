import type { Metadata } from "next";
import "./globals.css";
import {
  Inter,
  Orbitron,
  Chakra_Petch,
  Press_Start_2P,
} from "next/font/google";

const inter = Inter({ subsets: ["latin"] });
const orbitron = Orbitron({ subsets: ["latin"], variable: "--font-orbitron" });
const chakraPetch = Chakra_Petch({
  weight: ["300", "400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-chakra-petch",
});
const pressStart2P = Press_Start_2P({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-press-start-2p",
});

export const metadata: Metadata = {
  title: "CASINO SLOT MACHINE",
  description:
    "A full-stack casino slot machine game with the house that always wins!",
  icons: {
    icon: "/casino-icon.svg",
    shortcut: "/casino-icon.svg",
    apple: "/casino-icon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} ${orbitron.variable} ${chakraPetch.variable} ${pressStart2P.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
