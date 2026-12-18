import type { CSSProperties } from 'react';
import type { CourseTopic } from '../courseContent';
import CourseSlideContent from './CourseSlideContent';
import './CoursePresentation.css';

export interface PresentationSettings {
  template: string; primary: string; accent: string;
  background: string; font: string; buttonStyle: string; layout: string; logo?: string; foreground?: string;
  showHeader?: boolean;
  headerShowLogo?: boolean;
  headerShowCourseName?: boolean;
  showFooter?: boolean;
  footerShowCourseName?: boolean;
  footerShowPageNum?: boolean;
  footerCopyright?: string;
  footerWatermark?: string;
  /** Free header and footer text from the code.zip Layout & Branding panel (Phase 7b). */
  headerText?: string;
  footerText?: string;
}
/** WCAG relative luminance of a #rrggbb colour. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Text colour for a button on an author-chosen brand colour: white unless it falls below 4.5:1, then near-black. */
function onColor(background: string) {
  if (!/^#[0-9a-f]{6}$/i.test(background)) return '#ffffff';
  return 1.05 / (luminance(background) + 0.05) >= 4.5 ? '#ffffff' : '#111827';
}

export default function CoursePresentation({ topic, courseTitle, sectionTitle, index, total, settings }: {
  topic: CourseTopic; courseTitle: string; sectionTitle?: string; index: number; total: number; settings: PresentationSettings;
}) {

  const background = settings.background;
  const dark = /^#[0-9a-f]{6}$/i.test(background) && (
    parseInt(background.slice(1, 3), 16) * .299 +
    parseInt(background.slice(3, 5), 16) * .587 +
    parseInt(background.slice(5, 7), 16) * .114 < 145
  );
  const foreground = settings.foreground || (dark ? '#ffffff' : '#172033');
  const style = {
    '--slide-bg': background, '--slide-text': foreground,
    '--slide-accent': settings.accent,
    '--slide-primary': settings.primary,
    '--slide-panel': dark ? '#ffffff12' : '#ffffffb3',
    '--slide-radius': settings.buttonStyle === 'pill' ? '24px' : settings.buttonStyle === 'square' ? '0px' : '10px',
    fontFamily: settings.font + ', Arial, sans-serif',
  } as CSSProperties;
  const showHeader  = settings.showHeader  !== false;
  const showFooter  = settings.showFooter  !== false;
  const hLogo       = settings.headerShowLogo       !== false;
  const hCourseName = settings.headerShowCourseName !== false;
  const fCourseName = settings.footerShowCourseName !== false;
  const fPageNum    = settings.footerShowPageNum    !== false;

  return <article className="course-presentation" style={style} data-testid="course-presentation" data-view="combined" data-template={settings.template} aria-label={'Slide preview: ' + topic.title}>
    <div className={'course-slide course-slide--' + settings.template} data-layout={settings.layout}>
      <div className="course-slide-decoration" aria-hidden="true" />
      {showHeader && (
        <header className="course-slide-header">
          {hLogo && settings.logo && <img src={settings.logo} alt="Course logo" />}
          {hCourseName && <span>{courseTitle || 'Untitled Course'}</span>}
          {settings.headerText && <span>{settings.headerText}</span>}
          <span>{String(index + 1).padStart(2, '0')}</span>
        </header>
      )}
      {/* Was <main>: the slide sits inside the shell's main landmark. Focusable so long slides scroll by keyboard. */}
      <div className="course-slide-main" role="region" aria-label="Slide content" tabIndex={0}>
        <p className="course-slide-eyebrow">{sectionTitle || 'Course content'}</p>
        <h2>{topic.title}</h2><div className="course-slide-rule" />
        <CourseSlideContent key={topic.id} topic={topic} />
      </div>
      {showFooter && (
        <footer className="course-slide-footer">
          <span style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            {fCourseName && <span>{courseTitle || 'Untitled Course'}</span>}
            {settings.footerText && <span>{settings.footerText}</span>}
            {settings.footerCopyright && <span style={{ opacity: 0.7 }}>{settings.footerCopyright}</span>}
            {settings.footerWatermark && <span style={{ opacity: 0.45, fontWeight: 700, letterSpacing: '0.06em' }}>{settings.footerWatermark}</span>}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '1.5cqw' }}>
            {fPageNum && <span>{index + 1} / {total}</span>}
            <span
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.6cqw',
                background: settings.primary, color: onColor(settings.primary),
                borderRadius: settings.buttonStyle === 'pill' ? '999px' : settings.buttonStyle === 'square' ? '0px' : '8px',
                padding: '0.5cqw 1.4cqw',
                fontSize: 'clamp(9px,1.4cqw,14px)', fontWeight: 600,
                letterSpacing: '0.01em', lineHeight: 1,
              }}
            >
              Next ›
            </span>
          </span>
        </footer>
      )}
    </div>
  </article>;
}
