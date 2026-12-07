import type { Metadata } from "next";
import Script from "next/script";
import { Toaster } from "sonner";
import { siteConfig } from "@/config/site";
import { InAppBrowserRedirect } from "@/components/InAppBrowserRedirect";
import { TrafficSourceCapture } from "@/components/TrafficSourceCapture";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  verification: {
    other: {
      "naver-site-verification": "41a7af7c7c52a4b3f986684ac53c5e05bbe095d3",
    },
  },
  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: "black-translucent",
    startupImage: ["/splash.png"],
  },
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#b40501" />
        <Script id="ms-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "ymnfgoeet4");`}
        </Script>
        <Script async src="https://www.googletagmanager.com/gtag/js?id=G-9G72TMN5C9" strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-9G72TMN5C9');`}
        </Script>
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1023790197339583');
            fbq('track', 'PageView');`}
        </Script>
        <Script id="karrot-pixel" strategy="afterInteractive">
          {`(function (w, d) {
            if (w.karrotPixel) return;
            var k = { stub: true, queue: [] };
            k.init = function () { k.queue.push(['init', arguments, Date.now()]); };
            k.track = function () { k.queue.push(['track', arguments, Date.now()]); };
            w.karrotPixel = k;
            var s = d.createElement('script');
            s.async = true;
            s.src = 'https://karrot-pixel.business.daangn.com/karrot-pixel.js';
            var f = d.getElementsByTagName('script')[0];
            f && f.parentNode ? f.parentNode.insertBefore(s, f) : d.head.appendChild(s);
          })(window, document);
          window.karrotPixel.init('1791179093390808001');
          window.karrotPixel.track('ViewPage');`}
        </Script>
      </head>
      <body suppressHydrationWarning className="bg-[#b40501]">
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1023790197339583&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <div style={{ maxWidth: 430, margin: "0 auto", position: "relative" }}>
          {children}
        </div>
        <Toaster position="top-center" />
        <TrafficSourceCapture />
        <InAppBrowserRedirect />
      </body>
    </html>
  );
}
