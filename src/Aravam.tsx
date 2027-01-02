import  { useState, useEffect, useRef } from 'react';
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Award,
  Music,
  BookOpen,
  Building2,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Edit3,
  Printer,
  Mail,
  Phone,
  Utensils,
  Plus,
  Minus,
  Sparkles,
  Flag,
  Coffee,
  Mic,
  FileText,
  Trophy,
  HeartHandshake,
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Leaf,
  Drumstick,
  Drama,
  HeartPulse,
} from 'lucide-react';
import { FaInstagram } from "react-icons/fa";
import {districts as KERALA_DISTRICTS} from './constants/districts'
import {VenueLocationSection} from './components/registration/VenueLocationSection'
import {OrganisingCommitteeSection} from './components/registration/OrganisingCommitte'
// All 14 Kerala Districts
const EVENT_ID = 3;
const FORM_VERSION = 1;

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;



const COLOR_THEMES = {'medium':'#0596b1' , 'lite':'#b6e0eb', dark:'#134a86', yellow:'#d5a43d'}
const RELATIONSHIPS = ['Spouse', 'Children', 'Others'];
const ARRIVAL_MODES = ['Train', 'Flight', 'Bus', 'Private Vehicle', 'Other'];


// Subtle Kerala Kasavu Border Divider
const KasavuBorder = ({ className = '' }) => (
  <div className={`w-full h-2.5 flex items-center overflow-hidden ${className}`}>
    <div className="w-full h-full bg-gradient-to-r from-[#01499E] via-[#02B3DF] to-[#01499E] opacity-90 flex flex-col justify-between py-[1.5px]">
      <div className="w-full h-[1px] bg-[#EEF0FD]/70" />
      <div className="w-full h-[1px] bg-[#EEF0FD]/70" />
    </div>
  </div>
);

