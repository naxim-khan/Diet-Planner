import type { Metadata } from "next";
import { ReactNode } from "react";
import "./globals.css";

import localFont from "next/font/local";
import { Inter, IBM_Plex_Serif } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const IbmPlexSerif = IBM_Plex_Serif({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-ibm-plex-serif'
});

const ibmPLexSans = localFont({
  src: [
    { path: '/fonts/IBMPlexSans-Regular.ttf', weight: '400', style: 'normal' },
    { path: '/fonts/IBMPlexSans-Medium.ttf', weight: '500', style: 'normal' },
    { path: '/fonts/IBMPlexSans-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: '/fonts/IBMPlexSans-Bold.ttf', weight: '700', style: 'normal' },
  ]
});

const bebasNeue = localFont({
  src: [
    { path: '/fonts/BebasNeue-Regular.ttf', weight: "400", style: "normal" },
  ],
  variable: "--bebas-neue",
});

export const metadata: Metadata = {
  title: "AI Personalized Diet Planner | Smart Meal Planning App",
  description: "Get a personalized meal plan tailored to your health goals. Our AI-powered diet planner helps you eat smarter, feel better, and stay fit.",
  keywords: [
    "diet planner", 
    "meal planner", 
    "personalized diet plan", 
    "healthy eating", 
    "nutrition tracker", 
    "fitness goals", 
    "AI diet generator"
  ],
  icons: {
    icon: "./img/LOGO.png",
    shortcut: "./img/LOGO.png",
    apple: "./img/LOGO.png",
  },
  openGraph: {
    title: "AI Diet Planner - Smart Personalized Meal Plans",
    description: "Build your ideal meal plan based on your goals, health needs, and dietary preferences. Start your health journey today.",
    url: "https://your-domain.com", // 🔁 Replace with your real domain
    type: "website",
    images: [
      {
        url: "/img/LOGO.png",
        width: 800,
        height: 600,
        alt: "Personalized Diet Planner Logo"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Personalized Diet Planner",
    description: "Eat better with a meal plan made just for you. Built with AI for real health results.",
    images: ["/img/LOGO.png"]
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true
    }
  }
};

const RootLayout = ({ children }: { children: ReactNode }) => {
  return (
    <html lang="en">
      <head>
        <meta
          name="google-site-verification"
          content="nDvElDBuo4429FmAToBQ-P-5es5MuQt5E3L_epb755k"
        />
        <meta name="author" content="Nazeem Khan" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body
        className={`${inter.variable} ${IbmPlexSerif.variable}`}
      >
        {children}
      </body>
    </html>
  )
}

export default RootLayout;