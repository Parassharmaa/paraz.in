import { Analytics } from "@vercel/analytics/react";
import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Newsreader } from "next/font/google";
import { GeistMono } from "geist/font/mono";

import { GradientMesh } from "@/components/gradient-mesh";
import { NavBar } from "@/components/nav-bar";
import { ThemeProvider } from "@/components/theme-provider";
import { RESUME_DATA } from "@/data/resume-data";
import "./globals.css";
import type React from "react";

const SITE_URL = RESUME_DATA.personalWebsiteUrl;

export const metadata: Metadata = {
	metadataBase: new URL(SITE_URL),
	title: {
		default: `${RESUME_DATA.name} | ${RESUME_DATA.about}`,
		template: `%s | ${RESUME_DATA.name}`,
	},
	description: RESUME_DATA.summary,
	applicationName: RESUME_DATA.name,
	authors: [{ name: RESUME_DATA.name, url: SITE_URL }],
	creator: RESUME_DATA.name,
	alternates: {
		canonical: "/",
		types: { "application/rss+xml": "/feed.xml" },
	},
	openGraph: {
		type: "website",
		siteName: RESUME_DATA.name,
		locale: "en_US",
		url: SITE_URL,
		title: `${RESUME_DATA.name} | ${RESUME_DATA.about}`,
		description: RESUME_DATA.summary,
	},
	twitter: {
		card: "summary_large_image",
		creator: "@int2float",
	},
	robots: {
		index: true,
		follow: true,
		googleBot: { index: true, follow: true, "max-image-preview": "large" },
	},
};

export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "#ffffff" },
		{ media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
	],
};

const hankenGrotesk = Hanken_Grotesk({
	subsets: ["latin"],
	display: "swap",
	variable: "--font-hanken-grotesk",
});

const newsreader = Newsreader({
	subsets: ["latin"],
	display: "swap",
	variable: "--font-newsreader",
	style: ["normal", "italic"],
});

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html
			lang="en"
			suppressHydrationWarning
			className={`${hankenGrotesk.variable} ${GeistMono.variable} ${newsreader.variable}`}
		>
			<head>
				<script
					dangerouslySetInnerHTML={{
						__html: `(function(){try{var d=document.documentElement;var t=localStorage.getItem('theme');if(t==='light'){d.classList.add('light')}else if(t==='dark'){d.classList.remove('light')}else if(window.matchMedia('(prefers-color-scheme:light)').matches){d.classList.add('light')}}catch(e){}})()`,
					}}
				/>
			</head>
			<body>
				<ThemeProvider>
					<GradientMesh />
					<NavBar />
					{children}
				</ThemeProvider>
			</body>
			<Analytics />
		</html>
	);
}
