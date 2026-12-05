import type { Metadata } from "next";
import { Albert_Sans } from "next/font/google";
import "./globals.css";
import { BOOTSTRAP_SCRIPT } from "@/features/theme-lab/applyOverrides";
import { ThemeLabLoader } from "@/features/theme-lab/ThemeLabLoader";
import { SAMPLE_CATALOG_VERSION } from "@events/repo";
import { ConsentBar, type GaSettings } from "@/features/analytics/ConsentBar";
import { getRuntimeConfig } from "@/config/runtimeConfig";

// Theme lab writes into the repo, so it only ships with next dev
const themeLab = process.env.NODE_ENV === "development";

function isMocking(): boolean {
  try {
    return getRuntimeConfig().mocking;
  } catch {
    return false;
  }
}

/** Session recording is for test users on sample data only: MSW on and a Clarity project set. */
function recordingProjectId(): string | null {
  const projectId = process.env.CLARITY_PROJECT_ID;
  return projectId && isMocking() ? projectId : null;
}

/** GA4 wherever a measurement id is set; each environment has its own. */
function gaSettings(): GaSettings | null {
  const measurementId = process.env.GA_MEASUREMENT_ID;
  if (!measurementId) return null;
  const mocking = isMocking();
  return { measurementId, dataSource: mocking ? "mocks" : "api", catalogVersion: mocking ? SAMPLE_CATALOG_VERSION : "api" };
}

// One family for headings and body text, as in the gold-green theme
const albertSans = Albert_Sans({
  variable: "--font-albert-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wydarzenia",
  description:
    "Sprawdź, co dzieje się w twoim mieście. Wydarzenia na wybrane dni na liście i na mapie.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const clarityProjectId = recordingProjectId();
  const ga = gaSettings();
  return (
    <html
      lang="pl"
      className={albertSans.variable}
      // The theme lab script sets token overrides on <html> before hydration
      suppressHydrationWarning={themeLab}
    >
      {themeLab && (
        <head>
          <script dangerouslySetInnerHTML={{ __html: BOOTSTRAP_SCRIPT }} />
        </head>
      )}
      <body>
        {children}
        {(clarityProjectId || ga) && <ConsentBar clarityProjectId={clarityProjectId} ga={ga} />}
        {themeLab && <ThemeLabLoader />}
      </body>
    </html>
  );
}
