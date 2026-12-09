const socials = [
  { name: "Instagram", icon: "instagram", href: "https://www.instagram.com/saintkaysports?stkn=MXg5NTNqbHVrYTB3Zw==" },
  { name: "Threads", icon: "threads", href: "https://www.threads.com/@saintkaysports" },
  { name: "Facebook", icon: "facebook", href: "https://www.facebook.com/share/1Bz85JiwEu/" },
  { name: "YouTube", icon: "youtube", href: "https://youtube.com/@saintkaysportstv?si=XiLPiRglpTlocj6M" },
  { name: "X", icon: "x", href: "https://x.com/AdeyemiSaintkay" },
  { name: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/adeyemi-kayode-a17a28207?utm_source=share_via&utm_content=profile&utm_medium=member_android" },
];

export function SocialLinks() {
  return <nav aria-label="Social media" className="mt-5 flex flex-wrap gap-2">{socials.map((social) => <a key={social.icon} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${social.name} (opens in a new tab)`} title={social.name} className="grid h-11 w-11 place-items-center rounded-full border border-white/25 transition-colors hover:border-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"><img loading="lazy" decoding="async" src={`/images/social/${social.icon}.svg`} width={20} height={20} alt="" className="h-5 w-5 invert" /></a>)}</nav>;
}
