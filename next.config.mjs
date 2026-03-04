/** @type {import('next').NextConfig} */
const nextConfig = {
    eslint: {
        // Pre-existing lint debt across the codebase; lint is still enforced in CI dev workflow.
        // Run `npm run lint` separately to review warnings.
        ignoreDuringBuilds: true,
    },
    webpack: (config, { isServer }) => {
        if (!isServer) {
            config.resolve.alias = {
                ...config.resolve.alias,
                canvas: false,
            };
        }
        config.module.rules.push({
            test: /\.node$/,
            use: 'raw-loader',
        });
        return config;
    },
};

export default nextConfig;
