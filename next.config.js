import createMDX from "@next/mdx"

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // 独自ドメイン（vocaloid.reload.co.jp）で配信するため basePath は不要
  trailingSlash: true,
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  images: {
    unoptimized: true,
  },
}

const withMDX = createMDX({})

export default withMDX(nextConfig)
