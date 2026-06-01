import Link from 'next/link'
import { Mic } from 'lucide-react'

const links = {
  Product:  ['Features', 'Pricing', 'Changelog', 'Docs'],
  Company:  ['About', 'Blog', 'Careers', 'Press'],
  Support:  ['Help Center', 'Contact', 'Status', 'Privacy'],
}

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-16 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Mic size={14} />
            </div>
            <span className="font-bold text-white">VR Digital Calling</span>
            
          </div>
          <p className="text-sm text-slate-500 leading-relaxed mb-4">
            AI voice agents for businesses in Qatar and the Gulf region. Automate customer calls in Arabic and English.
          </p>
          <p className="text-xs text-slate-600">© 2025 VR Digital Calling. Made in Qatar 🇶🇦</p>
        </div>
        {Object.entries(links).map(([title, items]) => (
          <div key={title}>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">{title}</div>
            <ul className="space-y-2">
              {items.map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  )
}