export default function Aravam() {
  // Navigation state
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const idempotencyKeyRef = useRef(null);
  const [registrationDetails, setRegistrationDetails] = useState(null);


  // Programme tab state
  const [activeDay, setActiveDay] = useState('day1');

  // Countdown state
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Multi-step Registration state
  const [currentStep, setCurrentStep] = useState(1); // 1, 2, 3, 4 (Review), 5 (Confirmed)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [registrationRef, setRegistrationRef] = useState('');
  const [errors, setErrors] = useState({});

  // Step 1: Primary Member Info
  const [memberInfo, setMemberInfo] = useState({
    name: '',
    penNumber: '',
    institution: '',
    district: '',
    kmcNumber: '',
    phone: '',
    whatsappSameAsPhone: true,
    whatsapp: '',
    email: ''
  });

  // Step 2: Accompanying Persons
  const [accompanyingCount, setAccompanyingCount] = useState(0);
  const [accompanyingPersons, setAccompanyingPersons] = useState([]);

  // Step 3: Arrival & Food Preferences
  const [arrivalInfo, setArrivalInfo] = useState({
    date: '2027-01-23',
    mode: ''
  });
  const [primaryFood, setPrimaryFood] = useState('');
  // Accompanying food stored per accompanying person object as `foodPreference`

  const registrationSectionRef = useRef(null);

  // Inject Google Fonts
  useEffect(() => {
    const link = document.createElement('link');
    link.href =
      'https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  // Sticky navbar scroll listener
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Live countdown timer to Jan 23, 2027 08:00:00 IST
  useEffect(() => {
    const targetDate = new Date('2027-01-23T08:00:00+05:30').getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const diff = targetDate - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000)
      });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync WhatsApp with Phone when checked
  useEffect(() => {
    if (memberInfo.whatsappSameAsPhone) {
      setMemberInfo((prev) => ({ ...prev, whatsapp: prev.phone }));
    }
  }, [memberInfo.phone, memberInfo.whatsappSameAsPhone]);

  // Adjust accompanying persons array while preserving entered data
  const handleAccompanyingCountChange = (newCount:number) => {
    const clamped = Math.max(0, Math.min(10, Number(newCount) || 0));
    setAccompanyingCount(clamped);

    setAccompanyingPersons((prev) => {
      if (clamped > prev.length) {
        const added = Array.from({ length: clamped - prev.length }, (_, idx) => ({
          id: `acc-${Date.now()}-${prev.length + idx}`,
          isKgmoaMember: 'no',
          // KGMOA Member fields
          memberName: '',
          penNumber: '',
          institution: '',
          district: '',
          kmcNumber: '',
          // Non-member fields
          name: '',
          age: '',
          relationship: '',
          // Step 3 food preference
          foodPreference: ''
        }));
        return [...prev, ...added];
      }
      return prev.slice(0, clamped);
    });
  };

  const updateAccompanyingPerson = (index, field, value) => {
    setAccompanyingPersons((prev) =>
      prev.map((person, i) => (i === index ? { ...person, [field]: value } : person))
    );
    // Clear specific field error on edit
    setErrors((prev) => {
      const next = { ...prev };
      delete next[`acc_${index}_${field}`];
      return next;
    });
  };

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Helper to get display name for accompanying person
  const getAccompanyingDisplayName = (person, index) => {
    const rawName = person.isKgmoaMember === 'yes' ? person.memberName : person.name;
    return rawName && rawName.trim() ? rawName.trim() : `Accompanying Person ${index + 1}`;
  };

  // Step Validations
  const validateStep1 = () => {
    const newErrors = {};
    if (!memberInfo.name.trim()) newErrors.name = 'Name of the member is required.';
    if (!memberInfo.penNumber.trim()) newErrors.penNumber = 'PEN Number is required.';
    if (!memberInfo.institution.trim()) newErrors.institution = 'Institution is required.';
    if (!memberInfo.district) newErrors.district = 'Please select your district.';
    if (!memberInfo.kmcNumber.trim()) newErrors.kmcNumber = 'KMC/TCMC Registration Number is required.';

    const cleanPhone = memberInfo.phone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      newErrors.phone = 'Enter a valid 10-digit phone number.';
    }

    if (!memberInfo.whatsappSameAsPhone) {
      const cleanWa = memberInfo.whatsapp.replace(/\D/g, '');
      if (!cleanWa || cleanWa.length < 10) {
        newErrors.whatsapp = 'Enter a valid WhatsApp number.';
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(memberInfo.email.trim())) {
      newErrors.email = 'Enter a valid email address.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    accompanyingPersons.forEach((p, idx) => {
      if (p.isKgmoaMember === 'yes') {
        if (!p.memberName.trim()) newErrors[`acc_${idx}_memberName`] = 'Member name is required.';
        if (!p.penNumber.trim()) newErrors[`acc_${idx}_penNumber`] = 'PEN number is required.';
        if (!p.institution.trim()) newErrors[`acc_${idx}_institution`] = 'Institution is required.';
        if (!p.district) newErrors[`acc_${idx}_district`] = 'District is required.';
        if (!p.kmcNumber.trim()) newErrors[`acc_${idx}_kmcNumber`] = 'KMC/TCMC number is required.';
      } else {
        if (!p.name.trim()) newErrors[`acc_${idx}_name`] = 'Name is required.';
        if (!p.age || Number(p.age) <= 0 || Number(p.age) > 120) {
          newErrors[`acc_${idx}_age`] = 'Enter a valid age.';
        }
        if (!p.relationship) newErrors[`acc_${idx}_relationship`] = 'Select relationship.';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors = {};
    if (!arrivalInfo.date) newErrors.arrivalDate = 'Date of arrival is required.';
    if (!arrivalInfo.mode) newErrors.arrivalMode = 'Mode of arrival is required.';
    if (!primaryFood) newErrors.primaryFood = 'Please select food preference for primary member.';

    accompanyingPersons.forEach((p, idx) => {
      if (!p.foodPreference) {
        newErrors[`acc_${idx}_foodPreference`] = 'Please select food preference.';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    if (currentStep === 3 && !validateStep3()) return;

    setErrors({});
    setCurrentStep((prev) => prev + 1);
    registrationSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePrevStep = () => {
    setErrors({});
    setCurrentStep((prev) => Math.max(1, prev - 1));
    registrationSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleEditStep = (step) => {
    setErrors({});
    setCurrentStep(step);
    registrationSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

const handleSubmitRegistration = async () => {

    if (!declarationAccepted) {
        setErrors({
            declaration: 'Please confirm the accuracy of your submitted details.'
        });
        return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {

        // Generate idempotency key once per registration attempt
        if (!idempotencyKeyRef.current) {
            idempotencyKeyRef.current =
                `AAR27-${crypto.randomUUID()}`;
        }

        // --------------------------------
        // 1. PRIMARY MEMBER
        // --------------------------------

        const primary = {
            name: memberInfo.name.trim(),
            email: memberInfo.email.trim(),
            phone: memberInfo.phone,

            custom_fields: {
                is_kgmoa_member: true,

                pen_number: memberInfo.penNumber,
                institution: memberInfo.institution,
                district: memberInfo.district,

                kmc_number: memberInfo.kmcNumber,

                whatsapp: memberInfo.whatsappSameAsPhone
                    ? memberInfo.phone
                    : memberInfo.whatsapp,

                arrival_date: arrivalInfo.date,
                arrival_mode: arrivalInfo.mode,

                food_preference: primaryFood
            }
        };


        // --------------------------------
        // 2. ACCOMPANYING PERSONS
        // --------------------------------

        const companions = accompanyingPersons.map((person) => {

            const isMember = person.isKgmoaMember === 'yes';

            return {

                name: isMember
                    ? person.memberName.trim()
                    : person.name.trim(),

                custom_fields: {

                    is_kgmoa_member: person.isKgmoaMember,

                    ...(isMember
                        ? {
                            pen_number: person.penNumber,
                            institution: person.institution,
                            district: person.district,
                            kmc_number: person.kmcNumber
                        }
                        : {
                            age: Number(person.age),
                            relationship: person.relationship
                        }
                    ),

                    food_preference: person.foodPreference

                }
            };
        });


        // --------------------------------
        // 3. FINAL API PAYLOAD
        // --------------------------------

        const payload = {

            package_id: null,

            form_version: FORM_VERSION,

            discount_percent: 0,

            discount_amount: 0,

            payment_method: 'online',

            primary,

            companions

        };


        console.log('Registration Payload:', payload);


        // --------------------------------
        // 4. CALL LARAVEL API
        // --------------------------------

        const response = await fetch(
            `${API_BASE_URL}/events/${EVENT_ID}/registrations`,
            {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',

                    'Idempotency-Key': idempotencyKeyRef.current
                },

                body: JSON.stringify(payload)
            }
        );


        const data = await response.json();


        // --------------------------------
        // 5. HANDLE API ERRORS
        // --------------------------------

        if (!response.ok) {

            console.error('Registration failed:', data);

            if (response.status === 422) {

                // Laravel validation errors
                const validationErrors = data.errors;

                if (Array.isArray(validationErrors)) {
                    alert(validationErrors.join('\n'));
                } else if (validationErrors) {
                    setErrors(validationErrors);
                    alert(
                        Object.values(validationErrors)
                            .flat()
                            .join('\n')
                    );
                } else {
                    alert(data.message || 'Validation failed.');
                }

            } else {

                alert(
                    data.message || 'Registration failed. Please try again.'
                );

            }

            return;
        }


        // --------------------------------
        // 6. REGISTRATION SUCCESS
        // --------------------------------


        console.log('Registration successful:', data);

        setRegistrationDetails(data);
        setRegistrationRef(data.registration_number);
        setCurrentStep(5);

        registrationSectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });


    } catch (error) {

        console.error('Registration error:', error);

        alert('Unable to connect to registration server. Please try again.');

    } finally {

        setIsSubmitting(false);

    }

};


  const handleResetRegistration = () => {
    setMemberInfo({
      name: '',
      penNumber: '',
      institution: '',
      district: '',
      kmcNumber: '',
      phone: '',
      whatsappSameAsPhone: true,
      whatsapp: '',
      email: ''
    });
    setAccompanyingCount(0);
    setAccompanyingPersons([]);
    setArrivalInfo({ date: '2027-01-23', mode: '' });
    setPrimaryFood('');
    setDeclarationAccepted(false);
    setErrors({});
    setCurrentStep(1);
    idempotencyKeyRef.current = null;

    registrationSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Programme data
  const day1Hall1 = [
    { time: '7:30 AM', title: 'Registration & Breakfast', icon: Coffee },
    { time: '8:00 AM', title: 'Flag Hoisting', icon: Flag },
    { time: '8:30 AM – 11:00 AM', title: 'Dr. K. Venugopalan Memorial CME', icon: BookOpen, highlight: true },
    {
      time: '11:00 AM – 12:00 PM',
      title: 'State Annual Conference Inauguration Ceremony',
      icon: Sparkles,
      highlight: true
    },
    { time: '12:00 PM – 01:00 PM', title: 'CME', icon: BookOpen, highlight: true },
    { time: '1:00 PM – 1:30 PM', title: 'Lunch', icon: Utensils },
    { time: '1:30 AM –  2:30 PM', title: 'CME', icon: BookOpen, highlight: true },

    { time: '2:30 PM – 5:00 PM', title: 'State Annual General Body Meeting', icon: Users },
    { time: '5:00 PM – 6:00 PM', title: 'Honouring Past Leaders', icon: Award },
    {
      time: '6:00 PM – 10:30 PM',
      title: 'Cultural Events, Music Night & Gala Banquet',
      icon: Music,
      highlight: true
    }
  ];

  const day1Hall2 = [
    {
      time: '8:30 AM – 1:30 PM',
      title: 'KGMOA Amrithakiranam Medi IQ Quiz – Grand Finale',
      icon: Trophy,
      highlight: true
    },
    { time: '2:00 PM – 4:00 PM', title: 'KGRMOA Meeting', icon: Users }
  ];

  const day2Hall1 = [
    { time: '8:30 AM – 12:00 PM', title: 'Annual General Body Meeting Continues', icon: Users },
    {
      time: '12:00 PM',
      title: 'Installation of New Office Bearers & Public Function Inauguration Ceremony',
      icon: Sparkles,
      highlight: true
    }
  ];

  const day2Highlights = [
    { title: 'Acceptance Speech', icon: Mic },
    { title: 'Souvenir Release', icon: FileText },
    { title: 'Award Ceremony', icon: Award },
    { title: 'Vote of Thanks', icon: HeartHandshake }
  ];



  const handlePrintConfirmation = () => {
  const printWindow = window.open("", "_blank", "width=900,height=700");

  if (!printWindow) {
    alert("Please allow pop-ups to print your confirmation.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>AARAVAM 2027 - Registration Confirmation</title>

      <style>
        @page {
          size: A4;
          margin: 15mm;
        }

        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          color: #0F2342;
          margin: 0;
          padding: 0;
          background: white;
          font-size: 14px;
          line-height: 1.6;
        }

        .container {
          width: 100%;
          max-width: 700px;
          margin: 0 auto;
          padding: 20px;
        }

        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #01499E;
          padding-bottom: 20px;
        }

        .header h1 {
          color: #01499E;
          font-size: 28px;
          margin: 0 0 8px;
        }

        .header p {
          margin: 0;
          color: #555;
        }

        .success-icon {
          width: 55px;
          height: 55px;
          border-radius: 50%;
          background: #e6f4ea;
          color: #16803c;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 30px;
          margin: 0 auto 15px;
        }

        .thank-you {
          text-align: center;
          margin-bottom: 25px;
        }

        .thank-you h2 {
          color: #01499E;
          font-size: 22px;
          margin-bottom: 8px;
        }

        .thank-you p {
          color: #555;
          margin: 0;
        }

        .reference {
          text-align: center;
          background: #EEF0FD;
          border: 2px solid #02B3DF;
          border-radius: 12px;
          padding: 18px;
          margin: 25px 0;
        }

        .reference-label {
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 2px;
          color: #01499E;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .reference-number {
          font-size: 28px;
          font-weight: bold;
          color: #003578;
          letter-spacing: 2px;
        }

        .details {
          border: 1px solid #ddd;
          border-radius: 12px;
          padding: 20px;
          background: #f9fafb;
          margin-top: 25px;
        }

        .details h3 {
          color: #01499E;
          margin: 0 0 15px;
          font-size: 17px;
        }

        .detail-row {
          padding: 9px 0;
          border-bottom: 1px solid #e5e7eb;
        }

        .detail-row:last-child {
          border-bottom: none;
        }

        .detail-row strong {
          color: #003578;
        }

        .footer {
          text-align: center;
          margin-top: 35px;
          padding-top: 15px;
          border-top: 1px solid #ddd;
          color: #777;
          font-size: 12px;
        }

        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>

    <body>

      <div class="container">

        <div class="header">
          <h1>AARAVAM 2027</h1>
          <p>Registration Confirmation</p>
        </div>

        <div class="thank-you">
          <div class="success-icon">✓</div>

          <h2>Thank you for registering!</h2>

          <p>
            Your registration details have been successfully recorded.
            Please save your reference number for future correspondence.
          </p>
        </div>

        <div class="reference">
          <div class="reference-label">
            Registration Reference Number
          </div>

          <div class="reference-number">
            ${registrationRef}
          </div>
        </div>

        <div class="details">

          <h3>Registration Details</h3>

          <div class="detail-row">
            <strong>Primary Member:</strong>
            ${memberInfo.name} (${memberInfo.district})
          </div>

          <div class="detail-row">
            <strong>PEN / KMC:</strong>
            ${memberInfo.penNumber} / ${memberInfo.kmcNumber}
          </div>

          <div class="detail-row">
            <strong>Total :</strong>
            ${1 + accompanyingCount} Person(s)
          </div>

          <div class="detail-row">
            <strong>Arrival:</strong>
            ${arrivalInfo.date} via ${arrivalInfo.mode}
          </div>

          <div class="detail-row">
            <strong>Primary Food Preference:</strong>
            ${primaryFood}
          </div>

        </div>

        <div class="footer">
          AARAVAM 2027 | Registration Confirmation
        </div>

      </div>

      <script>
        window.onload = function() {
          window.focus();
          window.print();
        };

        window.onafterprint = function() {
          window.close();
        };
      <\/script>

    </body>
    </html>
  `);

  printWindow.document.close();
};


  return (
    <div id="main-app"
      className="min-h-screen bg-[#EEF0FD] text-[#0F2342] selection:bg-[#02B3DF]/30 selection:text-[#01499E]"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Inline style rules for custom typography and print */}
      <style>{`
        .font-display { font-family: 'Playfair Display', Georgia, serif; }
        .font-malayalam { font-family: 'Noto Sans Malayalam', sans-serif; }
        @media print {
          header, footer, #about, #programme, #contact, .no-print { display: none !important; }
          #registration { padding: 0 !important; background: white !important; }
          .print-card { box-shadow: none !important; border: 1px solid #d1d5db !important; }
        }
      `}</style>

      {/* 1. STICKY NAVBAR */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#01499E]/95 backdrop-blur-md shadow-lg border-b border-[#02B3DF]/30 py-2.5'
            : 'bg-gradient-to-b from-[#0b111b]/85 to-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Crest */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="w-11 h-11 rounded-xl bg-white border border-[#02B3DF]/40 p-1 flex items-center justify-center group-hover:bg-[#EEF0FD]/15 transition">

                <img
                  src={`${import.meta.env.BASE_URL}logos-kgmoa.svg`}
                  alt="KGMOA"
                  className="mx-auto block max-h-56 w-auto scale-200 object-contain" 
                  onError={(e) => {
                    e.currentTarget.closest('div')?.classList.add('hidden');
                  }}
                />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-lg sm:text-xl font-bold tracking-wide text-[#EEF0FD]">
                  AARAVAM <span className="text-[#02B3DF]">2027</span>
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#02B3DF] font-medium">
                KGMOA
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {[
              { label: 'About', id: 'about' },
              { label: 'Programme', id: 'programme' },
              { label: 'Register', id: 'registration' },
               {label: 'Organising Team', id:'committee'},
              {label: 'Venue', id:'venue'},
              { label: 'Contact', id: 'contact' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-sm font-medium text-[#EEF0FD]/90 hover:text-[#02B3DF] transition-colors tracking-wide"
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => scrollToSection('registration')}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#02B3DF] to-[#c4973f] text-[#0F2342] font-bold text-sm shadow-md hover:shadow-[#02B3DF]/30 hover:brightness-105 transition-all flex items-center gap-1.5"
            >
              Register Now
              <ArrowRight className="w-4 h-4" />
            </button>
          </nav>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-[#EEF0FD] hover:bg-white/10 transition"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#013d86] border-b border-[#02B3DF]/30 px-4 pt-2 pb-5 space-y-2 shadow-xl">
            {[
              { label: 'About', id: 'about' },
              { label: 'Programme', id: 'programme' },
              { label: 'Register', id: 'registration' },
               {label: 'Organising Team', id:'committee'},
               {label: 'Venue', id:'venue'},
              { label: 'Contact', id: 'contact' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="block w-full text-left py-2.5 px-3 rounded-lg text-[#EEF0FD] hover:bg-white/10 font-medium"
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => scrollToSection('registration')}
              className="w-full mt-2 py-3 rounded-xl bg-[#02B3DF] text-[#0F2342] font-bold text-center shadow"
            >
              Register Now
            </button>
          </div>
        )}
      </header>


     
     {/* 2. FULL-SCREEN HERO SECTION */}
      <section
        id="hero"
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-16 px-4 sm:px-6 lg:px-8 text-white"
      >
        {/* Responsive Background Images (Mobile -> Desktop) */}
        <picture className="pointer-events-none absolute inset-0 h-full w-full">
          <source
            media="(min-width: 768px)"
            srcSet={`${import.meta.env.BASE_URL}snake-bg.png`}
          />
          <img
            src={`${import.meta.env.BASE_URL}${encodeURIComponent('360_710.png')}`}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center"
          />
        </picture>

        {/* Contrast Scrim so typography & countdown stay legible */}
        {/* <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#00285A]/85 via-[#01499E]/75 to-[#003578]/88" /> */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle, rgba(0, 0, 0, 2.25) 0%, rgb(184 205 236 / 20%) 0%)',
          }}
        />

        {/* Decorative Radial Glows */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#02B3DF]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#9BDEFB]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Corner Ornamental Frames */}
        <div className="hidden lg:block absolute top-24 left-8 w-20 h-20 border-t-2 border-l-2 border-[#9BDEFB]/40 rounded-tl-xl pointer-events-none" />
        <div className="hidden lg:block absolute top-24 right-8 w-20 h-20 border-t-2 border-r-2 border-[#9BDEFB]/40 rounded-tr-xl pointer-events-none" />
        <div className="hidden lg:block absolute bottom-10 left-8 w-20 h-20 border-b-2 border-l-2 border-[#9BDEFB]/40 rounded-bl-xl pointer-events-none" />
        <div className="hidden lg:block absolute bottom-10 right-8 w-20 h-20 border-b-2 border-r-2 border-[#9BDEFB]/40 rounded-br-xl pointer-events-none" />

        
      </section>


      <section
        id="hero1"
        className="relative min-h-75vh flex items-center justify-center overflow-hidden bg-[#00285A] pt-24 pb-16 px-4 sm:px-6 lg:px-8 text-white"
      >
        <div className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Date & Venue Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-[#9BDEFB]/40 backdrop-blur-sm text-white text-sm font-medium">
              <Calendar className="w-4 h-4 text-[#02B3DF]" />
              <span>23rd &amp; 24th JANUARY 2027</span>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-[#9BDEFB]/40 backdrop-blur-sm text-white text-sm font-medium">
              <MapPin className="w-4 h-4 text-[#02B3DF]" />
              <span>Vijaya International Convention Centre, Thiruvalla, Kerala</span>
            </div>
          </div>

          {/* Live Countdown Timer */}
          <div className="mb-9">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#9BDEFB] font-semibold mb-3">
              Countdown to Inaugural Morning
            </p>
            <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-md mx-auto">
              {[
                { label: 'Days', value: timeLeft.days },
                { label: 'Hours', value: timeLeft.hours },
                { label: 'Minutes', value: timeLeft.minutes },
                { label: 'Seconds', value: timeLeft.seconds }
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-[#00285A]/65 backdrop-blur-md border border-[#9BDEFB]/35 rounded-2xl py-3 px-2 shadow-lg"
                >
                  <div className="font-display text-2xl sm:text-4xl font-bold text-white tabular-nums">
                    {String(item.value).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[#9BDEFB] mt-1 font-medium">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('registration')}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#02B3DF] hover:bg-[#9BDEFB] text-[#00285A] font-extrabold text-sm tracking-wider uppercase shadow-xl transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              Register Now
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('programme')}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-white/10 border border-[#9BDEFB]/60 text-white font-bold text-sm tracking-wider uppercase hover:bg-white/20 transition-all flex items-center justify-center gap-2"
            >
              View Programme
              <Calendar className="w-4 h-4 text-[#9BDEFB]" />
            </button>
          </div>

          <p className="mt-7 text-xs tracking-[0.2em] uppercase text-[#EEF0FD]/80 font-medium">
            Hosted by KGMOA Pathanamthitta
          </p>
        </div>
      </section> 
      
      <KasavuBorder />

      {/* 3. ABOUT THE KGMOA AND CONFERENCE SECTION */}
      <section id="about" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#EEF0FD]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-4 py-1 rounded-full bg-[#01499E]/10 text-[#01499E] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              About KGMOA
            </span>

            <p className="text-[#0F2342]/80 text-base sm:text-lg leading-relaxed">


              Since its inception in 1966, the <strong>Kerala Government Medical Officers&apos; Association (KGMOA)</strong> has been a strong and collective voice of doctors serving in Kerala’s Government Health Services Department. With around 6,000 members across the state, KGMOA upholds a six-decade legacy of professional solidarity, members welfare and commitment to public healthcare, guided by its motto, “For the Members, For the Society.”

            </p>
          </div>

          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-4 py-1 rounded-full bg-[#01499E]/10 text-[#01499E] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              About The Conference
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#01499E] mb-3">
              A Landmark 60th Edition
            </h2>
            <p className="font-malayalam text-xl sm:text-2xl font-bold text-[#003578] mb-5">
              അറുപതിന്റെ നിറവിൽ
            </p>
            <p className="text-[#0F2342]/80 text-base sm:text-lg leading-relaxed">
              Welcome to <strong>AARAVAM 2027</strong>, the prestigious 60th State Annual Conference of the{' '}
              <strong>Kerala Government Medical Officers&apos; Association</strong>, proudly hosted by{' '}
              <strong>KGMOA Pathanamthitta</strong> at the Vijaya International Convention Centre, Thiruvalla.
              Join medical officers from across all 14 districts for two enriching days of academic sessions,
              professional discussions, association activities, and vibrant cultural celebrations.
            </p>
          </div>

          {/* 6 Sleek Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: BookOpen,
                accent: 'bg-[#01499E]',
                tag: 'Academic Excellence',
                title: 'Dr. K. Venugopalan Memorial CME',
                desc: 'Insightful continuing medical education sessions led by distinguished clinicians and public health experts.'
              },
              {
                icon: Users,
                accent: 'bg-[#003578]',
                tag: 'Policy & Leadership',
                title: 'State Annual General Body Meeting, Public function, Installation of new office bearers.',
                desc: 'Shape the future of public healthcare in Kerala through deliberations, association policies, and leadership installation.'
              },
              {
                icon: Trophy,
                accent: 'bg-[#b58b35]',
                tag: 'Knowledge & Competition',
                title: 'Amrithakiranam Medi IQ Quiz Finale',
                desc: 'Witness the sharpest medical minds compete in the thrilling Grand Finale of the statewide medical quiz.'
              },
              { 
                icon: Drama,
                accent: 'bg-[#b58b35]',
                tag: 'Entertainment',
                title: 'Play, Fun & Sports',
                desc: 'A world of fun for kids and adults with exciting entertainment, interactive games, and sporting activities Something for everyone to enjoy.'
              },
              {
                icon: HeartPulse,
                accent: 'bg-[#b58b35]',
                tag: 'Medi Expo',
                title: 'Exhibition & Innovation',
                desc: 'Explore an exciting showcase of products, innovations, and services from leading brands and organisations. Discover new ideas, interact with exhibitors, and experience a vibrant exhibition space at AARAVAM 2027.'
              },
              {
                icon: Music,
                accent: 'bg-[#01499E]',
                tag: 'Culturals',
                title: 'Music Night & Gala Banquet',
                desc: 'Celebrate unity and Kerala’s rich cultural heritage with an unforgettable evening of music, performances, and dining.'
              }
            ].map((card, idx) => (
              <div
                key={idx}
                className="group bg-white rounded-2xl p-6 border border-[#02B3DF]/30 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div
                  className={`w-12 h-12 rounded-xl ${card.accent} text-[#EEF0FD] flex items-center justify-center mb-5 shadow-md group-hover:scale-105 transition-transform`}
                >
                  <card.icon className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#02B3DF] mb-2">
                  {card.tag}
                </span>
                <h3 className="font-display text-xl font-bold text-[#0F2342] mb-3 leading-snug">
                  {card.title}
                </h3>
                <p className="text-sm text-[#0F2342]/75 leading-relaxed mt-auto">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <KasavuBorder />
      {/* 4. EVENT PROGRAMME SECTION */}
      <section id="programme" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#f7efe0] relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage: "url('/pattern.svg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-block px-4 py-1 rounded-full bg-[#003578]/10 text-[#003578] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              Event Schedule
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#01499E] mb-3">
              Conference Programme
            </h2>
            <p className="text-[#0F2342]/75 text-base sm:text-lg">
              Two days of curated academic sessions, general body deliberations, and grand celebrations at Vijaya International Convention Centre.
            </p>
          </div>

          {/* Interactive Two-Day Tabs */}
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mb-12">
            <button
              onClick={() => setActiveDay('day1')}
              className={`px-6 py-4 rounded-2xl font-bold text-sm sm:text-base transition-all flex flex-col items-center border-2 ${
                activeDay === 'day1'
                  ? 'bg-[#01499E] text-[#EEF0FD] border-[#02B3DF] shadow-lg'
                  : 'bg-white text-[#0F2342] border-transparent hover:border-[#02B3DF]/50'
              }`}
            >
              <span className="text-xs uppercase tracking-[0.2em] text-[#02B3DF] mb-0.5">Day 1</span>
              <span>JANUARY 23, 2027 (SATURDAY)</span>
            </button>
            <button
              onClick={() => setActiveDay('day2')}
              className={`px-6 py-4 rounded-2xl font-bold text-sm sm:text-base transition-all flex flex-col items-center border-2 ${
                activeDay === 'day2'
                  ? 'bg-[#d5a43d] text-[#EEF0FD] border-[#d5a43d] shadow-lg'
                  : 'bg-white text-[#0F2342] border-transparent hover:border-[#d5a43d]/50'
              }`}
            >
              <span className="text-xs uppercase tracking-[0.2em] text-[#134a86] mb-0.5">Day 2</span>
              <span>JANUARY 24, 2027 (SUNDAY)</span>
            </button>
          </div>

          {/* Tab Content */}
          {activeDay === 'day1' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* DAY 1 – HALL 1 (Deep Maroon Accent) */}
              <div className="lg:col-span-7 bg-white rounded-3xl shadow-md border border-[#01499E]/15 overflow-hidden">
                <div className="bg-[#01499E] px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-[#d5a43d]" />
                    <h3 className="font-display text-xl font-bold text-[#EEF0FD]">Dr CC Babu Memorial Hall</h3>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#d5a43d]">
                    Main Auditorium
                  </span>
                </div> {/* // ${COLOR_THEMES.dark} {'medium':'#0596b1' , 'lite':'#b6e0eb', dark:'#134a86', yellow:'#d5a43d'} */}
                <div className="p-6 sm:p-8 space-y-6">
                  {day1Hall1.map((event, i) => (
                    <div key={i} className="relative flex gap-4 sm:gap-5 group">
                      {/* Vertical timeline line */}
                      {i !== day1Hall1.length - 1 && (
                        <div className="absolute left-[19px] top-10 bottom-[-24px] w-[2px] bg-[#01499E]/15" />
                      )}
                      <div
                        className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center z-10 shadow-sm ${
                          event.highlight
                            ? 'bg-[#01499E] text-[#02B3DF] ring-4 ring-[#02B3DF]/20'
                            : 'bg-[#EEF0FD] text-[#01499E] border border-[#01499E]/25'
                        }`}
                      >
                        <event.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#01499E] bg-[#01499E]/10 px-2.5 py-1 rounded-full mb-1.5">
                          <Clock className="w-3 h-3" />
                          {event.time}
                        </div>
                        <h4 className="text-base sm:text-lg font-bold text-[#0F2342]">{event.title}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DAY 1 – HALL 2 (Forest Green Accent) */}
              <div className="lg:col-span-5 bg-white rounded-3xl shadow-md border border-[#d5a43d]/15 overflow-hidden">
                <div className="bg-[#d5a43d] px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Building2 className={`w-5 h-5 text-[#134a86]`} /> 
                    <h4 className="font-display text-xl font-bold text-[#EEF0FD]">Dr. Rajeev K.M. Memorial Hall</h4>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#134a86]">
                    Parallel Venue
                  </span>
                </div>
                <div className="p-6 sm:p-8 space-y-6">
                  {day1Hall2.map((event, i) => (
                    <div key={i} className="relative flex gap-4 group">
                      {i !== day1Hall2.length - 1 && (
                        <div className="absolute left-[19px] top-10 bottom-[-24px] w-[2px] bg-[#003578]/15 " />
                      )} {/* // ${COLOR_THEMES.dark} {'medium':'#0596b1' , 'lite':'#b6e0eb', dark:'#134a86', yellow:'#d5a43d'} */}
                      <div
                        className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center z-10 shadow-sm ${
                          event.highlight
                            ? 'bg-[#003578] text-[#d5a43d] ring-4 ring-[#d5a43d]/20'
                            : 'bg-[#EEF0FD] text-[#003578] border border-[#003578]/25'
                        }`}
                      >
                        <event.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003578] bg-[#003578]/10 px-2.5 py-1 rounded-full mb-1.5">
                          <Clock className="w-3 h-3" />
                          {event.time}
                        </div>
                        <h4 className="text-base sm:text-lg font-bold text-[#0F2342]">{event.title}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-md border border-[#d5a43d]/20 overflow-hidden">
              <div className="bg-[#d5a43d] px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-[#134a86]" />
                  <h3 className="font-display text-xl font-bold text-[#EEF0FD]">Dr CC Babu Memorial Hall</h3>
                </div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#134a86]">
                  Main Auditorium
                </span>
              </div>
              <div className="p-6 sm:p-8">
                <div className="space-y-6 mb-10">
                  {day2Hall1.map((event, i) => (
                    <div key={i} className="relative flex gap-4 sm:gap-5">
                      {i !== day2Hall1.length - 1 && (
                        <div className="absolute left-[19px] top-10 bottom-[-24px] w-[2px] bg-[#003578]/15" />
                      )}
                      <div
                        className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center z-10 shadow-sm ${
                          event.highlight
                            ? 'bg-[#01499E] text-[#02B3DF] ring-4 ring-[#02B3DF]/20'
                            : 'bg-[#EEF0FD] text-[#003578] border border-[#003578]/25'
                        }`}
                      >
                        <event.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003578] bg-[#003578]/10 px-2.5 py-1 rounded-full mb-1.5">
                          <Clock className="w-3 h-3" />
                          {event.time}
                        </div>
                        <h4 className="text-base sm:text-xl font-bold text-[#0F2342]">{event.title}</h4>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Additional Programme Highlights */}
                <div className="pt-6 border-t border-[#02B3DF]/30">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#01499E] mb-4">
                    Additional Programme Highlights
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {day2Highlights.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col items-center text-center p-4 rounded-2xl bg-[#EEF0FD] border border-[#02B3DF]/40"
                      >
                        <item.icon className="w-5 h-5 text-[#01499E] mb-2" />
                        <span className="text-sm font-bold text-[#0F2342]">{item.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <KasavuBorder />

      {/* 5. DYNAMIC MULTI-STEP REGISTRATION SECTION */}
      <section
        id="registration"
        ref={registrationSectionRef}
        className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#EEF0FD]"
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 no-print">
            <span className="inline-block px-4 py-1 rounded-full bg-[#01499E]/10 text-[#01499E] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              Online Registration
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#01499E] mb-3">
              Register for AARAVAM 2027
            </h2>
            <p className="text-[#0F2342]/75 text-sm sm:text-base max-w-xl mx-auto">
              Complete the three-step registration form below to confirm your participation, and individual meal preferences.
            </p>
          </div>

          {/* Progress Indicator (hidden on confirmation screen) */}
          {currentStep <= 4 && (
            <div className="mb-8 no-print">
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                {[
                  { num: 1, title: 'Member Info' },
                  { num: 2, title: 'Accompanying' },
                  { num: 3, title: 'Arrival & Food' },
                  { num: 4, title: 'Review' }
                ].map((step) => {
                  const isActive = currentStep === step.num;
                  const isDone = currentStep > step.num;
                  return (
                    <div key={step.num} className="flex flex-col items-center text-center">
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all mb-1.5 ${
                          isDone
                            ? 'bg-[#003578] text-[#EEF0FD]'
                            : isActive
                            ? 'bg-[#01499E] text-[#02B3DF] ring-4 ring-[#02B3DF]/30'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-5 h-5" /> : step.num}
                      </div>
                      <span
                        className={`text-[10px] sm:text-xs font-semibold ${
                          isActive ? 'text-[#01499E]' : isDone ? 'text-[#003578]' : 'text-gray-500'
                        }`}
                      >
                        {step.title}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Main Registration Card */}
          <div className="print-card bg-white rounded-3xl shadow-xl border border-[#02B3DF]/35 overflow-hidden">
            {/* STEP 1: MEMBER INFORMATION */}
            {currentStep === 1 && (
              <div className="p-6 sm:p-10">
                <div className="flex items-center justify-between pb-5 mb-6 border-b border-gray-100">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#02B3DF]">Step 1 of 3</p>
                    <h3 className="font-display text-2xl font-bold text-[#01499E]">Member Information</h3>
                  </div>
                  <Users className="w-7 h-7 text-[#01499E]/40" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Name */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                      Name of the Member <span className="text-[#01499E]">*</span>
                    </label>
                    <input
                      type="text"
                      value={memberInfo.name}
                      onChange={(e) => {
                        setMemberInfo({ ...memberInfo, name: e.target.value });
                        setErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      placeholder="Dr. Full Name"
                      className={`w-full px-4 py-3 rounded-xl border bg-[#EEF0FD]/40 focus:outline-none focus:ring-2 transition ${
                        errors.name
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-gray-300 focus:border-[#01499E] focus:ring-[#01499E]/15'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.name}
                      </p>
                    )}
                  </div>

                  {/* PEN Number */}
                  <div>
                    <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                      PEN Number <span className="text-[#01499E]">*</span>
                    </label>
                    <input
                      type="text"
                      value={memberInfo.penNumber}
                      onChange={(e) => {
                        setMemberInfo({ ...memberInfo, penNumber: e.target.value });
                        setErrors((prev) => ({ ...prev, penNumber: '' }));
                      }}
                      placeholder="Enter PEN Number"
                      className={`w-full px-4 py-3 rounded-xl border bg-[#EEF0FD]/40 focus:outline-none focus:ring-2 transition ${
                        errors.penNumber
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-gray-300 focus:border-[#01499E] focus:ring-[#01499E]/15'
                      }`}
                    />
                    {errors.penNumber && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.penNumber}
                      </p>
                    )}
                  </div>

                  {/* KMC/TCMC */}
                  <div>
                    <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                      KMC / TCMC Registration Number <span className="text-[#01499E]">*</span>
                    </label>
                    <input
                      type="text"
                      value={memberInfo.kmcNumber}
                      onChange={(e) => {
                        setMemberInfo({ ...memberInfo, kmcNumber: e.target.value });
                        setErrors((prev) => ({ ...prev, kmcNumber: '' }));
                      }}
                      placeholder="Enter KMC / TCMC Number"
                      className={`w-full px-4 py-3 rounded-xl border bg-[#EEF0FD]/40 focus:outline-none focus:ring-2 transition ${
                        errors.kmcNumber
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-gray-300 focus:border-[#01499E] focus:ring-[#01499E]/15'
                      }`}
                    />
                    {errors.kmcNumber && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.kmcNumber}
                      </p>
                    )}
                  </div>

                  {/* Institution */}
                  <div>
                    <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                      Institution <span className="text-[#01499E]">*</span>
                    </label>
                    <input
                      type="text"
                      value={memberInfo.institution}
                      onChange={(e) => {
                        setMemberInfo({ ...memberInfo, institution: e.target.value });
                        setErrors((prev) => ({ ...prev, institution: '' }));
                      }}
                      placeholder="Hospital / PHC / CHC Name"
                      className={`w-full px-4 py-3 rounded-xl border bg-[#EEF0FD]/40 focus:outline-none focus:ring-2 transition ${
                        errors.institution
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-gray-300 focus:border-[#01499E] focus:ring-[#01499E]/15'
                      }`}
                    />
                    {errors.institution && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.institution}
                      </p>
                    )}
                  </div>

                  {/* District */}
                  <div>
                    <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                      District <span className="text-[#01499E]">*</span>
                    </label>
                    <select
                      value={memberInfo.district}
                      onChange={(e) => {
                        setMemberInfo({ ...memberInfo, district: e.target.value });
                        setErrors((prev) => ({ ...prev, district: '' }));
                      }}
                      className={`w-full px-4 py-3 rounded-xl border bg-[#EEF0FD]/40 focus:outline-none focus:ring-2 transition ${
                        errors.district
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-gray-300 focus:border-[#01499E] focus:ring-[#01499E]/15'
                      }`}
                    >
                      <option value="">Select Kerala District</option>
                      {KERALA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    {errors.district && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.district}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                      Phone Number <span className="text-[#01499E]">*</span>
                    </label>
                    <input
                      type="tel"
                      value={memberInfo.phone}
                      onChange={(e) => {
                        setMemberInfo({ ...memberInfo, phone: e.target.value });
                        setErrors((prev) => ({ ...prev, phone: '' }));
                      }}
                      placeholder="+91 XXXXX XXXXX"
                      className={`w-full px-4 py-3 rounded-xl border bg-[#EEF0FD]/40 focus:outline-none focus:ring-2 transition ${
                        errors.phone
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-gray-300 focus:border-[#01499E] focus:ring-[#01499E]/15'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* WhatsApp */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-sm font-semibold text-[#0F2342]">
                        WhatsApp Number <span className="text-[#01499E]">*</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#003578] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={memberInfo.whatsappSameAsPhone}
                          onChange={(e) =>
                            setMemberInfo({
                              ...memberInfo,
                              whatsappSameAsPhone: e.target.checked,
                              whatsapp: e.target.checked ? memberInfo.phone : ''
                            })
                          }
                          className="rounded border-gray-300 text-[#003578] focus:ring-[#003578]"
                        />
                        Same as Phone
                      </label>
                    </div>
                    <input
                      type="tel"
                      disabled={memberInfo.whatsappSameAsPhone}
                      value={memberInfo.whatsappSameAsPhone ? memberInfo.phone : memberInfo.whatsapp}
                      onChange={(e) => {
                        setMemberInfo({ ...memberInfo, whatsapp: e.target.value });
                        setErrors((prev) => ({ ...prev, whatsapp: '' }));
                      }}
                      placeholder="+91 XXXXX XXXXX"
                      className={`w-full px-4 py-3 rounded-xl border transition focus:outline-none focus:ring-2 ${
                        memberInfo.whatsappSameAsPhone
                          ? 'bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed'
                          : errors.whatsapp
                          ? 'border-red-500 bg-[#EEF0FD]/40 focus:ring-red-200'
                          : 'border-gray-300 bg-[#EEF0FD]/40 focus:border-[#01499E] focus:ring-[#01499E]/15'
                      }`}
                    />
                    {errors.whatsapp && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.whatsapp}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                      Email ID <span className="text-[#01499E]">*</span>
                    </label>
                    <input
                      type="email"
                      value={memberInfo.email}
                      onChange={(e) => {
                        setMemberInfo({ ...memberInfo, email: e.target.value });
                        setErrors((prev) => ({ ...prev, email: '' }));
                      }}
                      placeholder="doctor@example.com"
                      className={`w-full px-4 py-3 rounded-xl border bg-[#EEF0FD]/40 focus:outline-none focus:ring-2 transition ${
                        errors.email
                          ? 'border-red-500 focus:ring-red-200'
                          : 'border-gray-300 focus:border-[#01499E] focus:ring-[#01499E]/15'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    onClick={handleNextStep}
                    className="px-7 py-3.5 rounded-xl bg-[#01499E] text-[#EEF0FD] font-bold text-sm hover:bg-[#5f162a] transition flex items-center gap-2 shadow-md"
                  >
                    Next: Accompanying Persons
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: ACCOMPANYING PERSONS  */}
            {currentStep === 2 && (
              <div className="p-6 sm:p-10">
                <div className="flex items-center justify-between pb-5 mb-6 border-b border-gray-100">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#02B3DF]">Step 2 of 3</p>
                    <h3 className="font-display text-2xl font-bold text-[#01499E]">
                      Accompanying Persons
                    </h3>
                  </div>
                  <Building2 className="w-7 h-7 text-[#d5a43d] " />
                </div>

                {/* Stepper + Live Badge */}
                <div className="bg-[#EEF0FD] border border-[#02B3DF]/40 rounded-2xl p-5 sm:p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <label className="block text-sm sm:text-base font-bold text-[#0F2342] mb-1">
                      Number of accompanying persons
                    </label>
                    <p className="text-xs text-[#0F2342]/70">
                      Do not include yourself (the primary registrant) in this count.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleAccompanyingCountChange(accompanyingCount - 1)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 flex items-center justify-center text-[#01499E] hover:bg-[#01499E] hover:text-white transition"
                      aria-label="Decrease accompanying persons"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={accompanyingCount}
                      onChange={(e) => handleAccompanyingCountChange(e.target.value)}
                      className="w-16 text-center font-bold text-lg py-2 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAccompanyingCountChange(accompanyingCount + 1)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 flex items-center justify-center text-[#01499E] hover:bg-[#01499E] hover:text-white transition"
                      aria-label="Increase accompanying persons"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Live Total Badge */}
                <div className="mb-8 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#003578] text-[#EEF0FD] text-sm font-bold shadow-sm">
                  <Users className="w-4 h-4 text-[#02B3DF]" />
                  <span>
                    Total people (including primary registrant):{' '}
                    <span className="text-[#02B3DF] text-base ml-1">{1 + accompanyingCount}</span>
                  </span>
                </div>

                {/* Dynamic Accompanying Person Cards */}
                {accompanyingCount === 0 ? (
                  <div className="text-center py-10 px-4 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/60">
                    <p className="text-sm text-gray-600">
                      No accompanying persons added. You are registering individually.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {accompanyingPersons.map((person, index) => (
                      <div
                        key={person.id}
                        className="rounded-2xl border border-[#02B3DF]/40 bg-[#EEF0FD]/30 overflow-hidden"
                      >
                        <div className="bg-[#01499E]/5 px-5 py-3 border-b border-[#02B3DF]/25 flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-bold text-[#01499E]">Accompanying Person #{index + 1}</h4>
                          <div className="flex items-center gap-4 text-sm">
                            <span className="font-medium text-[#0F2342]/80">Is this person a KGMOA member?</span>
                            <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                              <input
                                type="radio"
                                name={`isMember-${person.id}`}
                                checked={person.isKgmoaMember === 'no'}
                                onChange={() => updateAccompanyingPerson(index, 'isKgmoaMember', 'no')}
                                className="text-[#01499E] focus:ring-[#01499E]"
                              />
                              No
                            </label>
                            <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                              <input
                                type="radio"
                                name={`isMember-${person.id}`}
                                checked={person.isKgmoaMember === 'yes'}
                                onChange={() => updateAccompanyingPerson(index, 'isKgmoaMember', 'yes')}
                                className="text-[#01499E] focus:ring-[#01499E]"
                              />
                              Yes
                            </label>
                          </div>
                        </div>

                        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                          {person.isKgmoaMember === 'yes' ? (
                            <>
                              {/* KGMOA MEMBER FIELDS */}
                              <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-[#0F2342] mb-1">
                                  Name of Member <span className="text-[#01499E]">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={person.memberName}
                                  onChange={(e) =>
                                    updateAccompanyingPerson(index, 'memberName', e.target.value)
                                  }
                                  placeholder="Dr. Full Name"
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                                />
                                {errors[`acc_${index}_memberName`] && (
                                  <p className="mt-1 text-xs text-red-600">{errors[`acc_${index}_memberName`]}</p>
                                )}
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#0F2342] mb-1">
                                  PEN Number <span className="text-[#01499E]">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={person.penNumber}
                                  onChange={(e) =>
                                    updateAccompanyingPerson(index, 'penNumber', e.target.value)
                                  }
                                  placeholder="PEN Number"
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                                />
                                {errors[`acc_${index}_penNumber`] && (
                                  <p className="mt-1 text-xs text-red-600">{errors[`acc_${index}_penNumber`]}</p>
                                )}
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#0F2342] mb-1">
                                  KMC / TCMC Registration Number <span className="text-[#01499E]">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={person.kmcNumber}
                                  onChange={(e) =>
                                    updateAccompanyingPerson(index, 'kmcNumber', e.target.value)
                                  }
                                  placeholder="KMC / TCMC Number"
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                                />
                                {errors[`acc_${index}_kmcNumber`] && (
                                  <p className="mt-1 text-xs text-red-600">{errors[`acc_${index}_kmcNumber`]}</p>
                                )}
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#0F2342] mb-1">
                                  Institution <span className="text-[#01499E]">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={person.institution}
                                  onChange={(e) =>
                                    updateAccompanyingPerson(index, 'institution', e.target.value)
                                  }
                                  placeholder="Institution Name"
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                                />
                                {errors[`acc_${index}_institution`] && (
                                  <p className="mt-1 text-xs text-red-600">{errors[`acc_${index}_institution`]}</p>
                                )}
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#0F2342] mb-1">
                                  District <span className="text-[#01499E]">*</span>
                                </label>
                                <select
                                  value={person.district}
                                  onChange={(e) =>
                                    updateAccompanyingPerson(index, 'district', e.target.value)
                                  }
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                                >
                                  <option value="">Select District</option>
                                  {KERALA_DISTRICTS.map((d) => (
                                    <option key={d} value={d}>
                                      {d}
                                    </option>
                                  ))}
                                </select>
                                {errors[`acc_${index}_district`] && (
                                  <p className="mt-1 text-xs text-red-600">{errors[`acc_${index}_district`]}</p>
                                )}
                              </div>
                            </>
                          ) : (
                            <>
                              {/* NON-MEMBER FIELDS */}
                              <div className="md:col-span-2">
                                <label className="block text-xs font-semibold text-[#0F2342] mb-1">
                                  Name <span className="text-[#01499E]">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={person.name}
                                  onChange={(e) => updateAccompanyingPerson(index, 'name', e.target.value)}
                                  placeholder="Full Name"
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                                />
                                {errors[`acc_${index}_name`] && (
                                  <p className="mt-1 text-xs text-red-600">{errors[`acc_${index}_name`]}</p>
                                )}
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#0F2342] mb-1">
                                  Age <span className="text-[#01499E]">*</span>
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={120}
                                  value={person.age}
                                  onChange={(e) => updateAccompanyingPerson(index, 'age', e.target.value)}
                                  placeholder="Age in years"
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                                />
                                {errors[`acc_${index}_age`] && (
                                  <p className="mt-1 text-xs text-red-600">{errors[`acc_${index}_age`]}</p>
                                )}
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#0F2342] mb-1">
                                  Relationship <span className="text-[#01499E]">*</span>
                                </label>
                                <select
                                  value={person.relationship}
                                  onChange={(e) =>
                                    updateAccompanyingPerson(index, 'relationship', e.target.value)
                                  }
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                                >
                                  <option value="">Select Relationship</option>
                                  {RELATIONSHIPS.map((rel) => (
                                    <option key={rel} value={rel}>
                                      {rel}
                                    </option>
                                  ))}
                                </select>
                                {person.relationship === 'Others' && (
                                
                                <div className="mt-4">
                                  <p className="mt-1 text-sm text-gray-600">Registration fee to be remitted to the respective district secretary</p>
                                </div>
                              )}
                                {errors[`acc_${index}_relationship`] && (
                                  <p className="mt-1 text-xs text-red-600">{errors[`acc_${index}_relationship`]}</p>
                                )}
                              </div>
                              {/* {person.relationship === 'Others' && (
                                
                                <div className="mt-4">
                                  <p className="mt-1 text-sm text-gray-600">Registration fee to be remitted to the respective district secretary</p>
                                  <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                                    Please specify the relationship
                                  </label>
                                  <input
                                    type="text"
                                    value={person.otherRelationship}
                                    onChange={(e) =>
                                      updateAccompanyingPerson(index, 'otherRelationship', e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-[#01499E]"
                                    placeholder="Specify relationship"
                                  /> 
                                </div>
                              )} */}
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-8 flex items-center justify-between gap-4">
                  <button
                    onClick={handlePrevStep}
                    className="px-6 py-3 rounded-xl border border-gray-300 text-[#0F2342] font-semibold text-sm hover:bg-gray-50 transition flex items-center gap-1.5"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>
                  <button
                    onClick={handleNextStep}
                    className="px-7 py-3.5 rounded-xl bg-[#01499E] text-[#EEF0FD] font-bold text-sm hover:bg-[#5f162a] transition flex items-center gap-2 shadow-md"
                  >
                    Next: Arrival &amp; Food
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: ARRIVAL & FOOD PREFERENCES */}
            {currentStep === 3 && (
              <div className="p-6 sm:p-10">
                <div className="flex items-center justify-between pb-5 mb-6 border-b border-gray-100">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#02B3DF]">Step 3 of 3</p>
                    <h3 className="font-display text-2xl font-bold text-[#01499E]">
                      Arrival &amp; Food Preferences
                    </h3>
                  </div>
                  <Utensils className="w-7 h-7 text-[#01499E]/40" />
                </div>

                {/* Arrival Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
                  <div>
                    <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                      Date of Arrival <span className="text-[#01499E]">*</span>
                    </label>
                    <input
                      type="date"
                      value={arrivalInfo.date}
                      onChange={(e) => {
                        setArrivalInfo({ ...arrivalInfo, date: e.target.value });
                        setErrors((prev) => ({ ...prev, arrivalDate: '' }));
                      }}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-[#EEF0FD]/40 focus:outline-none focus:border-[#01499E]"
                    />
                    {errors.arrivalDate && <p className="mt-1 text-xs text-red-600">{errors.arrivalDate}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#0F2342] mb-1.5">
                      Mode of Arrival <span className="text-[#01499E]">*</span>
                    </label>
                    <select
                      value={arrivalInfo.mode}
                      onChange={(e) => {
                        setArrivalInfo({ ...arrivalInfo, mode: e.target.value });
                        setErrors((prev) => ({ ...prev, arrivalMode: '' }));
                      }}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-[#EEF0FD]/40 focus:outline-none focus:border-[#01499E]"
                    >
                      <option value="">Select Mode of Arrival</option>
                      {ARRIVAL_MODES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    {errors.arrivalMode && <p className="mt-1 text-xs text-red-600">{errors.arrivalMode}</p>}
                  </div>
                </div>

                {/* Individual Food Preferences */}
                <div>
                  <h4 className="font-display text-xl font-bold text-[#01499E] mb-1">
                    Individual Food Preferences
                  </h4>
                  <p className="text-xs text-[#0F2342]/70 mb-5">
                    Select meal preference individually for the primary member and each accompanying person ({1 + accompanyingCount} total).
                  </p>

                  <div className="space-y-4">
                    {/* Primary Member Selector */}
                    <div className="p-4 sm:p-5 rounded-2xl border border-[#02B3DF]/40 bg-[#EEF0FD]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#01499E] bg-[#01499E]/10 px-2 py-0.5 rounded">
                          Primary Member
                        </span>
                        <p className="font-bold text-[#0F2342] text-base mt-1">
                          {memberInfo.name || 'Primary Member'}
                        </p>
                      </div>
                      <div className="flex gap-3">
                        {['Vegetarian', 'Non-Vegetarian'].map((pref) => (
                          <button
                            key={pref}
                            type="button"
                            onClick={() => {
                              setPrimaryFood(pref);
                              setErrors((prev) => ({ ...prev, primaryFood: '' }));
                            }}
                            className={`px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition ${
                              primaryFood === pref
                                ? pref === 'Vegetarian'
                                  ? 'bg-[#003578] text-white border-[#003578]'
                                  : 'bg-[#01499E] text-white border-[#01499E]'
                                : 'bg-white text-[#0F2342] border-gray-200 hover:border-[#02B3DF]'
                            }`}
                          >
                            {pref === 'Vegetarian' ? <Leaf className="w-4 h-4" /> : <Drumstick className="w-4 h-4" />}
                            {pref}
                          </button>
                        ))}
                      </div>
                    </div>
                    {errors.primaryFood && <p className="text-xs text-red-600 -mt-2">{errors.primaryFood}</p>}

                    {/* Accompanying Persons Selectors */}
                    {accompanyingPersons.map((person, index) => (
                      <div key={person.id}>
                        <div className="p-4 sm:p-5 rounded-2xl border border-gray-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#003578] bg-[#003578]/10 px-2 py-0.5 rounded">
                              Accompanying #{index + 1} ({person.isKgmoaMember === 'yes' ? 'KGMOA Member' : person.relationship || 'Guest'})
                            </span>
                            <p className="font-bold text-[#0F2342] text-base mt-1">
                              {getAccompanyingDisplayName(person, index)}
                            </p>
                          </div>
                          <div className="flex gap-3">
                            {['Vegetarian', 'Non-Vegetarian'].map((pref) => (
                              <button
                                key={pref}
                                type="button"
                                onClick={() => updateAccompanyingPerson(index, 'foodPreference', pref)}
                                className={`px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition ${
                                  person.foodPreference === pref
                                    ? pref === 'Vegetarian'
                                      ? 'bg-[#003578] text-white border-[#003578]'
                                      : 'bg-[#01499E] text-white border-[#01499E]'
                                    : 'bg-white text-[#0F2342] border-gray-200 hover:border-[#02B3DF]'
                                }`}
                              >
                                {pref === 'Vegetarian' ? <Leaf className="w-4 h-4" /> : <Drumstick className="w-4 h-4" />}
                                {pref}
                              </button>
                            ))}
                          </div>
                        </div>
                        {errors[`acc_${index}_foodPreference`] && (
                          <p className="mt-1 text-xs text-red-600">{errors[`acc_${index}_foodPreference`]}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between gap-4">
                  <button
                    onClick={handlePrevStep}
                    className="px-6 py-3 rounded-xl border border-gray-300 text-[#0F2342] font-semibold text-sm hover:bg-gray-50 transition flex items-center gap-1.5"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>
                  <button
                    onClick={handleNextStep}
                    className="px-7 py-3.5 rounded-xl bg-[#01499E] text-[#EEF0FD] font-bold text-sm hover:bg-[#5f162a] transition flex items-center gap-2 shadow-md"
                  >
                    Review Registration
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: REVIEW & SUBMIT */}
            {currentStep === 4 && (
              <div className="p-6 sm:p-10">
                <div className="pb-5 mb-6 border-b border-gray-100">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#02B3DF]">Final Step</p>
                  <h3 className="font-display text-2xl font-bold text-[#01499E]">Review &amp; Confirm Details</h3>
                </div>

                <div className="space-y-6">
                  {/* Section 1 Summary */}
                  <div className="rounded-2xl border border-gray-200 p-5 bg-[#EEF0FD]/30">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-[#01499E]">1. Primary Member Information</h4>
                      <button
                        onClick={() => handleEditStep(1)}
                        className="text-xs font-bold text-[#003578] hover:underline flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm">
                      <p><strong>Name:</strong> {memberInfo.name}</p>
                      <p><strong>PEN Number:</strong> {memberInfo.penNumber}</p>
                      <p><strong>KMC/TCMC No:</strong> {memberInfo.kmcNumber}</p>
                      <p><strong>Institution:</strong> {memberInfo.institution}</p>
                      <p><strong>District:</strong> {memberInfo.district}</p>
                      <p><strong>Phone:</strong> {memberInfo.phone}</p>
                      <p><strong>WhatsApp:</strong> {memberInfo.whatsappSameAsPhone ? memberInfo.phone : memberInfo.whatsapp}</p>
                      <p><strong>Email:</strong> {memberInfo.email}</p>
                    </div>
                  </div>

                  {/* Section 2 Summary */}
                  <div className="rounded-2xl border border-gray-200 p-5 bg-[#EEF0FD]/30">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-[#01499E]">
                        2. Accompanying Persons ({accompanyingCount}) · Total: {1 + accompanyingCount}
                      </h4>
                      <button
                        onClick={() => handleEditStep(2)}
                        className="text-xs font-bold text-[#003578] hover:underline flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                    </div>
                    {accompanyingCount === 0 ? (
                      <p className="text-sm text-gray-600">None (Individual registration).</p>
                    ) : (
                      <div className="space-y-2 text-sm">
                        {accompanyingPersons.map((p, i) => (
                          <div key={p.id} className="p-3 rounded-xl bg-white border border-gray-100">
                            <span className="font-bold text-[#0F2342]">
                              {i + 1}. {getAccompanyingDisplayName(p, i)}
                            </span>{' '}
                            {p.isKgmoaMember === 'yes' ? (
                              <span className="text-gray-600">
                                — KGMOA Member ({p.district}, PEN: {p.penNumber}, KMC: {p.kmcNumber})
                              </span>
                            ) : (
                              <span className="text-gray-600">
                                — Non-Member ({p.relationship}, Age: {p.age})
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Section 3 Summary */}
                  <div className="rounded-2xl border border-gray-200 p-5 bg-[#EEF0FD]/30">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-[#01499E]">3. Arrival &amp; Food Preferences</h4>
                      <button
                        onClick={() => handleEditStep(3)}
                        className="text-xs font-bold text-[#003578] hover:underline flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm mb-3">
                      <p><strong>Arrival Date:</strong> {arrivalInfo.date}</p>
                      <p><strong>Arrival Mode:</strong> {arrivalInfo.mode}</p>
                    </div>
                    <div className="space-y-1.5 text-sm border-t border-gray-200 pt-3">
                      <p>
                        <strong>{memberInfo.name}</strong> (Primary):{' '}
                        <span className="font-semibold text-[#003578]">{primaryFood}</span>
                      </p>
                      {accompanyingPersons.map((p, i) => (
                        <p key={p.id}>
                          <strong>{getAccompanyingDisplayName(p, i)}</strong>:{' '}
                          <span className="font-semibold text-[#003578]">{p.foodPreference}</span>
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Declaration */}
                <div className="mt-6 p-4 rounded-xl bg-[#003578]/5 border border-[#003578]/20">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={declarationAccepted}
                      onChange={(e) => {
                        setDeclarationAccepted(e.target.checked);
                        setErrors((prev) => ({ ...prev, declaration: '' }));
                      }}
                      className="mt-1 rounded border-gray-300 text-[#003578] focus:ring-[#003578]"
                    />
                    <span className="text-sm text-[#0F2342]">
                      I hereby declare that the information provided above is true and accurate to the best of my knowledge.
                    </span>
                  </label>
                  {errors.declaration && (
                    <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.declaration}
                    </p>
                  )}
                </div>

                <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <button
                    onClick={handlePrevStep}
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl border border-gray-300 text-[#0F2342] font-semibold text-sm hover:bg-gray-50 transition flex items-center justify-center gap-1.5"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>
                  <button
                    onClick={handleSubmitRegistration}
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#01499E] to-[#5a1528] text-[#EEF0FD] font-extrabold text-sm tracking-wider uppercase shadow-lg hover:brightness-110 transition flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-[#02B3DF]" />
                        Submit Registration
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: CONFIRMATION SCREEN */}
            {currentStep === 5 && (
              <div id="registration-confirmation" className="p-8 sm:p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-[#003578]/10 text-[#003578] flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#01499E] mb-2">
                  Thank you for registering for AARAVAM 2027!
                </h3>
                <p className="text-[#0F2342]/75 mb-6 max-w-lg mx-auto">
                  Your registration details have been successfully recorded. Please save your reference number below for future correspondence.
                </p>

                <div className="inline-block px-8 py-4 rounded-2xl bg-[#EEF0FD] border-2 border-[#02B3DF] mb-8">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#01499E] font-bold mb-1">
                    Registration Reference Number
                  </p>
                  <p className="font-display text-3xl font-extrabold text-[#003578] tracking-wider">
                    {registrationRef}
                  </p>
                </div>

                {/* Summary Box */}
                <div className="max-w-xl mx-auto text-left rounded-2xl border border-gray-200 bg-gray-50/70 p-6 mb-8 space-y-2 text-sm">
                  <p><strong>Primary Member:</strong> {memberInfo.name} ({memberInfo.district})</p>
                  <p><strong>PEN / KMC:</strong> {memberInfo.penNumber} / {memberInfo.kmcNumber}</p>
                  <p><strong>Total :</strong> {1 + accompanyingCount} Person(s)</p>
                  <p><strong>Arrival:</strong> {arrivalInfo.date} via {arrivalInfo.mode}</p>
                  <p><strong>Primary Food Preference:</strong> {primaryFood}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 no-print">
                  <button
                    onClick={handlePrintConfirmation}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#003578] text-[#EEF0FD] font-bold text-sm hover:bg-[#123d33] transition flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    Print / Save Confirmation
                  </button>
                  <button
                    onClick={handleResetRegistration}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl border border-[#01499E] text-[#01499E] font-bold text-sm hover:bg-[#01499E]/5 transition"
                  >
                    Register Another Member
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      <KasavuBorder />
      {/* 6. Committee */}

      <OrganisingCommitteeSection />
      <KasavuBorder />
      {/* 7. CONTACT SECTION */}
      <section id="contact" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#f7efe0] border-t border-[#02B3DF]/25">
        <div className="max-w-5xl mx-auto text-center">
          <span className="inline-block px-4 py-1 rounded-full bg-[#01499E]/10 text-[#01499E] text-xs font-bold tracking-[0.2em] uppercase mb-3">
            Get In Touch
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#01499E] mb-10">
            Conference Contact Desk
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <a
              href="mailto:aaravam27@gmail.com"
              className="group bg-white rounded-2xl p-6 border border-[#02B3DF]/30 shadow-sm hover:shadow-lg transition flex flex-col items-center"
            >
              <div className="w-12 h-12 rounded-full bg-[#01499E]/10 text-[#01499E] flex items-center justify-center mb-4 group-hover:bg-[#01499E] group-hover:text-[#02B3DF] transition">
                <Mail className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Email</p>
              <p className="font-bold text-[#0F2342] group-hover:text-[#01499E] transition">
                aaravam27@gmail.com
              </p>
            </a>

            <a
              href="tel:+917907234445"
              className="group bg-white rounded-2xl p-6 border border-[#02B3DF]/30 shadow-sm hover:shadow-lg transition flex flex-col items-center"
            >
              <div className="w-12 h-12 rounded-full bg-[#003578]/10 text-[#003578] flex items-center justify-center mb-4 group-hover:bg-[#003578] group-hover:text-[#02B3DF] transition">
                <Phone className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Phone</p>
              <p className="font-bold text-[#0F2342] group-hover:text-[#003578] transition">
                +91 79072 34445
              </p>
            </a>

            <a
              href="https://instagram.com/aaravam27"
              target="_blank"
              rel="noreferrer"
              className="group bg-white rounded-2xl p-6 border border-[#02B3DF]/30 shadow-sm hover:shadow-lg transition flex flex-col items-center"
            >
              <div className="w-12 h-12 rounded-full bg-[#02B3DF]/20 text-[#01499E] flex items-center justify-center mb-4 group-hover:bg-[#01499E] group-hover:text-[#02B3DF] transition">
                <FaInstagram className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Instagram</p>
              <p className="font-bold text-[#0F2342] group-hover:text-[#01499E] transition">@aaravam27</p>
            </a>
          </div>
        </div>
      </section>
      <KasavuBorder />

      {/* Accommodation & Backwater Experiences */}

      <section id="about" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#EEF0FD]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <span className="inline-block px-4 py-1 rounded-full bg-[#01499E]/10 text-[#01499E] text-xs font-bold tracking-[0.2em] uppercase mb-3">
              Accommodation & Backwater Experiences

            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#01499E] mb-3">
              Accommodation & Kerala Tourism Experiences
            </h2>
            <p className="font-malayalam text-xl sm:text-2xl font-bold text-[#003578] mb-5">
             Make Your Aaravam 2027 Visit Comfortable and Memorable!
            </p>
            <p className="text-[#0F2342]/80 text-base sm:text-lg leading-relaxed">
              Our travel partner, Fortex Travels, facilitates convenient accommodation bookings for delegates and their families, along with curated tourism experiences, including memorable trips to the beautiful Alleppey backwaters
            </p>
            <p>
            <p>For bookings and enquiries:</p>
            <h3> <strong>Fortex travels</strong> </h3>
            Contact Number: +91 98470 54119
            </p>
          </div>
        </div>
      </section>
<KasavuBorder />
      {/* 8. Venue */}

      <VenueLocationSection />

      {/* 9. FOOTER */}
      <footer className="bg-[#00285A] text-[#EEF0FD] border-t-4 border-[#02B3DF] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center flex flex-col items-center">
<div className="rounded-2xl bg-white border border-[#9BDEFB]/50 backdrop-blur-sm shadow-xl mb-3">

                <img
                  src={`${import.meta.env.BASE_URL}logos-kgmoa.svg`}
                  alt="KGMOA"
                  className="mx-auto block w-16 h-16 sm:w-20 sm:h-20 w-auto  scale-200 object-contain" 
                  onError={(e) => {
                    e.currentTarget.closest('div')?.classList.add('hidden');
                  }}
                /></div>
          
          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-[#02B3DF] mb-1">
            AARAVAM 2027
          </h3>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#EEF0FD]/90 mb-2">
            60th State Annual Conference
          </p>
          <p className="text-sm text-[#EEF0FD]/80 max-w-xl mb-1">
            Kerala Government Medical Officers&apos; Association
          </p>
          <p className="text-xs sm:text-sm text-[#02B3DF]/90 mb-4">
            23–24 January 2027 · Vijaya International Convention Centre, Thiruvalla
          </p>
          <p className="text-xs tracking-widest uppercase text-[#EEF0FD]/60 border-t border-white/10 pt-5 w-full max-w-md">
            Hosted by KGMOA Pathanamthitta
          </p>
        </div>
      </footer>
    </div>
  );
}