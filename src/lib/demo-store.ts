/**
 * demo-store.ts
 *
 * In-memory store for demo sessions.
 * Maps a session key → business context text.
 *
 * For demo purposes this lives in Node.js process memory.
 * In production you would use Supabase / Redis instead.
 *
 * Each demo slot has:
 *   - id          : short code the caller presses (1, 2, 3 …)
 *   - name        : display name
 *   - context     : the raw text the AI will use (uploaded PDF text or pasted text)
 *   - greeting    : what the AI says when a call comes in
 *   - language    : 'ar' | 'en' | 'both'
 *   - updatedAt   : last time this slot was updated
 */

export interface DemoSlot {
  id: string           // '1' | '2' | '3' | '4' | '5'
  name: string
  context: string      // the business info text the AI reads
  greeting: string
  language: 'ar' | 'en' | 'both'
  updatedAt: string
}

// Global singleton — survives across API requests in the same process
const store = global as typeof global & { _demoSlots?: Map<string, DemoSlot> }

function getStore(): Map<string, DemoSlot> {
  if (!store._demoSlots) {
    store._demoSlots = new Map()

    // Pre-load 5 example slots so the demo number works immediately
    const defaults: DemoSlot[] = [
      {
        id: '1',
        name: 'Al Mourjan Restaurant',
        greeting: 'مرحباً بكم في مطعم المرجان. كيف يمكنني مساعدتكم؟',
        language: 'both',
        updatedAt: new Date().toISOString(),
        context: `Business: Al Mourjan Restaurant
Type: Seafood & Arabic cuisine restaurant
Location: West Bay, Doha, Qatar

Opening Hours:
- Sunday–Thursday: 12PM–11PM
- Friday–Saturday: 12PM–12AM

Menu Highlights:
- Grilled Hammour (whole fish): 180 QAR
- Mixed Seafood Platter: 220 QAR
- Arabic Mixed Grill: 160 QAR
- Lobster (seasonal): 280 QAR
- Average meal per person: 100–180 QAR

Services:
- Dine-in (reservations recommended on weekends)
- Private dining room for events (up to 40 guests)
- Catering service available
- Takeaway available

Booking: Call +974 4444 0000 or WhatsApp same number
Parking: Free valet at main entrance
Payment: Cash, Visa, Mastercard, Qatar Pay`,
      },
      {
        id: '2',
        name: 'Qatar Dental Clinic',
        greeting: 'أهلاً بكم في عيادة قطر لطب الأسنان. كيف يمكنني مساعدتكم؟',
        language: 'both',
        updatedAt: new Date().toISOString(),
        context: `Business: Qatar Dental Clinic
Type: Dental clinic
Location: Al Sadd, Doha, Qatar

Working Hours:
- Saturday–Thursday: 9AM–9PM
- Friday: 2PM–9PM

Services & Prices:
- General checkup & cleaning: 120 QAR
- Teeth whitening: 800 QAR
- Dental filling: 200–350 QAR
- Root canal treatment: 900–1,400 QAR
- Dental implant: 3,500 QAR per tooth
- Orthodontics (braces): from 5,000 QAR
- Emergency appointments available same day

Doctors:
- Dr. Layla Hassan – General & Cosmetic Dentistry
- Dr. Ahmed Al-Rashid – Orthodontics
- Dr. Sarah Malik – Pediatric Dentistry

Booking: Call or WhatsApp +974 4433 2211
Insurance: Accepts DAMAN, SEHA, and most Qatar insurance plans
Location: Near Al Sadd Sports Club, Building 14`,
      },
      {
        id: '3',
        name: 'Lusail Real Estate',
        greeting: 'مرحباً، شركة لوسيل العقارية. كيف يمكنني مساعدتكم اليوم؟',
        language: 'both',
        updatedAt: new Date().toISOString(),
        context: `Business: Lusail Real Estate
Type: Property sales, rentals, and management
Location: Lusail City, Doha, Qatar

Services:
- Residential sales (apartments & villas)
- Commercial property sales
- Short & long-term rentals
- Property management
- Investment consultation

Current Listings:
- 1BR apartments in Lusail Marina: from 650,000 QAR
- 2BR apartments in Fox Hills: from 950,000 QAR
- 3BR villas in Al Bareh: from 2,800,000 QAR
- Studio for rent in Lusail: 4,500 QAR/month
- 2BR for rent in Marina: 8,500 QAR/month

Process:
- Free property viewing available
- Help with bank financing (mortgage pre-approval)
- Legal documentation handled by our team
- Handover within 30 days for ready units

Contact: +974 5500 1122
Office hours: 8AM–8PM Saturday–Thursday`,
      },
      {
        id: '4',
        name: 'Premium Auto Service',
        greeting: 'أهلاً، مركز بريميوم للسيارات. بماذا نخدمك؟',
        language: 'both',
        updatedAt: new Date().toISOString(),
        context: `Business: Premium Auto Service Center
Type: Car maintenance and repair
Location: Industrial Area, Doha, Qatar

Services & Prices:
- Oil change (regular): 80 QAR
- Oil change (synthetic): 150 QAR
- Full service (all brands): 250–450 QAR
- Brake service: 200–600 QAR
- AC recharge: 120 QAR
- AC full service: 350 QAR
- Tire change (per tire): 30 QAR
- Wheel alignment: 80 QAR
- Battery replacement: from 150 QAR
- Engine diagnostics: 80 QAR (free if you proceed with repair)

Brands serviced: Toyota, Nissan, Hyundai, Kia, Ford, GMC, Jeep, BMW, Mercedes

Working hours: Saturday–Thursday 7AM–9PM, Friday 2PM–8PM
Pickup & drop-off service: available within Doha (50 QAR)
WhatsApp: +974 3344 5566`,
      },
      {
        id: '5',
        name: 'Upload Your Own Business',
        greeting: 'مرحباً، كيف يمكنني مساعدتكم؟',
        language: 'both',
        updatedAt: new Date().toISOString(),
        context: 'This is a demo slot. Please upload your business information from the dashboard.',
      },
    ]

    defaults.forEach(s => store._demoSlots!.set(s.id, s))
  }
  return store._demoSlots
}

export function getAllSlots(): DemoSlot[] {
  return Array.from(getStore().values()).sort((a, b) => a.id.localeCompare(b.id))
}

export function getSlot(id: string): DemoSlot | undefined {
  return getStore().get(id)
}

export function updateSlot(id: string, patch: Partial<Omit<DemoSlot, 'id'>>): DemoSlot {
  const existing = getStore().get(id) ?? {
    id,
    name: `Demo ${id}`,
    greeting: 'مرحباً، كيف يمكنني مساعدتكم؟',
    language: 'both' as const,
    context: '',
    updatedAt: new Date().toISOString(),
  }
  const updated: DemoSlot = { ...existing, ...patch, id, updatedAt: new Date().toISOString() }
  getStore().set(id, updated)
  return updated
}
