"use client";

const ALLOWED_ORIGIN = "https://checkpoint.tickify.live";

function isSafeBookingUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.origin === ALLOWED_ORIGIN;
  } catch {
    return false;
  }
}

export default function BookingLink({
  href,
  children = "Book Tickets",
  className = "",
}) {
  if (!isSafeBookingUrl(href)) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}
