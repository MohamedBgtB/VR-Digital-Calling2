/**
 * telnyx-provisioner.ts
 *
 * Fully automates connecting a phone number to the AI system.
 *
 * When a customer adds a number, we:
 * 1. Find the number in their Telnyx account
 * 2. Create (or reuse) a TeXML app pointing to our webhook
 * 3. Assign the number to that app
 * 4. Done — no manual steps needed by the customer
 */

const TELNYX_API = 'https://api.telnyx.com/v2'

function headers() {
  return {
    'Content-Type':  'application/json',
    'Authorization': `Bearer ${process.env.TELNYX_API_KEY}`,
    'Accept':        'application/json',
  }
}

export interface ProvisionResult {
  success:   boolean
  appId?:    string
  numberId?: string
  error?:    string
}

/**
 * Main entry point.
 * Call this when a customer adds a number in the dashboard.
 */
export async function provisionNumber(phoneNumber: string): Promise<ProvisionResult> {
  try {
    const webhookUrl  = `${process.env.NEXT_PUBLIC_APP_URL}/api/telnyx/voice`
    const statusUrl   = `${process.env.NEXT_PUBLIC_APP_URL}/api/telnyx/status`

    // 1. Get or create the VR Digital Calling TeXML app
    const appId = await getOrCreateApp(webhookUrl, statusUrl)
    if (!appId) return { success: false, error: 'Could not create Telnyx application.' }

    // 2. Find this number in the customer's Telnyx account
    const numberId = await findNumberId(phoneNumber)
    if (!numberId) {
      return {
        success: false,
        error:   `Number ${phoneNumber} not found in your Telnyx account. Please purchase it first at telnyx.com.`,
      }
    }

    // 3. Assign the number to our app
    const assigned = await assignNumberToApp(numberId, appId)
    if (!assigned) return { success: false, error: 'Could not assign number to application.' }

    return { success: true, appId, numberId }
  } catch (err: any) {
    console.error('[Provision] Error:', err)
    return { success: false, error: err.message ?? 'Unknown error during provisioning.' }
  }
}

/**
 * Get existing VR Digital Calling app or create a new one.
 */
async function getOrCreateApp(webhookUrl: string, statusUrl: string): Promise<string | null> {
  const APP_NAME = 'VR Digital Calling AI'

  // List existing apps
  const listRes = await fetch(`${TELNYX_API}/texml_applications?page[size]=50`, {
    headers: headers(),
  })

  if (listRes.ok) {
    const { data } = await listRes.json()
    const existing = (data ?? []).find((a: any) => a.friendly_name === APP_NAME)
    if (existing) {
      // Update webhook URL in case app URL changed
      await fetch(`${TELNYX_API}/texml_applications/${existing.id}`, {
        method: 'PATCH',
        headers: headers(),
        body: JSON.stringify({
          webhook_url:        webhookUrl,
          webhook_url_method: 'POST',
          status_callback:    statusUrl,
        }),
      })
      console.log(`[Provision] Reusing Telnyx app: ${existing.id}`)
      return existing.id
    }
  }

  // Create a new app
  const createRes = await fetch(`${TELNYX_API}/texml_applications`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      friendly_name:      APP_NAME,
      webhook_url:        webhookUrl,
      webhook_url_method: 'POST',
      status_callback:    statusUrl,
    }),
  })

  if (!createRes.ok) {
    const err = await createRes.text()
    console.error('[Provision] Create app failed:', err)
    return null
  }

  const { data } = await createRes.json()
  console.log(`[Provision] Created Telnyx app: ${data.id}`)
  return data.id
}

/**
 * Find a phone number's ID in the customer's Telnyx account.
 */
async function findNumberId(phoneNumber: string): Promise<string | null> {
  // Normalize — remove spaces and dashes
  const normalized = phoneNumber.replace(/[\s\-\(\)]/g, '')

  const res = await fetch(
    `${TELNYX_API}/phone_numbers?filter[phone_number]=${encodeURIComponent(normalized)}&page[size]=10`,
    { headers: headers() }
  )

  if (!res.ok) {
    console.error('[Provision] Number lookup failed:', await res.text())
    return null
  }

  const { data } = await res.json()
  const match = (data ?? []).find(
    (n: any) =>
      n.phone_number === normalized ||
      n.phone_number?.replace(/[\s\-]/g, '') === normalized
  )

  if (!match) {
    console.warn(`[Provision] Number not found: ${normalized}`)
    return null
  }

  return match.id
}

/**
 * Assign a phone number to a TeXML application.
 */
async function assignNumberToApp(numberId: string, appId: string): Promise<boolean> {
  const res = await fetch(`${TELNYX_API}/phone_numbers/${numberId}`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify({
      connection_id: appId,
    }),
  })

  if (!res.ok) {
    console.error('[Provision] Assign failed:', await res.text())
    return false
  }

  console.log(`[Provision] Number ${numberId} → App ${appId} ✓`)
  return true
}

/**
 * Remove a number from the VR Digital Calling app (when user deletes it).
 */
export async function deprovisionNumber(phoneNumber: string): Promise<void> {
  const numberId = await findNumberId(phoneNumber)
  if (!numberId) return

  await fetch(`${TELNYX_API}/phone_numbers/${numberId}`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify({ connection_id: null }),
  })

  console.log(`[Provision] Deprovisioned: ${phoneNumber}`)
}
