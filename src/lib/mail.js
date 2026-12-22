import { profile } from '../data/content'

// Abre Gmail en una pestaña nueva con el mensaje ya dirigido a Ariadna.
export const gmailUrl = (subject = '') =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}${subject ? `&su=${encodeURIComponent(subject)}` : ''}`

export const gmailProps = (subject) => ({ href: gmailUrl(subject), target: '_blank', rel: 'noreferrer' })
