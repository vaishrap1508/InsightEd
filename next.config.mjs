/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['images.unsplash.com', 'avatar.vercel.sh']
  },
  devIndicators: {
    position: "top-right",
  },
};

export default nextConfig;
