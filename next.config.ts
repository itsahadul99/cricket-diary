import type {NextConfig} from "next";
const nextConfig:NextConfig={images:{remotePatterns:[
 {protocol:"https",hostname:"upload.wikimedia.org"},{protocol:"https",hostname:"thumb.wikimedia.org"},
 {protocol:"https",hostname:"*.supabase.co"},{protocol:"https",hostname:"lh3.googleusercontent.com"},{protocol:"https",hostname:"**.cricapi.com"},{protocol:"https",hostname:"**.cricketdata.org"}]}};
export default nextConfig;
