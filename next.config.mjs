/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.blob.vercel-storage.com" },
      { protocol: "https", hostname: "**" },
    ],
  },
  async redirects() {
    return [
      { source: "/basta-orangevin-systembolaget", destination: "/orange", permanent: true },
      { source: "/basta-pet-nat-systembolaget", destination: "/pet-nat", permanent: true },
      // Barguiden gäller hela Sverige sedan 2026-11-11.
      { source: "/basta-naturvinsbarer-stockholm", destination: "/naturvinsbarer#stockholm", permanent: true },
      // Svarssidor som konkurrerade med en guidesida om samma fråga leder dit (2026-12-01).
      ...Object.entries({
        "billigt-naturvin-under-200-kr": "/basta-naturvin-under-200-kr",
        "naturvin-for-nyborjare": "/basta-naturvin-for-nyborjare",
        "pet-nat-och-bubbel": "/bubbel",
        "basta-orangevin": "/orange",
      }).map(([slug, destination]) => ({ source: `/svar/${slug}`, destination, permanent: true })),
      ...["tranan-stockholm", "stockholm-ost-chark"]
        .map((slug) => ({ source: `/naturvinsbarer/${slug}`, destination: "/naturvinsbarer", permanent: true })),
    ];
  },
};

export default nextConfig;
