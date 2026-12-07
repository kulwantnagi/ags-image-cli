# Homebrew formula for ags-image-cli.
#
# This file is the template committed to the main repo. Each release's
# `release.yml` workflow produces a fully-populated `ags-image-cli.rb` (with real
# sha256 sums, wired to that release's binaries) in `dist/` and attaches it to
# the GitHub release. Copy that generated file into your Homebrew tap
# (e.g. kulwantnagi/homebrew-tap) to publish.
#
# Users install with:
#   brew install kulwantnagi/tap/ags-image-cli
#
# Or, for a one-off install without a tap:
#   curl -fsSLO <url-to-a-generated-ags-image-cli.rb> && brew install ./ags-image-cli.rb
#
# The SHA256 placeholders below are intentionally left as-is so a wrong paste
# fails loudly (brew refuses formulae whose sha256 doesn't match).

class AgsImageCli < Formula
  desc "AGS Image CLI: GPT Image 2.6, Nano Banana 2.1 and free GPT Image 2 in the terminal"
  homepage "https://github.com/kulwantnagi/ags-image-cli"
  version "8.0.0"
  license "MIT"

  on_macos do
    if Hardware::CPU.arm?
      url "https://github.com/kulwantnagi/ags-image-cli/releases/download/v8.0.0/ags-image-cli-darwin-arm64"
      sha256 "REPLACE_WITH_SHA256_FROM_RELEASE"
    else
      url "https://github.com/kulwantnagi/ags-image-cli/releases/download/v8.0.0/ags-image-cli-darwin-x64"
      sha256 "REPLACE_WITH_SHA256_FROM_RELEASE"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "https://github.com/kulwantnagi/ags-image-cli/releases/download/v8.0.0/ags-image-cli-linux-arm64"
      sha256 "REPLACE_WITH_SHA256_FROM_RELEASE"
    else
      url "https://github.com/kulwantnagi/ags-image-cli/releases/download/v8.0.0/ags-image-cli-linux-x64"
      sha256 "REPLACE_WITH_SHA256_FROM_RELEASE"
    end
  end

  def install
    bin_name = OS.mac? ? (Hardware::CPU.arm? ? "ags-image-cli-darwin-arm64" : "ags-image-cli-darwin-x64")
                       : (Hardware::CPU.arm? ? "ags-image-cli-linux-arm64"  : "ags-image-cli-linux-x64")
    bin.install bin_name => "ags-image-cli"
  end

  test do
    assert_match version.to_s, shell_output("#{bin}/ags-image-cli --version")
  end
end
