import Link from 'next/link'

export function WorkList() {
  return (
    <ul className="works">
      <li>
        <Link href="/work/lead-follow-up">
          <strong>Lead follow-up</strong>
          <span>A demo that sorts new enquiries and drafts the first reply. You can put your own message through it.</span>
          <em>Interactive demo</em>
        </Link>
      </li>
      <li>
        <Link href="/work/whatsapp-embedded-signup">
          <strong>whatsapp-embedded-signup</strong>
          <span>A React component for connecting a WhatsApp Business account from inside another product.</span>
          <em>npm package</em>
        </Link>
      </li>
    </ul>
  )
}
