/**
 * VFDA Webinar Broadcast URL Generator
 * 
 * Run this script any time you're setting up a new webinar.
 * It outputs the broadcast URL with the correct ?t= timestamp
 * to paste into your GHL email reminders.
 * 
 * Usage:
 *   node generate-webinar-url.js
 * 
 * Or with arguments:
 *   node generate-webinar-url.js "2025-08-15T19:00:00-05:00" "https://zoom.us/j/123456789" "Stop Hunting Unicorns"
 */

const BASE_URL = 'https://virtualfrontdeskacademy.com/webinar-broadcast'

// ── EDIT THESE FOR EACH NEW WEBINAR ──────────────────────────────────────────
// Format: "YYYY-MM-DDTHH:MM:SS±HH:MM"  (include your timezone offset)
// Examples:
//   Eastern:  "2025-08-15T19:00:00-04:00"  (EDT, summer)
//   Eastern:  "2025-08-15T19:00:00-05:00"  (EST, winter)
//   Central:  "2025-08-15T19:00:00-05:00"  (CDT)
//   Pacific:  "2025-08-15T19:00:00-07:00"  (PDT)

const WEBINAR_DATETIME = '2025-08-15T19:00:00-04:00'
const ZOOM_JOIN_URL    = 'https://zoom.us/j/YOUR_MEETING_ID'
const WEBINAR_TITLE    = 'The Virtual Front Desk Fix'

// ─────────────────────────────────────────────────────────────────────────────

function generateBroadcastUrl(datetime, zoomUrl, title) {
  const date = new Date(datetime)
  
  if (isNaN(date.getTime())) {
    console.error('❌ Invalid date format. Use ISO 8601 like: 2025-08-15T19:00:00-04:00')
    process.exit(1)
  }

  const unixTimestamp = Math.floor(date.getTime() / 1000)
  const encodedZoom   = encodeURIComponent(zoomUrl)
  const encodedTitle  = encodeURIComponent(title)

  const broadcastUrl = `${BASE_URL}?t=${unixTimestamp}&zoom=${encodedZoom}&title=${encodedTitle}`

  console.log('\n✅ VFDA Webinar Broadcast URL Generated\n')
  console.log('─'.repeat(60))
  console.log(`📅 Webinar Date:    ${date.toLocaleString('en-US', { timeZoneName: 'short' })}`)
  console.log(`⏱  Unix Timestamp:  ${unixTimestamp}`)
  console.log(`🎥 Zoom URL:        ${zoomUrl}`)
  console.log(`📋 Title:          ${title}`)
  console.log('─'.repeat(60))
  console.log('\n🔗 BROADCAST URL (paste into GHL email reminders):\n')
  console.log(broadcastUrl)
  console.log('\n─'.repeat(60))
  console.log('\n📧 GHL EMAIL BUTTON TEXT:')
  console.log('   "Watch the Live Webinar"')
  console.log('\n📧 GHL EMAIL BUTTON LINK:')
  console.log(`   ${broadcastUrl}`)
  console.log('\n💡 TIP: Use this same URL in ALL your reminder emails')
  console.log('   (24hr, 1hr, and 15min reminders all use the same link)\n')
}

// Check for command-line args
const args = process.argv.slice(2)
if (args.length >= 1) {
  generateBroadcastUrl(
    args[0],
    args[1] || ZOOM_JOIN_URL,
    args[2] || WEBINAR_TITLE
  )
} else {
  generateBroadcastUrl(WEBINAR_DATETIME, ZOOM_JOIN_URL, WEBINAR_TITLE)
}
