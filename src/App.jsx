import { useEffect,useRef,useState } from 'react';
import { ArrowRight,CalendarDays,ChevronLeft,ChevronRight,Heart,MapPin,Menu,Music,Info,Navigation,Utensils,X } from 'lucide-react';
import { content } from './content.js';
import { Dialog } from './components/Dialogs.jsx';
import Rsvp from './components/Rsvp.jsx';
import { dateLabel,eventInstant,localeFor,mapsLink,remaining,timeLabel,visibleSchedule } from './utils/event.js';
import { whatsappUrl } from './utils/rsvp.js';
import en from './locales/en.json';
import ar from './locales/ar.json';

const {event,settings,theme,venue,guestInfo,gallery}=content;
const start=eventInstant(event.localDateTime,event.timezone);
const deadline=settings.rsvpDeadline?eventInstant(settings.rsvpDeadline,event.timezone):NaN;
const schedule=visibleSchedule(content.schedule);
const key='safhatech:event:'+event.id+':language';
const themeStyle=Object.fromEntries(Object.entries(theme).filter(([name])=>name!=='botanical').map(([name,value])=>['--'+name,value]));
const scheduleIcons={rings:Heart,dinner:Utensils,music:Music};

// Animations only run when the visitor has not asked for reduced motion. The class is set before
// the first render so nothing flashes; without it every element is shown in its final state.
const motionAllowed=typeof window!=='undefined'&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
if(motionAllowed)document.documentElement.classList.add('motion');

// Reveals [data-reveal] elements once, the first time they scroll into view.
function useReveal(){
  useEffect(()=>{
    if(!motionAllowed)return;
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target);}
    }),{rootMargin:'0px 0px -8% 0px',threshold:.12});
    document.querySelectorAll('[data-reveal]').forEach(element=>observer.observe(element));
    return ()=>observer.disconnect();
  },[]);
}

function initialLanguage(){
  try {const value=localStorage.getItem(key);if(['en','ar'].includes(value))return value;} catch { /* Keep browser storage optional. */ }
  return settings.defaultLanguage;
}

function Photo({ image,lang,priority=false }) {
  return image&&<img src={image.src} alt={image.alt[lang]} decoding="async" loading={priority?'eager':'lazy'}
    fetchPriority={priority?'high':undefined} className="photo" />;
}

function Botanical({ className='' }) {
  return theme.botanical&&<img className={'botanical '+className} src={theme.botanical} alt="" aria-hidden="true" />;
}

// Shows "Lea & Elias" with a script ampersand when the names contain "&"; any other name is shown as written.
function Names({ value }) {
  const parts=value.split('&');
  if(parts.length!==2)return value;
  return <><span>{parts[0].trim()}</span><span className="amp" aria-hidden="true">&amp;</span><span className="sr-only"> &amp; </span><span>{parts[1].trim()}</span></>;
}

function Gallery({ lang,t }) {
  const [index,setIndex]=useState(null);
  const change=amount=>setIndex(current=>(current+amount+gallery.length)%gallery.length);
  const current=gallery[index];
  return <section id="gallery" className="shell section gallery"><h2 data-reveal>{t.gallery}</h2>
    <div className="gallery-grid">{gallery.map((image,i)=><button type="button" key={image.id} aria-label={image.alt[lang]} onClick={()=>setIndex(i)} data-reveal><Photo {...{image,lang}} /></button>)}</div>
    {current&&<Dialog title={t.gallery} t={t} close={()=>setIndex(null)} onKeyDown={event=>{
      if(gallery.length>1&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();change((event.key==='ArrowRight'?1:-1)*(lang==='ar'?-1:1));}
    }}><Photo image={current} lang={lang} />
      <div className="gallery-controls">
        {gallery.length>1&&<button type="button" className="icon-button" aria-label={t.previous} onClick={()=>change(-1)}><ChevronLeft className="direction" /></button>}
        <p aria-live="polite">{current.caption?.[lang]??current.alt[lang]}</p>
        {gallery.length>1&&<button type="button" className="icon-button" aria-label={t.next} onClick={()=>change(1)}><ChevronRight className="direction" /></button>}
      </div></Dialog>}
  </section>;
}

