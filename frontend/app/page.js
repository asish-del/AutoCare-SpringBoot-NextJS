import Image from 'next/image';
import Link from 'next/link';
import WorkshopIcon from '../components/WorkshopIcon';
import { bookingHref } from '../lib/booking-links';

const services = [
  {
    title: 'Periodic maintenance',
    description: 'Routine service for keeping your car road-ready.',
    icon: 'settings',
    options: [
      ['GENERAL_SERVICE', 'General periodic service'],
      ['OIL_FILTER_CHANGE', 'Engine oil & filter change'],
      ['AIR_FILTER', 'Air filter replacement'],
    ],
  },
  {
    title: 'Brakes & battery',
    description: 'Replace worn brake pads or check the health of your battery.',
    icon: 'battery_charging_full',
    options: [
      ['BRAKE_PAD', 'Brake pad replacement'],
      ['BATTERY_CHECK', 'Battery health check'],
    ],
  },
  {
    title: 'Air conditioning',
    description: 'Keep your cabin comfortable on the road.',
    icon: 'hvac',
    options: [['AC_SERVICE', 'A/C service']],
  },
];

const steps = [
  ['calendar_month', 'Choose your service', 'Compare prices for doorstep and workshop visits. Midweek doorstep appointments can cost less.'],
  ['home_repair_service', 'Meet your mechanic', 'AutoCare assigns a nearby mechanic. Follow the job from your bookings page.'],
  ['photo_camera', 'Review the work', 'See photos or video of the old and new parts before a replacement job is marked complete.'],
];

export default function Home() {
  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-title">
        <Image className="hero-image" src="/images/autocare-garage.jpg" alt="" fill priority sizes="100vw" />
        <div className="wrap hero-inner">
          <p className="eyebrow">Doorstep car servicing</p>
          <h1 id="hero-title">THE SERVICE<br />COMES TO YOU.</h1>
          <p className="hero-description">ASDC-certified technicians, genuine OEM parts, and photo or video proof of replacements.</p>
          <div className="hero-actions">
            <Link href="/book" className="btn">Book a service</Link>
            <Link href="#services" className="btn ghost">Explore services</Link>
          </div>
        </div>
      </section>

      <section className="wrap home-section" id="services" aria-labelledby="services-title">
        <div className="section-heading">
          <h2 id="services-title">Service lineup</h2>
          <p>Choose a service to compare doorstep and workshop prices.</p>
        </div>
        <ul className="editorial-grid">
          {services.map(({ title, description, icon, options }) => (
            <li key={title}>
              <WorkshopIcon name={icon} />
              <h3>{title}</h3>
              <p>{description}</p>
              <ul className="service-options">
                {options.map(([code, label]) => (
                  <li key={code}><Link href={bookingHref(code)} aria-label={`Book ${label}`}>{label}</Link></li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="process-section" id="how-it-works" aria-labelledby="process-title">
        <div className="wrap process-grid">
          <div className="process-photo">
            <Image src="/images/autocare-brakes.jpg" alt="Close-up of a red brake caliper and drilled rotor behind a graphite alloy wheel" fill sizes="(max-width: 760px) 100vw, 50vw" />
          </div>
          <div className="process-copy">
            <h2 id="process-title">From booking to handover</h2>
            <ol className="process-steps">
              {steps.map(([icon, title, description]) => (
                <li key={title}>
                  <WorkshopIcon name={icon} />
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="wrap home-section mechanic-callout" aria-labelledby="mechanics-title">
        <div className="mechanic-callout-copy">
          <WorkshopIcon name="garage" />
          <div>
            <h2 id="mechanics-title">Join the mechanic network</h2>
            <p>ASDC-certified mechanics can apply to receive service jobs and work toward owning their tool kit.</p>
          </div>
        </div>
        <Link href="/register?role=mechanic" className="btn ghost">Apply as a mechanic</Link>
      </section>
    </div>
  );
}
