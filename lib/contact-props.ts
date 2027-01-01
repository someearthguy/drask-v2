type AnchorProps = {
  href: string
  target?: string
  rel?: string
}

/** External links (WhatsApp, Maps) open in a new tab. */
export function externalLinkProps(href: string): AnchorProps {
  return { href, target: "_blank", rel: "noopener noreferrer" }
}
