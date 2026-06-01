import type { Agent, CallLog } from '@/types'

export const callsPerDay = [
  { day: 'Mon', calls: 42, resolved: 38 },
  { day: 'Tue', calls: 67, resolved: 61 },
  { day: 'Wed', calls: 53, resolved: 49 },
  { day: 'Thu', calls: 88, resolved: 80 },
  { day: 'Fri', calls: 71, resolved: 65 },
  { day: 'Sat', calls: 34, resolved: 31 },
  { day: 'Sun', calls: 28, resolved: 25 },
]

export const peakHours = [
  { hour: '8AM', calls: 12 }, { hour: '9AM', calls: 28 },
  { hour: '10AM', calls: 45 }, { hour: '11AM', calls: 52 },
  { hour: '12PM', calls: 61 }, { hour: '1PM', calls: 48 },
  { hour: '2PM', calls: 55 }, { hour: '3PM', calls: 67 },
  { hour: '4PM', calls: 71 }, { hour: '5PM', calls: 58 },
  { hour: '6PM', calls: 39 }, { hour: '7PM', calls: 22 },
]

export const langDistribution = [
  { name: 'Arabic', value: 62, color: '#6366f1' },
  { name: 'English', value: 38, color: '#8b5cf6' },
]

export const agents: Agent[] = [
  {
    id: '1', name: 'Nour', business: 'Al Mourjan Restaurant',
    calls: 847, resolved: 94, status: 'active',
    languages: ['AR', 'EN'], voice: 'Female, Warm',
    greeting: 'مرحباً بكم في مطعم المرجان. كيف يمكنني مساعدتكم؟',
  },
  {
    id: '2', name: 'Khalid', business: 'Qatar Dental Clinic',
    calls: 523, resolved: 91, status: 'active',
    languages: ['AR', 'EN'], voice: 'Male, Professional',
    greeting: 'Welcome to Qatar Dental Clinic. How may I assist you?',
  },
  {
    id: '3', name: 'Sara', business: 'Lusail Real Estate',
    calls: 312, resolved: 89, status: 'active',
    languages: ['AR', 'EN'], voice: 'Female, Clear',
    greeting: 'مرحباً بكم في لوسيل العقارية.',
  },
  {
    id: '4', name: 'Faisal', business: 'Premium Auto Service',
    calls: 198, resolved: 96, status: 'paused',
    languages: ['AR'], voice: 'Male, Confident',
    greeting: 'أهلاً بكم في مركز بريميوم للسيارات.',
  },
]

export const callLogs: CallLog[] = [
  { id: '1', caller: '+974 5551 2345', language: 'Arabic',  duration: '2:34', status: 'Resolved',    business: 'Al Mourjan Restaurant', time: '10:23 AM', agentName: 'Nour' },
  { id: '2', caller: '+974 3312 8876', language: 'English', duration: '1:12', status: 'Resolved',    business: 'Qatar Dental Clinic',   time: '10:45 AM', agentName: 'Khalid' },
  { id: '3', caller: '+974 6678 4321', language: 'Arabic',  duration: '0:45', status: 'Transferred', business: 'Lusail Real Estate',    time: '11:02 AM', agentName: 'Sara' },
  { id: '4', caller: '+974 5591 7654', language: 'English', duration: '3:21', status: 'Resolved',    business: 'Premium Auto Service',  time: '11:18 AM', agentName: 'Faisal' },
  { id: '5', caller: '+974 4423 9901', language: 'Arabic',  duration: '1:58', status: 'Missed',      business: 'Al Mourjan Restaurant', time: '11:35 AM', agentName: 'Nour' },
  { id: '6', caller: '+974 7732 1188', language: 'Arabic',  duration: '4:07', status: 'Resolved',    business: 'Qatar Dental Clinic',   time: '11:52 AM', agentName: 'Khalid' },
  { id: '7', caller: '+974 5512 6677', language: 'English', duration: '2:15', status: 'Resolved',    business: 'Lusail Real Estate',    time: '12:10 PM', agentName: 'Sara' },
  { id: '8', caller: '+974 6634 5590', language: 'Arabic',  duration: '1:33', status: 'Resolved',    business: 'Premium Auto Service',  time: '12:28 PM', agentName: 'Faisal' },
]

export const liveCallsMock = [
  { caller: '+974 5551 2345', agent: 'Nour',   lang: 'AR', duration: '1:23', business: 'Al Mourjan' },
  { caller: '+974 3312 8876', agent: 'Khalid', lang: 'EN', duration: '0:47', business: 'Dental Clinic' },
  { caller: '+974 7732 1188', agent: 'Sara',   lang: 'AR', duration: '2:05', business: 'Real Estate' },
]

export const pricingPlans = [
  {
    name: 'Starter', price: '499', highlight: false,
    features: ['1 AI Agent', '500 min/month', 'Arabic + English', 'Call Recording', 'Basic Analytics', 'Email Support'],
  },
  {
    name: 'Professional', price: '1,499', highlight: true,
    features: ['5 AI Agents', '2,500 min/month', 'Arabic + English', 'Call Recording', 'Advanced Analytics', 'Human Handoff', 'CRM Integration', 'Priority Support'],
  },
  {
    name: 'Enterprise', price: 'Custom', highlight: false,
    features: ['Unlimited Agents', 'Unlimited Minutes', 'Custom Voices', 'Custom Integrations', 'SLA Guarantee', 'Dedicated Manager', 'On-premise Option'],
  },
]

export const testimonials = [
  {
    name: 'Mohammed Al-Hajri', role: 'GM, Al Mourjan Restaurant Group', avatar: 'M',
    text: 'VR Digital Calling handles over 800 calls per month for us. Our staff can now focus on in-person guests instead of answering phones.',
    rating: 5,
  },
  {
    name: 'Dr. Layla Hassan', role: 'Director, Qatar Dental Clinics', avatar: 'L',
    text: 'Appointment bookings increased 40% after deploying VR Digital Calling. The Arabic voice quality is exceptional — patients can\'t tell it\'s AI.',
    rating: 5,
  },
  {
    name: 'Tariq Al-Sulaiti', role: 'CEO, Lusail Real Estate', avatar: 'T',
    text: 'We\'ve automated 92% of our property inquiry calls. The ROI was visible within the first week of going live.',
    rating: 5,
  },
]

export const faqs = [
  {
    q: 'How does VR Digital Calling understand Arabic dialects?',
    a: 'VR Digital Calling is trained on Gulf Arabic including Qatari, Saudi, Emirati, and other dialects. It handles both Modern Standard Arabic and colloquial speech.',
  },
  {
    q: 'Can the AI transfer calls to a human agent?',
    a: 'Yes. You configure smart handoff triggers — if the AI confidence drops below a threshold, or the caller requests a human, the call is transferred instantly.',
  },
  {
    q: 'How long does setup take?',
    a: 'Most businesses go live within 24 hours. Upload your FAQs and business info, configure your agent, and you\'re ready. Full onboarding support included.',
  },
  {
    q: 'Is my business data secure?',
    a: 'All data is encrypted at rest and in transit. We comply with Qatar\'s PDPL data protection regulations and are ISO 27001 certified.',
  },
  {
    q: 'Can I keep my existing phone number?',
    a: 'Yes. We support number porting for Ooredoo and Vodafone Qatar. You can also get a new number from our pool at no extra cost.',
  },
]
