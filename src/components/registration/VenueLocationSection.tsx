import { Check, Copy, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { useState } from 'react';

const EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3936.0636948376045!2d76.5516406!3d9.4158125!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06242afdebb789%3A0x7428f5d0e2a593d5!2sVijaya%20International%20Convention%20Centre!5e0!3m2!1sen!2sin!4v1798528914064!5m2!1sen!2sin';

const MAPS_URL =
  'https://www.google.com/maps/place/Vijaya+International+Convention+Centre/@9.4158125,76.5516406,17z/data=!4m14!1m7!3m6!1s0x3b06242afdebb789:0x7428f5d0e2a593d5!2sVijaya+International+Convention+Centre!8m2!3d9.4158125!4d76.5516406!16s%2Fg%2F11gdv_bb0t!3m5!1s0x3b06242afdebb789:0x7428f5d0e2a593d5!8m2!3d9.4158125!4d76.5516406!16s%2Fg%2F11gdv_bb0t?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D';

const DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=9.4158125,76.5516406';

export function VenueLocationSection() {
  const [copied, setCopied] = useState(false);

  const addressText =
    'Vijaya International Convention Centre, Thiruvalla, Pathanamthitta, Kerala';

  const copyAddress = async () => {
    await navigator.clipboard.writeText(addressText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="venue" className="bg-white py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <span className="inline-block rounded-full bg-[#EEF0FD] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#01499E] border border-[#9BDEFB]/60">
            Conference Venue
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[#01499E]">
            Getting to Thiruvalla
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#4A607A] max-w-2xl mx-auto">
            23rd &amp; 24th January 2027 
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#9BDEFB]/70 bg-[#EEF0FD] shadow-sm min-h-[360px] relative">
            <iframe
              title="Vijaya International Convention Centre Location Map"
              src={EMBED_URL}
              className="h-full w-full min-h-[360px] border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#00285A]/95 px-4 py-2 text-xs font-semibold text-white shadow-lg ring-1 ring-[#9BDEFB]/50 hover:bg-[#01499E]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#02B3DF]" />
              Open Pin in Google Maps
              <ExternalLink className="h-3 w-3 opacity-80" />
            </a>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-[#EEF0FD] p-6 sm:p-8 border border-[#9BDEFB]/70">
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-[#01499E] p-2.5 text-white">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F2342]">
                    Vijaya International Convention Centre
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#4A607A]">
                    Thiruvalla, Pathanamthitta, Kerala
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#01499E]">
                    GPS: 9.4158125, 76.5516406
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white p-4 border border-[#9BDEFB]/50 text-xs text-[#4A607A] space-y-1.5">
                <div className="font-semibold text-[#0F2342]">Arrival Tip</div>
                <p>
                  Use the exact map pin above when estimating arrival time for train, flight,
                  bus, or private vehicle travel on 23–24 January 2027.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row lg:flex-col gap-3">
              <a
                href={DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#01499E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#00285A] transition"
              >
                <Navigation className="h-4 w-4 text-[#9BDEFB]" />
                Get Directions in Google Maps
              </a>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={copyAddress}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#01499E] border border-[#9BDEFB] hover:bg-[#EEF0FD] transition"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy Venue'}
                </button>
                <a
                  href="tel:+917907234445"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#01499E] border border-[#9BDEFB] hover:bg-[#EEF0FD] transition"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Desk Call
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
