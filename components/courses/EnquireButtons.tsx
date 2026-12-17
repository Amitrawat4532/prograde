import { site, whatsappLink } from "@/lib/site";

/** Enrol by WhatsApp message. Falls back to an Instagram DM if no number is set. */
export function EnquireButtons({ course, className = "btn btn-amber h-14! w-full justify-center", label = "Enroll on WhatsApp" }: { course: string; className?: string; label?: string }) {
  const href = whatsappLink(`Hi, I'd like to enrol in the ${course} course on ${site.domain}. Could you share the next batch and fees?`) ?? site.social.instagramDm;
  return (
    <a href={href} target="_blank" rel="noreferrer" data-cursor="Chat" className={className}>
      {label} <span className="arrow" aria-hidden>→</span>
    </a>
  );
}
