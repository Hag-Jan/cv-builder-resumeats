/** @type {import('next').NextConfig} */
const nextConfig = {
    eslint: {
        // Pre-existing lint debt across the codebase; lint is still enforced in CI dev workflow.
        // Run `npm run lint` separately to review warnings.
        ignoreDuringBuilds: true,
    },
};

export default nextConfig;
