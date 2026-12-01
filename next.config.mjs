// Static export: every page is built once (when you publish) and served as plain files.
// This keeps the AWS bill close to zero and makes pages fast and Google-friendly.
export default {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};