export default function App(){
  const [lang,setLang]=useState(initialLanguage);
  const [menu,setMenu]=useState(false);
  const [now,setNow]=useState(Date.now);
  const [scrolled,setScrolled]=useState(false);
  const toggle=useRef(null);
  const t=lang==='ar'?ar:en;
  const {sections}=settings;
  const showGallery=sections.gallery&&gallery.length>0;
  const nav=[sections.celebration&&'celebration',sections.venue&&'venue',showGallery&&'gallery',sections.rsvp&&'rsvp'].filter(Boolean);
  const date=dateLabel(start,event.timezone,lang);
  const startTime=timeLabel(event.localDateTime.slice(11),lang);
  const numbers=new Intl.NumberFormat(localeFor(lang),{minimumIntegerDigits:2,useGrouping:false});
  const eventImage=event.personalPhoto??event.heroFallback;
  const notes=sections.guestInfo?[guestInfo.dressCode&&[t.dress,guestInfo.dressCode],venue.parking&&[t.parking,venue.parking],
    venue.accessibility&&[t.accessibility,venue.accessibility],guestInfo.requirements&&['',guestInfo.requirements],guestInfo.notes&&['',guestInfo.notes]].filter(Boolean):[];
  const liveContact=whatsappUrl(settings);
  const deadlineText=Number.isFinite(deadline)?dateLabel(deadline,event.timezone,lang)+' · '+timeLabel(settings.rsvpDeadline.slice(11),lang):'';

  useReveal();
  useEffect(()=>{
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='ar'?'rtl':'ltr';
    document.title=event.name[lang]+' | '+event.type[lang];
    document.querySelector('meta[name="description"]').content=event.message[lang];
    document.querySelector('meta[property="og:title"]').content=document.title;
    document.querySelector('meta[property="og:description"]').content=event.message[lang];
    document.querySelector('meta[property="og:image"]').content=new URL(eventImage.src,location.origin).href;
    try{localStorage.setItem(key,lang);}catch{ /* The current tab still works. */ }
  },[lang,eventImage]);
  useEffect(()=>{
    if(!sections.countdown&&!Number.isFinite(deadline))return;
    const id=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(id);
  },[sections.countdown]);
  // The header gains a soft background once the page scrolls.
  useEffect(()=>{
    const update=()=>setScrolled(scrollY>20);
    update();
    addEventListener('scroll',update,{passive:true});
    return ()=>removeEventListener('scroll',update);
  },[]);

  return <div className="site" style={themeStyle}>
    <a className="skip" href="#main">{t.skip}</a>
    <header className={'topbar'+(scrolled?' is-scrolled':'')+(menu?' is-open':'')} onKeyDown={event=>{
      if(event.key==='Escape'&&menu){setMenu(false);toggle.current?.focus();}
    }}><div className="shell header-inner">
      <a className="monogram" href="#home" aria-label={event.name[lang]} onClick={()=>setMenu(false)}>
        {event.logo?<img src={event.logo} alt="" />:event.initials[lang]}</a>
      <nav id="event-navigation" className={menu?'navigation expanded':'navigation'} aria-label={t.menu}>
        {nav.map((item,i)=><a key={item} href={'#'+item} style={{'--i':i}} onClick={()=>setMenu(false)}>{t[item]}</a>)}
      </nav>
      <div className="header-actions"><button type="button" className="language" aria-label={t.language} onClick={()=>setLang(lang==='en'?'ar':'en')} dir="ltr">
        <span className={lang==='en'?'active':''}>EN</span><span className={lang==='ar'?'active':''}>AR</span></button>
        {!!nav.length&&<button type="button" className="icon-button menu-button" ref={toggle} aria-label={menu?t.close:t.menu}
          aria-expanded={menu} aria-controls="event-navigation" onClick={()=>setMenu(!menu)}>{menu?<X />:<Menu />}</button>}</div>
    </div></header>
    <main id="main" tabIndex={-1}>
      <section id="home" className="hero"><div className="shell hero-grid">
        <div className="hero-copy">
          <p className="handwritten hero-kicker">{event.heading[lang]}</p>
          <h1 className="names"><Names value={event.name[lang]} /></h1>
          <p className="hero-date"><span className="rule" aria-hidden="true" />{date}<span className="rule" aria-hidden="true" /></p>
          <p className="hero-message">{event.message[lang]}</p>
          {sections.countdown&&(now>=start?<p role="status" className="event-started">{event.pastMessage[lang]}</p>:
            <dl className="countdown" aria-label={date}>{Object.entries(remaining(start,now)).map(([unit,value])=><div key={unit}>
              <dt>{t[unit]}</dt><dd><span key={value} className="tick">{numbers.format(value)}</span></dd></div>)}</dl>)}
          {sections.rsvp&&<a className="button primary" href="#rsvp">{event.cta[lang]}<ArrowRight className="direction" size={20} aria-hidden="true" /></a>}
        </div>
        <div className={'hero-figure'+(event.personalPhoto?' portrait':' scenery')}>
          <span className="arch-outline" aria-hidden="true" />
          <div className="arch"><Photo image={eventImage} lang={lang} priority /></div>
          <Botanical className="hero-leaves" />
          <Botanical className="hero-leaves hero-leaves-end" />
        </div>
      </div></section>
      <div className="facts-band"><span className="tiles" aria-hidden="true" /><div className="shell facts">
        <div data-reveal><CalendarDays aria-hidden="true" /><p>{date}</p></div>
        <div data-reveal><Heart aria-hidden="true" /><p>{event.type[lang]}<br/><bdi>{startTime}</bdi></p></div>
        {sections.venue&&<div data-reveal><MapPin aria-hidden="true" /><p>{venue.name[lang]}, {venue.location[lang]}</p></div>}
      </div><span className="tiles" aria-hidden="true" /></div>
      {sections.celebration&&<section id="celebration" className="shell section celebration">
        <div className="section-heading" data-reveal><h2>{event.celebrationTitle[lang]}</h2><p>{event.celebrationIntro[lang]}</p></div>
        <div className={'celebration-grid'+(event.celebrationPhoto?' with-photo':'')}>
          {event.celebrationPhoto&&<div className="celebration-photo" data-reveal><Photo image={event.celebrationPhoto} lang={lang} /></div>}
          {!!schedule.length&&<ol className="timeline">{schedule.map((item,i)=>{
            const Icon=scheduleIcons[item.icon];
            return <li key={item.id} data-reveal style={{'--i':i}}><span className="timeline-icon">{Icon&&<Icon aria-hidden="true" />}</span><div>
              <strong className="timeline-time"><bdi>{item.time?timeLabel(item.time,lang):t.afterwards}</bdi></strong>
              <h3>{item.title[lang]}</h3>{item.description&&<p>{item.description[lang]}</p>}</div></li>;
          })}</ol>}
        </div>
      </section>}
      {sections.venue&&<section id="venue" className={'section venue'+(venue.image?' with-photo':'')}>
        <div className="shell venue-grid">
          {venue.image&&<div className="venue-figure" data-reveal><div className="venue-photo"><Photo image={venue.image} lang={lang} /></div><Botanical className="venue-leaves" /></div>}
          <div className="venue-card" data-reveal>
            <h2>{venue.heading[lang]}</h2>
            <h3><MapPin size={18} aria-hidden="true" />{venue.name[lang]}, {venue.location[lang]}</h3>
            <p>{venue.description[lang]}</p>
            {mapsLink(venue.mapsUrl)&&<a className="button primary" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">{t.directions}<Navigation size={17} aria-hidden="true" /></a>}
          </div>
        </div>
      </section>}
      {!!notes.length&&<div className="shell guest-info" data-reveal><Info className="guest-icon" aria-hidden="true" />
        <div>{notes.map(([label,value])=><p key={value.en}>{label&&<strong>{label} · </strong>}{value[lang]}</p>)}</div></div>}
      {showGallery&&<Gallery {...{lang,t}} />}
      {sections.rsvp&&<Rsvp {...{event,settings,lang,t,deadline,now,deadlineText}} />}
    </main>
    <footer className="footer"><Botanical className="footer-leaves" /><Botanical className="footer-leaves footer-leaves-end" /><div className="shell" data-reveal>
      <p className="handwritten">{event.closing[lang]}</p><p className="footer-names"><Names value={event.hosts[lang]} /></p>
      {liveContact&&<a href={liveContact} target="_blank" rel="noopener noreferrer">{t.contact}</a>}
    </div></footer>
  </div>;
}
